// Music metadata abstraction.
//
// IMPORTANT ARCHITECTURE NOTE:
// This app deliberately does NOT call the Spotify Web API directly from the
// browser, and does NOT fetch or display full song lyrics. Two reasons:
//
// 1. Security: Spotify requires a client secret to mint an access token. A
//    secret embedded in browser JS is a public secret.
// 2. Copyright: lyrics are copyrighted text owned by publishers. Building a
//    feature that pulls and displays full lyrics for "every song ever made"
//    would mean redistributing copyrighted material at scale without a
//    license — that's true regardless of framing (moderation, education,
//    etc.), so ClassWave doesn't do it.
//
// Two providers are wired up here:
//
//   Apple Music / iTunes — uses Apple's public iTunes Search API
//   (https://performance-partners.apple.com/search-api), which is free,
//   keyless, and CORS-enabled. It's called straight from the browser, no
//   configuration needed. This is what powers search out of the box.
//
//   Spotify — requires the Client Credentials token exchange, which needs a
//   client secret. That can never live in browser JS safely, so Spotify
//   search only turns on once you deploy the small server-side proxy
//   described in README.md → "Music API setup" and set MUSIC_PROXY_URL in
//   config.js. Until then, ClassWave just runs on Apple Music results.
//
// Either way, the result shape returned to the rest of the app is the same:
//   { id, title, artist, album, artworkUrl, previewUrl, provider }

const config = window.__CLASSWAVE_CONFIG__ || {}
const PROXY_URL = config.MUSIC_PROXY_URL

function normalizeAppleTrack(raw) {
  return {
    id: `apple-${raw.trackId}`,
    title: raw.trackName,
    artist: raw.artistName,
    album: raw.collectionName || '',
    artworkUrl: raw.artworkUrl100 ? raw.artworkUrl100.replace('100x100', '300x300') : null,
    previewUrl: raw.previewUrl || null,
    explicit: raw.trackExplicitness === 'explicit',
    provider: 'apple'
  }
}

async function searchAppleMusic(query, limit) {
  const url = `https://itunes.apple.com/search?media=music&entity=song&limit=${limit}&term=${encodeURIComponent(query)}`
  const res = await fetch(url)
  if (!res.ok) throw new Error('Apple Music search failed. Please try again.')
  const data = await res.json()
  return (data.results ?? []).map(normalizeAppleTrack)
}

async function searchSpotifyViaProxy(query, limit) {
  const res = await fetch(`${PROXY_URL}/search?q=${encodeURIComponent(query)}&limit=${limit}`)
  if (!res.ok) throw new Error('Spotify search failed. Please try again.')
  const data = await res.json()
  // Expected shape per track from your proxy: { id, title, artist, album,
  // artworkUrl, previewUrl }. See README.md → "Music API setup".
  return (data.tracks ?? []).map((t) => ({ ...t, provider: 'spotify' }))
}

export async function searchTracks(query, { limit = 12 } = {}) {
  const jobs = [searchAppleMusic(query, limit)]
  if (PROXY_URL) jobs.push(searchSpotifyViaProxy(query, limit))

  const settled = await Promise.allSettled(jobs)
  const results = settled.filter((s) => s.status === 'fulfilled').flatMap((s) => s.value)

  if (results.length === 0 && settled.every((s) => s.status === 'rejected')) {
    throw settled[0].reason instanceof Error ? settled[0].reason : new Error('Music search failed.')
  }

  return results.slice(0, limit)
}

export async function getTrack(trackId) {
  if (trackId.startsWith('apple-')) {
    const appleId = trackId.replace('apple-', '')
    const res = await fetch(`https://itunes.apple.com/lookup?id=${encodeURIComponent(appleId)}`)
    if (!res.ok) throw new Error('Could not load that track.')
    const data = await res.json()
    const raw = data.results?.[0]
    if (!raw) throw new Error('Could not load that track.')
    return normalizeAppleTrack(raw)
  }

  if (!PROXY_URL) {
    throw new Error(
      'Spotify lookups need a music proxy. Set MUSIC_PROXY_URL in config.js once your server-side proxy is deployed (see README → Music API setup).'
    )
  }
  const res = await fetch(`${PROXY_URL}/tracks/${encodeURIComponent(trackId)}`)
  if (!res.ok) throw new Error('Could not load that track.')
  return res.json()
}
