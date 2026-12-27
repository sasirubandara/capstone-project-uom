const express = require("express");
const records = require("./database");
const { validateRecord } = require("./validation");
const { ApiError, sendError, handleError } = require("./api-errors");

const app = express();
app.disable("x-powered-by");
app.disable("etag");

// The backend serves JSON, not the Angular document. Do not cache records or
// error responses; HTTPS and frontend CSP belong to the deployment layer.
app.use((req, res, next) => {
  res.set({
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
    "Cross-Origin-Resource-Policy": "same-origin"
  });
  next();
});

const parseJson = express.json({ limit: "8kb", strict: true, inflate: false });
function requireJson(req, res, next) {
  if (!req.is("application/json")) {
    return next(new ApiError(415, "UNSUPPORTED_MEDIA_TYPE", "Use application/json."));
  }
  return parseJson(req, res, next);
}

if (process.env.NODE_ENV === "test") {
  app.get("/dbinitialize", async (req, res) => {
    await require("./test/testBase").resetDatabase(require("./db-config"));
    res.json({ status: "Test database reset" });
  });
}

// A readiness probe verifies that both record tables are accessible, without
// returning database paths, schema details, credentials or record data.
app.get("/health", async (req, res) => {
  try {
    const db = require("./db-config");
    await db("teacher").select("id").limit(0);
    await db("student").select("id").limit(0);
    res.json({ status: "ok" });
  } catch {
    res.status(503).json({ status: "unavailable" });
  }
});

function found(value) {
  if (!value || (Array.isArray(value) && value.length === 0)) {
    throw new ApiError(404, "RECORD_NOT_FOUND", "Record not found.");
  }
  return value;
}

// Keep all existing endpoint names and successful JSON response shapes.
for (const [label, table, fields] of [
  ["Teacher", records.teacher, ["id", "name", "age"]],
  ["Student", records.student, ["id", "name", "age", "hometown"]]
]) {
  app.get(`/list${label}s`, async (req, res) => res.json(await table.list()));
  app.post(`/get${label}Info`, requireJson, async (req, res) => {
    const { id } = validateRecord(req.body, ["id"]);
    res.json(found(await table.read(id)));
  });
  app.post(`/add${label}`, requireJson, async (req, res) => {
    res.json(await table.add(validateRecord(req.body, fields)));
  });
  app.post(`/edit${label}`, requireJson, async (req, res) => {
    res.json(found(await table.update(validateRecord(req.body, fields))));
  });
  app.post(`/delete${label}`, requireJson, async (req, res) => {
    const { id } = validateRecord(req.body, ["id"]);
    res.json(found(await table.remove(id)));
  });
}

app.use((req, res) => sendError(res, 404, "NOT_FOUND", "Endpoint not found."));
app.use(handleError);

module.exports = app;
