import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { isValidEmail } from '../utils/validators'
import { useTheme } from '../hooks/useTheme'

function EqBars() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el || el.childElementCount) return
    for (let i = 0; i < 28; i++) {
      const bar = document.createElement('span')
      bar.style.height = `${30 + Math.random() * 70}%`
      bar.style.animationDelay = `${(Math.random() * 1.4).toFixed(2)}s`
      bar.style.animationDuration = `${(1 + Math.random() * 0.8).toFixed(2)}s`
      el.appendChild(bar)
    }
  }, [])
  return <div className="bars" ref={ref} />
}

function NotifyForm({ center }) {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    if (!isValidEmail(email)) {
      setMessage('Enter a valid email address.')
      return
    }
    setMessage(`You're on the list — we'll email ${email} when we launch.`)
    setEmail('')
  }

  return (
    <>
      <form className={`signup ${center ? 'center' : ''}`} onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="you@school.edu"
          aria-label="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button type="submit">Notify me</button>
      </form>
      <div className="form-msg" style={center ? { textAlign: 'center' } : undefined}>
        {message}
      </div>
    </>
  )
}

export default function Landing() {
  const { theme, toggleTheme } = useTheme()

  return (
    <>
      <header className="site">
        <div className="wrap nav-row">
          <div className="wordmark">
            <img src="./public/logo.png" alt="ClassWave" className="wordmark-logo" />
            ClassWave
          </div>
          <div className="landing-nav-actions">
            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
            <Link className="nav-cta" to="/login">
              Log in
            </Link>
            <a className="nav-cta nav-cta-solid" href="#notify">
              Get notified
            </a>
          </div>
        </div>
      </header>

      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <span className="badge">Coming soon · Building with schools now</span>
            <h1 className="headline">
              Every classroom playlist,
              <br />
              <em>one request away.</em>
            </h1>
            <p className="sub">
              ClassWave lets students request songs, screens them for the classroom
              automatically, and hands teachers the final say — so the class playlist stays fun
              and appropriate, without anyone digging through content by hand.
            </p>

            <div id="notify">
              <NotifyForm />
            </div>
            <p className="signup-note">
              For students, teachers, and schools. No spam — just a heads-up when we open the
              doors.
            </p>
          </div>

          <div className="wave-panel">
            <div className="wp-head">
              <span className="wp-title">Now playing · Period 3</span>
              <span className="wp-code">CODE: RM204-WAVE</span>
            </div>
            <p className="wp-disclaimer">
              Shows what's currently queued for class — not a player. Audio isn't streamed
              through the student dashboard.
            </p>
            <EqBars />

            <div className="score-card">
              <div className="row1">
                <div>
                  <div className="track">See U Tonight</div>
                  <div className="artist">Kylie Cantrall &amp; ILLIT</div>
                </div>
                <span className="status-pill status-green">
                  <span className="swatch" />
                  Approved
                </span>
              </div>
              <div className="score-bar-row">
                <div className="score-track">
                  <div className="score-fill" style={{ width: '80%' }} />
                </div>
                <span className="score-num">8/10</span>
              </div>
              <div className="score-why">
                Upbeat tempo, no flagged themes — cleared automatically.
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="students">
        <div className="wrap">
          <div className="section-head">
            <div>
              <span className="eyebrow">What's inside</span>
              <h2>Built for the whole classroom</h2>
            </div>
          </div>

          <div className="panels">
            <div className="panel student">
              <span className="who">For students</span>
              <h3>Request, don't just listen</h3>
              <ul>
                <li>Create an account and join a class with a class code</li>
                <li>Search songs and artists to find the track you want</li>
                <li>Submit a track to the classroom playlist</li>
                <li>Track a submission as approved, in review, or not classroom-appropriate</li>
                <li>See the appropriateness score and the reasoning behind it</li>
              </ul>
            </div>

            <div className="panel teacher">
              <span className="who">For teachers</span>
              <h3>Approve, don't police</h3>
              <ul>
                <li>Verified teacher accounts</li>
                <li>Create classes with a shareable class code</li>
                <li>Review submissions and approve or reject in one tap</li>
                <li>Override the automatic score with a reason</li>
                <li>Manage the live class playlist</li>
              </ul>
            </div>

            <div className="panel safety">
              <span className="who">Safety &amp; privacy</span>
              <h3>Screened before it's heard</h3>
              <ul>
                <li>Automated content analysis on every submission</li>
                <li>Plain-language classroom appropriateness score, 1–10</li>
                <li>Green / amber / red classification, with flagged themes noted</li>
                <li>Borderline calls route to the teacher for a human decision</li>
                <li>Individual search history stays private, always</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section id="moderation">
        <div className="wrap">
          <div className="section-head">
            <div>
              <span className="eyebrow">How screening works</span>
              <h2>Three outcomes, no guessing</h2>
            </div>
          </div>
          <div className="mod-strip">
            <div className="mod-chip g">
              <div className="lamp" />
              <h4>Approved</h4>
              <p>Cleared automatically and added straight to the class playlist.</p>
            </div>
            <div className="mod-chip a">
              <div className="lamp" />
              <h4>Needs review</h4>
              <p>Sent to the teacher with the score and reasoning attached for a quick call.</p>
            </div>
            <div className="mod-chip r">
              <div className="lamp" />
              <h4>Not classroom-appropriate</h4>
              <p>Held back with an explanation, so students know what to try next.</p>
            </div>
          </div>
        </div>
      </section>

      <footer>
        <div className="wrap">
          <h2>Be first on the playlist.</h2>
          <p>We're piloting ClassWave with a handful of classrooms this term.</p>
          <NotifyForm center />
          <div className="foot-meta">
            <span>ClassWave — coming soon</span>
            <a href="mailto:classwave@programmer.net">classwave@programmer.net</a>
            <span>© 2026 ClassWave</span>
          </div>
        </div>
      </footer>
    </>
  )
}
