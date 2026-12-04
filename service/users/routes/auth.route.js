import express from 'express'
import rateLimit from 'express-rate-limit'
import { loginController, logoutController, registerController } from '../controllers/auth.controller'


const route = express()

// Rate limit
const authLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { message: "Too Many Request"}
})
const loginLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { message: "Too Many Request"}
})

route.post('/login', loginLimit, loginController)
route.post('/register', registerController)
route.delete('/logout', logoutController)

export default route