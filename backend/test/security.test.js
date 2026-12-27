process.env.NODE_ENV = "test-backend";
const { describe, it, before, after, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest")(require("../server"));
const db = require("../db-config");
const { resetDatabase } = require("./testBase");

before(() => resetDatabase(db));
afterEach(() => resetDatabase(db));
after(() => db.destroy());

async function expectError(response, status, code) {
  const res = await response.expect(status).expect("Content-Type", /json/);
  assert.deepEqual(Object.keys(res.body), ["error"]);
  assert.equal(res.body.error.code, code);
  assert.equal(typeof res.body.error.message, "string");
  assert.equal(res.headers["cache-control"], "no-store");
  return res;
}

describe("API security", () => {
  it("sets defensive headers on success and error responses", async () => {
    for (const res of [
      await request.get("/listTeachers").expect(200),
      await request.get("/missing").expect(404)
    ]) {
      assert.equal(res.headers["x-powered-by"], undefined);
      assert.equal(res.headers.etag, undefined);
      assert.equal(res.headers["cache-control"], "no-store");
      assert.equal(res.headers["x-content-type-options"], "nosniff");
      assert.equal(res.headers["x-frame-options"], "DENY");
      assert.equal(res.headers["referrer-policy"], "no-referrer");
      assert.equal(res.headers["cross-origin-resource-policy"], "same-origin");
      assert.match(res.headers["content-security-policy"], /frame-ancestors 'none'/);
    }
  });

  it("rejects non-JSON requests without changing records", async () => {
    await expectError(request.post("/deleteTeacher").type("form").send({ id: 10001 }), 415, "UNSUPPORTED_MEDIA_TYPE");
    assert.equal((await request.get("/listTeachers")).body.length, 3);
  });

  it("rejects malformed JSON without reflecting its content", async () => {
    const res = await expectError(request.post("/addStudent").type("json").send('{"private":"secret-value"'), 400, "INVALID_JSON");
    assert.doesNotMatch(res.text, /secret-value|SyntaxError|stack/);
  });

  it("rejects oversized JSON", async () => {
    await expectError(request.post("/addTeacher").send({ id: 123, name: "x".repeat(9000), age: 30 }), 413, "PAYLOAD_TOO_LARGE");
    assert.equal((await request.get("/listTeachers")).body.length, 3);
  });

  it("rejects arrays, missing fields, unexpected fields and prototype keys", async () => {
    for (const body of [
      [], { id: 123 }, { id: 123, name: "Valid", age: 30, role: "admin" },
      JSON.parse('{"id":123,"name":"Valid","age":30,"__proto__":{"admin":true}}')
    ]) {
      await expectError(request.post("/addTeacher").send(body), 400, "INVALID_INPUT");
    }
    assert.equal((await request.get("/listTeachers")).body.length, 3);
  });

  it("rejects invalid IDs across all teacher and student write and lookup routes", async () => {
    for (const label of ["Teacher", "Student"]) {
      for (const id of [0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1, true, null, {}, "1 OR 1=1", "1e3"]) {
        const record = { id, name: "Valid", age: 20, ...(label === "Student" ? { hometown: "Galle" } : {}) };
        for (const path of [`/add${label}`, `/edit${label}`]) {
          await expectError(request.post(path).send(record), 400, "INVALID_INPUT");
        }
        for (const path of [`/get${label}Info`, `/delete${label}`]) {
          await expectError(request.post(path).send({ id }), 400, "INVALID_INPUT");
        }
      }
    }
    assert.equal((await request.get("/listTeachers")).body.length, 3);
    assert.equal((await request.get("/listStudents")).body.length, 3);
  });

  it("rejects invalid ages and required text without modifying records", async () => {
    const valid = { id: 999, name: "Test", age: 20, hometown: "Galle" };
    for (const patch of [
      { age: -1 }, { age: 121 }, { age: 1.5 }, { age: "" }, { age: true },
      { name: "   " }, { name: "a".repeat(256) }, { name: { text: "Valid" } },
      { hometown: "" }, { hometown: "Town\0Name" }, { hometown: null }
    ]) {
      await expectError(request.post("/addStudent").send({ ...valid, ...patch }), 400, "INVALID_INPUT");
    }
    assert.equal((await request.get("/listStudents")).body.length, 3);
  });

  it("normalizes decimal strings and text while preserving Unicode and apostrophes", async () => {
    const record = { id: "000999", name: "  O'Connor සිංහල  ", age: "25", hometown: "  Galle  " };
    await request.post("/addStudent").send(record).expect(200, { status: "Successfully inserted Student" });
    const res = await request.post("/getStudentInfo").send({ id: 999 }).expect(200);
    assert.deepEqual(res.body, [{ id: 999, name: "O'Connor සිංහල", age: 25, hometown: "Galle" }]);
    await request.post("/editStudent").send({ ...record, id: 999 }).expect(200);
  });

  it("returns conflict for duplicate IDs and preserves the existing record", async () => {
    for (const [label, id] of [["Teacher", 10001], ["Student", 20001]]) {
      const before = (await request.post(`/get${label}Info`).send({ id }).expect(200)).body;
      const payload = { id, name: "Replacement", age: 30, ...(label === "Student" ? { hometown: "Galle" } : {}) };
      const res = await expectError(request.post(`/add${label}`).send(payload), 409, "DUPLICATE_ID");
      assert.doesNotMatch(res.text, /INSERT|SQLITE|Replacement/);
      assert.deepEqual((await request.post(`/get${label}Info`).send({ id }).expect(200)).body, before);
    }
  });

  it("returns not found for missing lookups, edits and deletes", async () => {
    for (const label of ["Teacher", "Student"]) {
      const id = 999;
      await expectError(request.post(`/get${label}Info`).send({ id }), 404, "RECORD_NOT_FOUND");
      await expectError(request.post(`/edit${label}`).send({
        id, name: "Missing", age: 30, ...(label === "Student" ? { hometown: "Galle" } : {})
      }), 404, "RECORD_NOT_FOUND");
      await expectError(request.post(`/delete${label}`).send({ id }), 404, "RECORD_NOT_FOUND");
    }
  });

  it("returns safe generic errors when the database fails", async () => {
    await db.raw("ALTER TABLE teacher RENAME TO teacher_unavailable");
    try {
      const res = await expectError(request.get("/listTeachers"), 500, "INTERNAL_ERROR");
      assert.equal(res.body.error.message, "An unexpected error occurred.");
      assert.doesNotMatch(res.text, /select|sqlite|teacher_unavailable|stack/i);
    } finally {
      await db.raw("ALTER TABLE teacher_unavailable RENAME TO teacher");
    }
    await request.get("/listTeachers").expect(200);
  });

  it("returns JSON for unknown endpoints and hides the fixture reset", async () => {
    await expectError(request.get("/unknown"), 404, "NOT_FOUND");
    await expectError(request.get("/dbinitialize"), 404, "NOT_FOUND");
  });
});
