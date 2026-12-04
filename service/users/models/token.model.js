export const insertToken = async (userUuid, hashRefresh, expiredTime) => {
    await pool.query(`
        INSERT INTO refresh_tokens (user_uuid, token_hash, expires_at) VALUES ($1, $2, $3)`
    , [userUuid, hashRefresh, expiredTime])
}

export const generateTokenModel = async (uuid, email, username) => {
    const payload = {
        uuid    : uuid,
        email    : email,
        username : username
    }

    const token = await createToken(payload)
    const hashRefresh = await hashToken(token.refresh_token)
    const expired = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    insertToken(uuid, hashRefresh, expired)

    return {
        access_token  : token.access_token,
        refresh_token : token.hashRefresh
    }
}