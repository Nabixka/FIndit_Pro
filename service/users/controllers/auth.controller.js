import { getUser, logout } from "../models/auth.model";
import { loginService, logoutService } from "../services/auth.service";
import jwt from 'jsonwebtoken'

const loginController = async (req, res) => {
    try{
        const { identifier, password } = req.body

        // Validation is filled
        if(!identifier || !password){
            return res.statu(400).json({ message: "Must be assigned" })
        }

        // Call loginServce
        const login = await loginService(identifier, password)

        // Set cookie
        res.cookie('refreshToken', login.refresh_token, {
            httpOnly: true,
            sameSite: 'lax',
             maxAge  : 7 * 24 * 60 * 60 * 1000
        })

        return res.json({
            message: "Success to login",
            token: login.access_token
        })
    }
    catch(err){
        return res.status(500).json({
            message: "Internal Server Error",
            error: err.message,
            stack: err.stack
        })
    }
}

const registerController = async (req, res) => {
    try{
        const { username, email, password} = req.body
        
        // Validation is filled
        if(!username || !email || !password){
            return res.status(400).json({ message: "Must be assigned" })
        }

        const register = //

        res.cookie('refreshToken', register.refresh_token, {
            httpOnly: true,
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        return res.status(201).json({
            message: "Success to create account",
            token: regiter.access_token
        })

    }
    catch(err){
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
}

const refreshTokenController = async (req, res) => {
    try{
        const refreshToken = req.cookies?.refreshToken
        if(!refreshToken){
            return res.status(401).json({ message: "You're not login"})
        }

        let decoded
        try{
            decoded = jwt.verify(refreshToken, process.env.REFRESH_SECRET)
        }
        catch(err){
            return res.status(403).json({
                message: err.name === "TokenExpiredError" 
                ? "Refresh Token Sudah kadaluwarsa" 
                : "Refresh token tidak valid"
            })
        }

        

        res.cookie('refreshToken', newToken.refresh_token, {
            httpOnly: true,
            sameSite: 'lax',
            maxAge  : 7 * 24 * 60 * 60 * 1000
        })

        return res.json({
            message: "Success to refresh token",
            token: newToken.access_token
        })
    }
    catch(err){
        return res.statu(500).json({
            message: "Internal Server Error",
            error: err.message,
            stack: err.stack
        })
    }
}

const logoutController = async (req, res) => {
    try{
        const token = req.cookies?.refreshToken
        if(token){
            await logoutService(token)
        }

        res.clearCookie('refreshToken', {
            httpOnly: true,
            sameSite: 'lax'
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
}

export {
    loginController,
    registerController,
    logoutController
}