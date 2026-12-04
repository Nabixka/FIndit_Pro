import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import 'dotenv/config'

const ACCESS_SECRET = process.env.ACCESS_SECRET || 'access'
const REFRESH_SECRET = process.env.REFRESH_SECRET || 'refresh'
export function createToken(payload){
    const accessToken  = jwt.sign(payload, ACCESS_SECRET, { expiresIn: '15m', algorithm: "HS256"})
    const refreshToken = jwt.sign(payload, REFRESH_SECRET, { expiresIn: '7d', algorithm: 'HS256'})
    
    return {
        access_token  : accessToken,
        refresh_token : refreshToken
    }
}

export function hashToken(token){
    return crypto.createHash('sha256').update(token).digest('hex')
}
