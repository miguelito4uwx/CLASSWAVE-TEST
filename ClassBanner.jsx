// A classroom doesn't have a real photo, so the "image header" is a
// generated one: the teacher's chosen banner color as a soft gradient, plus
// their chosen emoji large in the corner. It's deterministic and free (no
// image upload/storage needed), but reads as a real header, not a plain div.
export default function ClassBanner({ color = '#7C3AED', emoji = '🎵', size = 'md', children }) {
  const style = {
    '--banner-color': color,
    background: `linear-gradient(135deg, ${color} 0%, color-mix(in srgb, ${color} 60%, #241B3B) 100%)`
  }

  return (
    <div className={`class-banner class-banner-${size}`} style={style}>
      <span className="class-banner-emoji" aria-hidden="true">
        {emoji}
      </span>
      <span className="class-banner-emoji class-banner-emoji-ghost" aria-hidden="true">
        {emoji}
      </span>
      {children && <div className="class-banner-content">{children}</div>}
    </div>
  )
}
