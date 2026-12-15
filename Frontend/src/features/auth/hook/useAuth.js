import { useDispatch } from "react-redux"
import { login, register, getMe, logout, resendVerificationEmail } from "../service/auth.api"
import { setUser, setLoading, setError } from "../auth.slice"
import { useCallback } from "react"

export function useAuth() {
    const dispatch = useDispatch()

    const handleRegister = useCallback(async ({ email, username, password }) => {
        try {
            dispatch(setLoading(true))
            dispatch(setError(null))
            return await register({ email, username, password })
        } catch (error) {
            dispatch(setError(error.response?.data?.message || "Registration failed"))
            return null
        } finally {
            dispatch(setLoading(false))
        }
    }, [dispatch])

    const handleLogin = useCallback(async ({ email, password }) => {
        try {
            dispatch(setLoading(true))
            dispatch(setError(null))
            const data = await login({ email, password })
            dispatch(setUser(data.user))
            return { success: true }
        } catch (err) {
            dispatch(setError(err.response?.data?.message || "Login failed"))
            return { code: err.response?.data?.code }
        } finally {
            dispatch(setLoading(false))
        }
    }, [dispatch])

    const handleGetMe = useCallback(async () => {
        try {
            dispatch(setLoading(true))
            dispatch(setError(null))
            const data = await getMe()
            dispatch(setUser(data.user))
        } catch (err) {
            dispatch(setUser(null))
            if (err.response?.status !== 401) {
                dispatch(setError(err.response?.data?.message || "Failed to fetch user data"))
            }
        } finally {
            dispatch(setLoading(false))
        }
    }, [dispatch])

    const handleLogout = useCallback(async () => {
        try {
            dispatch(setLoading(true))
            dispatch(setError(null))
            await logout()
            dispatch(setUser(null))
            return true
        } catch (err) {
            dispatch(setError(err.response?.data?.message || "Logout failed. Please try again."))
            return false
        } finally {
            dispatch(setLoading(false))
        }
    }, [dispatch])

    const handleResendVerification = useCallback(async (email) => {
        try {
            dispatch(setLoading(true))
            dispatch(setError(null))
            return await resendVerificationEmail(email)
        } catch (err) {
            dispatch(setError(err.response?.data?.message || "Unable to resend the verification email. Please try again."))
            return null
        } finally {
            dispatch(setLoading(false))
        }
    }, [dispatch])

    return {
        handleRegister,
        handleLogin,
        handleGetMe,
        handleLogout,
        handleResendVerification,
    }
}