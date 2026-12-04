import { v7 as uuidv7 } from 'uuid'
import { registerModel, loginModel, logoutModel, refreshTokenModel } from '../models/auth.model.js'
import bcrypt from 'bcrypt'
import { getUserModel } from '../models/user.model.js'
import { hashToken } from '../models/token.model.js'
import jwt from 'jsonwebtoken'

// Register Service
const registerService = async (username, email, password) => {
    const uuid               = uuidv7()
    const normalizedUsername = username.trim().toLowerCase()
    const normalizedEmail    = email.trim().toLowerCase()
    const hashPassword       = await bcrypt.hash(password, 10)

    const register = await registerModel(uuid, normalizedUsername, normalizedEmail, hashPassword)

    return {
        ok            : true,
        status        : 201,
        message       : 'Success to create account',
        access_token  : register.access_token,
        refresh_token : register.refresh_token
    }
}

// Login Service
const loginService = async (identifier, password) => {
    // Validation User Exist
    const user = await getUserModel(identifier)
    if(!user || user.length === 0){
        return {
            ok      : false,
            status  : 404,
            message : "User doesn't exists"
        }
    } 

    // Validation Password
    const isPassword = await bcrypt.compare(password, user.password)
    if(!isPassword){
        return {
            ok      : false,
            status  : 400,
            message : "Wrong password"
        }
    }

    const login = await loginModel(user.uuid, user.username, user.email)

    return {
        ok            : true,
        status        : 200,
        message       : 'Success to login',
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
    let decoded
    try{
        decoded = jwt.verify(token, process.env.REFRESH_SECRET)
    } 
    catch(err){
        return {
            ok      : false,
            status  : 401,
            message : 'Invalid or expired refresh token'
        }
    }

    const hashRefreshToken = hashToken(token)
    const newToken = await refreshTokenModel(hashRefreshToken, decoded.uuid, decoded.username, decoded.email)

    if(typeof newToken === 'string'){
        return {
            ok      : false,
            status  : 401,
            message : newToken
        }
    }

    return {
        ok            : true,
        status        : 200,
        message       : 'Success Refresh Token',
        access_token  : newToken.access_token,
        refresh_token : newToken.refresh_token
    }
}

export {
    registerService,
    loginService,
    logoutService,
    refreshTokenService
}