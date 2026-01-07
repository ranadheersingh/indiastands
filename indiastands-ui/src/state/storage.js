export const LS_DB = 'indiastands_db_v1'
export const LS_AUTH = 'indiastands_auth_v1'

export function loadJson(key, fallback = null) {
  const raw = localStorage.getItem(key)
  if (!raw) return fallback
  try { return JSON.parse(raw) } catch { return fallback }
}
export function saveJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}
