const getUserModel = async (identifier) => {
    const normalized = identifier.trim().toLowerCase()
    const user       = await pool.query(`
        SELECT * FROM users WHERE email = $1 OR LOWER(username) = $1 LIMIT 1`
        , [normalized])

    return user.rows[0]
}

export {
    getUserModel
}