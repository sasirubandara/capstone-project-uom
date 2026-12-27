const knex = require("knex");
const config = require("../knexfile");

const testing = ["test", "test-backend"].includes(process.env.NODE_ENV);
module.exports = knex(testing ? config.test : config.development);
