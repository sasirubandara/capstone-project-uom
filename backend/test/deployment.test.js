process.env.NODE_ENV = "test-backend";
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const supertest = require("supertest");
const { loadConfig, root } = require("../config");
const db = require("../db-config");
const { resetDatabase } = require("./testBase");
const { productionApp } = require("../production");
const request = supertest(require("../server"));

let directory;
before(async () => {
  await resetDatabase(db);
  directory = fs.mkdtempSync(path.join(os.tmpdir(), "capstone-static-"));
  fs.writeFileSync(path.join(directory, "index.html"), "<!doctype html><title>Demo</title>");
  fs.writeFileSync(path.join(directory, "main.js"), "console.log('demo');");
  fs.writeFileSync(path.join(directory, ".private"), "not public");
});
after(async () => {
  await db.destroy();
  if (directory) fs.rmSync(directory, { recursive: true, force: true });
});

test("persistent development defaults are independent of the working directory", () => {
  assert.deepEqual(loadConfig({}), { mode: "development", testing: false, host: "127.0.0.1", port: 8080, databasePath: path.join(root, "db.sqlite") });
  assert.equal(loadConfig({ APP_DB_PATH: "data/demo.sqlite" }).databasePath, path.join(root, "data/demo.sqlite"));
  const absolute = path.join(os.tmpdir(), "other.sqlite");
  assert.equal(loadConfig({ APP_DB_PATH: absolute }).databasePath, absolute);
});

test("test configuration cannot access persistent data or bind externally", () => {
  for (const NODE_ENV of ["test", "test-backend"]) {
    const result = loadConfig({ NODE_ENV, APP_HOST: "0.0.0.0", APP_PORT: "9999", APP_DB_PATH: "real.sqlite" });
    assert.deepEqual(result, { mode: NODE_ENV, testing: true, host: "127.0.0.1", port: 3000, databasePath: ":memory:" });
  }
});

test("invalid configuration fails closed; container binding requires explicit opt-in", () => {
  for (const env of [
    { NODE_ENV: "staging" }, { APP_HOST: "example.com" }, { APP_HOST: "0.0.0.0" },
    { NODE_ENV: "production", APP_HOST: "0.0.0.0" },
    { APP_ALLOW_CONTAINER_BIND: "1", APP_HOST: "0.0.0.0" },
    ...["", "-1", "1e3", "65536", "2.5", "Infinity"].map(APP_PORT => ({ APP_PORT })),
    { APP_DB_PATH: ":memory:" }, { APP_DB_PATH: " " },
    { NODE_ENV: "production", APP_DB_PATH: "frontend/dist/capstone-frontend/browser/demo.sqlite" }
  ]) assert.throws(() => loadConfig(env));
  const runtime = loadConfig({ NODE_ENV: "production", APP_HOST: "0.0.0.0", APP_ALLOW_CONTAINER_BIND: "1", APP_PORT: "65535" });
  assert.equal(runtime.port, 65535);
  assert.equal(runtime.host, "0.0.0.0");
  assert.equal(loadConfig({ APP_PORT: "0" }).port, 0);
});

test("health is a non-disclosing database readiness check", async () => {
  await request.get("/health").expect(200, { status: "ok" }).expect("Cache-Control", "no-store");
  await db.raw("ALTER TABLE student RENAME TO student_unavailable");
  try {
    await request.get("/health").expect(503, { status: "unavailable" }).expect("Cache-Control", "no-store");
  } finally {
    await db.raw("ALTER TABLE student_unavailable RENAME TO student");
  }
  await request.get("/health").expect(200, { status: "ok" });
});

test("production refuses startup when the frontend build is missing", () => {
  assert.throws(() => productionApp(path.join(directory, "missing")), /not been built/);
});

test("production app serves only known browser routes and static assets", async () => {
  const app = supertest(productionApp(directory));
  for (const route of ["/", "/student", "/addTeacher", "/addStudent", "/editTeacher?id=1", "/editStudent?id=2"]) {
    const res = await app.get(route).expect(200).expect("Content-Type", /html/);
    assert.match(res.text, /<title>Demo<\/title>/);
    assert.match(res.headers["content-security-policy"], /script-src 'self';/);
    assert.equal(res.headers["cache-control"], "no-store");
    assert.equal(res.headers["x-powered-by"], undefined);
  }
  await app.get("/main.js").expect(200).expect("Content-Type", /javascript/);
  for (const route of ["/missing.js", "/unknown", "/listTeachers", "/test/dbinitialize"]) {
    await app.get(route).expect(404).expect("Content-Type", /json/);
  }
  await app.get("/.private").expect(404).expect("Content-Type", /json/);
  await app.post("/student").send({}).expect(404);
});

test("production API preserves JSON contracts and never serves SPA or fixture reset for API paths", async () => {
  const app = supertest(productionApp(directory));
  await app.get("/api/health").expect(200, { status: "ok" });
  await app.get("/api/listTeachers").expect(200).expect("Content-Type", /json/);
  await app.get("/api/dbinitialize").expect(404).expect("Content-Type", /json/);
  await app.get("/api/unknown").expect(404).expect("Content-Type", /json/);
  await app.post("/api/addTeacher").send({ id: 999, name: "Demo", age: 30 }).expect(200);
  await app.post("/api/getTeacherInfo").send({ id: 999 }).expect(200, [{ id: 999, name: "Demo", age: 30 }]);
  await app.post("/api/deleteTeacher").send({ id: 999 }).expect(200);
});

test("production rejects non-local Host values before routing", async () => {
  const app = supertest(productionApp(directory));
  for (const resource of ["/", "/api/listTeachers"]) {
    await app.get(resource).set("Host", "external.example").expect(400).expect("Cache-Control", "no-store");
    await app.get(resource).set("Host", "localhost:8080").expect(200);
  }
});
