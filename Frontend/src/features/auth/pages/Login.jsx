import { useState } from "react"
import { Link, Navigate, useSearchParams } from "react-router"
import { useAuth } from "../hook/useAuth"
import { useSelector } from "react-redux"
import ThemeToggle from "../../theme/components/ThemeToggle"

const Login = () => {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [verificationRequired, setVerificationRequired] = useState(false)
    const [resendMessage, setResendMessage] = useState("")
    const [searchParams] = useSearchParams()
    const user = useSelector((state) => state.auth.user)
    const loading = useSelector((state) => state.auth.loading)
    const error = useSelector((state) => state.auth.error)
    const { handleLogin, handleResendVerification } = useAuth()

    const submitForm = async (event) => {
        event.preventDefault()
        setResendMessage("")
        const result = await handleLogin({ email, password })
        setVerificationRequired(result?.code === "EMAIL_NOT_VERIFIED")
    }

    const resendEmail = async () => {
        const result = await handleResendVerification(email)
        if (result) {
            setResendMessage(result.message)
            setVerificationRequired(false)
        }
    }

    if (!loading && user) {
        return <Navigate to="/" replace />
    }

    return (
        <main className="min-h-screen bg-zinc-50 text-zinc-900 transition-colors dark:bg-[#090b10] dark:text-zinc-100">
            <header className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
                <Link to="/login" className="flex items-center gap-3 font-semibold tracking-tight">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500 text-lg font-black text-zinc-950">P</span>
                    <span className="text-lg">Perplexity<span className="text-teal-600 dark:text-teal-400">.</span></span>
                </Link>
                <ThemeToggle />
            </header>

            <div className="mx-auto grid min-h-screen max-w-7xl items-center gap-12 px-5 pb-12 pt-24 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20 lg:px-12">
                <section className="hidden lg:block">
                    <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal-500/25 bg-teal-500/10 px-4 py-2 text-sm font-medium text-teal-800 dark:text-teal-300">
                        <span className="h-2 w-2 rounded-full bg-teal-500" />
                        Ask anything. Get answers that move with you.
                    </p>
                    <h1 className="max-w-xl text-5xl font-semibold leading-[1.08] tracking-tight xl:text-6xl">
                        Your next great idea starts with a question.
                    </h1>
                    <p className="mt-6 max-w-lg text-lg leading-8 text-zinc-600 dark:text-zinc-400">
                        Pick up where you left off, explore a new topic, and keep your conversations together.
                    </p>
                    <div className="mt-12 grid max-w-lg grid-cols-2 gap-3">
                        {["Research any topic", "Keep your chats", "Explore with sources", "Built for curiosity"].map((item) => (
                            <div key={item} className="rounded-2xl border border-zinc-200 bg-white/70 px-4 py-4 text-sm text-zinc-700 shadow-sm dark:border-white/10 dark:bg-white/3 dark:text-zinc-300">
                                <span className="mr-2 text-teal-500">✦</span>{item}
                            </div>
                        ))}
                    </div>
                </section>

                <section className="mx-auto w-full max-w-md">
                    <div className="mb-8 lg:hidden">
                        <p className="text-sm font-medium text-teal-700 dark:text-teal-300">Welcome back</p>
                        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Sign in to continue</h1>
                    </div>
                    <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xl shadow-zinc-200/60 sm:p-9 dark:border-white/10 dark:bg-white/4 dark:shadow-black/20">
                        <div className="hidden lg:block">
                            <p className="text-sm font-medium text-teal-700 dark:text-teal-300">Welcome back</p>
                            <h2 className="mt-2 text-3xl font-semibold tracking-tight">Sign in to your account</h2>
                            <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">Your conversations are waiting for you.</p>
                        </div>

                        <form onSubmit={submitForm} className="mt-2 space-y-5 lg:mt-8">
                            {error && <p role="alert" className="rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">{error}</p>}
                            {searchParams.get("verification") === "failed" && (
                                <p role="alert" className="rounded-xl border border-amber-500/25 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">
                                    That verification link is invalid or expired. Sign in and request a new one.
                                </p>
                            )}
                            {verificationRequired && (
                                <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-4 text-sm text-amber-900 dark:text-amber-200">
                                    <p>Please verify your email before signing in.</p>
                                    <button
                                        type="button"
                                        onClick={() => void resendEmail()}
                                        disabled={loading || !email}
                                        className="mt-3 font-semibold underline underline-offset-2 disabled:opacity-50"
                                    >
                                        {loading ? "Sending..." : "Resend verification email"}
                                    </button>
                                </div>
                            )}
                            {resendMessage && <p role="status" className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200">{resendMessage}</p>}
                            <div>
                                <label htmlFor="email" className="mb-2 block text-sm font-medium">Email address</label>
                                <input
                                    id="email"
                                    type="email"
                                    autoComplete="email"
                                    value={email}
                                    onChange={(event) => setEmail(event.target.value)}
                                    placeholder="you@example.com"
                                    required
                                    className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-4 py-3.5 text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/15 dark:border-white/10 dark:bg-black/20 dark:text-white dark:placeholder:text-zinc-500"
                                />
                            </div>
                            <div>
                                <div className="mb-2 flex items-center justify-between">
                                    <label htmlFor="password" className="block text-sm font-medium">Password</label>
                                </div>
                                <input
                                    id="password"
                                    type="password"
                                    autoComplete="current-password"
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                    placeholder="Enter your password"
                                    required
                                    className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-4 py-3.5 text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/15 dark:border-white/10 dark:bg-black/20 dark:text-white dark:placeholder:text-zinc-500"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-500 px-4 py-3.5 font-semibold text-zinc-950 shadow-lg shadow-teal-500/15 transition hover:-translate-y-0.5 hover:bg-teal-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-500/30 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-950/30 border-t-zinc-950" />}
                                {loading ? "Signing in..." : "Sign in"}
                            </button>
                        </form>

                        <p className="mt-6 text-center text-sm text-zinc-600 dark:text-zinc-400">
                            New here? <Link to="/register" className="font-semibold text-teal-700 hover:text-teal-600 dark:text-teal-300 dark:hover:text-teal-200">Create an account</Link>
                        </p>
                    </div>
                    <p className="mt-5 text-center text-xs text-zinc-500">By continuing, you agree to use this service responsibly.</p>
                </section>
            </div>
        </main>
    )
}

export default Login
