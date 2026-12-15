import { useEffect, useMemo, useState } from "react"
import { ThemeContext } from "../theme-context"

function getInitialTheme() {
    const savedTheme = window.localStorage.getItem("theme")
    if (savedTheme === "light" || savedTheme === "dark") {
        return savedTheme
    }

    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"
}

export function ThemeProvider({ children }) {
    const [theme, setTheme] = useState(getInitialTheme)

    useEffect(() => {
        document.documentElement.classList.toggle("dark", theme === "dark")
        document.documentElement.style.colorScheme = theme
        window.localStorage.setItem("theme", theme)
    }, [theme])

    const value = useMemo(() => ({
        theme,
        toggleTheme: () => setTheme((currentTheme) => currentTheme === "dark" ? "light" : "dark"),
    }), [theme])

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
