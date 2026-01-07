import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../state/auth.jsx'

export default function LoginPage() {
  const nav = useNavigate()
  const { login } = useAuth()
  const [email, setEmail] = useState('demo@indiastands.app')
  const [password, setPassword] = useState('demo123')
  const [err, setErr] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    const res = await login(email.trim(), password)
    if (!res.ok) return setErr(res.message || 'Login failed')
    nav('/')
  }

  return (
    <div className="cardx p-3">
      <div className="h5 fw-bold mb-2">Login</div>
      <div className="small text-muted mb-3">Use demo credentials (mock auth stored in LocalStorage).</div>

      <form onSubmit={submit} className="d-grid gap-2" style={{maxWidth: 420}}>
        <input className="form-control" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" />
        <input className="form-control" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" type="password" />
        {err && <div className="text-danger small">{err}</div>}
        <button className="btn btn-primary">Login</button>
      </form>

      <hr className="hr-soft my-3" />

      <div className="small">
        <div><b>Verified user:</b> demo@indiastands.app / demo123</div>
        <div><b>Admin:</b> admin@indiastands.app / admin123</div>
      </div>
    </div>
  )
}
