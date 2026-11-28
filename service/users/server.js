import express from 'express'
import cors from 'cors'
import jwt from 'jsonwebtoken'
import helmet from 'helmet'
import crypto from 'crypto'
import bcrypt from 'bcrypt'
import { v7 as uuidv7 } from 'uuid'
import { pool } from './db/config.js'
import cookieParser from 'cookie-parser'
import rateLimit, { ipKeyGenerator } from 'express-rate-limit'

const app           = express()
const port          = process.env.APP_PORT || 4000
const accessSecret  = process.env.ACCESS_SECRET || 'access'
const refreshSecret = process.env.REFRESH_SECRET || 'refresh'

app.set("trust_proxy", 1)
app.use(express.json())
app.use(helmet())
app.use(cookieParser())
app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true
}))

// Rate limit
const authLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { message: "Too Many Request"}
})
const loginLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { message: "Too Many Request"}
})

// Function Token
function createToken(data){
    const accessToken   = jwt.sign(data, accessSecret, { expiresIn: '15m', algorithm: 'HS256'})
    const refreshToken  = jwt.sign(data, refreshSecret, { expiresIn: '7d', algorithm: 'HS256'})

    return {
        access_token : accessToken, 
        refresh_token : refreshToken
    }
}
function hashToken(token){
    return crypto.createHash('sha256').update(token).digest('hex')
}   

// Function find user
async function getUser(identifier){
    const normalized = identifier.trim().toLowerCase()
    const user       = await pool.query(`
        SELECT * FROM users WHERE email = $1 OR LOWER(username) = $1 LIMIT 1`
        , [normalized])

    return user.rows[0]
}

// Health
app.get('/health', async (req, res) => {
    try{
        await pool.query(`SELECT 1 FROM users`)
        return res.json({
            message: "Service Users Healthy"
        })
    }
    catch(err){
        return res.status(500).json({
            message: "Internal Server Error",
            error: err.message,
            stack: err.stack
        })
    }
})

// Login
app.post('/auth/login', loginLimit, async (req, res) => {
    try{
        const { identifier, password} = req.body

        // Validation is filled
        if(!identifier || !password){
            return res.status(400).json({ message: "Fill must be assign" })
        }

        // Validation user exist
        const user = await getUser(identifier.trim().toLowerCase())
        if(!user || user.length === 0){
            return res.status(404).json({ message: "Account is not create" })
        }

        // Validation Password
        const isPassword = await bcrypt.compare(password, user.password)
        if(!isPassword){
            return res.status(401).json({ message: "Wrong Password" })
        }

        // Token
        const token = await createToken({ 
            uuid: user.uuid, email: user.email, username: user.username 
        })
        const hashRefresh = await hashToken(token.refresh_token)
        const expired = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) 
        await pool.query(`
            INSERT INTO refresh_tokens (user_uuid, token_hash, expires_at) VALUES ($1, $2, $3)`
            , [user.uuid, hashRefresh, expired])

        res.cookie('refreshToken', token.refresh_token, {
            httpOnly: true,
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 7 * 1000
        })

        return res.json({
            message: "Success to login",
            token: token.access_token
        })

    }
    catch(err){
        return res.status(500).json({
            message: "Internal Server Error",
            error: err.message,
            stack: err.stack
        })
    }
}) 

// Register
app.post('/auth/register', authLimit, async (req, res) => {
    const client = await pool.connect()

    try{
        const { email, password, username } = req.body

        // Validation is filled
        if(!email || !password || !username){
            return res.status(400).json({ message: "Fill must be assign" })
        }

        // Process Insert
        const uuid                  = uuidv7()
        const normalizedEmail       = email.trim().toLowerCase()
        const normalizedUsername    = username.trim().toLowerCase()
        const hashPassword          = await bcrypt.hash(password, 10)
        const token                 = await createToken({ 
            uuid: uuid, email: normalizedEmail, username: normalizedUsername
        })
        const hashRefresh           = await hashToken(token.refresh_token)
        const expires_at            = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

        // Transcation 
        await client.query("BEGIN")
            
        await client.query(`
            INSERT INTO users (uuid, email, username, password) VALUES ($1, $2, $3, $4)`, 
            [uuid, normalizedEmail, normalizedUsername, hashPassword])
        await client.query(`
            INSERT INTO refresh_tokens (user_uuid, token_hash, expires_at) VALUES ($1, $2, $3)`
            , [uuid, hashRefresh, expires_at])
                
        await client.query("COMMIT")

        res.cookie('refreshToken', token.refresh_token, {
            httpOnly: true,
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 7 * 1000
        })
        
        return res.json({
            message: "Success create account",
            token: token.access_token
        })

    }
    catch(err){
        try{
            await client.query("ROLLBACK")
        }
        catch(rollbackErr){ 
            console.log("Rollback Gagal: ", rollbackErr)
        }

        if (err.code === "23505") {
            let message = "Akun sudah terdaftar";
            if (err.constraint?.includes("email")) {
                message = "Email sudah terdaftar";
            } 
            else if (err.constraint?.includes("username")) {
                message = "Username sudah terdaftar";
            }
            return res.status(409).json({ message });
        }
        else{
            return res.status(500).json({
                message: "Internal Server Error",
                error: err.message,
                stack: err.stack
            })
        }
    }
    finally{
        client.release()
    }
})

