import { createContext, useContext, useEffect, useState } from 'react'
import { getSession, onAuthStateChange } from '../services/auth'
import { isSupabaseConfigured } from '../lib/supabaseClient'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let subscription

    async function init() {
      if (!isSupabaseConfigured) {
        setLoading(false)
        return
      }
      try {
        const current = await getSession()
        setSession(current)
      } catch (err) {
        setError(err)
      } finally {
        setLoading(false)
      }
      subscription = onAuthStateChange((_event, newSession) => {
        setSession(newSession)
      })
    }

    init()
    return () => subscription?.unsubscribe()
  }, [])

  const value = {
    session,
    user: session?.user ?? null,
    role: session?.user?.user_metadata?.role ?? null,
    loading,
    error,
    isConfigured: isSupabaseConfigured
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
