import { Bookmark, Menu, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useBookmarks } from '../../hooks/useBookmarks'
import { BookmarksModal } from './BookmarksModal'

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/notices', label: 'Notices' },
  { to: '/programs', label: 'Programs' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/committee', label: 'Our Committee' },
  { to: '/contact', label: 'Contact' },
  { to: '/about', label: 'About' },
  { to: '/help', label: 'Help' },
] as const

export function Header() {
  const [openForPath, setOpenForPath] = useState<string | null>(null)
  const [bookmarksOpen, setBookmarksOpen] = useState(false)
  const { count } = useBookmarks()
  const location = useLocation()
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const mobileOpen = openForPath === location.pathname

  useEffect(() => {
    if (!mobileOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenForPath(null)
        menuButtonRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mobileOpen])

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-surface)]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6">
          {/* Brand Logo + Title */}
          <Link
            to="/"
            className="flex min-w-0 items-center gap-2 rounded-lg py-0.5 pr-1 transition-opacity hover:opacity-90 sm:gap-2.5"
          >
            <img
              src="/logo.jpg"
              alt="Terai Creative Committee official logo"
              width={44}
              height={44}
              className="h-9 w-9 shrink-0 rounded-full border border-[var(--color-accent-border)] bg-white object-contain p-0.5 sm:h-11 sm:w-11"
            />
            <div className="min-w-0">
              <span className="block truncate text-[13px] font-extrabold tracking-tight text-[var(--color-secondary)] sm:text-base">
                TCC Academic Hub
              </span>
              <span className="block truncate text-[10px] font-medium text-[var(--color-text-muted)] sm:text-[11px]">
                IOE Campus Lamachaur, Pokhara-16
              </span>
            </div>
          </Link>

          {/* Desktop Primary Navigation (single semantic nav landmark) */}
          <nav aria-label="Primary" className="hidden xl:block">
            <ul className="flex items-center gap-0.5">
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={'end' in item ? item.end : false}
                    className={({ isActive }) =>
                      [
                        'relative inline-flex items-center rounded-lg px-2.5 py-2 text-[13px] font-semibold whitespace-nowrap transition-colors',
                        isActive
                          ? 'bg-[var(--color-primary-soft)] text-[var(--color-primary)] after:absolute after:inset-x-2.5 after:bottom-0.5 after:h-0.5 after:rounded-full after:bg-[var(--color-primary)]'
                          : 'text-[var(--color-text-muted)] hover:bg-[var(--color-bg)] hover:text-[var(--color-text)]',
                      ].join(' ')
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* Right Action Controls */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setBookmarksOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-2 text-xs font-semibold text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
              aria-label={`Open saved bookmarks (${count})`}
            >
              <Bookmark className="h-4 w-4 text-[var(--color-accent)]" aria-hidden="true" />
              <span className="hidden sm:inline">Bookmarks</span>
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-[var(--color-primary)] px-1.5 py-0.5 text-[10px] font-bold text-white">
                {count}
              </span>
            </button>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() =>
                setOpenForPath((prev) => (prev === location.pathname ? null : location.pathname))
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-2 text-xs font-semibold text-[var(--color-text)] transition-colors hover:bg-[var(--color-bg)] xl:hidden"
              aria-expanded={mobileOpen}
              aria-controls="mobile-primary-nav"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
              <span>Menu</span>
            </button>
          </div>
        </div>

        {/* Tablet & Mobile Drawer Navigation */}
        {mobileOpen && (
          <nav
            id="mobile-primary-nav"
            aria-label="Mobile Primary"
            className="border-t border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-3 sm:px-6 xl:hidden"
          >
            <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2 md:grid-cols-3">
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={'end' in item ? item.end : false}
                    className={({ isActive }) =>
                      [
                        'flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors',
                        isActive
                          ? 'border-l-4 border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]'
                          : 'text-[var(--color-text)] hover:bg-[var(--color-bg)]',
                      ].join(' ')
                    }
                  >
                    <span>{item.label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </header>

      <BookmarksModal isOpen={bookmarksOpen} onClose={() => setBookmarksOpen(false)} />
    </>
  )
}
