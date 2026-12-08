import { Outlet } from 'react-router-dom'
import { useTheme } from '../../hooks/useTheme'
import { DateTimeBar } from './DateTimeBar'
import { Footer } from './Footer'
import { Header } from './Header'

export function PublicLayout() {
  const { resolvedTheme, toggleTheme } = useTheme()

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--color-bg)] text-[var(--color-text)]">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <DateTimeBar resolvedTheme={resolvedTheme} onToggleTheme={toggleTheme} />
      <Header />

      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      <Footer />
    </div>
  )
}
