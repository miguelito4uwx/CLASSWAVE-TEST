import { CLASSIFICATIONS } from '../utils/constants'

export default function StatusPill({ classification }) {
  const meta = CLASSIFICATIONS[classification] ?? { label: classification, color: 'amber' }
  return (
    <span className={`status-pill status-${meta.color}`}>
      <span className="swatch" aria-hidden="true" />
      {meta.label}
    </span>
  )
}
