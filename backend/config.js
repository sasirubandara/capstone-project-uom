const path = require("node:path");

const root = path.resolve(__dirname, "..");

function loadConfig(env = process.env) {
  const mode = env.NODE_ENV || "development";
  const testing = mode === "test" || mode === "test-backend";
  if (testing) {
    return { mode, testing, host: "127.0.0.1", port: 3000, databasePath: ":memory:" };
  }
  if (!["development", "production"].includes(mode)) {
    throw new Error("NODE_ENV must be development or production.");
  }

  const host = env.APP_HOST ?? "127.0.0.1";
  // The application has no authentication. Network binding is only intended
  // for an isolated container whose published port is restricted to loopback.
  if (host !== "127.0.0.1" &&
      !(host === "0.0.0.0" && env.APP_ALLOW_CONTAINER_BIND === "1" && mode === "production")) {
    throw new Error("APP_HOST must be loopback unless explicitly enabled for a production demo container.");
  }
  const rawPort = env.APP_PORT ?? "8080";
  const port = Number(rawPort);
  if (!/^\d+$/.test(rawPort) || !Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error("APP_PORT must be a port number between 0 and 65535.");
  }
  const filename = env.APP_DB_PATH ?? "db.sqlite";
  if (!filename.trim() || filename === ":memory:") {
    throw new Error("APP_DB_PATH must name a persistent SQLite file.");
  }
  const databasePath = path.resolve(root, filename);
  const relativeToBuild = path.relative(path.join(root, "frontend/dist/capstone-frontend/browser"), databasePath);
  if (mode === "production" && relativeToBuild !== ".." &&
      !relativeToBuild.startsWith(".." + path.sep) && !path.isAbsolute(relativeToBuild)) {
    throw new Error("APP_DB_PATH must be outside the public frontend directory.");
  }
  return { mode, testing, host, port, databasePath };
}

module.exports = { loadConfig, root };
