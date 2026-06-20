import { Link, useLocation } from 'react-router-dom'
import { BrainCircuit, LogOut, LogIn } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const location = useLocation()
  const { user, logout, loading } = useAuth()

  const linkMuted = { color: 'var(--readable-muted)' }
  const linkActive = { color: 'var(--readable-accent-strong)' }

  return (
    <nav
      className="sticky top-0 z-50 border-b"
      style={{ backgroundColor: '#27272a', borderColor: 'var(--surface-border)' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-10">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="rounded-xl bg-gradient-to-br from-teal-400 to-sky-600 p-2 shadow-lg shadow-teal-500/25 group-hover:shadow-teal-500/40 transition-shadow">
                <BrainCircuit className="h-6 w-6 text-white" strokeWidth={2} />
              </div>
              <span className="font-display font-bold text-lg tracking-tight text-white">ResumeIQ</span>
            </Link>

            <div className="hidden sm:flex items-center gap-1">
              <Link
                to="/"
                className="px-3 py-2 rounded-lg text-sm font-semibold transition-colors"
                style={location.pathname === '/' ? { ...linkActive, backgroundColor: 'rgba(255,255,255,0.08)' } : linkMuted}
              >
                Analyzer
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {loading ? (
              <div className="h-5 w-5 rounded-full border-2 border-teal-400 border-t-transparent animate-spin" />
            ) : user ? (
              <>
                <span className="hidden sm:inline text-sm" style={{ color: 'var(--readable-fg)' }}>
                  <span style={{ color: 'var(--readable-subtle)' }}>Hi,</span>{' '}
                  <span className="font-semibold" style={{ color: 'var(--readable-accent-strong)' }}>
                    {user.username}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold hover:bg-red-500/15 transition-colors"
                  style={{ color: 'var(--readable-muted)' }}
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Sign out</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold hover:bg-white/10 transition-colors"
                  style={{ color: 'var(--readable-fg)' }}
                >
                  <LogIn className="h-4 w-4" />
                  Log in
                </Link>
                <Link
                  to="/signup"
                  className="rounded-xl px-4 py-2 text-sm font-bold text-white shadow-md transition-shadow hover:brightness-110"
                  style={{
                    background: 'linear-gradient(90deg, #14b8a6, #0284c7)',
                    boxShadow: '0 4px 14px rgba(20, 184, 166, 0.35)',
                  }}
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
