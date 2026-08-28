import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Input from '../components/Input'
import Button from '../components/Button'
import ConfigWarning from '../components/ConfigWarning'
import { signIn } from '../services/auth'
import { isSupabaseConfigured } from '../lib/supabaseClient'
import { isValidEmail } from '../utils/validators'

export default function Login() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!isValidEmail(form.email)) {
      setError('Enter a valid email address.')
      return
    }
    setSubmitting(true)
    try {
      await signIn(form)
      navigate('/app')
    } catch (err) {
      setError(err.message || 'Could not sign in. Check your details and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/" className="wordmark auth-wordmark">
          <img src="./public/logo.png" alt="" className="wordmark-logo" />
          ClassWave
        </Link>
        <h1>Welcome back</h1>

        {!isSupabaseConfigured && (
          <ConfigWarning>
            Supabase isn't connected yet, so sign-in won't work until you add
            SUPABASE_URL and SUPABASE_ANON_KEY in config.js.
          </ConfigWarning>
        )}

        <form onSubmit={handleSubmit} noValidate>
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
            autoComplete="current-password"
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            required
          />
          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" disabled={submitting} style={{ width: '100%' }}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>

        <p className="auth-switch">
          New to ClassWave? <Link to="/signup">Create an account</Link>
        </p>
      </div>
    </div>
  )
}
