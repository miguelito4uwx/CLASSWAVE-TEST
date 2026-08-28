import Card from '../components/Card'
import Button from '../components/Button'

const SUPPORT_EMAIL = 'classwave@programmer.net'

export default function Help() {
  return (
    <div className="wrap page">
      <div className="page-head">
        <div>
          <span className="eyebrow">Help</span>
          <h1>Get support</h1>
        </div>
      </div>

      <div className="dashboard-grid">
        <Card>
          <h2>Email us</h2>
          <p className="muted">
            Run into a bug, have a question about how ClassWave works, or need help with your
            class or account? Send us a message and we'll get back to you.
          </p>
          <p className="mono" style={{ fontSize: '1.05rem', margin: '18px 0' }}>
            {SUPPORT_EMAIL}
          </p>
          <Button as="a" href={`mailto:${SUPPORT_EMAIL}`}>
            Email {SUPPORT_EMAIL}
          </Button>
        </Card>

        <Card>
          <h2>Common questions</h2>
          <dl className="profile-info" style={{ gridTemplateColumns: '1fr' }}>
            <dt>Why was my song sent to my teacher instead of approved?</dt>
            <dd className="muted small" style={{ marginBottom: 14 }}>
              Anything that isn't a clear green light gets a human decision. Check the request's
              score and flagged themes on the Requests page for the reasoning.
            </dd>
            <dt>Can I remove a song after submitting it?</dt>
            <dd className="muted small" style={{ marginBottom: 14 }}>
              Not yet from the student side — ask your teacher to remove it from the class
              playlist, or email us and we'll help.
            </dd>
            <dt>I'm a teacher — how do students join my class?</dt>
            <dd className="muted small">
              Create a class from the Classes tab and share the class code it generates. Students
              enter that code under "Join with code."
            </dd>
          </dl>
        </Card>
      </div>
    </div>
  )
}
