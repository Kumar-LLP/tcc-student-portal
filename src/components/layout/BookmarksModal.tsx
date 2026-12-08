import { Bookmark, ExternalLink, Trash2, X } from 'lucide-react'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useBookmarks } from '../../hooks/useBookmarks'

interface BookmarksModalProps {
  isOpen: boolean
  onClose: () => void
}

export function BookmarksModal({ isOpen, onClose }: BookmarksModalProps) {
  const { bookmarks, removeBookmark, clearBookmarks } = useBookmarks()

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bookmarks-modal-title"
      onClick={onClose}
    >
      <div
        className="academic-card w-full max-w-lg overflow-hidden rounded-2xl shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
              <Bookmark className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 id="bookmarks-modal-title" className="text-base font-bold text-[var(--color-text)]">
                Saved Bookmarks
              </h2>
              <p className="text-xs text-[var(--color-text-muted)]">
                Stored locally in your browser (no login needed)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-text)]"
            aria-label="Close bookmarks"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[60dvh] overflow-y-auto p-5">
          {bookmarks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-8 text-center">
              <Bookmark
                className="mx-auto mb-2.5 h-7 w-7 text-[var(--color-text-muted)]"
                aria-hidden="true"
              />
              <p className="text-sm font-semibold text-[var(--color-text)]">No saved materials yet</p>
              <p className="mx-auto mt-1 max-w-xs text-xs text-[var(--color-text-muted)]">
                Click the bookmark button on any note, syllabus, old question, or YouTube course to
                keep it handy here.
              </p>
              <Link
                to="/dashboard"
                onClick={onClose}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-primary)] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)]"
              >
                Browse Study Dashboard
              </Link>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {bookmarks.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3"
                >
                  <div className="min-w-0 flex-1">
                    <span className="inline-block rounded-md bg-[var(--color-primary-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-primary)]">
                      {item.category}
                    </span>
                    <p className="mt-1 truncate text-sm font-semibold text-[var(--color-text)]">
                      {item.title}
                    </p>
                    <Link
                      to={`/subjects/${item.subjectSlug}`}
                      onClick={onClose}
                      className="mt-0.5 inline-block text-xs font-medium text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
                    >
                      {item.subjectName}
                    </Link>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-primary)] transition-colors hover:bg-[var(--color-primary-soft)]"
                      aria-label={`Open ${item.title}`}
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => removeBookmark(item.id)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-error)] transition-colors hover:bg-[var(--color-error-soft)]"
                      aria-label={`Remove ${item.title} from bookmarks`}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {bookmarks.length > 0 && (
          <div className="flex items-center justify-between border-t border-[var(--color-border)] bg-[var(--color-bg)] px-5 py-3">
            <span className="text-xs text-[var(--color-text-muted)]">
              {bookmarks.length} {bookmarks.length === 1 ? 'item' : 'items'} saved
            </span>
            <button
              type="button"
              onClick={clearBookmarks}
              className="text-xs font-semibold text-[var(--color-error)] hover:underline"
            >
              Clear all
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
