import bcrypt from 'bcrypt'
import { loginService, logoutService, refreshTokenService, registerVerifiedService } from "../services/auth.service.js"
import { getRegistrationConflictModel } from "../models/user.model.js"
import { consumeRegistrationOtpService, requestRegistrationOtpService, verifyRegistrationOtpService } from "../services/otp.service.js"

const requestRegistrationOtpController = async (req, res) => {
    try{
        const { username, email, password } = req.body
        if(!username || !email || !password){
            return res.status(400).json({ 
                message: "Must be assigned" 
            })
        }
        if(password.trim().length < 8){
            return res.status(400).json({ 
                message: "Password must be at least 8 characters" 
            })
        }

        const normalizedUsername = username.trim().toLowerCase()
        const normalizedEmail = email.trim().toLowerCase()
        const conflict = await getRegistrationConflictModel(normalizedUsername, normalizedEmail)
        if(conflict){
            return res.status(409).json({
                message: conflict.email === normalizedEmail
                    ? "Email already registered"
                    : "Username already registered"
            })
        }

        const passwordHash = await bcrypt.hash(password, 10)
        await requestRegistrationOtpService({
            username: normalizedUsername,
            email: normalizedEmail,
            passwordHash
        })

        return res.json({
            message: "Verification code sent to email",
            data: { email: normalizedEmail }
        })
    }
    catch(err){
        if(err.message === 'SMTP_NOT_CONFIGURED'){
            return res.status(503).json({ message: "Email service is not configured" })
        }
        return res.status(500).json({ message: "Internal Server Error", error: err.message })
    }
}

const verifyRegistrationOtpController = async (req, res) => {
    try{
        const { email, code } = req.body
        if(!email || !/^\d{6}$/.test(String(code || ''))){
            return res.status(400).json({ 
                message: "Email and 6-digit code are required" 
            })
        }

        const pending = await verifyRegistrationOtpService(email.trim().toLowerCase(), String(code))
        const result = await registerVerifiedService(
            pending.username,
            pending.email,
            pending.password_hash
        )
        await consumeRegistrationOtpService(pending.email)

        res.cookie('refreshToken', result.refresh_token, {
            httpOnly: true,
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        return res.json({
            message: "Success to register",
            token: result.access_token
        })
    }
    catch(err){
        if(err.message === 'OTP_NOT_FOUND'){
            return res.status(404).json({ 
                message: "Verification request not found" 
            })
        }
        if(err.message === 'OTP_EXPIRED'){
            return res.status(400).json({ 
                message: "Verification code expired" 
            })
        }
        if(err.message === 'OTP_TOO_MANY_ATTEMPTS'){
            return res.status(429).json({ 
                message: "Too many invalid verification attempts" 
            })
        }
        if(err.message === 'OTP_INVALID'){
            return res.status(400).json({ 
                message: "Invalid verification code" 
            })
        }
        if(err.code === '23505'){
            return res.status(409).json({ 
                message: "Email or username already registered" 
            })
        }

        return res.status(500).json({ message: 
            "Internal Server Error", error: err.message 
        })
    }
}

const registerController = async (req, res) => {
    return res.status(400).json({
        message: "Email verification is required. Use /auth/register/request-otp first."
    })
}

const loginController = async (req, res) => {
    try{
        const { identifier, password } = req.body

        // Validation is filled
        if(!identifier || !password){
            return res.status(400).json({
                message: "Must be assigned"
            })
        }

        // Call Login Service
        const result = await loginService(identifier, password)

        // Set cookie
        res.cookie('refreshToken', result.refresh_token, {
            httpOnly: true,
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        // Return
        return res.json({
            message : "Success to login",
            token   : result.access_token
        })

    } 
    catch(err){
        if(err.message === "USER_NOT_EXISTS"){
            return res.status(404).json({
                message: "User doesn't exists"
            })
        }
        else if(err.message === "WRONG_PASSWORD"){
            return res.status(400).json({
                message: "Wrong Password"
            })
        }
        else if(err.message === "USER_DISABLED"){
            return res.status(403).json({
                message: "This account is disabled"
            })
        }

        return res.status(500).json({
            message: "Internal Server Error",
            error  : err.message,
            stack  : err.stack
        })
    }
}

const logoutController = async (req, res) => {
    try{
        const token = req.cookies?.refreshToken

        // Call Logout Service
        if(token){
            await logoutService(token)
        }

        // Clear Cookie
        res.clearCookie('refreshToken', {
            httpOnly: true,
            sameSite: 'lax'
        })

        // Return
        return res.sendStatus(204)

    }
    catch(err){
        return res.status(500).json({
            message: "Internal Server Error",
            error  : err.message,
            stack  : err.stack
        })
    }
}

const refreshTokenController = async (req, res) => {
    try{
        const token = req.cookies?.refreshToken

        // Validation token
        if(!token){
            return res.status(401).json({
                message: "You're not login"
            })
        }

        // Call Refresh Token Service
        const result = await refreshTokenService(token)

        // Set Cookie
        res.cookie('refreshToken', result.refresh_token, {
            httpOnly: true,
            sameSite: 'lax',
            maxAge  : 7 * 24 * 60 * 60 * 1000
        })

        // Return
        return res.json({
            message : "Success to refresh token",
            token   : result.access_token
        })

    } 
    catch(err){
        if(err.message === "REFRESH_TOKEN_IS_UNKNOWN"){
            return res.status(401).json({
                message: "Refresh token is unknown"
            })
        }
        else if(err.message === "REFRESH_TOKEN_REVOKED"){
            return res.status(401).json({
                message: "Token already revoked"
            })
        }
        else if(err.message === "REFRESH_TOKEN_EXPIRED"){
            return res.status(401).json({
                message: "Token expired"
            })
        }
        else if(err.message === "REFRESH_TOKEN_INVALID"){
            return res.status(401).json({
                message: "Token invalid"
            })
        }
        else if(err.message === "USER_DISABLED"){
            return res.status(401).json({
                message: "This account is disabled"
            })
        }


        return res.status(500).json({
            message: "Internal Server Error",
            error  : err.message,
            stack  : err.stack
        })
    }
}

// Export
export {
    registerController,
    requestRegistrationOtpController,
    verifyRegistrationOtpController,
    loginController,
    logoutController,
    refreshTokenController
}