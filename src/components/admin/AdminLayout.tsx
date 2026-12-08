import {
  Bell,
  BookOpen,
  Clock,
  ExternalLink,
  GraduationCap,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Moon,
  Sun,
  Users,
} from 'lucide-react'
import { Link, Navigate, NavLink, Outlet } from 'react-router-dom'
import { useAdminAuth } from '../../hooks/useAdminAuth'
import { useTheme } from '../../hooks/useTheme'
import { usePageSeo } from '../../lib/seo'
import { PageSkeleton } from '../ui/States'

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/notices', label: 'Notices', icon: Bell },
  { to: '/admin/materials', label: 'Study Materials', icon: BookOpen },
  { to: '/admin/programs', label: 'Programs & Subjects', icon: GraduationCap },
  { to: '/admin/gallery', label: 'Gallery', icon: ImageIcon },
  { to: '/admin/committee', label: 'Committee', icon: Users },
] as const

export function AdminLayout() {
  const { loading, isAdmin, adminProfile, inactivitySecondsLeft, signOut, resetActivityTimer } =
    useAdminAuth()
  const { resolvedTheme, toggleTheme } = useTheme()

  usePageSeo({
    title: 'Admin Console',
    description: 'Restricted admin area for TCC Academic Hub.',
    noIndex: true,
  })

  if (loading) {
    return (
      <div className="min-h-dvh bg-[var(--color-bg)]">
        <PageSkeleton />
      </div>
    )
  }

  if (!isAdmin) {
    return <Navigate to="/admin/login" replace />
  }

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--color-bg)] text-[var(--color-text)]">
      {/* Isolated Admin Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.jpg"
              alt="Terai Creative Committee emblem"
              width={36}
              height={36}
              className="h-9 w-9 rounded-full border border-[var(--color-accent-border)] bg-white object-contain p-0.5"
            />
            <div>
              <span className="block text-sm font-extrabold text-[var(--color-secondary)]">
                TCC Admin Console
              </span>
              <span className="block text-[11px] text-[var(--color-text-muted)]">
                Signed in as {adminProfile?.email}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-1.5 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] sm:inline-flex"
            >
              <span>Public Site</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text)] hover:border-[var(--color-primary)]"
              aria-label={resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {resolvedTheme === 'dark' ? (
                <Sun className="h-4 w-4 text-[var(--color-accent)]" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-error-soft)] px-3 py-1.5 text-xs font-bold text-[var(--color-error)] hover:opacity-90"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Admin Sub-Navigation */}
        <nav
          aria-label="Admin sections"
          className="border-t border-[var(--color-border)] bg-[var(--color-bg)]"
        >
          <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-2 sm:px-6">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={'end' in item ? item.end : false}
                  className={({ isActive }) =>
                    [
                      'inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors',
                      isActive
                        ? 'bg-[var(--color-primary)] text-white'
                        : 'text-[var(--color-text-muted)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]',
                    ].join(' ')
                  }
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </div>
        </nav>
      </header>

      {/* Inactivity Auto-Logout Warning */}
      {inactivitySecondsLeft !== null && (
        <div
          role="alert"
          className="border-b border-[var(--color-warning)]/40 bg-[var(--color-warning-soft)] px-4 py-2.5 text-xs text-[var(--color-text)]"
        >
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <Clock className="h-4 w-4 text-[var(--color-warning)]" aria-hidden="true" />
              Session will automatically log out in {inactivitySecondsLeft}s due to inactivity.
            </span>
            <button
              type="button"
              onClick={resetActivityTimer}
              className="rounded-lg bg-[var(--color-primary)] px-3 py-1 text-xs font-bold text-white"
            >
              Stay Signed In
            </button>
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        <Outlet />
      </main>
    </div>
  )
}
