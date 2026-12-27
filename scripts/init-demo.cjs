// Explicitly initialize sample records in a new file. Never erase, reseed or
// overwrite an existing database, even if all its records have been deleted.
const fs = require("node:fs");
const path = require("node:path");
const { loadConfig } = require("../backend/config");

async function initialize() {
  const config = loadConfig();
  if (config.testing) throw new Error("Demo initialization requires a persistent database.");
  fs.mkdirSync(path.dirname(config.databasePath), { recursive: true });
  let fd;
  try {
    fd = fs.openSync(config.databasePath, "wx", 0o600);
  } catch (error) {
    if (error.code === "EEXIST") throw new Error("Database already exists. Demo initialization will not overwrite it.");
    throw error;
  }
  fs.closeSync(fd);
  const db = require("../backend/db-config");
  try {
    await db.migrate.latest();
    await db.seed.run();
    console.log("New sample database initialized.");
  } finally {
    await db.destroy();
  }
}

initialize().catch(error => {
  console.error(error.code === "EEXIST" ? "Database already exists." : "Demo initialization failed or database already exists. Existing data is never overwritten.");
  process.exitCode = 1;
});
