import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Card from '../components/Card'
import Input from '../components/Input'
import Button from '../components/Button'
import LoadingState from '../components/LoadingState'
import ErrorState from '../components/ErrorState'
import EmptyState from '../components/EmptyState'
import ConfigWarning from '../components/ConfigWarning'
import SongCard from '../components/SongCard'
import { searchTracks } from '../services/music'
import { submitSongRequest } from '../services/requests'
import { listMyClasses } from '../services/classes'

export default function Requests() {
  const [searchParams] = useSearchParams()
  const [classes, setClasses] = useState([])
  const [classId, setClassId] = useState(searchParams.get('classId') || '')
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [status, setStatus] = useState({ loading: false, error: null, notice: null })
  const [submittingId, setSubmittingId] = useState(null)

  useEffect(() => {
    listMyClasses()
      .then((rows) => {
        setClasses(rows.map((r) => r.classes))
        if (!classId && rows[0]) setClassId(rows[0].classes.id)
      })
      .catch(() => {})
  }, [])

  async function handleSearch(e) {
    e.preventDefault()
    if (!query.trim()) return
    setStatus({ loading: true, error: null, notice: null })
    try {
      const tracks = await searchTracks(query.trim())
      setResults(tracks)
      setStatus({ loading: false, error: null, notice: null })
    } catch (err) {
      setStatus({ loading: false, error: err, notice: null })
    }
  }

  async function handleSubmit(track) {
    if (!classId) {
      setStatus((s) => ({ ...s, error: new Error('Choose a class first.') }))
      return
    }
    setSubmittingId(track.id)
    try {
      const saved = await submitSongRequest({ classId, track })
      setStatus({
        loading: false,
        error: null,
        notice: `"${track.title}" submitted — ${saved.classification === 'approved' ? 'approved automatically' : saved.classification === 'blocked' ? 'flagged as not classroom-appropriate' : 'sent to your teacher for review'}.`
      })
    } catch (err) {
      setStatus((s) => ({ ...s, error: err }))
    } finally {
      setSubmittingId(null)
    }
  }

  return (
    <div className="wrap page">
      <div className="page-head">
        <div>
          <span className="eyebrow">Request a song</span>
          <h1>Find a track for class</h1>
        </div>
      </div>

      <Card>
        <form className="request-search" onSubmit={handleSearch}>
          <Input
            id="query"
            label="Search for a song or artist"
            placeholder="Try a song title or artist name"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="field">
            <label htmlFor="classSelect" className="field-label">
              Class
            </label>
            <select
              id="classSelect"
              className="field-input"
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
            >
              <option value="">Choose a class…</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <Button type="submit" disabled={status.loading}>
            {status.loading ? 'Searching…' : 'Search'}
          </Button>
        </form>
      </Card>

      {status.notice && <ConfigWarning>{status.notice}</ConfigWarning>}

      {status.loading && <LoadingState label="Searching…" />}
      {status.error && (
        <ErrorState
          title="Search unavailable"
          message={status.error.message}
        />
      )}

      {!status.loading && !status.error && results.length === 0 && (
        <EmptyState
          title="Search for a track"
          description="Results include title, artist, album art, and a short official preview where available — full lyrics aren't shown or stored, in line with copyright."
        />
      )}

      {results.length > 0 && (
        <div className="song-card-list">
          {results.map((track) => (
            <SongCard
              key={track.id}
              track={track}
              footer={
                <Button
                  variant="secondary"
                  disabled={submittingId === track.id}
                  onClick={() => handleSubmit(track)}
                >
                  {submittingId === track.id ? 'Submitting…' : 'Submit to class'}
                </Button>
              }
            />
          ))}
        </div>
      )}
    </div>
  )
}
