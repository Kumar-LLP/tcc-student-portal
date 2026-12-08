import { AlertCircle, CheckCircle2, KeyRound, Lock, LogIn } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAdminAuth } from '../../hooks/useAdminAuth'
import { usePageSeo } from '../../lib/seo'
import { isSupabaseConfigured } from '../../lib/supabase'
import { isValidEmail } from '../../lib/validators'

export function AdminLoginPage() {
  const { isAdmin, loading, signIn, sendPasswordReset } = useAdminAuth()
  const [mode, setMode] = useState<'login' | 'forgot'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  usePageSeo({
    title: 'Admin Login',
    description: 'Restricted administrator login.',
    noIndex: true,
  })

  if (!loading && isAdmin) {
    return <Navigate to="/admin" replace />
  }

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setNotice(null)

    if (!isValidEmail(email)) {
      setError('Enter a valid admin email address.')
      return
    }
    if (password.length < 6) {
      setError('Enter your password (minimum 6 characters).')
      return
    }

    setSubmitting(true)
    const res = await signIn(email, password)
    setSubmitting(false)
    if (res.error) setError(res.error)
  }

  const handleReset = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setNotice(null)

    if (!isValidEmail(email)) {
      setError('Enter the email address of your admin account.')
      return
    }

    setSubmitting(true)
    const res = await sendPasswordReset(email)
    setSubmitting(false)
    if (res.error) setError(res.error)
    else setNotice('Password reset instructions were sent if this email is registered.')
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[var(--color-bg)] px-4 py-10">
      <div className="academic-card w-full max-w-md rounded-2xl p-6 shadow-lg sm:p-8">
        <div className="text-center">
          <img
            src="/logo.jpg"
            alt="Terai Creative Committee official seal"
            width={72}
            height={72}
            className="mx-auto h-18 w-18 rounded-full border-2 border-[var(--color-accent-border)] bg-white object-contain p-0.5"
          />
          <h1 className="mt-4 text-xl font-extrabold text-[var(--color-secondary)]">
            {mode === 'login' ? 'Admin Portal Sign In' : 'Reset Admin Password'}
          </h1>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            Restricted access · Authorized Terai Creative Committee administrators only
          </p>
        </div>

        {!isSupabaseConfigured && (
          <div
            role="status"
            className="mt-5 rounded-xl border border-[var(--color-warning)]/40 bg-[var(--color-warning-soft)] p-3.5 text-xs leading-relaxed text-[var(--color-text)]"
          >
            <strong>Supabase not configured yet:</strong> Add <code>VITE_SUPABASE_URL</code> and{' '}
            <code>VITE_SUPABASE_ANON_KEY</code> to <code>.env</code>, run{' '}
            <code>supabase/schema.sql</code>, disable public sign-up in Supabase Auth, and add your
            first admin row in <code>public.admins</code>.
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-[var(--color-error)]/30 bg-[var(--color-error-soft)] p-3 text-xs font-medium text-[var(--color-error)]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {notice && (
          <div
            role="status"
            className="mt-4 flex items-start gap-2 rounded-xl border border-[var(--color-success)]/30 bg-[var(--color-success-soft)] p-3 text-xs font-medium text-[var(--color-text)]"
          >
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]"
              aria-hidden="true"
            />
            <span>{notice}</span>
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLogin} noValidate className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-bold text-[var(--color-text)]">
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2.5 text-sm text-[var(--color-text)]"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-bold text-[var(--color-text)]"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2.5 text-sm text-[var(--color-text)]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[var(--color-primary-hover)] disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              {submitting ? 'Verifying…' : 'Sign In to Admin'}
            </button>

            <div className="flex items-center justify-between pt-1 text-xs">
              <button
                type="button"
                onClick={() => {
                  setMode('forgot')
                  setError(null)
                  setNotice(null)
                }}
                className="font-semibold text-[var(--color-primary)] hover:underline"
              >
                Forgot password?
              </button>
              <Link to="/" className="text-[var(--color-text-muted)] hover:text-[var(--color-text)]">
                ← Public Portal
              </Link>
            </div>
          </form>
        ) : (
          <form onSubmit={handleReset} noValidate className="mt-6 space-y-4">
            <div>
              <label htmlFor="reset-email" className="block text-xs font-bold text-[var(--color-text)]">
                Registered Admin Email
              </label>
              <input
                id="reset-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2.5 text-sm text-[var(--color-text)]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[var(--color-primary-hover)] disabled:opacity-60"
            >
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              {submitting ? 'Sending…' : 'Send Password Reset Email'}
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('login')
                setError(null)
                setNotice(null)
              }}
              className="block w-full text-center text-xs font-semibold text-[var(--color-primary)] hover:underline"
            >
              ← Back to Sign In
            </button>
          </form>
        )}

        <div className="mt-6 flex items-center justify-center gap-1.5 border-t border-[var(--color-border)] pt-4 text-[11px] text-[var(--color-text-muted)]">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Public sign-ups are disabled. Auto-logout after 15 min inactivity.</span>
        </div>
      </div>
    </div>
  )
}