// Refresh Token
app.post('/auth/refresh-token', authLimit, async (req, res) => {
    const client = await pool.connect()
    try{
        const refreshToken = req.cookies?.refreshToken
        if(!refreshToken){
            return res.status(401).json({ message: "You're not login"})
        }
        let decoded
        try {
          decoded = jwt.verify(refreshToken, refreshSecret)
        } catch (err) {
          return res.status(403).json({
            message: err.name === "TokenExpiredError"
              ? "Refresh token sudah kedaluwarsa"
              : "Refresh token tidak valid",
          })
        }

        const hashRefresh = hashToken(refreshToken)
        await client.query("BEGIN")

        const lockRows = await client.query(`
            SELECT id, user_uuid, token_hash, expires_at, revoked_at FROM refresh_tokens WHERE token_hash = $1 AND user_uuid = $2 FOR UPDATE`
            , [hashRefresh, decoded.uuid])

        const rows = lockRows.rows[0]

        // Validation exist
        if(!rows){
            await client.query("ROLLBACK")
            return res.status(403).json({ message: "Refresh token is unkown"})
        }

        // Validation is revoked
        if(rows.revoked_at){
            await client.query("ROLLBACK")
            return res.status(403).json({ message: "Refresh Token already revoked"})
        }

        // Validation expired
        if(new Date(rows.expires_at) <= new Date()){
            await client.query(`
                UPDATE refresh_tokens SET revoked_at = NOW() WHERE id = $1`
                , [rows.id])
            
            await client.query("COMMIT")
            return res.status(403).json({ message: "Token expired"})
        }

        // Revoked Token
        await client.query(`
            UPDATE refresh_tokens SET revoked_at = NOW() WHERE id = $1`, [rows.id])

        // Generate new token
        const newToken = createToken({ 
            uuid: decoded.uuid, email: decoded.email, username: decoded.username 
        })
        const hashNewToken = hashToken(newToken.refresh_token)
        const expired = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

        await client.query(`
            INSERT INTO refresh_tokens (user_uuid, token_hash, expires_at) VALUES ($1, $2, $3)`
            , [decoded.uuid, hashNewToken, expired])

        await client.query("COMMIT")

        res.cookie("refreshToken", newToken.refresh_token, {
            httpOnly: true,
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 7 * 1000
        })

        return res.json({
            message: "Success to refresh token",
            token: newToken.access_token
        })
        
    }
    catch(err){
        try{
            await client.query("ROLLBACK")
        }
        catch(rollbackErr){ 
            console.log("Rollback Gagal: ", rollbackErr)
        }

        return res.status(500).json({
            message: "Internal Server Error",
            error: err.message,
            stack: err.stack
        })
    }
    finally{
        client.release()
    }
})

// Logout
app.delete('/logout', async (req, res) => {
    try{
        const token = req.cookies.refreshToken
        if(token){
            const hashRefresh = hashToken(token)
            await pool.query(`
                UPDATE refresh_tokens SET revoked_at = NOW() WHERE token_hash = $1`
                ,[hashRefresh])
        }

        res.clearCookie('refreshToken', {
            httpOnly: true,
            sameSite: 'lax',
        })

        return res.sendStatus(204)
    }
    catch(err){
        return res.status(500).json({
            message: "Internal Server Error",
            error: err.message,
            stack: err.stack
        })
    }
})

app.listen(port, () => {
    console.log(`Application run in port ${port}`)
})