import { loginService, logoutService, refreshTokenService, registerService } from "../services/auth.service.js"

const registerController = async (req, res) => {
    try {
        const { username, email, password } = req.body

        // Validation is filled
        if (!username || !email || !password) {
            return res.status(400).json({
                message: "Must be assigned"
            })
        }

        // Call Register Service
        const result = await registerService(username, email, password)

        if (!result.ok) {
            return res.status(result.status).json({
                message: result.message
            })
        }

        // Set cookie
        res.cookie('refreshToken', result.refresh_token, {
            httpOnly: true,
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        // Return
        return res.status(result.status).json({
            message : result.message,
            token   : result.access_token
        })
    } catch (err) {
        if (err.code === '23505') {
            let message = "Email or username already registered"

            if (err.constraint?.includes('email')) {
                message = "Email already registered"
            } else if (err.constraint?.includes('username')) {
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
    try {
        const { identifier, password } = req.body

        // Validation is filled
        if (!identifier || !password) {
            return res.status(400).json({
                message: "Must be assigned"
            })
        }

        // Call Login Service
        const result = await loginService(identifier, password)

        if (!result.ok) {
            return res.status(result.status).json({
                message: result.message
            })
        }

        // Set cookie
        res.cookie('refreshToken', result.refresh_token, {
            httpOnly: true,
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        // Return
        return res.status(result.status).json({
            message : result.message,
            token   : result.access_token
        })
    } catch (err) {
        return res.status(500).json({
            message: "Internal Server Error",
            error  : err.message,
            stack  : err.stack
        })
    }
}

const logoutController = async (req, res) => {
    try {
        const token = req.cookies?.refreshToken

        // Call Logout Service
        if (token) {
            await logoutService(token)
        }

        // Clear Cookie
        res.clearCookie('refreshToken', {
            httpOnly: true,
            sameSite: 'lax'
        })

        // Return
        return res.sendStatus(204)
    } catch (err) {
        return res.status(500).json({
            message: "Internal Server Error",
            error  : err.message,
            stack  : err.stack
        })
    }
}

const refreshTokenController = async (req, res) => {
    try {
        const token = req.cookies?.refreshToken

        // Validation token
        if (!token) {
            return res.status(401).json({
                message: "You're not login"
            })
        }

        // Call Refresh Token Service
        const result = await refreshTokenService(token)

        if (!result.ok) {
            return res.status(result.status).json({
                message: result.message
            })
        }

        // Set Cookie
        res.cookie('refreshToken', result.refresh_token, {
            httpOnly: true,
            sameSite: 'lax',
            maxAge  : 7 * 24 * 60 * 60 * 1000
        })

        // Return
        return res.status(result.status).json({
            message : result.message,
            token   : result.access_token
        })
    } catch (err) {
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