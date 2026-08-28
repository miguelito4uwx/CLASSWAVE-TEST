import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Card from '../components/Card'
import Button from '../components/Button'
import Input from '../components/Input'
import Modal from '../components/Modal'
import LoadingState from '../components/LoadingState'
import ErrorState from '../components/ErrorState'
import EmptyState from '../components/EmptyState'
import { useAuth } from '../hooks/useAuth'
import { listMyClasses, createClass, joinClassByCode } from '../services/classes'
import { isValidClassCode } from '../utils/validators'
import { ROLES } from '../utils/constants'

export default function Classes() {
  const { role } = useAuth()
  const [state, setState] = useState({ loading: true, error: null, classes: [] })
  const [modal, setModal] = useState(null) // 'join' | 'create' | null
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    load()
  }, [])

  async function load() {
    setState((s) => ({ ...s, loading: true, error: null }))
    try {
      const classes = await listMyClasses()
      setState({ loading: false, error: null, classes })
    } catch (err) {
      setState({ loading: false, error: err, classes: [] })
    }
  }

  async function handleJoin(e) {
    e.preventDefault()
    const code = new FormData(e.target).get('classCode') || ''
    if (!isValidClassCode(code)) {
      setFormError('Class codes are 6 letters/numbers.')
      return
    }
    setSubmitting(true)
    setFormError('')
    try {
      await joinClassByCode(code)
      setModal(null)
      load()
    } catch (err) {
      setFormError(err.message || 'Could not join that class.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleCreate(e) {
    e.preventDefault()
    const data = new FormData(e.target)
    const name = (data.get('name') || '').toString().trim()
    if (!name) {
      setFormError('Give the class a name.')
      return
    }
    setSubmitting(true)
    setFormError('')
    try {
      await createClass({ name, subject: (data.get('subject') || '').toString().trim() })
      setModal(null)
      load()
    } catch (err) {
      setFormError(err.message || 'Could not create that class.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="wrap page">
      <div className="page-head">
        <div>
          <span className="eyebrow">Classes</span>
          <h1>Your classes</h1>
        </div>
        <div className="page-head-actions">
          <Button variant="secondary" onClick={() => { setFormError(''); setModal('join') }}>
            Join with code
          </Button>
          {role === ROLES.teacher && (
            <Button onClick={() => { setFormError(''); setModal('create') }}>
              Create a class
            </Button>
          )}
        </div>
      </div>

      {state.loading && <LoadingState label="Loading your classes…" />}
      {state.error && <ErrorState message={state.error.message} onRetry={load} />}

      {!state.loading && !state.error && state.classes.length === 0 && (
        <EmptyState
          title="No classes yet"
          description="Ask your teacher for a class code, or create a class if you teach here."
        />
      )}

      {!state.loading && !state.error && state.classes.length > 0 && (
        <div className="card-grid">
          {state.classes.map(({ classes: c, role: memberRole }) => (
            <Card key={c.id} as={Link}>
              <Link to={`/app/classes/${c.id}`} className="class-card-link">
                <h3>{c.name}</h3>
                <p className="muted">{c.subject || 'General'}</p>
                <p className="mono muted small">Code: {c.class_code}</p>
                <span className="chip">{memberRole}</span>
              </Link>
            </Card>
          ))}
        </div>
      )}

      {modal === 'join' && (
        <Modal title="Join a class" onClose={() => setModal(null)}>
          <form onSubmit={handleJoin}>
            <Input id="classCode" name="classCode" label="Class code" placeholder="ABC123" />
            {formError && (
              <p className="field-error" role="alert">
                {formError}
              </p>
            )}
            <Button type="submit" disabled={submitting} style={{ width: '100%' }}>
              {submitting ? 'Joining…' : 'Join class'}
            </Button>
          </form>
        </Modal>
      )}

      {modal === 'create' && (
        <Modal title="Create a class" onClose={() => setModal(null)}>
          <form onSubmit={handleCreate}>
            <Input id="name" name="name" label="Class name" placeholder="Period 3 English" />
            <Input id="subject" name="subject" label="Subject (optional)" placeholder="English" />
            {formError && (
              <p className="field-error" role="alert">
                {formError}
              </p>
            )}
            <Button type="submit" disabled={submitting} style={{ width: '100%' }}>
              {submitting ? 'Creating…' : 'Create class'}
            </Button>
          </form>
        </Modal>
      )}
    </div>
  )
}
