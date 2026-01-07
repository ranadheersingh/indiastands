import React, { useEffect, useMemo, useState } from 'react'
import { ensureDb, getDb, setDb, addAudit } from '../state/db.js'
import { useAuth } from '../state/auth.jsx'

export default function AdminPage() {
  const { user } = useAuth()
  const [db, setDbState] = useState(null)

  useEffect(() => {
    ensureDb().then(()=>setDbState(getDb()))
  }, [])

  const audits = useMemo(()=> (db?.audit || []), [db])

  const reset = async () => {
    if (!confirm('Reset demo DB to seed?')) return
    localStorage.removeItem('indiastands_db_v1')
    localStorage.removeItem('indiastands_auth_v1')
    location.href = '/'
  }

  const setPostStatus = (postId, status) => {
    const db2 = getDb()
    const p = (db2.posts||[]).find(x=>x.id===postId)
    if (!p) return
    p.status = status
    addAudit('ADMIN_SET_STATUS', { postId, status }, user.email)
    setDb(db2)
    setDbState(db2)
  }

  if (!db) return <div className="cardx p-3">Loading…</div>

  return (
    <div className="d-grid gap-3">
      <div className="cardx p-3">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <div className="h5 fw-bold mb-1">Admin Console</div>
            <div className="small text-muted">Moderation + Audit logs (mock).</div>
          </div>
          <button className="btn btn-outline-secondary" onClick={reset}>
            <i className="fa-solid fa-rotate me-1"></i>Reset Demo DB
          </button>
        </div>
      </div>

      <div className="cardx p-3">
        <div className="fw-bold mb-2">Moderation</div>
        <div className="table-responsive">
          <table className="table table-sm align-middle">
            <thead>
              <tr>
                <th>Post</th>
                <th>Current Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {(db.posts||[]).map(p => (
                <tr key={p.id}>
                  <td>
                    <div className="fw-bold">{p.title}</div>
                    <div className="small text-muted">{p.id}</div>
                  </td>
                  <td><span className="badgex">{p.status || 'LIVE'}</span></td>
                  <td className="d-flex gap-2 flex-wrap">
                    <button className="btn btn-outline-secondary btn-sm" onClick={()=>setPostStatus(p.id,'LIVE')}>Mark LIVE</button>
                    <button className="btn btn-outline-secondary btn-sm" onClick={()=>setPostStatus(p.id,'ADMIN_REVIEW')}>Review</button>
                    <button className="btn btn-outline-danger btn-sm" onClick={()=>setPostStatus(p.id,'REMOVED')}>Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="cardx p-3">
        <div className="fw-bold mb-2">Audit Logs</div>
        <div className="table-responsive">
          <table className="table table-sm">
            <thead>
              <tr>
                <th>Time</th>
                <th>Actor</th>
                <th>Action</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {audits.map(a => (
                <tr key={a.id}>
                  <td className="small text-muted">{new Date(a.at).toLocaleString()}</td>
                  <td>{a.actor}</td>
                  <td><span className="badgex">{a.action}</span></td>
                  <td className="small">{JSON.stringify(a.details)}</td>
                </tr>
              ))}
              {!audits.length && (
                <tr><td colSpan="4" className="text-center small text-muted">No audit events yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
