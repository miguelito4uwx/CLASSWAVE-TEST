// Every teacher account on ClassWave is a verified teacher account — there's
// no separate manual verification queue yet, so the badge is shown for any
// profile with role 'teacher'. Centralizing it here means the "who counts as
// verified" rule lives in exactly one place.
export default function VerifiedBadge({ size = 16, title = 'Verified teacher' }) {
  return (
    <span className="verified-badge" title={title} aria-label={title}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M12 1.5l2.6 1.53 3.02-.2 1.02 2.85 2.62 1.5-.86 2.98.86 2.98-2.62 1.5-1.02 2.85-3.02-.2L12 19.8l-2.6-1.53-3.02.2-1.02-2.85-2.62-1.5.86-2.98-.86-2.98 2.62-1.5 1.02-2.85 3.02.2L12 1.5z"
          fill="currentColor"
        />
        <path
          d="M8.2 12.3l2.4 2.4 5-5.4"
          stroke="var(--surface)"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
    </span>
  )
}

/** Small helper: name + verified badge together, since this pairing shows up
 * everywhere (class headers, rosters, review queues, profile page). */
export function TeacherName({ name, role, size }) {
  return (
    <span className="teacher-name">
      {name}
      {role === 'teacher' && <VerifiedBadge size={size} />}
    </span>
  )
}
