async function resetDatabase(db) {
  await db.migrate.latest();
  await db.seed.run();
}

module.exports = { resetDatabase };
