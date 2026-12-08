import { CheckCircle2, Flag, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'

interface ReportBrokenLinkModalProps {
  isOpen: boolean
  itemTitle: string
  itemUrl: string
  subjectName: string
  onClose: () => void
}

const REPORT_REASONS = [
  'File deleted or 404 on Google Drive',
  'Permission denied (requires Access Request)',
  'Wrong subject or chapter linked',
  'YouTube video/playlist unavailable',
] as const

export function ReportBrokenLinkModal({
  isOpen,
  itemTitle,
  itemUrl,
  subjectName,
  onClose,
}: ReportBrokenLinkModalProps) {
  const [reason, setReason] = useState<string>(REPORT_REASONS[0])
  const [notes, setNotes] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    const endpoint = import.meta.env.VITE_FORMSPREE_ENDPOINT
    if (endpoint) {
      try {
        await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            type: 'Broken Link Report',
            subject: subjectName,
            material: itemTitle,
            url: itemUrl,
            reason,
            notes,
          }),
        })
      } catch {
        // Store locally as fallback below
      }
    }

    try {
      const existing = JSON.parse(localStorage.getItem('tcc_broken_reports') || '[]')
      existing.unshift({
        itemTitle,
        subjectName,
        itemUrl,
        reason,
        notes,
        reportedAt: new Date().toISOString(),
      })
      localStorage.setItem('tcc_broken_reports', JSON.stringify(existing.slice(0, 25)))
    } catch {
      // Ignore storage error
    }

    setSubmitting(false)
    setSubmitted(true)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
      onClick={onClose}
    >
      <div
        className="academic-card w-full max-w-md overflow-hidden rounded-2xl shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-error-soft)] text-[var(--color-error)]">
              <Flag className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 id="report-modal-title" className="text-base font-bold text-[var(--color-text)]">
              Report Broken Link
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-bg)]"
            aria-label="Close report dialog"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {submitted ? (
          <div className="p-6 text-center">
            <CheckCircle2
              className="mx-auto h-10 w-10 text-[var(--color-success)]"
              aria-hidden="true"
            />
            <h3 className="mt-3 text-base font-bold text-[var(--color-text)]">
              Thank you for reporting
            </h3>
            <p className="mt-1.5 text-sm text-[var(--color-text-muted)]">
              Your report for <span className="font-semibold">{itemTitle}</span> has been logged so
              the committee can restore viewer permissions or update the link.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-5 rounded-xl bg-[var(--color-primary)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--color-primary-hover)]"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 p-5">
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3 text-xs">
              <p className="font-semibold text-[var(--color-text)]">{itemTitle}</p>
              <p className="mt-0.5 text-[var(--color-text-muted)]">{subjectName}</p>
            </div>

            <div>
              <label
                htmlFor="broken-reason"
                className="block text-xs font-bold text-[var(--color-text)]"
              >
                What is wrong with this link?
              </label>
              <select
                id="broken-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-text)]"
              >
                {REPORT_REASONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="broken-notes"
                className="block text-xs font-bold text-[var(--color-text)]"
              >
                Additional details (optional)
              </label>
              <textarea
                id="broken-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Asking for Google Drive access permission on mobile"
                className="mt-1.5 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-text)]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[var(--color-border)] px-4 py-2 text-xs font-semibold text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-[var(--color-error)] px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {submitting ? 'Submitting…' : 'Submit Report'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
