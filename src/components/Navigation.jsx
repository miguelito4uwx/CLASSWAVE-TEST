import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useTheme } from '../hooks/useTheme'
import { signOut } from '../services/auth'

const links = [
  { to: '/app', label: 'Dashboard', end: true },
  { to: '/app/classes', label: 'Classes' },
  { to: '/app/requests', label: 'My requests' },
  { to: '/app/moderation', label: 'Moderation', teacherOnly: true },
  { to: '/app/profile', label: 'Profile' },
  { to: '/app/admin', label: 'Admin', ownerOnly: true },
  { to: '/app/help', label: 'Help' }
]

export default function Navigation() {
  const [open, setOpen] = useState(false)
  const { role } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    navigate('/')
  }

  const visibleLinks = links.filter(
    (l) => (!l.teacherOnly || role === 'teacher') && (!l.ownerOnly || role === 'owner')
  )

  return (
    <header className="app-nav">
      <div className="wrap app-nav-row">
        <NavLink to="/app" className="wordmark" end>
          <img src="./public/logo.png" alt="ClassWave" className="wordmark-logo" />
          ClassWave
        </NavLink>

        <button
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="app-nav-links"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">Toggle menu</span>
          <span className="nav-toggle-bar" />
          <span className="nav-toggle-bar" />
          <span className="nav-toggle-bar" />
        </button>

        <nav id="app-nav-links" className={`app-nav-links ${open ? 'is-open' : ''}`}>
          {visibleLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => `app-nav-link ${isActive ? 'is-active' : ''}`}
              onClick={() => setOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <button className="btn btn-secondary nav-signout" onClick={handleSignOut}>
            Sign out
          </button>
        </nav>
      </div>
    </header>
  )
}
