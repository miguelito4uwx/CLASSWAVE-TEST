// ClassWave runtime configuration — TEMPLATE.
//
// There's no build step, so ClassWave can't read a .env file the way a Vite
// app does. Instead, plain browser-safe config lives here and is loaded
// directly by index.html before the app starts.
//
// 1. Copy this file to "config.js" (that exact name, same folder).
// 2. Fill in the values below with your Supabase project's details.
// 3. COMMIT config.js AND PUSH IT — GitHub Pages only serves files that are
//    actually in the repo. This file is NOT gitignored (on purpose — see
//    "why this is safe" below). If you skip this step, the live site loads
//    but every Supabase-backed feature (sign in, classes, requests,
//    dashboards, moderation, profile) will show a "Setup needed" message
//    instead of working.
//
// Why it's safe to commit this file:
//   - Supabase URL + anon key: yes, safe to expose publicly — Supabase's
//     access control is enforced server-side by the Row Level Security
//     policies in supabase/policies.sql, not by hiding the anon key. This
//     is the standard, documented way to ship a Supabase app as a static
//     site (mobile apps ship the same anon key inside the app binary).
//   - A URL to your own music-search proxy: yes, safe — it's just an
//     address, not a secret.
//   - Spotify client secret, Resend API key, PROVIDER_API_KEY, or anything
//     called "secret" / "private key" / "service role key": NEVER put these
//     here. Those belong on the server that runs your music proxy / email
//     sending / moderation function (as a Supabase Edge Function secret),
//     not in this file. See README.md -> "Supabase setup".

window.__CLASSWAVE_CONFIG__ = {
  // Fill these in with YOUR Supabase project's values, then commit this file.
  // Supabase project settings -> API -> Project URL / anon public key
  SUPABASE_URL: 'https://ckuboaoapyivgllzxull.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_LIiPLeVCk0TA9Zzi277EOg_R3CSmKnG',

  // Optional: URL of your own server-side music search proxy (needed only
  // for Spotify search, since Spotify requires a client secret token
  // exchange that must happen server-side). Leave blank to skip it --
  // Apple Music / iTunes search works with no configuration at all, see
  // src/services/music.js.
  MUSIC_PROXY_URL: ''
}
