import React, { useEffect, useState } from "react";
import LeftNav from "./LeftNav.jsx";
import RightRail from "../components/RightRail.jsx";
import { AuthProvider } from "../state/auth.jsx";

export default function Shell({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Close sidebar on ESC (mobile)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Prevent background scroll when sidebar open (mobile)
  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? "hidden" : "";
    return () => (document.body.style.overflow = "");
  }, [sidebarOpen]);

  return (
    <AuthProvider>
      <div className="app-shell">
        {/* Topbar (shows on mobile) */}
        <header className="topbar">
          <button
            className="icon-btn"
            aria-label="Open menu"
            onClick={() => setSidebarOpen(true)}
          >
            ☰
          </button>

          <div className="brand">
            <img className="brand-logo" src="/logo.png" alt="IndiaStands" onError={(e) => (e.currentTarget.style.display = "none")} />
            <div className="brand-text">
              <div className="brand-title">IndiaStands</div>
              <div className="brand-sub">UI Prototype</div>
            </div>
          </div>

          <div className="topbar-right">
            {/* keep space for future buttons (theme/profile) */}
          </div>
        </header>

        {/* Mobile overlay */}
        <div
          className={`overlay ${sidebarOpen ? "show" : ""}`}
          onClick={() => setSidebarOpen(false)}
        />

        <div className="layout">
          {/* Left sidebar */}
          <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
            <div className="sidebar-inner">
              <div className="sidebar-mobile-close">
                <button className="icon-btn" onClick={() => setSidebarOpen(false)} aria-label="Close menu">
                  ✕
                </button>
              </div>

              <LeftNav onNavigate={() => setSidebarOpen(false)} />
            </div>
          </aside>

          {/* Main */}
          <main className="main">{children}</main>

          {/* Right rail */}
          <aside className="right">
            <RightRail />
          </aside>
        </div>
      </div>
    </AuthProvider>
  );
}

