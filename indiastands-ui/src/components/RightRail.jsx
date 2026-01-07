import React from 'react'

export default function RightRail() {
  return (
    <div className="d-grid gap-3">
      <div className="cardx p-3">
        <div className="d-flex justify-content-between align-items-center">
          <div className="fw-bold">Subscribe to Premium</div>
          <span className="badgex">New</span>
        </div>
        <div className="small text-muted mt-2">Unlock new features and higher visibility.</div>
        <button className="btn btn-primary w-100 mt-3" onClick={()=>alert('Premium: integrate later')}>Subscribe</button>
      </div>

      <div className="cardx p-3">
        <div className="d-flex justify-content-between align-items-center">
          <div className="fw-bold">Today’s News</div>
          <button className="btn btn-sm btn-outline-secondary" onClick={()=>alert('News: integrate later')}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div className="d-grid gap-2 mt-3">
          <button className="btn btn-outline-secondary text-start">
            <div className="fw-bold text-truncate">New traffic safety rules in India</div>
            <div className="small text-muted">17 hours ago • 20.2K posts</div>
          </button>
          <button className="btn btn-outline-secondary text-start">
            <div className="fw-bold text-truncate">Civic bodies to improve garbage pickup</div>
            <div className="small text-muted">10 hours ago • 65.7K posts</div>
          </button>
        </div>
      </div>

      <div className="cardx p-3">
        <div className="fw-bold">What’s happening</div>
        <div className="small text-muted mt-2">Trending in India</div>
        <div className="d-flex flex-wrap gap-2 mt-3">
          <span className="badgex">#RoadSafety</span>
          <span className="badgex">#Potholes</span>
          <span className="badgex">#WaterSupply</span>
          <span className="badgex">#CleanCity</span>
        </div>
      </div>
    </div>
  )
}
