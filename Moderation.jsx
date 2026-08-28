import { useEffect, useState } from 'react'
import Card from '../components/Card'
import Button from '../components/Button'
import Input from '../components/Input'
import LoadingState from '../components/LoadingState'
import ErrorState from '../components/ErrorState'
import EmptyState from '../components/EmptyState'
import SongCard from '../components/SongCard'
import { useAuth } from '../hooks/useAuth'
import { listMyClasses } from '../services/classes'
import { listPendingReviews, reviewRequest } from '../services/moderation'

export default function Moderation() {
  const { role } = useAuth()
  const [classes, setClasses] = useState([])
  const [classId, setClassId] = useState('')
  const [state, setState] = useState({ loading: false, error: null, reviews: [] })
  const [reasons, setReasons] = useState({})

  useEffect(() => {
    listMyClasses()
      .then((rows) => {
        const owned = rows.filter((r) => r.role === 'teacher').map((r) => r.classes)
        setClasses(owned)
        if (owned[0]) setClassId(owned[0].id)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (classId) load()
  }, [classId])

  async function load() {
    setState((s) => ({ ...s, loading: true, error: null }))
    try {
      const reviews = await listPendingReviews(classId)
      setState({ loading: false, error: null, reviews })
    } catch (err) {
      setState({ loading: false, error: err, reviews: [] })
    }
  }

  async function handleDecision(id, approve) {
    try {
      await reviewRequest(id, { approve, reason: reasons[id] })
      load()
    } catch (err) {
      setState((s) => ({ ...s, error: err }))
    }
  }

  if (role && role !== 'teacher') {
    return (
      <div className="wrap page">
        <EmptyState title="Teachers only" description="This page is for verified teacher accounts." />
      </div>
    )
  }

  return (
    <div className="wrap page">
      <div className="page-head">
        <div>
          <span className="eyebrow">Moderation</span>
          <h1>Review queue</h1>
        </div>
        {classes.length > 0 && (
          <select
            className="field-input"
            value={classId}
            onChange={(e) => setClassId(e.target.value)}
            aria-label="Choose a class"
          >
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {classes.length === 0 && (
        <EmptyState title="No classes yet" description="Create a class to start reviewing requests." />
      )}

      {state.loading && <LoadingState label="Loading review queue…" />}
      {state.error && <ErrorState message={state.error.message} onRetry={load} />}

      {!state.loading && !state.error && classId && state.reviews.length === 0 && (
        <EmptyState title="Nothing to review" description="Every request has been decided. Nice and clean." />
      )}

      {state.reviews.length > 0 && (
        <div className="song-card-list">
          {state.reviews.map((r) => (
            <Card key={r.id}>
              <SongCard
                track={{
                  title: r.track_title,
                  artist: r.track_artist,
                  artworkUrl: r.artwork_url,
                  score: r.score,
                  classification: r.classification,
                  flaggedThemes: r.flagged_themes
                }}
              />
              <Input
                id={`reason-${r.id}`}
                label="Reason (optional, shown to the student)"
                value={reasons[r.id] || ''}
                onChange={(e) => setReasons((s) => ({ ...s, [r.id]: e.target.value }))}
              />
              <div className="moderation-actions">
                <Button onClick={() => handleDecision(r.id, true)}>Approve</Button>
                <Button variant="danger" onClick={() => handleDecision(r.id, false)}>
                  Reject
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
