import { pg, pool } from "./config.js";

async function migrate(){
    try{
        const database = await pg.query(
            "SELECT 1 FROM pg_database WHERE datname = $1",
            ["findit"]
        )
        if(database.rowCount === 0){
            console.log("Creating Database")
            await pg.query(`CREATE DATABASE findit`)
            console.log("Database Created")
        }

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
                latitude            DOUBLE PRECISION,
                longitude           DOUBLE PRECISION,
                status              VARCHAR(50)  NOT NULL
                                    CHECK (status IN ('lost', 'found')),
                user_report         UUID         NOT NULL REFERENCES users(uuid) ON DELETE CASCADE,
                category            VARCHAR(50)  NOT NULL DEFAULT 'other'
                                    CHECK (category IN ('animal', 'person', 'other')),
                reward              VARCHAR,
                items_time          TIMESTAMPTZ,
                created_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
                CONSTRAINT report_items_coordinates_check CHECK (
                    (latitude IS NULL AND longitude IS NULL) OR
                    (
                        latitude IS NOT NULL AND longitude IS NOT NULL AND
                        latitude BETWEEN -90 AND 90 AND longitude BETWEEN -180 AND 180
                    )
                )
            )
        `)

        await pool.query(`
            ALTER TABLE report_items
            ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION,
            ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION
        `)

        await pool.query(`
            ALTER TABLE report_items
            DROP CONSTRAINT IF EXISTS report_items_category_check
        `)

        await pool.query(`
            ALTER TABLE report_items
            ADD CONSTRAINT report_items_category_check
            CHECK (category IN ('animal', 'person', 'items', 'other'))
        `)

        await pool.query(`
            DO $$
            BEGIN
                IF NOT EXISTS (
                    SELECT 1
                    FROM pg_constraint
                    WHERE conname = 'report_items_coordinates_check'
                ) THEN
                    ALTER TABLE report_items
                    ADD CONSTRAINT report_items_coordinates_check CHECK (
                        (latitude IS NULL AND longitude IS NULL) OR
                        (
                            latitude IS NOT NULL AND longitude IS NOT NULL AND
                            latitude BETWEEN -90 AND 90 AND longitude BETWEEN -180 AND 180
                        )
                    );
                END IF;
            END;
            $$
        `)

        console.log("Table created")
    }
    catch(err){
        console.error("Gagal menjalankan migrasi:", err.message)
        process.exitCode = 1
    }
    finally{
        await pool.end()
        await pg.end()
    }
}

migrate()