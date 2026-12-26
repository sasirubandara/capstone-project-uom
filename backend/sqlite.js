// Use Node's built-in SQLite driver with Knex's existing SQL and schema compiler.
// Keep the Knex version pinned and run migration and CRUD tests on upgrades.
const SQLiteClient = require("knex/lib/dialects/sqlite3");
const { DatabaseSync } = require("node:sqlite");

module.exports = class NodeSQLiteClient extends SQLiteClient {
  _driver() {
    return DatabaseSync;
  }

  async acquireRawConnection() {
    return new DatabaseSync(this.connectionSettings.filename);
  }

  async destroyRawConnection(connection) {
    connection.close();
  }

  async _query(connection, query) {
    const statement = connection.prepare(query.sql);
    const args = (query.bindings || []).map(value =>
      value instanceof Date || typeof value === "boolean" ? Number(value) : value
    );
    if (statement.columns().length) {
      query.response = statement.all(...args).map(row => ({ ...row }));
    } else {
      const result = statement.run(...args);
      query.context = { lastID: result.lastInsertRowid, changes: result.changes };
      query.response = [];
    }
    return query;
  }
};
