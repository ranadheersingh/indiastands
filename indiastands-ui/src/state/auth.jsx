import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { LS_AUTH, loadJson, saveJson } from './storage.js'
import { ensureDb } from './db.js'

const AuthCtx = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadJson(LS_AUTH, null))

  useEffect(() => { ensureDb().catch(console.error) }, [])

  const login = async (email, password) => {
    const db = await ensureDb()
    const found = (db.users || []).find(u => u.email === email && u.password === password)
    if (!found) return { ok: false, message: 'Invalid email or password' }
    const safe = { id: found.id, email: found.email, name: found.name, role: found.role }
    setUser(safe)
    saveJson(LS_AUTH, safe)
    return { ok: true }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem(LS_AUTH)
  }

  const value = useMemo(() => ({ user, login, logout }), [user])
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthCtx)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
