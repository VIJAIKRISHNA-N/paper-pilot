import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Home, LayoutDashboard, Info, LogOut, User } from 'lucide-react'

export default function Navbar() {
  const location  = useLocation()
  const navigate  = useNavigate()
  const isDashboard = location.pathname === '/dashboard'
  const isLogin     = location.pathname === '/login'
  const user        = JSON.parse(localStorage.getItem('pp_user') || 'null')

  const handleSignOut = () => {
    localStorage.removeItem('pp_user')
    navigate('/')
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 navbar-glass">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">

        {/* ── Logo ── */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="logo-icon group-hover:rotate-12 transition-transform duration-300" />
          <span className="logo-mark">
            <span className="logo-s">Paper </span>
            <span className="logo-glyph">Pilot</span>
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse-glow" />
        </Link>

        {/* ── Nav links ── */}
        <div className="flex items-center gap-2">

          {/* Middle links — shown on home/about, hidden on dashboard & login */}
          {!isDashboard && !isLogin && (
            <div className="hidden md:flex items-center gap-1 mr-3">
              <Link
                to="/about"
                className="flex items-center gap-1.5 text-slate-400 hover:text-white text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-white/5 transition-all duration-200"
              >
                <Info size={13} />
                About
              </Link>
              <a
                href="#how-it-works"
                className="text-slate-400 hover:text-white text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-white/5 transition-all duration-200"
              >
                How It Works
              </a>
            </div>
          )}

          {/* Dashboard → Home button */}
          {isDashboard && (
            <Link to="/" className="btn-ghost text-sm py-2 px-4 flex items-center gap-2 mr-2">
              <Home size={14} />
              <span>Home</span>
            </Link>
          )}

          {/* User avatar + sign out (if logged in) */}
          {user && (
            <div className="flex items-center gap-2">
              <div
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl"
                style={{ background: 'rgba(34,211,238,0.07)', border: '1px solid rgba(34,211,238,0.15)' }}
              >
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #22D3EE, #818CF8)' }}
                >
                  <User size={11} className="text-white" />
                </div>
                <span className="text-cyan-300 text-xs font-semibold hidden sm:block">
                  {user.name?.split(' ')[0] || user.email?.split('@')[0]}
                </span>
              </div>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-1.5 text-slate-500 hover:text-red-400 text-xs font-medium px-2.5 py-1.5 rounded-lg hover:bg-red-500/10 transition-all duration-200"
                title="Sign out"
              >
                <LogOut size={13} />
                <span className="hidden sm:block">Sign Out</span>
              </button>
            </div>
          )}

          {/* CTA button — show when not logged in and not on login page */}
          {!user && !isLogin && (
            <Link
              to="/login"
              className="btn-primary text-sm py-2 px-5 flex items-center gap-2"
            >
              <span style={{ position: 'relative', zIndex: 1 }}>
                {isDashboard ? 'Sign In' : 'Launch App'}
              </span>
              <ArrowRight size={14} style={{ position: 'relative', zIndex: 1 }} />
            </Link>
          )}

          {/* Dashboard link — show when logged in and not already on dashboard */}
          {user && !isDashboard && (
            <Link
              to="/dashboard"
              className="btn-primary text-sm py-2 px-5 flex items-center gap-2"
            >
              <LayoutDashboard size={14} style={{ position: 'relative', zIndex: 1 }} />
              <span style={{ position: 'relative', zIndex: 1 }}>Dashboard</span>
            </Link>
          )}
        </div>
      </div>
    </nav>
  )
}
