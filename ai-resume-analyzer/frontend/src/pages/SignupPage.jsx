import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { signup } from '../services/api'
import { X } from 'lucide-react'
import { formatAxiosError } from '../utils/formatApiError'

export default function SignupPage() {
  const [formData, setFormData] = useState({ username: '', email: '', password: '' })
  const [error, setError] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateEmail(formData.email)) {
      setError('Please enter a valid email address.')
      return
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setIsLoading(true)
    setError(null)
    try {
      await signup(formData.username, formData.email, formData.password)
      navigate('/login')
    } catch (err) {
      setError(formatAxiosError(err))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="relative z-10 flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-16">
      <div className="absolute inset-0 pointer-events-none flex justify-center">
        <div className="h-72 w-72 rounded-full bg-violet-600/15 blur-[100px]" />
      </div>

      <div className="glass-panel w-full max-w-md rounded-3xl p-8 md:p-10 relative">
        <h1 className="font-display text-2xl md:text-3xl font-bold text-center text-white mb-2">
          Create account
        </h1>
        <p className="text-center text-sm mb-8" style={{ color: 'var(--readable-muted)' }}>
          Join to save progress across sessions.
        </p>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/25 text-red-200 text-sm flex gap-2">
            <X className="h-4 w-4 shrink-0 mt-0.5" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              className="block text-xs font-bold uppercase tracking-wider mb-2"
              style={{ color: 'var(--readable-subtle)' }}
            >
              Username
            </label>
            <input
              name="username"
              type="text"
              required
              autoComplete="username"
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl border text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-teal-500/50"
              style={{ backgroundColor: 'var(--surface-inset)', borderColor: 'var(--surface-border)' }}
              placeholder="your_name"
            />
          </div>
          <div>
            <label
              className="block text-xs font-bold uppercase tracking-wider mb-2"
              style={{ color: 'var(--readable-subtle)' }}
            >
              Email
            </label>
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl border text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-teal-500/50"
              style={{ backgroundColor: 'var(--surface-inset)', borderColor: 'var(--surface-border)' }}
              placeholder="you@university.edu"
            />
          </div>
          <div>
            <label
              className="block text-xs font-bold uppercase tracking-wider mb-2"
              style={{ color: 'var(--readable-subtle)' }}
            >
              Password
            </label>
            <input
              name="password"
              type="password"
              required
              autoComplete="new-password"
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl border text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-teal-500/50"
              style={{ backgroundColor: 'var(--surface-inset)', borderColor: 'var(--surface-border)' }}
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className={`w-full py-3.5 rounded-xl font-display font-bold text-white transition-all ${
              isLoading
                ? 'bg-zinc-700 text-zinc-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-teal-500 to-sky-600 hover:shadow-lg hover:shadow-teal-500/20'
            }`}
          >
            {isLoading ? 'Creating…' : 'Sign up'}
          </button>
        </form>

        <p className="mt-8 text-center text-sm" style={{ color: 'var(--readable-muted)' }}>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-teal-400 hover:text-teal-300">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
