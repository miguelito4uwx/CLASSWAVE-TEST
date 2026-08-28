export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

export function isValidClassCode(code) {
  return /^[A-Z0-9]{6}$/.test(code.trim().toUpperCase())
}
