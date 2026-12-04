import { logoutModel, registerModel } from "../models/auth.model";
import { generateTokenModel } from "../models/token.model";
import { getUserModel } from "../models/user.model";
import { v7 as uuidv7 } from 'uuid'
import { , hashToken } from "../utils/token";
import bcrypt from 'bcrypt'

const loginService = async (identifier, password) => {
    // Validation User Exist
    const user = await getUserModel(identifier)
    if(!user || user.length === 0){
        return false
    }

    // Validation Password
    const isPassword = bcrypt.compare(password, user.password)
    if(!isPassword){
        return
    }

    // Process Token
    const generateTokenPayload = {
        uuid        : user.uuid,
        email       : user.email,
        username    : user.username
    }
    const token = await generateTokenModel(generateTokenPayload)

    return {
        access_token  : token.access_token,
        refresh_token : token.refresh_token
    }
}

const registerService = async (username, email, password) => {
    // Proccess insert user
    const normalizedUsername = username.trim().toLowerCase()
    const normalizedEmail    = email.trim().toLowerCase() 
    const hashPassword       = bcrypt.hash(password, 10)
    const uuid               = uuidv7()
    await registerModel(uuid, normalizedUsername, normalizedEmail, hashPassword)

    // Process Token
    const generateTokenPayload = {
        uuid        : user.uuid,
        email       : user.email,
        username    : user.username
    }
    const token = await generateTokenModel(generateTokenPayload)

    return {
        access_token  : token.access_token,
        refresh_token : token.refresh_token
    }
}

const logoutService = async (token) => {
    const refreshToken = await hashToken(token)
    const logout = await logoutModel(refreshToken)

    return true
}

export {
    loginService,
    registerService,
    logoutService
}