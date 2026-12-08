import { pool } from "../db/config.js";
import { createToken, hashToken } from "./token.model.js";
import { getUserModel } from "./user.model.js";
import jwt from 'jsonwebtoken'

const registerModel = async (uuid, username, email, password) => {
    const client = await pool.connect()
    try{
        await client.query("BEGIN")

        // Insert User
        await client.query(`
            INSERT INTO users (uuid, username, email, password) VALUES ($1, $2, $3, $4)`
        , [uuid, username, email, password])

        const token            = createToken({ uuid: uuid, username: username, email: email })
        const hashRefreshToken = hashToken(token.refresh_token) 
        const expired          = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

        // Insert Token
        await client.query(`
            INSERT INTO refresh_token (user_uuid, token_hash, expires_at) VALUES ($1, $2, $3)`
        , [uuid, hashRefreshToken, expired])

        await client.query("COMMIT")

        return {
            access_token  : token.access_token,
            refresh_token : token.refresh_token
        }
    }
    catch(err){
        await client.query("ROLLBACK")
        throw err
    }
    finally{
        client.release()
    }
}

const loginModel = async (uuid, username, email) => {
    try{
        const token            = createToken({ uuid: uuid, username: username, email: email })
        const hashRefreshToken = hashToken(token.refresh_token) 
        const expired          = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

        // Insert Token
        await pool.query(`
            INSERT INTO refresh_token (user_uuid, token_hash, expires_at) VALUES ($1, $2, $3)`
        , [uuid, hashRefreshToken, expired])

        return {
            access_token  : token.access_token,
            refresh_token : token.refresh_token
        }
    }
    catch(err){
        throw err
    }
}

const logoutModel = async (token) => {
    try{
        await pool.query(`
            UPDATE refresh_token SET revoked_at = NOW() WHERE token_hash = $1`
        , [token])
    }
    catch(err){
        throw err
    }
}

const refreshTokenModel = async (token) => {
    const client = await pool.connect()
    try {
        await client.query("BEGIN")

        // Hash old Token
        const hashOldToken = hashToken(token)

        // Lock Rows
        const lockRows = await client.query(
            `SELECT id, user_uuid, token_hash, revoked_at, expires_at
             FROM refresh_token
             WHERE token_hash = $1
             FOR UPDATE`,
            [hashOldToken]
        )
        const rows = lockRows.rows[0];

        if (!rows) {
            await client.query("ROLLBACK")
            return { error: "REFRESH_TOKEN_IS_UNKNOWN" }
        }

        if (rows.revoked_at) {
            await client.query("ROLLBACK")
            return { error: "REFRESH_TOKEN_REVOKED" }
        }

        // Verify Token
        let decoded;
        try {
            decoded = jwt.verify(token, process.env.REFRESH_SECRET);
        } catch (err) {
            if (err.name === "TokenExpiredError") {
                await client.query(
                    `UPDATE refresh_token SET revoked_at = NOW() WHERE id = $1`,
                    [rows.id]
                )
                await client.query("COMMIT")
                return { error: "REFRESH_TOKEN_EXPIRED" }
            }

            await client.query("ROLLBACK")
            return { error: "REFRESH_TOKEN_INVALID" }
        }

        // Revoked old and generate new
        await client.query(
            `UPDATE refresh_token SET revoked_at = NOW() WHERE id = $1`,
            [rows.id]
        )

        const userUuid = decoded.uuid ?? decoded.user_uuid ?? rows.user_uuid;
        const newToken = createToken({
            uuid: userUuid,
            username: decoded.username,
            email: decoded.email,
        })
        const hashRefreshToken = hashToken(newToken.refresh_token)
        const expired = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

        await client.query(
            `INSERT INTO refresh_token (user_uuid, token_hash, expires_at)
             VALUES ($1, $2, $3)`,
            [userUuid, hashRefreshToken, expired]
        )

        await client.query("COMMIT")

        return {
            access_token: newToken.access_token,
            refresh_token: newToken.refresh_token,
        }
    } catch (err) {
        await client.query("ROLLBACK")
        throw err
    } finally {
        client.release()
    }
}

export {
    registerModel,
    loginModel,
    logoutModel,
    refreshTokenModel
}