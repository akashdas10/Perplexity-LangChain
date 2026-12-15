import { RouterProvider } from "react-router"
import { router } from "./app.routes"
import { useAuth } from "../features/auth/hook/useAuth"
import { useEffect } from "react"
import { ThemeProvider } from "../features/theme/components/theme"

function App() {

  const { handleGetMe } = useAuth()
  useEffect(() => {
    void handleGetMe()
  }, [handleGetMe])
  return (
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>
  )
}

export default App