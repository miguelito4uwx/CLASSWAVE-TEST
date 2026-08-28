import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Card from '../components/Card'
import Button from '../components/Button'
import LoadingState from '../components/LoadingState'
import ErrorState from '../components/ErrorState'
import EmptyState from '../components/EmptyState'
import SongCard from '../components/SongCard'
import { useAuth } from '../hooks/useAuth'
import { listMyClasses } from '../services/classes'
import { listMyRequests } from '../services/requests'

export default function Dashboard() {
  const { user, isConfigured } = useAuth()
  const [state, setState] = useState({ loading: true, error: null, classes: [], requests: [] })

  useEffect(() => {
    if (!isConfigured) {
      setState({ loading: false, error: null, classes: [], requests: [] })
      return
    }
    load()
  }, [isConfigured])

  async function load() {
    setState((s) => ({ ...s, loading: true, error: null }))
    try {
      const [classes, requests] = await Promise.all([listMyClasses(), listMyRequests()])
      setState({ loading: false, error: null, classes, requests })
    } catch (err) {
      setState({ loading: false, error: err, classes: [], requests: [] })
    }
  }

  const firstName = user?.user_metadata?.full_name?.split(' ')[0]

  return (
    <div className="wrap page">
      <div className="page-head">
        <div>
          <span className="eyebrow">Dashboard</span>
          <h1>{firstName ? `Hey, ${firstName}` : 'Your dashboard'}</h1>
        </div>
        <Button as={Link} to="/app/requests" variant="primary">
          Request a song
        </Button>
      </div>

      {state.loading && <LoadingState label="Loading your dashboard…" />}
      {state.error && <ErrorState message={state.error.message} onRetry={load} />}

      {!state.loading && !state.error && (
        <div className="dashboard-grid">
          <Card>
            <h2>Your classes</h2>
            {state.classes.length === 0 ? (
              <EmptyState
                title="No classes yet"
                description="Join a class with a class code from your teacher, or create one if you're a teacher."
                action={
                  <Button as={Link} to="/app/classes" variant="secondary">
                    Go to classes
                  </Button>
                }
              />
            ) : (
              <ul className="simple-list">
                {state.classes.map(({ classes: c, role }) => (
                  <li key={c.id}>
                    <Link to={`/app/classes/${c.id}`}>{c.name}</Link>
                    <span className="muted"> · {role}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card>
            <h2>Recent requests</h2>
            {state.requests.length === 0 ? (
              <EmptyState
                title="No requests yet"
                description="Search for a song and submit it to a class playlist."
              />
            ) : (
              <div className="song-card-list">
                {state.requests.slice(0, 4).map((r) => (
                  <SongCard
                    key={r.id}
                    track={{
                      title: r.track_title,
                      artist: r.track_artist,
                      artworkUrl: r.artwork_url,
                      score: r.score,
                      classification: r.classification
                    }}
                  />
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  )
}
