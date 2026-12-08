import { ArrowLeft, Compass, Home } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { usePageSeo } from '../../lib/seo'

export function NotFoundPage() {
  const navigate = useNavigate()
  usePageSeo({
    title: 'Page Not Found (404)',
    description: 'The requested page could not be found on TCC Academic Hub.',
    noIndex: true,
  })

  return (
    <section className="mx-auto flex max-w-3xl flex-col items-center px-4 py-20 text-center sm:px-6">
      <div className="inline-flex items-center gap-2 rounded-full border border-[var(--color-accent-border)] bg-[var(--color-accent-soft)] px-3.5 py-1 text-xs font-bold text-[var(--color-accent)]">
        <span>404 · Page Not Found</span>
      </div>

      <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-[var(--color-secondary)] sm:text-4xl">
        We couldn&apos;t find that academic page
      </h1>

      <p className="mt-3 max-w-lg text-sm leading-relaxed text-[var(--color-text-muted)] sm:text-base">
        The link may have been moved, updated for a new semester, or typed incorrectly. Use one of
        the options below to get back to your study materials.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[var(--color-primary-hover)]"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          Back to Home
        </Link>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
        >
          <Compass className="h-4 w-4" aria-hidden="true" />
          Open Study Dashboard
        </Link>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2.5 text-sm font-semibold text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-text)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Go Back
        </button>
      </div>
    </section>
  )
}
