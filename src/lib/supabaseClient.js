import { createClient } from '@supabase/supabase-js'

// This project has no build step, so there's no `import.meta.env` injected
// by a bundler. Runtime config instead comes from a plain global set by
// config.js (gitignored — copy config.example.js to get started). See
// config.example.js for the full explanation of what's safe to put there.
const config = window.__CLASSWAVE_CONFIG__ || {}
const url = config.SUPABASE_URL
const anonKey = config.SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(url && anonKey)

// When Supabase hasn't been configured yet (no config.js set up), we still
// export a client-shaped object so the rest of the app never has to
// null-check it. Every method rejects with a clear, catchable error instead
// of throwing at import time — that's what would otherwise produce a blank
// white screen.
function createUnconfiguredClient() {
  const notConfigured = () =>
    Promise.resolve({
      data: null,
      error: new Error(
        'Supabase is not configured yet. Copy config.example.js to config.js and fill in SUPABASE_URL and SUPABASE_ANON_KEY.'
      )
    })

  return {
    auth: {
      signUp: notConfigured,
      signInWithPassword: notConfigured,
      signOut: notConfigured,
      getSession: notConfigured,
      getUser: notConfigured,
      resetPasswordForEmail: notConfigured,
      onAuthStateChange: () => ({
        data: { subscription: { unsubscribe() {} } }
      })
    },
    from() {
      return {
        select: notConfigured,
        insert: notConfigured,
        update: notConfigured,
        delete: notConfigured,
        eq() {
          return this
        },
        order() {
          return this
        },
        single: notConfigured,
        maybeSingle: notConfigured
      }
    },
    functions: {
      invoke: notConfigured
    }
  }
}

export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey)
  : createUnconfiguredClient()
