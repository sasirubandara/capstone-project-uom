const { mkdirSync, openSync, closeSync } = require("node:fs");
const { dirname } = require("node:path");
const { loadConfig } = require("./config");

async function start() {
  const config = loadConfig();
  const db = require("./db-config");
  let server;
  let stopping = false;
  const shutdown = async () => {
    if (stopping) return;
    stopping = true;
    // Bound shutdown; the first signal stops accepting new work and drains
    // active requests before releasing the database connection.
    const deadline = setTimeout(() => {
      console.error("Backend shutdown timed out");
      process.exit(1);
    }, 10000).unref();
    try {
      if (server?.listening) {
        await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
      }
      await db.destroy();
    } catch {
      console.error("Backend shutdown failed");
      process.exitCode = 1;
    } finally {
      clearTimeout(deadline);
    }
  };

  try {
    const app = config.mode === "production"
      ? require("./production").productionApp()
      : require("./server");
    if (config.testing) {
      await require("./test/testBase").resetDatabase(db);
    } else {
      mkdirSync(dirname(config.databasePath), { recursive: true });
      try {
        closeSync(openSync(config.databasePath, "wx", 0o600));
      } catch (error) {
        if (error.code !== "EEXIST") throw error;
      }
      await db.migrate.latest();
    }
    await new Promise((resolve, reject) => {
      server = app.listen(config.port, config.host, resolve);
      server.once("error", reject);
    });
    process.once("SIGTERM", shutdown);
    process.once("SIGINT", shutdown);
    console.log(`Capstone Project Backend is running on http://${config.host}:${server.address().port}`);
  } catch {
    console.error("Backend startup failed");
    process.exitCode = 1;
    await shutdown();
  }
}

start().catch(() => {
  console.error("Backend configuration or startup failed");
  process.exitCode = 1;
});
