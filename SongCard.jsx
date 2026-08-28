import StatusPill from './StatusPill'
import { censorText, containsProfanity } from '../utils/profanity'
import { getLyricsLinks } from '../utils/lyrics'

export default function SongCard({ track, footer }) {
  const title = censorText(track.title)
  const artist = censorText(track.artist)
  const flagged = containsProfanity(track.title) || containsProfanity(track.artist)
  const lyricsLinks = getLyricsLinks(track)

  return (
    <div className="song-card">
      <div className="song-card-art" aria-hidden={!track.artworkUrl}>
        {track.artworkUrl ? (
          <img src={track.artworkUrl} alt="" />
        ) : (
          <div className="song-card-art-fallback">♪</div>
        )}
      </div>
      <div className="song-card-body">
        <p className="song-card-title">
          {title}
          {(track.explicit || flagged) && <span className="explicit-tag" title="Explicit">E</span>}
        </p>
        <p className="song-card-artist">{artist}</p>
        {typeof track.score === 'number' && (
          <div className="song-card-score">
            <StatusPill classification={track.classification} />
            <span className="score-num">{track.score}/10</span>
          </div>
        )}
        {track.flaggedThemes?.length > 0 && (
          <p className="song-card-flags">Flagged: {track.flaggedThemes.join(', ')}</p>
        )}
        {lyricsLinks.length > 0 && (
          <p className="song-card-lyrics">
            Lyrics:{' '}
            {lyricsLinks.map((l, i) => (
              <span key={l.name}>
                {i > 0 && ' · '}
                <a href={l.url} target="_blank" rel="noopener noreferrer">
                  {l.name}
                </a>
              </span>
            ))}
          </p>
        )}
      </div>
      {footer && <div className="song-card-footer">{footer}</div>}
    </div>
  )
}
