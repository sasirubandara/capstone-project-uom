const SQLiteClient = require("./backend/sqlite");
const path = require("path")

module.exports = {
    development: {
        client: SQLiteClient,
        connection: {
            filename: "./db.sqlite"
        },
        useNullAsDefault: true,
        migrations: {
            directory: path.join(__dirname, "backend/migrations")
        },
        seeds: {
            directory: path.join(__dirname, "backend/seeds")
        }
    },

    test: {
        client: SQLiteClient,
        connection: { filename: ":memory:" },
        useNullAsDefault: true,
        migrations: {
            directory: path.join(__dirname, "backend/migrations")
        },
        seeds: {
            directory: path.join(__dirname, "backend/test/seeds")
        }
    },
}