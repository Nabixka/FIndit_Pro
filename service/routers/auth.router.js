import { Router } from "express";
import { loginController, logoutController, refreshTokenController, registerController, requestRegistrationOtpController, verifyRegistrationOtpController } from "../controller/auth.controller.js";
import { authDeviceLimiter } from "../middlewares/rate-limit.middleware.js";

const router = Router()

// Register
router.post('/register/request-otp', authDeviceLimiter, requestRegistrationOtpController)
router.post('/register/verify', authDeviceLimiter, verifyRegistrationOtpController)
router.post('/register', authDeviceLimiter, registerController)

// Login
router.post('/login', authDeviceLimiter, loginController)

// Logout
router.delete('/logout', authDeviceLimiter, logoutController)

// Refesh Token
router.post('/refresh-token', authDeviceLimiter, refreshTokenController)

export default router