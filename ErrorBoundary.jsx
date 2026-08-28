import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    console.error('ClassWave crashed:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="state-block error-state" style={{ margin: '48px auto', maxWidth: 480 }}>
          <h3>ClassWave hit a snag</h3>
          <p>
            Something unexpected happened while rendering the page. Reloading usually fixes it.
          </p>
          <button className="btn btn-primary" onClick={() => window.location.reload()}>
            Reload
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
