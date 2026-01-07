import React, { useEffect, useMemo, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../state/auth.jsx";
import { ensureDb, getDb } from "../state/db.js";

/**
 * Fixes:
 * - Avoid rendering objects directly (zone object -> zone.name)
 * - Unique keys (zone.id or fallback to name/index)
 * - Mobile friendly: closes sidebar after navigation (via onNavigate prop)
 */
export default function LeftNav({ onNavigate }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [zones, setZones] = useState([]);

  useEffect(() => {
    let alive = true;
    ensureDb().then(() => {
      if (!alive) return;
      const db = getDb();
      const list = Array.isArray(db?.zones) ? db.zones : [];
      setZones(list.slice(0, 10));
    });
    return () => {
      alive = false;
    };
  }, []);

  const navItems = useMemo(
    () => [
      { to: "/", label: "Home" },
      { to: "/explore", label: "Explore" },
      { to: "/notifications", label: "Notifications" },
      { to: "/follow", label: "Follow" },
      { to: user ? "/logout" : "/login", label: user ? "Logout" : "Login" },
    ],
    [user]
  );

  const handleNav = (to) => {
    if (to === "/logout") {
      logout();
      navigate("/");
      onNavigate?.();
      return;
    }
    navigate(to);
    onNavigate?.();
  };

  return (
    <div className="card glass leftnav">
      {/* Brand block (desktop sidebar) */}
      <div className="leftnav-brand">
        <div className="leftnav-brand-row">
          <span className="badge-soft">🇮🇳 India</span>
        </div>

        <div className="leftnav-title">IndiaStands</div>
        <div className="leftnav-sub">UI Prototype</div>
      </div>

      <div className="leftnav-actions">
        {navItems.map((item) => (
          <button
            key={item.to}
            className={`nav-btn ${item.to === "/"
              ? (window.location.pathname === "/" ? "active" : "")
              : (window.location.pathname.startsWith(item.to) ? "active" : "")
            }`}
            onClick={() => handleNav(item.to)}
            type="button"
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="divider" />

      <div className="zones-header">
        <div className="zones-title">Your Zones</div>
        <div className="zones-pill">Zones</div>
      </div>

      <div className="zones-list">
        {zones.length === 0 ? (
          <div className="muted small">No zones loaded (mock DB).</div>
        ) : (
          zones.map((z, idx) => {
            const id = z?.id ?? `${z?.name ?? "zone"}-${idx}`;
            const name = typeof z === "string" ? z : (z?.name ?? "Unknown zone");
            return (
              <button
                key={String(id)}
                className="zone-chip"
                type="button"
                title={name}
                onClick={() => {
                  // You can wire this later to filter by zone
                  onNavigate?.();
                }}
              >
                {name}
              </button>
            );
          })
        )}
      </div>

      <div className="divider" />

      <div className="leftnav-footer">
        {!user ? (
          <div className="muted small">
            Browsing anonymously <br />
            (read-only)
          </div>
        ) : (
          <div className="small">
            Logged in as <b>{user.email}</b>
            <div className="muted">{user.role}</div>
          </div>
        )}

        <div className="muted tiny" style={{ marginTop: 10 }}>
          Data: <code>public/feed-data.json</code> + LocalStorage
        </div>
      </div>
    </div>
  );
}

