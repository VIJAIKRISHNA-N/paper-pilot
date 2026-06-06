import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, Home, LayoutDashboard } from 'lucide-react'

export default function Navbar() {
  const location = useLocation()
  const isDashboard = location.pathname === '/dashboard'

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 navbar-glass">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">

        {/* ── Unique Logo ── */}
        <Link to="/" className="flex items-center gap-3 group">
          {/* Hexagon icon badge — unique to Paper Pilot */}
          <div className="logo-icon group-hover:rotate-12 transition-transform duration-300" />

          {/* Wordmark */}
          <span className="logo-mark">
            <span className="logo-s">Paper </span>
            <span className="logo-glyph">Pilot</span>
          </span>

          {/* Pulse dot — active indicator */}
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse-glow" />
        </Link>

        {/* ── Navigation ── */}
        <div className="flex items-center gap-2">
          {!isDashboard && (
            <div className="hidden md:flex items-center gap-1 mr-4">
              <a
                href="#features"
                className="text-slate-400 hover:text-white text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-white/5 transition-all duration-200"
              >
                Features
              </a>
              <a
                href="#how-it-works"
                className="text-slate-400 hover:text-white text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-white/5 transition-all duration-200"
              >
                How It Works
              </a>
            </div>
          )}

          {isDashboard ? (
            <Link
              to="/"
              className="btn-ghost text-sm py-2 px-4 flex items-center gap-2"
            >
              <Home size={14} />
              <span>Home</span>
            </Link>
          ) : (
            <Link
              to="/dashboard"
              className="btn-primary text-sm py-2 px-5 flex items-center gap-2"
            >
              <span style={{ position: 'relative', zIndex: 1 }}>Launch App</span>
              <ArrowRight size={14} style={{ position: 'relative', zIndex: 1 }} />
            </Link>
          )}
        </div>
      </div>
    </nav>
  )
}
