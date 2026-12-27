const knex = require("knex");
const config = require("../knexfile");
const { loadConfig } = require("./config");

const runtime = loadConfig();
module.exports = knex(runtime.testing ? config.test : config[runtime.mode]);
