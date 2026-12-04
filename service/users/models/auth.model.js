import { decode } from 'jsonwebtoken'
import pool from '../db/config'

// Register Model
const registerModel = async (uuid, username, email, password) => {
    const client = await pool.connect()
    try{
        const register = await client.query(`
            INSERT INTO users (uuid, username, email, password) VALUES ($1, $2, $3, $4)`
            , [uuid, username, email, password])
        
        
    }
    catch(err){

    }
    finally{
        client.release()
    }
}

// Refresh Token Model
const refreshTokenModel = async (hashToken, user_uuid) => {
    const client = await pool.connect()
    try{
        await client.query("BEGIN")
        
        const lockRows = await client.query(`
            SELECT id, user_uuid, token_hash, expires_at, revoked_at FROM refresh_token WHERE token_hash = $1 AND user_uuid = $2 FOR UPDATE`
        , [hashToken, user_uuid])

        const rows = lockRows.rows[0]
        
        // Validation Exist
        if(!rows){
            await client.query("ROLLBACK")
            return res.status(403).json({ message: "Refresh token is unkown" })
        }

        // Validation is revoked
        if(rows.revoked_at){
            await client.query("ROLLBACK")
            return res.status(403).json({ message: "Refresh Token already revoked"})
        }

        // Validation expired
        if(new Date(rows.expires_at) <= new Date()){
            await client.query(`
                UPDATE refresh_token SET revoked_at = NOW() WHERE id = $1`
            , [rows.id])

            await client.query("COMMIT")
            return "token expired"
        }

        // Revoked Token
        await client.query(`
            UPDATE refresh_tokens SET revoked_at = NOW() WHERE id = $1`
        , [rows.id])

        // Generate new token
        const newToken = createToken({ 
            uuid: user_uuid, email: decoded.email, username: decoded.username 
        })
        const hashNewToken = hashToken(newToken.refresh_token)
        const expired = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

        await client.query(`
            INSERT INTO refresh_tokens (user_uuid, token_hash, expires_at) VALUES ($1, $2, $3)`
            , [user_uuid, hashNewToken, expired])

        await client.query("COMMIT")

        return {
            access_token  : newToken.access_token,
            refresh_token : newToken.refresh_token
        }
    }
    catch(err){
        try{
            await client.query("ROLLBACK")
        }
        catch(rollbackErr){ 
            console.log("Rollback Gagal: ", rollbackErr)
        }
    }
    finally{
        client.release()
    }
}

// Logout Model
const logoutModel = async (token) => {
    await pool.query(`
        UPDATE refresh_tokens SET revoked_at = NOW() WHERE token_hash = $1`
    , [token])
}

export { 
    registerModel,
    refreshTokenModel,
    logoutModel
}