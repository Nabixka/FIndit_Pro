import { Router } from "express";
import { loginController, logoutController, refreshTokenController, registerController } from "../controller/auth.controller.js";

const router = Router()

// Register
router.post('/register', registerController)

// Login
router.post('/login', loginController)

// Logout
router.delete('/logout', logoutController)

// Refesh Token
router.post('/refresh-token', refreshTokenController)

export default router