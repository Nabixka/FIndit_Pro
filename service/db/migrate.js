import { pg, pool } from "./config.js";

async function migrate(){
    try{
        console.log("Creating Database")
        await pg.query(`CREATE DATABASE findit`)
        console.log("Database Created")

        console.log("=================")

        console.log("Creating Table")
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users(
                uuid       UUID          PRIMARY KEY,
                email      VARCHAR(255)  NOT NULL UNIQUE,
                username   VARCHAR(100)  NOT NULL UNIQUE,
                password   TEXT          NOT NULL,
                created_at TIMESTAMPTZ   NOT NULL DEFAULT NOW()
            )
        `)

        await pool.query(`
            CREATE TABLE IF NOT EXISTS refresh_token(
                id          SERIAL        PRIMARY KEY,
                user_uuid   UUID          NOT NULL REFERENCES users(uuid) ON DELETE CASCADE,
                token_hash  TEXT          NOT NULL UNIQUE,
                expires_at  TIMESTAMPTZ   NOT NULL,
                revoked_at  TIMESTAMPTZ,
                created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW() 
            )
        `)

        await pool.query(`
            CREATE TABLE IF NOT EXISTS report_items(
                uuid                UUID         PRIMARY KEY,
                report_title        VARCHAR      NOT NULL,
                report_description  TEXT         NOT NULL,
                items_image         TEXT,
                location            TEXT,
                status              VARCHAR(50)  NOT NULL
                                    CHECK (status IN ('lost', 'found')),
                user_report         UUID         NOT NULL REFERENCES users(uuid) ON DELETE CASCADE,
                category            VARCHAR(50)  NOT NULL DEFAULT 'other'
                                    CHECK (category IN ('animal', 'person', 'other')),
                reward              VARCHAR,
                items_time          TIMESTAMPTZ,
                created_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW()
            )
        `)

        console.log("Table created")
    }
    catch(err){
        console.log("Gagal", err.message)
    }
    finally{
        process.exit(0)
    }
}

migrate()