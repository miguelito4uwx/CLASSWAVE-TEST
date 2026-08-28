import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="wrap page state-block">
      <h1>Page not found</h1>
      <p>That page doesn't exist. Let's get you back on track.</p>
      <Link className="btn btn-primary" to="/">
        Back to home
      </Link>
    </div>
  )
}
