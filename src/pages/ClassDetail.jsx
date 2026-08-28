import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import Card from '../components/Card'
import Button from '../components/Button'
import LoadingState from '../components/LoadingState'
import ErrorState from '../components/ErrorState'
import EmptyState from '../components/EmptyState'
import SongCard from '../components/SongCard'
import { getClass } from '../services/classes'
import { listClassRequests } from '../services/requests'

export default function ClassDetail() {
  const { classId } = useParams()
  const [state, setState] = useState({ loading: true, error: null, classInfo: null, requests: [] })

  useEffect(() => {
    load()
  }, [classId])

  async function load() {
    setState((s) => ({ ...s, loading: true, error: null }))
    try {
      const [classInfo, requests] = await Promise.all([
        getClass(classId),
        listClassRequests(classId)
      ])
      setState({ loading: false, error: null, classInfo, requests })
    } catch (err) {
      setState({ loading: false, error: err, classInfo: null, requests: [] })
    }
  }

  if (state.loading) return <div className="wrap page"><LoadingState label="Loading class…" /></div>
  if (state.error)
    return (
      <div className="wrap page">
        <ErrorState message={state.error.message} onRetry={load} />
      </div>
    )

  return (
    <div className="wrap page">
      <div className="page-head">
        <div>
          <span className="eyebrow">Class</span>
          <h1>{state.classInfo?.name}</h1>
          <p className="muted mono">Code: {state.classInfo?.class_code}</p>
        </div>
        <Button as={Link} to={`/app/requests?classId=${classId}`}>
          Request a song
        </Button>
      </div>

      <Card>
        <h2>Class playlist &amp; requests</h2>
        {state.requests.length === 0 ? (
          <EmptyState
            title="No requests yet"
            description="Be the first to request a song for this class."
          />
        ) : (
          <div className="song-card-list">
            {state.requests.map((r) => (
              <SongCard
                key={r.id}
                track={{
                  title: r.track_title,
                  artist: r.track_artist,
                  artworkUrl: r.artwork_url,
                  score: r.score,
                  classification: r.classification,
                  flaggedThemes: r.flagged_themes
                }}
              />
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
