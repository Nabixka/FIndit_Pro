import { pg, pool } from "./config.js";

async function migrate(){
  try{
    console.log("Creating Database...")
    await pg.query(`CREATE DATABASE findit_user`)
    await pg.query(`CREATE DATABASE findit_items`)
    console.log("Database Created")

    console.log("Creating Tables...")
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        uuid UUID PRIMARY KEY,
        email VARCHAR(255) NOT NULL UNIQUE,
        username VARCHAR(100) UNIQUE,
        password TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `)

    await pool.query(`
      CREATE TABLE IF NOT EXISTS refresh_tokens (
        id BIGSERIAL PRIMARY KEY,
        user_uuid UUID NOT NULL REFERENCES users(uuid) ON DELETE CASCADE,
        token_hash TEXT NOT NULL UNIQUE,
        expires_at TIMESTAMPTZ NOT NULL,
        revoked_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `)

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_uuid
      ON refresh_tokens(user_uuid)
    `)

    console.log("Tables Created")
  } 
  catch(err){
    console.error("Migration Error:", err.message)
  } 
  finally{
    process.exit(0)
  }
}

migrate()