import { Router } from "express";
import { loginController, logoutController, refreshTokenController, registerController } from "../controller/auth.controller.js";

const router = Router()

router.post('/register', registerController)
router.post('/login', loginController)
router.delete('/logout', logoutController)
router.post('/refresh-token', refreshTokenController)

export default router