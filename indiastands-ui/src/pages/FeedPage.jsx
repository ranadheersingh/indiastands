import React, { useEffect, useMemo, useState } from 'react'
import PostCard from '../components/PostCard.jsx'
import { ensureDb, getDb, setDb, addAudit } from '../state/db.js'
import { useAuth } from '../state/auth.jsx'

function uniqZones(posts){
  const s = new Set()
  posts.forEach(p => (p.zones||[]).forEach(z => s.add(z)))
  return Array.from(s)
}

// ✅ Normalize zone items into strings (handles db.zones objects like {id,name,type})
function normalizeZoneName(z){
  if (!z) return ''
  if (typeof z === 'string') return z
  return z.name || z.id || ''
}

export default function FeedPage() {
  const { user } = useAuth()
  const [db, setDbState] = useState(null)
  const [q, setQ] = useState('')
  const [zone, setZone] = useState('ALL')
  const [status, setStatus] = useState('ALL')

  const refresh = () => setDbState(getDb())

  useEffect(() => {
    ensureDb().then(() => setDbState(getDb())).catch((e)=>alert(e.message))
  }, [])

  // ✅ zonesForSelect is ALWAYS array of strings (safe for <option>)
  const zonesForSelect = useMemo(() => {
    if (!db) return []
    if (db.zones?.length) {
      return db.zones
        .map(normalizeZoneName)
        .filter(Boolean)
    }
    return uniqZones(db.posts || [])
  }, [db])

  const filtered = useMemo(() => {
    if (!db) return []
    let posts = (db.posts || []).slice().sort((a,b)=> new Date(b.createdAt) - new Date(a.createdAt))

    if (zone !== 'ALL') posts = posts.filter(p => (p.zones||[]).includes(zone))
    if (status !== 'ALL') posts = posts.filter(p => (p.status||'LIVE') === status)

    if (q.trim()) {
      const t = q.trim().toLowerCase()
      posts = posts.filter(p =>
        (p.title||'').toLowerCase().includes(t) ||
        (p.content||'').toLowerCase().includes(t)
      )
    }
    return posts
  }, [db, q, zone, status])

  const canCreate = user && (user.role === 'VERIFIED' || user.role === 'ADMIN')

  const createPost = () => {
    if (!canCreate) return alert('Login as verified user to create a post.')
    const title = prompt('Post title:', 'New civic issue')
    if (!title) return
    const content = prompt('Post description:', 'Describe the problem and expected action...')
    if (!content) return
    const z = prompt('Zones (comma separated):', 'India (National)')
    const zonesArr = (z || 'India (National)').split(',').map(s=>s.trim()).filter(Boolean)

    const db2 = getDb()
    db2.posts = db2.posts || []
    db2.posts.unshift({
      id: 'p_' + Math.random().toString(16).slice(2),
      title,
      content,
      zones: zonesArr,
      status: 'LIVE',
      createdAt: new Date().toISOString(),
      views24h: Math.floor(Math.random()*500)+50,
      poll: { options: [
        { key:'FOR', label:'For', votes: 0 },
        { key:'AGAINST', label:'Against', votes: 0 },
        { key:'NEUTRAL', label:'Neutral', votes: 0 },
      ]},
      pledges24h: 0,
      complaintsUnique: 0
    })
    addAudit('CREATE_POST', { title, zones: zonesArr }, user.email)
    setDb(db2)
    setDbState(db2)
  }

  if (!db) return <div className="cardx p-3">Loading…</div>

  return (
    <div className="cardx p-3">
      <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
        <div>
          <div className="h5 fw-bold mb-1">What’s happening in your zones?</div>
          <div className="small text-muted">
            {!user ? 'Anonymous: read-only. Login to vote/pledge/complain.' : `Logged in: ${user.email} (${user.role})`}
          </div>
        </div>

        <div className="d-flex gap-2 flex-wrap">
          <input
            className="form-control form-control-sm"
            style={{maxWidth: 260}}
            value={q}
            onChange={e=>setQ(e.target.value)}
            placeholder="Search posts..."
          />

          <select
            className="form-select form-select-sm"
            style={{maxWidth: 220}}
            value={zone}
            onChange={e=>setZone(e.target.value)}
          >
            <option value="ALL">All zones</option>
            {zonesForSelect.map((z) => (
              <option key={z} value={z}>{z}</option>
            ))}
          </select>

          <select
            className="form-select form-select-sm"
            style={{maxWidth: 180}}
            value={status}
            onChange={e=>setStatus(e.target.value)}
          >
            <option value="ALL">All</option>
            <option value="LIVE">LIVE</option>
            <option value="ADMIN_REVIEW">ADMIN_REVIEW</option>
          </select>

          <button className="btn btn-primary btn-sm" onClick={createPost}>
            <i className="fa-solid fa-plus me-1"></i>Create Post
          </button>
        </div>
      </div>

      <hr className="hr-soft my-3" />

      <div className="d-grid gap-3">
        {filtered.map(p => (
          <PostCard key={p.id} post={p} onChanged={refresh} />
        ))}
      </div>

      {!filtered.length && (
        <div className="text-center small text-muted py-4">No posts found for your filter.</div>
      )}
    </div>
  )
}

