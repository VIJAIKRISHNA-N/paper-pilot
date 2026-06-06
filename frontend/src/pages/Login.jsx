import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Mail, Lock, User, Eye, EyeOff, Sparkles, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react'

export default function Login() {
  const navigate = useNavigate()
  const [mode, setMode]               = useState('signin')
  const [form, setForm]               = useState({ name: '', email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading]         = useState(false)
  const [error, setError]             = useState('')

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    await new Promise(r => setTimeout(r, 1000))

    const users = JSON.parse(localStorage.getItem('pp_users') || '[]')

    if (mode === 'signup') {
      if (users.find(u => u.email === form.email)) {
        setError('An account with this email already exists.')
        setLoading(false)
        return
      }
      if (form.password.length < 6) {
        setError('Password must be at least 6 characters.')
        setLoading(false)
        return
      }
      const newUser = { name: form.name, email: form.email, password: form.password }
      localStorage.setItem('pp_users', JSON.stringify([...users, newUser]))
      localStorage.setItem('pp_user', JSON.stringify(newUser))
      navigate('/dashboard')
    } else {
      const user = users.find(u => u.email === form.email && u.password === form.password)
      if (!user) {
        setError('Invalid email or password. Please try again.')
        setLoading(false)
        return
      }
      localStorage.setItem('pp_user', JSON.stringify(user))
      navigate('/dashboard')
    }
  }

  const inputBase = {
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)',
  }

  return (
    <div className="min-h-screen animated-bg flex items-center justify-center px-6 relative overflow-hidden">

      {/* Ambient orbs */}
      <div className="orb w-[520px] h-[520px] bg-cyan-500/10 -top-40 -left-40 animate-drift" />
      <div className="orb w-[420px] h-[420px] bg-violet-600/12 -bottom-20 -right-32 animate-drift-slow" />
      <div className="orb w-64 h-64 bg-indigo-500/08 top-1/2 left-1/2 -translate-x-1/2 animate-drift" />
      <div className="absolute inset-0 grid-lines pointer-events-none" />

      <div className="w-full max-w-md relative z-10">

        {/* Logo */}
        <div className="text-center mb-8 animate-fade-in">
          <Link to="/" className="inline-flex items-center gap-3 mb-5 group">
            <div className="logo-icon group-hover:rotate-12 transition-transform duration-300" style={{ width: 42, height: 42, fontSize: 17 }} />
            <span className="logo-mark text-2xl">
              <span className="logo-s">Paper </span>
              <span className="logo-glyph">Pilot</span>
            </span>
          </Link>
          <h1 className="text-3xl font-black text-white mb-2 tracking-tight">
            {mode === 'signin' ? 'Welcome back ✈️' : 'Get started free'}
          </h1>
          <p className="text-slate-500 text-sm">
            {mode === 'signin'
              ? 'Sign in to access your AI research tools'
              : 'Create your account and start piloting research'}
          </p>
        </div>

        {/* Card */}
        <div className="glass-card p-8 animate-slide-up" style={{ animationDelay: '0.1s' }}>

          {/* Mode toggle */}
          <div className="flex gap-1 p-1 rounded-xl mb-6"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
            {[
              { key: 'signin', label: 'Sign In' },
              { key: 'signup', label: 'Sign Up' },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => { setMode(key); setError(''); setForm({ name: '', email: '', password: '' }) }}
                className="flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200"
                style={mode === key ? {
                  background: 'linear-gradient(135deg, rgba(34,211,238,0.15), rgba(129,140,248,0.15))',
                  color: '#22D3EE',
                  border: '1px solid rgba(34,211,238,0.25)',
                } : { color: '#64748B' }}
              >
                {label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Name — signup only */}
            {mode === 'signup' && (
              <div className="animate-fade-in">
                <label className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1.5 block">
                  Full Name
                </label>
                <div className="relative">
                  <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600" />
                  <input
                    name="name" type="text" required
                    value={form.name} onChange={handleChange}
                    placeholder="John Doe"
                    className="w-full pl-10 pr-4 py-3 rounded-xl text-sm text-white placeholder-slate-600 outline-none transition-all duration-200"
                    style={inputBase}
                    onFocus={e => e.target.style.borderColor = 'rgba(34,211,238,0.45)'}
                    onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
                  />
                </div>
              </div>
            )}

            {/* Email */}
            <div>
              <label className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1.5 block">
                Email Address
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600" />
                <input
                  name="email" type="email" required
                  value={form.email} onChange={handleChange}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl text-sm text-white placeholder-slate-600 outline-none transition-all duration-200"
                  style={inputBase}
                  onFocus={e => e.target.style.borderColor = 'rgba(34,211,238,0.45)'}
                  onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1.5 block">
                Password
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600" />
                <input
                  name="password" type={showPassword ? 'text' : 'password'} required
                  value={form.password} onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-12 py-3 rounded-xl text-sm text-white placeholder-slate-600 outline-none transition-all duration-200"
                  style={inputBase}
                  onFocus={e => e.target.style.borderColor = 'rgba(34,211,238,0.45)'}
                  onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(p => !p)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-400 transition-colors"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {mode === 'signup' && (
                <p className="text-slate-700 text-xs mt-1.5">Minimum 6 characters</p>
              )}
            </div>

            {/* Error message */}
            {error && (
              <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl animate-fade-in"
                style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
                <AlertCircle size={14} className="text-red-400 flex-shrink-0" />
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              id="auth-submit-btn"
              className="w-full py-3.5 rounded-xl font-bold text-white text-sm transition-all duration-200 active:scale-95 disabled:opacity-60 mt-2 flex items-center justify-center gap-2"
              style={{
                background: loading
                  ? 'rgba(14,165,233,0.3)'
                  : 'linear-gradient(135deg, #0EA5E9, #6366F1)',
                boxShadow: loading ? 'none' : '0 4px 25px rgba(99,102,241,0.4)',
              }}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  {mode === 'signin' ? 'Signing in…' : 'Creating account…'}
                </>
              ) : (
                <>
                  <Sparkles size={15} />
                  {mode === 'signin' ? 'Sign In' : 'Create Account'}
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/[0.06]" />
            </div>
            <div className="relative flex justify-center">
              <span className="px-3 text-slate-700 text-xs" style={{ background: 'var(--bg-card)' }}>
                OR CONTINUE WITH
              </span>
            </div>
          </div>

          {/* Demo login */}
          <button
            onClick={() => {
              setForm({ name: 'Demo User', email: 'demo@paperpilot.ai', password: 'demo123' })
              setMode('signin')
              const users = JSON.parse(localStorage.getItem('pp_users') || '[]')
              if (!users.find(u => u.email === 'demo@paperpilot.ai')) {
                localStorage.setItem('pp_users', JSON.stringify([
                  ...users,
                  { name: 'Demo User', email: 'demo@paperpilot.ai', password: 'demo123' }
                ]))
              }
            }}
            className="w-full py-3 rounded-xl text-sm font-medium text-slate-400 hover:text-white transition-all duration-200 border border-white/[0.08] hover:border-white/20 hover:bg-white/[0.04] flex items-center justify-center gap-2"
          >
            <CheckCircle size={14} className="text-emerald-400" />
            Use Demo Account
          </button>
        </div>

        {/* Footer note */}
        <p className="text-center text-slate-700 text-xs mt-5">
          By continuing, you agree to Paper Pilot's{' '}
          <span className="text-slate-500 hover:text-slate-300 cursor-pointer transition-colors">Terms</span>
          {' '}&amp;{' '}
          <span className="text-slate-500 hover:text-slate-300 cursor-pointer transition-colors">Privacy Policy</span>
        </p>
      </div>
    </div>
  )
}
