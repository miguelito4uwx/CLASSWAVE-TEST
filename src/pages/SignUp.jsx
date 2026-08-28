import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Input from '../components/Input'
import Button from '../components/Button'
import ConfigWarning from '../components/ConfigWarning'
import { signUp } from '../services/auth'
import { isSupabaseConfigured } from '../lib/supabaseClient'
import { isValidEmail } from '../utils/validators'
import { ROLES } from '../utils/constants'

export default function SignUp() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    role: ROLES.student
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!form.fullName.trim()) {
      setError('Enter your name.')
      return
    }
    if (!isValidEmail(form.email)) {
      setError('Enter a valid email address.')
      return
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    setSubmitting(true)
    try {
      await signUp(form)
      setDone(true)
    } catch (err) {
      setError(err.message || 'Could not create your account.')
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h1>Check your email</h1>
          <p>We sent a confirmation link to {form.email}. Confirm it, then sign in.</p>
          <Button as={Link} to="/login" style={{ width: '100%' }}>
            Go to sign in
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/" className="wordmark auth-wordmark">
          <img src="./public/logo.png" alt="" className="wordmark-logo" />
          ClassWave
        </Link>
        <h1>Create your account</h1>

        {!isSupabaseConfigured && (
          <ConfigWarning>
            Supabase isn't connected yet, so account creation won't work until you add
            SUPABASE_URL and SUPABASE_ANON_KEY in config.js.
          </ConfigWarning>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <Input
            id="fullName"
            label="Full name"
            autoComplete="name"
            value={form.fullName}
            onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
            required
          />
          <Input
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            required
          />
          <Input
            id="password"
            label="Password"
            type="password"
            autoComplete="new-password"
            hint="At least 8 characters."
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            required
          />

          <fieldset className="role-fieldset">
            <legend>I am a…</legend>
            <label className="role-option">
              <input
                type="radio"
                name="role"
                value={ROLES.student}
                checked={form.role === ROLES.student}
                onChange={() => setForm((f) => ({ ...f, role: ROLES.student }))}
              />
              Student
            </label>
            <label className="role-option">
              <input
                type="radio"
                name="role"
                value={ROLES.teacher}
                checked={form.role === ROLES.teacher}
                onChange={() => setForm((f) => ({ ...f, role: ROLES.teacher }))}
              />
              Teacher
            </label>
          </fieldset>

          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" disabled={submitting} style={{ width: '100%' }}>
            {submitting ? 'Creating account…' : 'Create account'}
          </Button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
