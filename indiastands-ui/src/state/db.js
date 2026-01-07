import { LS_DB, loadJson, saveJson } from './storage.js'

export async function ensureDb() {
  let db = loadJson(LS_DB, null)
  if (db) return db
  const res = await fetch('/feed-data.json', { cache: 'no-store' })
  if (!res.ok) throw new Error('Cannot load /feed-data.json')
  db = await res.json()

  // add audit log + users
  db.audit = []
  db.users = [
    { id: 'u1', email: 'demo@indiastands.app', password: 'demo123', name: 'Demo User', role: 'VERIFIED' },
    { id: 'u2', email: 'admin@indiastands.app', password: 'admin123', name: 'Admin', role: 'ADMIN' }
  ]
  saveJson(LS_DB, db)
  return db
}

export function getDb() {
  return loadJson(LS_DB, null)
}
export function setDb(db) {
  saveJson(LS_DB, db)
}

export function addAudit(action, details, actorEmail = 'anonymous') {
  const db = getDb()
  if (!db) return
  db.audit = db.audit || []
  db.audit.unshift({
    id: 'a_' + Math.random().toString(16).slice(2),
    at: new Date().toISOString(),
    actor: actorEmail,
    action,
    details
  })
  db.audit = db.audit.slice(0, 200)
  setDb(db)
}
