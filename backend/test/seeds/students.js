const { students } = require('../../fixtures/demo-records.cjs');

exports.seed = async knex => {
  await knex('student').del();
  await knex('student').insert(students);
};
