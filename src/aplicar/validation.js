// Validações do quiz /aplicar/ — copiadas verbatim das regras do
// aplicar/index.html original (função validate()).

export function validateName(value) {
  return (value || '').trim().length >= 2
}

export function normalizeInstagram(value) {
  return '@' + (value || '').trim().replace(/^@/, '')
}

export function validateInstagram(value) {
  return (value || '').trim().replace(/^@/, '').length >= 2
}

export function validateEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((value || '').trim())
}

export function validateMotivo(value) {
  return (value || '').trim().length >= 10
}
