import { Router } from "express"
import { register, login, getMe, verifyEmail, resendVerificationEmail, logout } from "../controllers/auth.controller.js"
import { registerValidator, loginValidator } from "../validators/auth.validator.js"
import { authUser } from "../middleware/auth.middleware.js"

const authRouter = Router()

authRouter.post("/register", registerValidator, register)

authRouter.post("/login", loginValidator, login)

authRouter.get("/verify-email", verifyEmail)

authRouter.post("/resend-verification", resendVerificationEmail)

authRouter.get("/get-me", authUser, getMe)

authRouter.post("/logout", logout)

export default authRouter