const { teachers } = require('../../fixtures/demo-records.cjs');

exports.seed = async knex => {
  await knex('teacher').del();
  await knex('teacher').insert(teachers);
};
