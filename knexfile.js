const SQLiteClient = require("./backend/sqlite");
const path = require("node:path");
const { loadConfig, root } = require("./backend/config");

function configuration(filename, testing = false) {
  return {
    client: SQLiteClient,
    connection: { filename },
    useNullAsDefault: true,
    migrations: { directory: path.join(root, "backend/migrations") },
    seeds: { directory: path.join(root, testing ? "backend/test/seeds" : "backend/seeds") }
  };
}

const runtime = loadConfig();
module.exports = {
  development: configuration(runtime.databasePath),
  production: configuration(runtime.databasePath),
  test: configuration(":memory:", true)
};
