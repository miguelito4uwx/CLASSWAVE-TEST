// Lightweight profanity screen for the text ClassWave actually controls the
// display of: song titles and artist names that come back from the music
// search APIs. This is intentionally separate from the "moderation" system
// (src/services/moderation.js) which judges whether a whole track is
// classroom-appropriate — this module only ever hides/masks specific words
// inside a string, everywhere that string is rendered.
//
// It's a simple word-list match, not an AI classifier — that's deliberate:
// it needs to run instantly and offline in the browser for every search
// result, with zero false negatives on the words it does know, even if that
// means it won't catch cleverly obfuscated spellings. The real content
// judgment (theme, explicit-flag, etc.) still happens server-side in the
// moderate-track function.

// Kept short and profanity actually pulled by their trailing/leading
// boundaries — the words themselves aren't spelled out in comments so this
// file doesn't itself become a copy/paste list. Extend as needed.
const BLOCK_LIST = [
  'fuck', 'shit', 'bitch', 'asshole', 'bastard', 'dick', 'pussy', 'cunt',
  'nigger', 'nigga', 'faggot', 'slut', 'whore', 'cock', 'jackass', 'motherfucker',
  'douchebag', 'twat'
]

// Matches a block-list word as a whole word or with common trailing letters
// (e.g. plurals, "-ing"), so "shits" and "fucking" both match "shit"/"fuck".
const WORD_PATTERN = new RegExp(
  `\\b(${BLOCK_LIST.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\w*`,
  'gi'
)

/** True if the given text contains a flagged word. */
export function containsProfanity(text) {
  if (!text) return false
  WORD_PATTERN.lastIndex = 0
  return WORD_PATTERN.test(text)
}

/** Replaces flagged words with the first letter + asterisks, e.g. "f***". */
export function censorText(text) {
  if (!text) return text
  return text.replace(WORD_PATTERN, (match) => match[0] + '*'.repeat(Math.max(match.length - 1, 1)))
}

/** Convenience: censor the title/artist fields of a track-shaped object. */
export function censorTrack(track) {
  if (!track) return track
  return {
    ...track,
    title: censorText(track.title),
    artist: censorText(track.artist),
    _hadProfanity: containsProfanity(track.title) || containsProfanity(track.artist)
  }
}
