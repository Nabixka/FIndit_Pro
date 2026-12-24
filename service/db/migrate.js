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
                role       VARCHAR(20)   NOT NULL DEFAULT 'member'
                                      CHECK (role IN ('member', 'admin')),
                is_active  BOOLEAN       NOT NULL DEFAULT TRUE,
                created_at TIMESTAMPTZ   NOT NULL DEFAULT NOW()
            )
        `)

        await pool.query(`
            ALTER TABLE users
            ADD COLUMN IF NOT EXISTS role VARCHAR(20) NOT NULL DEFAULT 'member',
            ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE
        `)

        await pool.query(`
            DO $$
            BEGIN
                IF NOT EXISTS (
                    SELECT 1
                    FROM pg_constraint
                    WHERE conname = 'users_role_check'
                      AND conrelid = 'users'::regclass
                ) THEN
                    ALTER TABLE users
                    ADD CONSTRAINT users_role_check CHECK (role IN ('member', 'admin'));
                END IF;
            END;
            $$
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
            CREATE TABLE IF NOT EXISTS otp_registrations(
                email        VARCHAR(255) PRIMARY KEY,
                username     VARCHAR(100) NOT NULL,
                password_hash TEXT         NOT NULL,
                code_hash    TEXT          NOT NULL,
                expires_at   TIMESTAMPTZ   NOT NULL,
                attempts     INTEGER       NOT NULL DEFAULT 0,
                created_at   TIMESTAMPTZ   NOT NULL DEFAULT NOW()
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

        await pool.query(`
            CREATE TABLE IF NOT EXISTS match_notifications (
                uuid              UUID         PRIMARY KEY,
                recipient_uuid    UUID         NOT NULL REFERENCES users(uuid) ON DELETE CASCADE,
                lost_report_uuid  UUID         NOT NULL REFERENCES report_items(uuid) ON DELETE CASCADE,
                found_report_uuid UUID         NOT NULL REFERENCES report_items(uuid) ON DELETE CASCADE,
                sent_by           UUID         REFERENCES users(uuid) ON DELETE SET NULL,
                is_read           BOOLEAN      NOT NULL DEFAULT FALSE,
                created_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
                UNIQUE (recipient_uuid, lost_report_uuid, found_report_uuid)
            )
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