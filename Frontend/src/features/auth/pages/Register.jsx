import { useState } from "react"
import { Link, Navigate, useNavigate } from "react-router"
import { useSelector } from "react-redux"
import { useAuth } from "../hook/useAuth"
import ThemeToggle from "../../theme/components/ThemeToggle"

const Register = () => {
    const [username, setUsername] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const navigate = useNavigate()
    const user = useSelector((state) => state.auth.user)
    const loading = useSelector((state) => state.auth.loading)
    const error = useSelector((state) => state.auth.error)
    const { handleRegister } = useAuth()

    const submitForm = async (event) => {
        event.preventDefault()
        const result = await handleRegister({ username, email, password })
        if (result) {
            navigate(`/check-email?email=${encodeURIComponent(email)}`)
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
                        A little curiosity goes a long way.
                    </p>
                    <h1 className="max-w-xl text-5xl font-semibold leading-[1.08] tracking-tight xl:text-6xl">
                        Make space for better questions.
                    </h1>
                    <p className="mt-6 max-w-lg text-lg leading-8 text-zinc-600 dark:text-zinc-400">
                        Create your account to save conversations and explore ideas at your own pace.
                    </p>
                    <div className="mt-12 rounded-3xl border border-zinc-200 bg-white/70 p-6 shadow-sm dark:border-white/10 dark:bg-white/3">
                        <p className="text-lg leading-8 text-zinc-700 dark:text-zinc-300">“The important thing is not to stop questioning. Curiosity has its own reason for existing.”</p>
                        <p className="mt-4 text-sm font-medium text-zinc-500">— A reminder to stay curious</p>
                    </div>
                </section>

                <section className="mx-auto w-full max-w-md">
                    <div className="mb-8 lg:hidden">
                        <p className="text-sm font-medium text-teal-700 dark:text-teal-300">Get started</p>
                        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Create your account</h1>
                    </div>
                    <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xl shadow-zinc-200/60 sm:p-9 dark:border-white/10 dark:bg-white/4 dark:shadow-black/20">
                        <div className="hidden lg:block">
                            <p className="text-sm font-medium text-teal-700 dark:text-teal-300">Get started</p>
                            <h2 className="mt-2 text-3xl font-semibold tracking-tight">Create your account</h2>
                            <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">It only takes a moment to get started.</p>
                        </div>

                        <form onSubmit={submitForm} className="mt-2 space-y-5 lg:mt-8">
                            {error && <p role="alert" className="rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">{error}</p>}
                            <div>
                                <label htmlFor="username" className="mb-2 block text-sm font-medium">Username</label>
                                <input
                                    id="username"
                                    type="text"
                                    autoComplete="username"
                                    value={username}
                                    onChange={(event) => setUsername(event.target.value)}
                                    placeholder="Choose a username"
                                    required
                                    className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-4 py-3.5 text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/15 dark:border-white/10 dark:bg-black/20 dark:text-white dark:placeholder:text-zinc-500"
                                />
                            </div>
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
                                <label htmlFor="password" className="mb-2 block text-sm font-medium">Password</label>
                                <input
                                    id="password"
                                    type="password"
                                    autoComplete="new-password"
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                    placeholder="At least 6 characters"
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
                                {loading ? "Creating account..." : "Create account"}
                            </button>
                        </form>

                        <p className="mt-6 text-center text-sm text-zinc-600 dark:text-zinc-400">
                            Already have an account? <Link to="/login" className="font-semibold text-teal-700 hover:text-teal-600 dark:text-teal-300 dark:hover:text-teal-200">Sign in</Link>
                        </p>
                    </div>
                </section>
            </div>
        </main>
    )
}

export default Register
