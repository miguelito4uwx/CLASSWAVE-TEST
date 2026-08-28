import { useEffect, useState } from 'react'
import Card from '../components/Card'
import Button from '../components/Button'
import LoadingState from '../components/LoadingState'
import ErrorState from '../components/ErrorState'
import { useAuth } from '../hooks/useAuth'
import { getProfile, updateProfile } from '../services/profile'

export default function Profile() {
  const { user } = useAuth()
  const [state, setState] = useState({ loading: true, error: null, profile: null })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!user) return
    getProfile(user.id)
      .then((profile) => setState({ loading: false, error: null, profile }))
      .catch((err) => setState({ loading: false, error: err, profile: null }))
  }, [user])

  async function handleToggle(field) {
    setSaving(true)
    setSaved(false)
    try {
      const updated = await updateProfile(user.id, { [field]: !state.profile[field] })
      setState((s) => ({ ...s, profile: updated }))
      setSaved(true)
    } catch (err) {
      setState((s) => ({ ...s, error: err }))
    } finally {
      setSaving(false)
    }
  }

  if (state.loading) return <div className="wrap page"><LoadingState label="Loading your profile…" /></div>
  if (state.error)
    return (
      <div className="wrap page">
        <ErrorState message={state.error.message} />
      </div>
    )

  const p = state.profile

  return (
    <div className="wrap page">
      <div className="page-head">
        <div>
          <span className="eyebrow">Profile</span>
          <h1>Account</h1>
        </div>
      </div>

      <div className="dashboard-grid">
        <Card>
          <h2>Your info</h2>
          <dl className="profile-info">
            <dt>Name</dt>
            <dd>{p?.full_name || '—'}</dd>
            <dt>Email</dt>
            <dd>{p?.email || user?.email}</dd>
            <dt>Role</dt>
            <dd style={{ textTransform: 'capitalize' }}>{p?.role}</dd>
          </dl>
        </Card>

        <Card>
          <h2>Notifications</h2>
          <label className="toggle-row">
            <input
              type="checkbox"
              checked={Boolean(p?.notify_on_approval)}
              onChange={() => handleToggle('notify_on_approval')}
              disabled={saving}
            />
            Email me when a request is approved
          </label>
          <label className="toggle-row">
            <input
              type="checkbox"
              checked={Boolean(p?.notify_on_rejection)}
              onChange={() => handleToggle('notify_on_rejection')}
              disabled={saving}
            />
            Email me when a request needs review or is rejected
          </label>
          {saved && <p className="form-msg">Preferences saved.</p>}
        </Card>
      </div>
    </div>
  )
}
