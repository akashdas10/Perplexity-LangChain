import { useEffect, useState } from "react"
import ReactMarkdown from "react-markdown"
import { useSelector, useDispatch } from "react-redux"
import { useChat } from "../hook/useChat"
import remarkGfm from "remark-gfm"
import { setCurrentChatId, setError } from "../chat.slice"
import ThemeToggle from "../../theme/components/ThemeToggle"
import { initializeSocketConnection } from "../service/chat.socket"
import { useAuth } from "../../auth/hook/useAuth"

const Dashboard = () => {
    const { handleGetChats, handleOpenChat, handleSendMessage } = useChat()
    const { handleLogout } = useAuth()
    const dispatch = useDispatch()
    const [chatInput, setChatInput] = useState("")
    const [menuOpen, setMenuOpen] = useState(false)
    const chats = useSelector((state) => state.chat.chats)
    const currentChatId = useSelector((state) => state.chat.currentChatId)
    const isLoading = useSelector((state) => state.chat.isLoading)
    const error = useSelector((state) => state.chat.error)
    const authError = useSelector((state) => state.auth.error)
    const authLoading = useSelector((state) => state.auth.loading)
    const user = useSelector((state) => state.auth.user)
    const chatList = Object.values(chats)
    const currentChat = chats[currentChatId]

    useEffect(() => {
        initializeSocketConnection()
        void handleGetChats()
    }, [handleGetChats])

    const handleSubmitMessage = async (event) => {
        event.preventDefault()
        const trimmedMessage = chatInput.trim()
        if (!trimmedMessage || isLoading) return

        dispatch(setError(null))
        setChatInput("")
        const success = await handleSendMessage({ message: trimmedMessage, chatId: currentChatId })
        if (!success) setChatInput(trimmedMessage)
    }

    const openChat = async (chatId) => {
        await handleOpenChat(chatId, chats)
        setMenuOpen(false)
    }

    const startNewChat = () => {
        dispatch(setCurrentChatId(null))
        dispatch(setError(null))
        setMenuOpen(false)
    }

    const sidebar = (
        <div className="flex h-full flex-col">
            <div className="flex items-center justify-between gap-3 px-2 pb-6">
                <a href="/" className="flex items-center gap-3 font-semibold tracking-tight">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500 text-lg font-black text-zinc-950">P</span>
                    <span className="text-lg">Perplexity<span className="text-teal-600 dark:text-teal-400">.</span></span>
                </a>
                <button
                    type="button"
                    onClick={() => setMenuOpen(false)}
                    aria-label="Close navigation"
                    className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 md:hidden dark:text-zinc-400 dark:hover:bg-white/10"
                >
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5"><path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
                </button>
            </div>

            <button
                type="button"
                onClick={startNewChat}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-500 px-4 py-3 font-semibold text-zinc-950 transition hover:bg-teal-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-500/25"
            >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
                New chat
            </button>

            <div className="mt-7 flex-1 overflow-y-auto">
                <p className="mb-3 px-2 text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">Your library</p>
                {chatList.length === 0 ? (
                    <p className="px-2 py-3 text-sm text-zinc-500 dark:text-zinc-400">Your conversations will appear here.</p>
                ) : (
                    <nav aria-label="Saved chats" className="space-y-1">
                        {chatList.map((savedChat) => (
                            <button
                                key={savedChat.id}
                                onClick={() => void openChat(savedChat.id)}
                                type="button"
                                aria-current={currentChatId === savedChat.id ? "page" : undefined}
                                className={`group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${currentChatId === savedChat.id
                                    ? "bg-teal-500/10 font-medium text-teal-800 dark:text-teal-200"
                                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-white/5 dark:hover:text-white"
                                    }`}
                            >
                                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-4.5 w-4.5 shrink-0 opacity-70"><path d="M7 18.5c-1.8 0-3-1.2-3-3v-8c0-1.8 1.2-3 3-3h10c1.8 0 3 1.2 3 3v8c0 1.8-1.2 3-3 3H7Zm0 0v2l3-2" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
                                <span className="truncate">{savedChat.title}</span>
                            </button>
                        ))}
                    </nav>
                )}
            </div>

            <div className="mt-4 flex items-center gap-3 border-t border-zinc-200 px-2 pt-4 dark:border-white/10">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-500/15 text-sm font-semibold text-teal-800 dark:text-teal-200">
                    {user?.username?.charAt(0)?.toUpperCase() || "U"}
                </div>
                <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{user?.username || "Your account"}</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">Personal workspace</p>
                </div>
                <button
                    type="button"
                    onClick={() => void handleLogout()}
                    disabled={authLoading}
                    aria-label="Log out"
                    title="Log out"
                    className="ml-auto inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-zinc-500 transition hover:bg-red-500/10 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:cursor-not-allowed disabled:opacity-50 dark:text-zinc-400 dark:hover:text-red-300"
                >
                    {authLoading ? (
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current/30 border-t-current" />
                    ) : (
                        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                            <path d="M10 17l5-5-5-5m5 5H3m9-9h5a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    )}
                </button>
            </div>
            {authError && <p role="alert" className="mt-3 rounded-xl bg-red-500/10 px-3 py-2 text-xs text-red-700 dark:text-red-300">{authError}</p>}
        </div>
    )

    return (
        <main className="flex h-dvh min-h-120 overflow-hidden bg-zinc-50 text-zinc-900 transition-colors dark:bg-[#090b10] dark:text-zinc-100">
            {menuOpen && (
                <button
                    type="button"
                    aria-label="Close navigation menu"
                    onClick={() => setMenuOpen(false)}
                    className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm md:hidden"
                />
            )}
            <aside className={`fixed inset-y-0 left-0 z-40 w-[min(84vw,320px)] border-r border-zinc-200 bg-white p-4 transition-transform duration-200 md:static md:z-auto md:w-72 md:translate-x-0 md:p-5 dark:border-white/10 dark:bg-[#0d1017] ${menuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}>
                {sidebar}
            </aside>

            <section className="flex min-w-0 flex-1 flex-col">
                <header className="flex h-18 shrink-0 items-center justify-between border-b border-zinc-200 px-4 sm:px-6 dark:border-white/10">
                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMenuOpen(true)}
                            aria-label="Open navigation menu"
                            aria-expanded={menuOpen}
                            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 transition hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 md:hidden dark:border-white/10 dark:bg-white/5 dark:text-zinc-100 dark:hover:bg-white/10"
                        >
                            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5"><path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
                        </button>
                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">{currentChat?.title || "New conversation"}</p>
                            <p className="hidden text-xs text-zinc-500 sm:block dark:text-zinc-400">Search, explore, and follow your curiosity</p>
                        </div>
                    </div>
                    <ThemeToggle />
                </header>

                <div className="flex min-h-0 flex-1 flex-col">
                    <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 md:px-8">
                        <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col">
                            {error && (
                                <div role="alert" className="mb-5 flex items-start justify-between gap-4 rounded-2xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
                                    <span>{error}</span>
                                    <button type="button" onClick={() => dispatch(setError(null))} aria-label="Dismiss error" className="shrink-0 rounded px-1 hover:bg-red-500/10">×</button>
                                </div>
                            )}

                            {currentChat?.messages?.length ? (
                                <div className="space-y-7 pb-8">
                                    {currentChat.messages.map((message, index) => (
                                        <div
                                            key={message.id || `${message.role}-${index}`}
                                            className={`flex w-full ${message.role === "user" ? "justify-end" : "justify-start"}`}
                                        >
                                            <div className={`max-w-[95%] wrap-break-word text-[15px] leading-7 sm:max-w-[88%] ${message.role === "user"
                                                ? "rounded-2xl rounded-br-md bg-teal-500 px-4 py-3.5 text-zinc-950 sm:px-5"
                                                : "text-zinc-800 dark:text-zinc-200"
                                                }`}>
                                                {message.role === "user" ? (
                                                    <p className="whitespace-pre-wrap">{message.content}</p>
                                                ) : (
                                                    <ReactMarkdown
                                                        components={{
                                                            p: ({ children }) => <p className="mb-3 last:mb-0">{children}</p>,
                                                            ul: ({ children }) => <ul className="mb-3 list-disc space-y-1 pl-5">{children}</ul>,
                                                            ol: ({ children }) => <ol className="mb-3 list-decimal space-y-1 pl-5">{children}</ol>,
                                                            code: ({ children }) => <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-[0.9em] dark:bg-white/10">{children}</code>,
                                                            pre: ({ children }) => <pre className="mb-3 overflow-x-auto rounded-xl bg-zinc-100 p-4 dark:bg-black/30">{children}</pre>,
                                                            a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer" className="break-all font-medium text-teal-700 underline decoration-teal-500/50 underline-offset-2 hover:text-teal-600 dark:text-teal-300 dark:hover:text-teal-200">{children}</a>,
                                                            h1: ({ children }) => <h1 className="mb-3 mt-5 text-xl font-semibold">{children}</h1>,
                                                            h2: ({ children }) => <h2 className="mb-2 mt-4 text-lg font-semibold">{children}</h2>,
                                                            h3: ({ children }) => <h3 className="mb-2 mt-4 font-semibold">{children}</h3>,
                                                        }}
                                                        remarkPlugins={[remarkGfm]}
                                                    >
                                                        {message.content}
                                                    </ReactMarkdown>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                    {isLoading && <div className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400"><span className="h-2 w-2 animate-pulse rounded-full bg-teal-500" />Finding an answer...</div>}
                                </div>
                            ) : (
                                <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
                                    <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-500/10 text-teal-700 dark:text-teal-300">
                                        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-7 w-7"><path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.64 5.64l2.12 2.12m8.48 8.48 2.12 2.12m0-12.72-2.12 2.12m-8.48 8.48-2.12 2.12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
                                    </div>
                                    <p className="text-sm font-semibold text-teal-700 dark:text-teal-300">A fresh start</p>
                                    <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">What are you curious about?</h1>
                                    <p className="mt-3 max-w-md text-sm leading-6 text-zinc-500 dark:text-zinc-400">Ask a question to get started. Your conversations will be saved in your library.</p>
                                    <div className="mt-7 flex flex-wrap justify-center gap-2">
                                        {["Explain a complex idea", "Find the latest news", "Help me plan a project"].map((suggestion) => (
                                            <button key={suggestion} type="button" onClick={() => setChatInput(suggestion)} className="rounded-full border border-zinc-200 bg-white px-3.5 py-2 text-xs text-zinc-600 transition hover:border-teal-500/50 hover:bg-teal-500/5 hover:text-teal-800 sm:text-sm dark:border-white/10 dark:bg-white/3 dark:text-zinc-300 dark:hover:text-teal-200">
                                                {suggestion}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <footer className="shrink-0 px-3 pb-3 sm:px-6 sm:pb-5">
                        <form onSubmit={handleSubmitMessage} className="mx-auto flex w-full max-w-3xl items-end gap-2 rounded-2xl border border-zinc-200 bg-white p-2 shadow-lg shadow-zinc-200/50 focus-within:border-teal-500/60 focus-within:ring-4 focus-within:ring-teal-500/10 dark:border-white/10 dark:bg-[#11151d] dark:shadow-black/20">
                            <textarea
                                value={chatInput}
                                onChange={(event) => setChatInput(event.target.value)}
                                onKeyDown={(event) => {
                                    if (event.key === "Enter" && !event.shiftKey) {
                                        event.preventDefault()
                                        event.currentTarget.form?.requestSubmit()
                                    }
                                }}
                                placeholder="Ask anything..."
                                aria-label="Message"
                                rows={1}
                                className="max-h-36 min-h-11 flex-1 resize-y bg-transparent px-3 py-3 text-sm leading-5 text-zinc-900 outline-none placeholder:text-zinc-400 sm:text-base dark:text-zinc-100 dark:placeholder:text-zinc-500"
                            />
                            <button
                                type="submit"
                                disabled={!chatInput.trim() || isLoading}
                                aria-label="Send message"
                                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-500 text-zinc-950 transition hover:bg-teal-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-500/25 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5"><path d="M12 19V5m0 0L6 11m6-6 6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                            </button>
                        </form>
                        <p className="mx-auto mt-2 max-w-3xl text-center text-[11px] text-zinc-400">AI can make mistakes. Check important information from reliable sources.</p>
                    </footer>
                </div>
            </section>
        </main>
    )
}

export default Dashboard
