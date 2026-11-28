// Update with your config settings.
import 'dotenv/config'

/**
 * @type { Object.<string, import("knex").Knex.Config> }
 */
export default {

  development: {
    client: 'pg',
    connection : {
      database : process.env.DB_NAME || 'findit_items',
      user     : process.env.DB_USER || 'postgres',
      host     : process.env.DB_HOST || 'localhost',
      password : process.env.DB_PASS || '',
      port     : process.env.DB_PORT || 5432
    },
    migrations: {
      directory: "./migration",
      extension: "mjs",
      loadExtensions: "*.mjs"
    },
    seeds: {
      directory: "./seeder",
      extension: "mjs",
      loadExtensions: "*.mjs"
    }
  }

};
