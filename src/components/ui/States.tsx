import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react'
import type { ReactNode } from 'react'

export function CardGridSkeleton({
  count = 6,
  statusMessage = 'Loading academic resources…',
}: {
  count?: number
  statusMessage?: string
}) {
  return (
    <div>
      <p className="sr-only" role="status">
        {statusMessage}
      </p>
      <div
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        aria-busy="true"
        aria-hidden="true"
      >
        {Array.from({ length: count }).map((_, idx) => (
          <div key={idx} className="academic-card rounded-2xl p-5">
            <div className="skeleton-box h-5 w-24" />
            <div className="skeleton-box mt-3 h-6 w-3/4" />
            <div className="skeleton-box mt-2 h-4 w-full" />
            <div className="skeleton-box mt-1.5 h-4 w-5/6" />
            <div className="mt-4 flex items-center justify-between">
              <div className="skeleton-box h-4 w-20" />
              <div className="skeleton-box h-8 w-24 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function PageSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6">
      <p className="sr-only" role="status">
        Loading page content…
      </p>
      <div aria-busy="true" aria-hidden="true" className="space-y-6">
        <div className="skeleton-box h-10 w-64" />
        <div className="skeleton-box h-5 w-full max-w-xl" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="academic-card rounded-2xl p-5">
              <div className="skeleton-box h-5 w-20" />
              <div className="skeleton-box mt-3 h-6 w-4/5" />
              <div className="skeleton-box mt-2 h-4 w-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

interface EmptyStateProps {
  title: string
  description: string
  action?: ReactNode
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="academic-card rounded-2xl border-dashed px-6 py-12 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
        <Inbox className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-base font-bold text-[var(--color-text)]">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-[var(--color-text-muted)]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

interface ErrorStateProps {
  title?: string
  message: string
  onRetry?: () => void
}

export function ErrorState({
  title = 'Unable to load this section',
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      className="rounded-2xl border border-[var(--color-error)]/30 bg-[var(--color-error-soft)] px-6 py-8 text-center"
      role="alert"
    >
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-surface)] text-[var(--color-error)] shadow-xs">
        <AlertTriangle className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="mt-3 text-base font-bold text-[var(--color-text)]">{title}</h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-[var(--color-text-muted)]">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)]"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Try again
        </button>
      )}
    </div>
  )
}
