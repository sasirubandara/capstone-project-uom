const express = require("express");
const path = require("node:path");
const { existsSync } = require("node:fs");
const { root } = require("./config");
const api = require("./server");

// These are the only browser routes; unknown routes and missing assets must
// return 404 rather than the SPA document (in particular /test and /api).
const routes = ["/", "/student", "/addTeacher", "/addStudent", "/editTeacher", "/editStudent"];

function productionApp(directory = path.join(root, "frontend/dist/capstone-frontend/browser")) {
  const index = path.join(directory, "index.html");
  if (!existsSync(index)) throw new Error("Production frontend has not been built.");

  const app = express();
  app.disable("x-powered-by");
  app.disable("etag");
  // Reject arbitrary Host values (including DNS-rebinding origins). Demo
  // deployments are intentionally accessed through localhost, not a domain.
  app.use((req, res, next) => {
    if (!["127.0.0.1", "localhost"].includes(req.hostname)) {
      return res.set("Cache-Control", "no-store").status(400).json({
        error: { code: "INVALID_HOST", message: "Use localhost to access this demonstration." }
      });
    }
    next();
  });
  app.use("/api", api);
  app.use((req, res, next) => {
    res.set({
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "no-referrer",
      "Cross-Origin-Resource-Policy": "same-origin",
      "Cache-Control": "no-store",
      "Content-Security-Policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"
    });
    next();
  });
  app.use(express.static(directory, { index: false, redirect: false, dotfiles: "deny", cacheControl: false, etag: false }));
  app.get(routes, (req, res) => res.sendFile(index, { cacheControl: false }));
  app.use((req, res) => res.status(404).json({ error: { code: "NOT_FOUND", message: "Endpoint not found." } }));
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    const status = [400, 403, 404].includes(error.status) ? error.status : 500;
    res.status(status).json({ error: { code: status === 500 ? "INTERNAL_ERROR" : status === 400 ? "INVALID_REQUEST" : "NOT_FOUND", message: status === 500 ? "An unexpected error occurred." : status === 400 ? "Invalid request." : "Endpoint not found." } });
  });
  return app;
}

module.exports = { productionApp };
