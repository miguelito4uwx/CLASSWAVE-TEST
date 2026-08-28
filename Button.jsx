export default function Button({
  children,
  variant = 'primary',
  as = 'button',
  className = '',
  ...props
}) {
  const Tag = as
  return (
    <Tag className={`btn btn-${variant} ${className}`.trim()} {...props}>
      {children}
    </Tag>
  )
}
