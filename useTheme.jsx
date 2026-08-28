import { createContext, useContext, useEffect, useState } from 'react'

const STORAGE_KEY = 'classwave-theme'
const ThemeContext = createContext(null)

function getInitialTheme() {
  if (typeof document !== 'undefined') {
    const fromHtml = document.documentElement.getAttribute('data-theme')
    if (fromHtml === 'light' || fromHtml === 'dark') return fromHtml
  }
  if (typeof window !== 'undefined') {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved === 'light' || saved === 'dark') return saved
    } catch (e) {
      // localStorage may be unavailable (private browsing, etc.) — fall through.
    }
    if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) return 'dark'
  }
  return 'light'
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      window.localStorage.setItem(STORAGE_KEY, theme)
    } catch (e) {
      // Ignore — theme just won't persist across visits.
    }
  }, [theme])

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider')
  return ctx
}
