import { useState } from "react"
import { Link, useSearchParams } from "react-router"
import { useSelector } from "react-redux"
import ThemeToggle from "../../theme/components/ThemeToggle"
import { useAuth } from "../hook/useAuth"

export default function CheckEmail() {
    const [searchParams] = useSearchParams()
    const email = searchParams.get("email") || ""
    const [message, setMessage] = useState("")
    const { handleResendVerification } = useAuth()
    const loading = useSelector((state) => state.auth.loading)
    const error = useSelector((state) => state.auth.error)

    const resend = async () => {
        setMessage("")
        const result = await handleResendVerification(email)
        if (result) setMessage(result.message)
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

            <section className="mx-auto flex min-h-screen max-w-xl items-center px-5 py-24">
                <div className="w-full rounded-3xl border border-zinc-200 bg-white p-7 text-center shadow-xl shadow-zinc-200/60 sm:p-10 dark:border-white/10 dark:bg-white/4 dark:shadow-black/20">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-500/10 text-teal-700 dark:text-teal-300">
                        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-8 w-8">
                            <path d="M3 6.5 12 13l9-6.5M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </div>
                    <p className="mt-6 text-sm font-semibold text-teal-700 dark:text-teal-300">One last step</p>
                    <h1 className="mt-2 text-3xl font-semibold tracking-tight">Check your inbox</h1>
                    <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                        We sent a verification link{email ? <> to <span className="font-medium text-zinc-900 dark:text-zinc-200">{email}</span></> : ""}. Open the email and click <span className="font-medium">Verify email and continue</span>. You’ll be taken to your dashboard automatically.
                    </p>

                    {error && <p role="alert" className="mt-5 rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-left text-sm text-red-700 dark:text-red-300">{error}</p>}
                    {message && <p role="status" className="mt-5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-left text-sm text-emerald-800 dark:text-emerald-200">{message}</p>}

                    <div className="mt-7 flex flex-col gap-3">
                        <button
                            type="button"
                            onClick={() => void resend()}
                            disabled={loading || !email}
                            className="w-full rounded-xl border border-zinc-300 px-4 py-3 font-semibold transition hover:border-teal-500 hover:bg-teal-500/5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/15 dark:hover:border-teal-500"
                        >
                            {loading ? "Sending..." : "Resend verification email"}
                        </button>
                        <Link to="/login" className="rounded-xl bg-teal-500 px-4 py-3 font-semibold text-zinc-950 transition hover:bg-teal-400">
                            Back to sign in
                        </Link>
                    </div>
                    <p className="mt-5 text-xs text-zinc-500">If you don’t see it, check your spam or junk folder.</p>
                </div>
            </section>
        </main>
    )
}
