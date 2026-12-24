import { loginService, logoutService, refreshTokenService, registerService } from "../services/auth.service.js"

const registerController = async (req, res) => {
    try{
        const { username, email, password } = req.body

        // Validation is filled
        if(!username || !email || !password){
            return res.status(400).json({
                message: "Must be assigned"
            })
        }

        // Validation Password length
        if(password.trim().length < 8){
            return res.status(400).json({
                message: 'Password must be at least 8 characters'
            })
        }

        // Call Register Service
        const result = await registerService(username, email, password)

        // Set cookie
        res.cookie('refreshToken', result.refresh_token, {
            httpOnly: true,
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        // Return
        return res.json({
            message : "Success to register",
            token   : result.access_token
        })
    } 
    catch(err){
        if(err.code === "23505"){
            let message = "Email or username already registered"

            if(err.constraint?.includes('email')){
                message = "Email already registered"
            } 
            else if(err.constraint?.includes('username')){
                message = "Username already registered"
            }

            return res.status(409).json({
                message
            })
        }

        return res.status(500).json({
            message: "Internal Server Error",
            error  : err.message,
            stack  : err.stack
        })
    }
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
    loginController,
    logoutController,
    refreshTokenController
}