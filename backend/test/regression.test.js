process.env.NODE_ENV = "test-backend";
const { test, before, after, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest")(require("../server"));
const db = require("../db-config");
const { resetDatabase } = require("./testBase");
const { gzipSync } = require("node:zlib");

before(() => resetDatabase(db));
afterEach(() => resetDatabase(db));
after(() => db.destroy());

test("accepts both boundary ages, maximum safe ID, and maximum text length", async () => {
  const record = { id: Number.MAX_SAFE_INTEGER, name: "a".repeat(255), age: 0, hometown: "b".repeat(255) };
  await request.post("/addStudent").send(record).expect(200);
  assert.deepEqual((await request.post("/getStudentInfo").send({ id: record.id }).expect(200)).body, [record]);
  await request.post("/editStudent").send({ ...record, age: 120 }).expect(200);
  assert.deepEqual((await request.post("/getStudentInfo").send({ id: record.id }).expect(200)).body, [{ ...record, age: 120 }]);
});

test("concurrent inserts with the same ID produce one success and one conflict", async () => {
  const payloads = ["First", "Second"].map(name => ({ id: 10099, name, age: 30 }));
  const results = await Promise.all(payloads.map(record => request.post("/addTeacher").send(record)));
  assert.deepEqual(results.map(result => result.status).sort(), [200, 409]);
  const winner = payloads[results.findIndex(result => result.status === 200)];
  assert.deepEqual((await request.post("/getTeacherInfo").send({ id: winner.id }).expect(200)).body, [winner]);
});

test("concurrent deletion reports exactly one affected record", async () => {
  const results = await Promise.all([1, 2].map(() => request.post("/deleteStudent").send({ id: 20001 })));
  assert.deepEqual(results.map(result => result.status).sort(), [200, 404]);
  await request.post("/getStudentInfo").send({ id: 20001 }).expect(404);
});

test("student and teacher IDs are independent and list ordering is numeric", async () => {
  await request.post("/addStudent").send({ id: 10001, name: "Student", age: 10, hometown: "Galle" }).expect(200);
  await request.post("/addTeacher").send({ id: 2, name: "Teacher", age: 30 }).expect(200);
  assert.deepEqual((await request.get("/listTeachers").expect(200)).body.map(row => row.id), [2, 10001, 10002, 10003]);
  assert.deepEqual((await request.get("/listStudents").expect(200)).body.map(row => row.id), [10001, 20001, 20002, 20003]);
});

test("SQL-like names are stored as literal data", async () => {
  const record = { id: 10099, name: "Robert'); DROP TABLE teacher;--", age: 30 };
  await request.post("/addTeacher").send(record).expect(200);
  assert.deepEqual((await request.post("/getTeacherInfo").send({ id: record.id }).expect(200)).body, [record]);
  assert.equal((await request.get("/listTeachers").expect(200)).body.length, 4);
});

test("rejects unsupported charset or compression without changing records", async () => {
  const payload = JSON.stringify({ id: 10001 });
  for (const result of [
    await request.post("/deleteTeacher").set("Content-Type", "application/json; charset=iso-8859-1").send(payload),
    await request.post("/deleteTeacher").set("Content-Type", "application/json").set("Content-Encoding", "gzip").send(gzipSync(payload))
  ]) {
    assert.equal(result.status, 415);
    assert.equal(result.body.error.code, "UNSUPPORTED_MEDIA_TYPE");
  }
  assert.equal((await request.get("/listTeachers").expect(200)).body.length, 3);
});

test("rejected edits preserve the entire original record", async () => {
  const original = (await request.post("/getStudentInfo").send({ id: 20001 }).expect(200)).body;
  await request.post("/editStudent").send({ id: 20001, name: "Changed", age: 121, hometown: "Galle" }).expect(400);
  assert.deepEqual((await request.post("/getStudentInfo").send({ id: 20001 }).expect(200)).body, original);
});

test("a successful delete allows the same ID to be deliberately reused", async () => {
  await request.post("/deleteTeacher").send({ id: 10001 }).expect(200);
  const record = { id: 10001, name: "Replacement", age: 55 };
  await request.post("/addTeacher").send(record).expect(200);
  assert.deepEqual((await request.post("/getTeacherInfo").send({ id: 10001 }).expect(200)).body, [record]);
});
