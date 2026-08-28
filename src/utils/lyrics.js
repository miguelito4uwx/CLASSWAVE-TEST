// "Lyrics, fully operational" — within copyright limits.
//
// ClassWave does not fetch, store, or render full lyric text anywhere. Doing
// that would mean redistributing publishers' copyrighted text without a
// license, regardless of the framing (moderation, education, convenience).
// See src/services/music.js for the longer explanation.
//
// What IS fully operational: one tap from any track straight to that
// track's page on a licensed lyrics provider, so students/teachers can read
// the real, correctly-licensed lyrics there. This function just builds the
// search URL — it never touches the lyric text itself.
export function getLyricsLinks(track) {
  if (!track?.title) return []
  const q = encodeURIComponent(`${track.title} ${track.artist || ''}`.trim())
  return [
    { name: 'Genius', url: `https://genius.com/search?q=${q}` },
    { name: 'Musixmatch', url: `https://www.musixmatch.com/search?query=${q}` }
  ]
}
