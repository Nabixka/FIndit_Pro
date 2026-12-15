import 'dotenv/config'
import bcrypt from 'bcrypt'
import { v7 as uuidv7 } from 'uuid'
import { pool } from './config.js'

const seedAdmin = async () => {
    const username = process.env.ADMIN_USERNAME?.trim().toLowerCase()
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
    const password = process.env.ADMIN_PASSWORD

    if (!username || !email || !password || password.trim().length < 8) {
        throw new Error('Set ADMIN_USERNAME and ADMIN_EMAIL, and provide an ADMIN_PASSWORD of at least 8 characters')
    }

    const passwordHash = await bcrypt.hash(password, 10)
    const client = await pool.connect()

    try {
        await client.query('BEGIN')
        const result = await client.query(`
            INSERT INTO users (uuid, username, email, password, role, is_active)
            VALUES ($1, $2, $3, $4, 'admin', TRUE)
            ON CONFLICT (email) DO UPDATE
            SET username = EXCLUDED.username,
                password = EXCLUDED.password,
                role = 'admin',
                is_active = TRUE
            RETURNING uuid, username, email, role
        `, [uuidv7(), username, email, passwordHash])
        await client.query('COMMIT')

        console.log(`Admin ready: ${result.rows[0].username} (${result.rows[0].email})`)
    } catch (error) {
        await client.query('ROLLBACK')
        throw error
    } finally {
        client.release()
    }
}

seedAdmin()
    .catch((error) => {
        console.error('Failed to seed admin:', error.message)
        process.exitCode = 1
    })
    .finally(() => pool.end())
