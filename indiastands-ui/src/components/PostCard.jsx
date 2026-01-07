import React, { useMemo, useState } from 'react'
import { addAudit, getDb, setDb } from '../state/db.js'
import { useAuth } from '../state/auth.jsx'

function sumVotes(p){ return (p.poll?.options||[]).reduce((a,o)=>a+(o.votes||0),0) }
function pct(v,total){ return total ? Math.round(v*100/total) : 0 }
function fmt(iso){ try { return new Date(iso).toLocaleString() } catch { return iso } }

export default function PostCard({ post, onChanged }) {
  const { user } = useAuth()
  const total = useMemo(()=>sumVotes(post), [post])
  const canAct = user && (user.role === 'VERIFIED' || user.role === 'ADMIN')
  const [busy, setBusy] = useState(false)

  const doVote = async (key) => {
    if (!canAct) return alert('Login as verified user to vote.')
    setBusy(true)
    try {
      const db = getDb()
      const p = (db.posts||[]).find(x=>x.id===post.id)
      const opt = (p.poll?.options||[]).find(o=>o.key===key)
      if (opt) opt.votes = (opt.votes||0) + 1
      addAudit('VOTE', { postId: post.id, option: key }, user.email)
      setDb(db)
      onChanged?.()
    } finally {
      setBusy(false)
    }
  }

  const doPledge = async () => {
    if (!canAct) return alert('Login as verified user to pledge.')
    const db = getDb()
    const p = (db.posts||[]).find(x=>x.id===post.id)
    p.pledges24h = (p.pledges24h||0) + 1
    addAudit('PLEDGE', { postId: post.id }, user.email)
    setDb(db)
    onChanged?.()
    alert('Pledge recorded (mock).')
  }

  const doComplaint = async () => {
    if (!canAct) return alert('Login as verified user to complain.')
    const reason = prompt('Complaint reason (mock):', 'Spam / Wrong info / Offensive')
    if (!reason) return
    const db = getDb()
    const p = (db.posts||[]).find(x=>x.id===post.id)
    p.complaintsUnique = (p.complaintsUnique||0) + 1
    addAudit('COMPLAINT', { postId: post.id, reason }, user.email)
    setDb(db)
    onChanged?.()
    alert('Complaint submitted (mock).')
  }

  return (
    <div className="cardx p-3">
      <div className="d-flex justify-content-between align-items-start gap-2 flex-wrap">
        <div>
          <div className="postTitle">{post.title}</div>
          <div className="d-flex flex-wrap gap-2 mt-2">
            <span className="badgex"><i className="fa-solid fa-circle-dot me-1"></i>{post.status || 'LIVE'}</span>
            <span className="badgex"><i className="fa-solid fa-clock me-1"></i>{fmt(post.createdAt)}</span>
            <span className="badgex"><i className="fa-solid fa-eye me-1"></i>{post.views24h || 0} views</span>
          </div>
        </div>

        <button className="btn btn-outline-secondary btn-sm" onClick={()=>alert('Details screen: integrate later')}>
          Open <i className="fa-solid fa-arrow-right ms-1"></i>
        </button>
      </div>

      <div className="postContent mt-3">{post.content}</div>

      <div className="d-flex flex-wrap gap-2 mt-3">
        {(post.zones||[]).map(z => (
          <span key={z} className="zone-tag"><i className="fa-solid fa-map"></i>{z}</span>
        ))}
      </div>

      <hr className="hr-soft my-3" />

      <div className="fw-bold mb-2"><i className="fa-solid fa-chart-simple me-2"></i>Poll snapshot</div>

      <div className="d-grid gap-2">
        {(post.poll?.options || []).map(o => {
          const p = pct(o.votes || 0, total)
          return (
            <div key={o.key} className="poll-option">
              <div className="d-flex justify-content-between align-items-center">
                <div className="fw-bold">{o.label}</div>
                <div className="badgex">{o.votes || 0} ({p}%)</div>
              </div>
              <div className="poll-bar mt-2"><div style={{ width: p + '%' }} /></div>

              <div className="mt-2">
                <button className="linkLike" disabled={busy} onClick={()=>doVote(o.key)}>
                  <i className="fa-solid fa-check me-1"></i>Vote {o.label}
                </button>
              </div>
            </div>
          )
        })}
      </div>

      <div className="d-flex flex-wrap gap-2 mt-3">
        <button className="btn btn-primary btn-sm" onClick={()=>doVote('FOR')} disabled={busy}>
          <i className="fa-solid fa-user-check me-1"></i>Quick Vote
        </button>
        <button className="btn btn-outline-secondary btn-sm" onClick={doPledge}>
          <i className="fa-solid fa-hand-holding-heart me-1"></i>Pledge Support
        </button>
        <button className="btn btn-outline-secondary btn-sm" onClick={doComplaint}>
          <i className="fa-solid fa-flag me-1"></i>Complaint
        </button>
      </div>

      <div className="small text-muted mt-3">
        24h signals (mock): Votes {total} • Pledges {post.pledges24h || 0} • Complaints {post.complaintsUnique || 0}
      </div>
    </div>
  )
}
