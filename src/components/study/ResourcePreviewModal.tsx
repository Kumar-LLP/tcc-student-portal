import { AlertCircle, ExternalLink, X } from 'lucide-react'
import { useEffect } from 'react'
import { parseGoogleDriveUrl, parseYouTubeUrl } from '../../lib/validators'

interface PreviewModalProps {
  isOpen: boolean
  title: string
  url: string
  resourceType: 'drive' | 'youtube'
  onClose: () => void
}

export function ResourcePreviewModal({
  isOpen,
  title,
  url,
  resourceType,
  onClose,
}: PreviewModalProps) {
  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const isSampleId = url.includes('1SAMPLE_')
  const driveParsed = resourceType === 'drive' ? parseGoogleDriveUrl(url) : null
  const ytParsed = resourceType === 'youtube' ? parseYouTubeUrl(url) : null
  const openUrl = driveParsed?.openUrl || ytParsed?.openUrl || ''
  const ytEmbed = ytParsed?.valid ? ytParsed.embedUrl : undefined
  const driveEmbed = driveParsed?.valid && !isSampleId ? driveParsed.previewUrl : undefined
  const canEmbed = Boolean(driveEmbed)
  const embedSrc = driveEmbed

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-modal-title"
      onClick={onClose}
    >
      <div
        className="academic-card flex w-full max-w-4xl flex-col overflow-hidden rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[var(--color-border)] px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <h2
              id="preview-modal-title"
              className="truncate text-sm font-bold text-[var(--color-text)] sm:text-base"
            >
              {title}
            </h2>
            <p className="text-xs text-[var(--color-text-muted)]">
              {resourceType === 'youtube' ? 'YouTube Course Preview' : 'Google Drive Document Preview'}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {openUrl && (
              <a
                href={openUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-primary)] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)]"
              >
                <span>Open</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-text-muted)] hover:bg-[var(--color-bg)] hover:text-[var(--color-text)]"
              aria-label="Close preview"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="bg-[var(--color-bg)] p-3 sm:p-4">
          {resourceType === 'youtube' && ytEmbed ? (
            <div className="aspect-video w-full overflow-hidden rounded-xl border border-[var(--color-border)] bg-black">
              <iframe
                src={ytEmbed}
                title={`Preview of ${title}`}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : canEmbed && embedSrc ? (
            <div className="h-[68dvh] w-full overflow-hidden rounded-xl border border-[var(--color-border)] bg-white">
              <iframe
                src={embedSrc}
                title={`Preview of ${title}`}
                className="h-full w-full"
              />
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-12 text-center">
              <AlertCircle
                className="mx-auto h-8 w-8 text-[var(--color-warning)]"
                aria-hidden="true"
              />
              <h3 className="mt-3 text-sm font-bold text-[var(--color-text)]">
                {isSampleId
                  ? 'Sample Drive Placeholder Link'
                  : 'Embedded preview unavailable for this link'}
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[var(--color-text-muted)]">
                {isSampleId
                  ? 'This entry uses a clearly marked sample Google Drive URL. Once real Drive file links (set to "Anyone with the link: Viewer") are added in Admin, the live PDF/document preview renders right here.'
                  : 'This Google Drive item can be opened directly in a new tab using the Open button.'}
              </p>
              {openUrl && (
                <a
                  href={openUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--color-primary-hover)]"
                >
                  Open in New Tab
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
