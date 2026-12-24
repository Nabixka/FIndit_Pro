import { v7 as uuidv7 } from 'uuid'
import { registerModel, loginModel, logoutModel, refreshTokenModel } from '../models/auth.model.js'
import bcrypt from 'bcrypt'
import { getUserModel } from '../models/user.model.js'
import { hashToken } from '../models/token.model.js'

// Register Service
const registerService = async (username, email, password, role = 'member', issueTokens = true) => {
    const uuid               = uuidv7()
    const normalizedUsername = username.trim().toLowerCase()
    const normalizedEmail    = email.trim().toLowerCase()
    const hashPassword       = await bcrypt.hash(password, 10)

    const register = await registerModel(
        uuid,
        normalizedUsername,
        normalizedEmail,
        hashPassword,
        role,
        issueTokens
    )

    if(!issueTokens){
        return register
    }

    return {
        access_token  : register.access_token,
        refresh_token : register.refresh_token
    }
}

// Create a member only after its registration OTP has been verified
const registerVerifiedService = async (username, email, passwordHash, role = 'member') => {
    const uuid = uuidv7()
    const register = await registerModel(
        uuid,
        username,
        email,
        passwordHash,
        role,
        true
    )

    return {
        access_token: register.access_token,
        refresh_token: register.refresh_token
    }
}

// Login Service
const loginService = async (identifier, password) => {
    // Validation User Exist
    const user = await getUserModel(identifier)
    if(!user || user.length === 0){
        throw new Error("USER_NOT_EXISTS")
    } 
    if(!user.is_active){
        throw new Error("USER_DISABLED")
    }

    // Validation Password
    const isPassword = await bcrypt.compare(password, user.password)
    if(!isPassword){
        throw new Error("WRONG_PASSWORD")
    }

    const login = await loginModel(user.uuid, user.username, user.email, user.role)

    return {
        access_token  : login.access_token,
        refresh_token : login.refresh_token
    }
}

const logoutService = async (token) => {
    const hashRefreshToken = hashToken(token)
    await logoutModel(hashRefreshToken)
}

// Refresh Token Service
const refreshTokenService = async (token) => {

    // Call refreshTokenModel
    const newToken = await refreshTokenModel(token)

    if(newToken.error){
        throw new Error(newToken.error)
    }

    return {
        access_token  : newToken.access_token,
        refresh_token : newToken.refresh_token
    }
}

export {
    registerService,
    registerVerifiedService,
    loginService,
    logoutService,
    refreshTokenService
}