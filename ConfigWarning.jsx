export default function ConfigWarning({ children }) {
  return (
    <div className="config-warning" role="status">
      <strong>Setup needed:</strong> {children}
    </div>
  )
}
