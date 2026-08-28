import { useEffect, useState } from 'react'
import Card from '../components/Card'
import LoadingState from '../components/LoadingState'
import ErrorState from '../components/ErrorState'
import { listAllProfiles, listAllClasses, setUserRole } from '../services/admin'

export default function Admin() {
  const [state, setState] = useState({ loading: true, error: null, profiles: [], classes: [] })
  const [savingId, setSavingId] = useState(null)

  useEffect(() => {
    load()
  }, [])

  async function load() {
    setState((s) => ({ ...s, loading: true, error: null }))
    try {
      const [profiles, classes] = await Promise.all([listAllProfiles(), listAllClasses()])
      setState({ loading: false, error: null, profiles, classes })
    } catch (err) {
      setState({ loading: false, error: err, profiles: [], classes: [] })
    }
  }

  async function handleRoleChange(userId, role) {
    setSavingId(userId)
    try {
      await setUserRole(userId, role)
      setState((s) => ({
        ...s,
        profiles: s.profiles.map((p) => (p.id === userId ? { ...p, role } : p))
      }))
    } catch (err) {
      setState((s) => ({ ...s, error: err }))
    } finally {
      setSavingId(null)
    }
  }

  if (state.loading) return <div className="wrap page"><LoadingState label="Loading platform data…" /></div>

  return (
    <div className="wrap page">
      <div className="page-head">
        <div>
          <span className="eyebrow">Owner</span>
          <h1>Admin</h1>
        </div>
      </div>

      {state.error && <ErrorState message={state.error.message} onRetry={load} />}

      <Card>
        <h2>Accounts ({state.profiles.length})</h2>
        <p className="muted small" style={{ marginTop: -8, marginBottom: 16 }}>
          Change a user between student and teacher here. Granting or revoking the owner role
          itself is intentionally not available in the UI — do that from the Supabase SQL editor
          only, so this page can never be used to mint a new owner.
        </p>
        <div className="admin-table">
          {state.profiles.map((p) => (
            <div className="admin-row" key={p.id}>
              <div>
                <strong>{p.full_name || '(no name)'}</strong>
                <div className="muted small">{p.email}</div>
              </div>
              {p.role === 'owner' ? (
                <span className="chip">owner</span>
              ) : (
                <select
                  value={p.role}
                  disabled={savingId === p.id}
                  onChange={(e) => handleRoleChange(p.id, e.target.value)}
                >
                  <option value="student">student</option>
                  <option value="teacher">teacher</option>
                </select>
              )}
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2>Classes ({state.classes.length})</h2>
        <div className="admin-table">
          {state.classes.map((c) => (
            <div className="admin-row" key={c.id}>
              <div>
                <strong>{c.name}</strong>
                <div className="muted small mono">Code: {c.class_code}</div>
              </div>
              <span className="chip">{c.subject || 'General'}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
