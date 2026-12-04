import { Pool } from 'pg'
import 'dotenv/config'

const pg = new Pool({
    host     : process.env.DB_HOST || 'localhost',
    user     : process.env.DB_USER || 'postgres',
    password : process.env.DB_PASS || '',
    port     : process.env.DB_PORT || 5432,
    database : 'postgres'
})

const pool = new Pool({
    host     : process.env.DB_HOST || 'localhost',
    user     : process.env.DB_USER || 'postgres',
    password : process.env.DB_PASS || '',
    port     : process.env.DB_PORT || 5432,
    database : 'findit'
})

export { pool, pg }