import express from 'express'
import cors from 'cors'
import jwt from 'jsonwebtoken'
import helmet from 'helmet'
import { v7 as uuidv7 } from 'uuid'
import { pool } from './db/config.js'
import cookieParser from 'cookie-parser'

const app           = express()
const port          = process.env.APP_PORT || 4000

app.set("trust_proxy", 1)
app.use(express.json())
app.use(helmet())
app.use(cookieParser())
app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true
}))

// Health
app.get('/health', async (req, res) => {
    try{
        await pool.query(`SELECT 1 FROM users`)
        return res.json({
            message: "Service Healthy"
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

app.listen(port, () => {
    console.log(`Application run in port ${port}`)
})