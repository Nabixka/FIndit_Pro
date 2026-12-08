import jwt from 'jsonwebtoken'
import 'dotenv/config'

const ACCESS_SECRET = process.env.ACCESS_SECRET

export const verifyTokenMiddleWare = async (req, res, next) => {
    try{
        if(!ACCESS_SECRET){
            return res.status(500).json({
                message: "Server not setup ACCESS_SECRET yet"
            })
        }

        const authheader = req.headers.authorization

        // Validation have token and Start With Bearer
        if(!authheader || !authheader.startsWith('Bearer ')){
            return res.status(401).json({
                message: "Token not found or Wrong Format"
            })
        }

        const token   = authheader.split(' ')[1]
        const decoded = jwt.verify(token, ACCESS_SECRET)

        req.user = decoded

        return next()
    }
    catch(err){
        // Error Token Expired
        if(err.name === "TokenExpiredError"){
            return res.status(401).json({
                message: "Token expired"
            })
        }

        // Error Token Invalid
        if(err.name === "JsonWebTokenError"){
            return res.status(401).json({
                message: "Token invalid"
            })
        }

        // Basic Error
        return res.status(500).json({
            message: "Failed To Validate Token",
            error: err.message,
            stack: err.stack
        })
    }
}