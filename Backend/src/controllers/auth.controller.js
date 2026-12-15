import userModel from "../models/user.model.js"
import jwt from "jsonwebtoken"
import { sendEmail } from "../services/mail.service.js"

const frontendUrl = (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/$/, "")
const backendUrl = (process.env.BACKEND_URL || "http://localhost:3000").replace(/\/$/, "")

const isProduction = process.env.NODE_ENV === "production"

const authCookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/"
}

function createAuthToken(user) {
    return jwt.sign({
        id: user._id,
        username: user.username
    }, process.env.JWT_SECRET, { expiresIn: "7d" })
}

async function sendVerificationEmail(user) {
    const emailVerificationToken = jwt.sign({
        email: user.email,
        purpose: "email-verification"
    }, process.env.JWT_SECRET, { expiresIn: "1d" })

    await sendEmail({
        to: user.email,
        subject: "Verify your Perplexity account",
        html: `
            <p>Hi ${user.username},</p>
            <p>Thanks for creating a Perplexity account. Verify your email to continue:</p>
            <a href="${backendUrl}/api/auth/verify-email?token=${encodeURIComponent(emailVerificationToken)}">Verify email and continue</a>
        `,
    })
}

export async function register (req, res) {

    const { username, email, password } = req.body
    
    const isUserAlreadyExists = await userModel.findOne({
        $or: [ { email }, { username }]
    })

    if(isUserAlreadyExists) {
        return res.status(400).json({ 
            message: "User with this email or username already exists",
            success: false,
            err: "User already exists"
        })
    }

    const user = await userModel.create({ username, email, password })

    await sendVerificationEmail(user)

    res.status(201).json({
        message: "Verification email sent",
        success: true,
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })

}

export async function login (req, res) {
    const { email, password } = req.body
    console.log("Login attempt:", { email, password: password ? "***" : "missing" })

    const user = await userModel.findOne({ email })

    if(!user) {
        return res.status(400).json({
            message: "Invalid email or password",
            success: false,
            err: "User not found"
        })
    }

    const isPasswordMatch = await user.comparePassword(password)

    if(!isPasswordMatch) {
        return res.status(400).json({
            message: "Invalid email or password",
            success: false,
            err: "Incorrect password"
        })
    }

    if(!user.verified) {
        return res.status(400).json({
            message: "Email not verified",
            code: "EMAIL_NOT_VERIFIED",
            success: false,
            err: "Please verify your email before logging in"
        })
    }

    const token = createAuthToken(user)

    res.cookie("token", token, authCookieOptions)

    res.status(200).json({
        message: "Login successful",
        success: true,
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })
}

export async function verifyEmail ( req, res) {
    const { token } = req.query
    let decoded

    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET)
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            return res.redirect(`${frontendUrl}/login?verification=failed`)
        }
        throw error
    }

    if (!decoded.email) {
        return res.redirect(`${frontendUrl}/login?verification=failed`)
    }

    const user = await userModel.findOne({ email: decoded.email })

    if(!user) {
        return res.redirect(`${frontendUrl}/login?verification=failed`)
    }

    if (!user.verified) {
        user.verified = true
        await user.save()
    }

    res.cookie("token", createAuthToken(user), authCookieOptions)
    return res.redirect(frontendUrl)
}

export async function resendVerificationEmail(req, res) {
    const { email } = req.body
    const user = await userModel.findOne({ email: email?.trim().toLowerCase() })

    if (user && !user.verified) {
        await sendVerificationEmail(user)
    }

    res.status(200).json({
        message: "If an unverified account exists for that email, a verification link has been sent.",
        success: true
    })
}

export async function getMe (req, res) {

    const userId = req.user.id
    const user = await userModel.findById(userId).select("-password")

    if(!user) {
        return res.status(404).json({
            message: "User not found",
            success: false,
            err: "User not found"
        })
    }

    res.status(200).json({
        message: "User details fetched successfully",
        success: true,
        user
    })

}

export async function logout (req, res){
    res.clearCookie("token", authCookieOptions)

    res.status(200).json({
        message: "Logout successful"
    })
}