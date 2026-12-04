const accessSecret  = process.env.ACCESS_SECRET || ''
const refreshSecret = process.env.REFRESH_SECRET || '' 

// Function Token
export function createToken(data){
    const accessToken   = jwt.sign(data, accessSecret, { expiresIn: '15m', algorithm: 'HS256'})
    const refreshToken  = jwt.sign(data, refreshSecret, { expiresIn: '7d', algorithm: 'HS256'})

    return {
        access_token : accessToken, 
        refresh_token : refreshToken
    }
}

export function hashToken(token){
    return crypto.createHash('sha256').update(token).digest('hex')
}   