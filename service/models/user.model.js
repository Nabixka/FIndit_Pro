import { pool } from "../db/config.js";

const getUserModel = async (identifier) => {
    const user = await pool.query(`
        SELECT * FROM users WHERE username = $1 OR email = $1`
        , [identifier])

    return user.rows[0]
}

const getUserByUuidModel = async (uuid) => {
    const user = await pool.query(`
        SELECT uuid, username, email, role, is_active
        FROM users
        WHERE uuid = $1
    `, [uuid])

    return user.rows[0]
}

const getRegistrationConflictModel = async (username, email) => {
    const user = await pool.query(`
        SELECT uuid, username, email
        FROM users
        WHERE username = $1 OR email = $2
        LIMIT 1
    `, [username, email])

    return user.rows[0]
}

export {
    getUserModel,
    getUserByUuidModel,
    getRegistrationConflictModel
}