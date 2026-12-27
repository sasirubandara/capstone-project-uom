const db = require("./db-config");

// Table names are internal constants, never request parameters. Knex binds
// all record values; affected-row counts come from the same SQL statement.
function records(table, label) {
  return {
    list: () => db(table).select("*").orderBy("id"),
    read: id => db(table).where({ id }).select("*"),
    async add(record) {
      await db(table).insert(record);
      return { status: `Successfully inserted ${label}` };
    },
    async update({ id, ...values }) {
      const changed = await db(table).where({ id }).update(values);
      return changed ? { status: `Successfully updated ${label}` } : null;
    },
    async remove(id) {
      const changed = await db(table).where({ id }).delete();
      return changed ? { status: `Successfully deleted ${label}` } : null;
    }
  };
}

module.exports = {
  teacher: records("teacher", "Teacher"),
  student: records("student", "Student")
};
