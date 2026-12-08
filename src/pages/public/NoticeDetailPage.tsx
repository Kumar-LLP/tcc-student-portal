import { ArrowLeft, Calendar, ExternalLink, Eye, Paperclip, Pin } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ResourcePreviewModal } from '../../components/study/ResourcePreviewModal'
import { EmptyState, ErrorState, PageSkeleton } from '../../components/ui/States'
import { useAsyncData } from '../../hooks/useAsyncData'
import { formatAdAndBsDate } from '../../lib/nepaliDate'
import { fetchNoticeBySlug } from '../../lib/repository'
import { usePageSeo } from '../../lib/seo'
import { isSafeHttpUrl } from '../../lib/validators'

export function NoticeDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>()
  const [previewOpen, setPreviewOpen] = useState(false)

  const { data: notice, loading, error, reload: loadNotice } = useAsyncData(
    () => fetchNoticeBySlug(slug),
    'Failed to load notice details.',
    [slug],
  )

  usePageSeo({
    title: notice?.title ?? 'Notice Detail',
    description: notice?.summary ?? 'Official notice announcement from TCC Academic Hub.',
  })

  if (loading) return <PageSkeleton />
  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <ErrorState message={error} onRetry={loadNotice} />
      </div>
    )
  }

  if (!notice) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <EmptyState
          title="Notice not found"
          description="This notice may have expired or been unpublished."
          action={
            <Link
              to="/notices"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-4 py-2 text-xs font-semibold text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to All Notices
            </Link>
          }
        />
      </div>
    )
  }

  const dates = formatAdAndBsDate(notice.published_date)
  const safeDriveUrl = notice.drive_url && isSafeHttpUrl(notice.drive_url) ? notice.drive_url : null

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <Link
        to="/notices"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-primary)] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Back to All Notices
      </Link>

      <article className="academic-card rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-[var(--color-primary-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--color-primary)]">
              {notice.category}
            </span>
            {notice.is_pinned && (
              <span className="inline-flex items-center gap-1 rounded-md bg-[var(--color-accent-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--color-accent)]">
                <Pin className="h-3 w-3" aria-hidden="true" />
                Pinned Notice
              </span>
            )}
          </div>

          <div className="inline-flex items-center gap-1.5 text-xs text-[var(--color-text-muted)]">
            <Calendar className="h-3.5 w-3.5 text-[var(--color-accent)]" aria-hidden="true" />
            <span className="font-nepali font-semibold" lang="ne">
              {dates.bsNp}
            </span>
            <span>·</span>
            <span>{dates.ad}</span>
          </div>
        </div>

        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[var(--color-secondary)] sm:text-3xl">
          {notice.title}
        </h1>

        <p className="mt-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 text-sm font-medium text-[var(--color-text)]">
          {notice.summary}
        </p>

        <div className="mt-6 space-y-4 text-sm leading-relaxed text-[var(--color-text)] sm:text-base">
          {notice.body.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>

        {safeDriveUrl && (
          <div className="mt-8 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                  <Paperclip className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-bold text-[var(--color-text)]">
                    Google Drive Notice Attachment
                  </p>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    Official notice document / schedule PDF
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-primary)] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[var(--color-primary-hover)]"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  Preview Attachment
                </button>
                <a
                  href={safeDriveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)]"
                >
                  <span>Open in Drive</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        )}
      </article>

      {safeDriveUrl && (
        <ResourcePreviewModal
          isOpen={previewOpen}
          title={notice.title}
          url={safeDriveUrl}
          resourceType="drive"
          onClose={() => setPreviewOpen(false)}
        />
      )}
    </div>
  )
}
