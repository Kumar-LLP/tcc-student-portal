import { Bookmark, ExternalLink, Eye, Flag, PlayCircle } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useBookmarks } from '../../hooks/useBookmarks'
import { formatAdAndBsDate } from '../../lib/nepaliDate'
import { isSafeHttpUrl } from '../../lib/validators'
import { MATERIAL_TABS, type Material } from '../../types/academic'
import { ReportBrokenLinkModal } from './ReportBrokenLinkModal'
import { ResourcePreviewModal } from './ResourcePreviewModal'

interface MaterialCardProps {
  material: Material
  showSubjectLink?: boolean
}

export function MaterialCard({ material, showSubjectLink = false }: MaterialCardProps) {
  const [previewOpen, setPreviewOpen] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const { isBookmarked, toggleBookmark } = useBookmarks()

  const bookmarked = isBookmarked(material.id)
  const tabLabel =
    MATERIAL_TABS.find((t) => t.key === material.category)?.shortLabel ?? material.category
  const dateInfo = formatAdAndBsDate(material.uploaded_at)
  const safeHref = isSafeHttpUrl(material.url) ? material.url : '#'

  return (
    <>
      <article className="academic-card flex flex-col justify-between rounded-2xl p-4 sm:p-5">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-md bg-[var(--color-primary-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--color-primary)]">
                {material.resource_type === 'youtube' && (
                  <PlayCircle className="h-3 w-3" aria-hidden="true" />
                )}
                {tabLabel}
              </span>
              {material.is_sample && (
                <span className="rounded-md bg-[var(--color-accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-accent)]">
                  Sample
                </span>
              )}
            </div>

            <span className="text-[11px] text-[var(--color-text-muted)]">
              <span className="font-nepali" lang="ne">
                {dateInfo.bsNp}
              </span>{' '}
              · {dateInfo.ad}
            </span>
          </div>

          <h3 className="mt-3 text-base font-bold leading-snug text-[var(--color-text)]">
            {material.title}
          </h3>

          {showSubjectLink && (
            <Link
              to={`/subjects/${material.subject_slug}`}
              className="mt-1 inline-block text-xs font-semibold text-[var(--color-primary)] hover:underline"
            >
              {material.subject_code} · {material.subject_name}
            </Link>
          )}

          <p className="mt-1.5 text-xs font-medium text-[var(--color-secondary)]">
            {material.chapter}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-text-muted)]">
            {material.description}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] pt-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-primary)] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)]"
              aria-label={`Preview ${material.title}`}
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              Preview
            </button>

            <a
              href={safeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
              aria-label={`Open ${material.title}`}
            >
              <span>Open</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                toggleBookmark({
                  id: material.id,
                  title: material.title,
                  subjectName: `${material.subject_code} · ${material.subject_name}`,
                  subjectSlug: material.subject_slug,
                  category: tabLabel,
                  url: safeHref,
                })
              }
              aria-pressed={bookmarked}
              aria-label={
                bookmarked
                  ? `Remove ${material.title} from bookmarks`
                  : `Bookmark ${material.title}`
              }
              className={[
                'inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors',
                bookmarked
                  ? 'border-[var(--color-accent-border)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                  : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)] hover:text-[var(--color-text)]',
              ].join(' ')}
            >
              <Bookmark
                className={`h-3.5 w-3.5 ${bookmarked ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
              <span>{bookmarked ? 'Saved' : 'Save'}</span>
            </button>

            <button
              type="button"
              onClick={() => setReportOpen(true)}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--color-text-muted)] transition-colors hover:border-[var(--color-error)] hover:text-[var(--color-error)]"
              aria-label={`Report broken link for ${material.title}`}
            >
              <Flag className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Report</span>
            </button>
          </div>
        </div>
      </article>

      <ResourcePreviewModal
        isOpen={previewOpen}
        title={material.title}
        url={safeHref}
        resourceType={material.resource_type}
        onClose={() => setPreviewOpen(false)}
      />

      <ReportBrokenLinkModal
        isOpen={reportOpen}
        itemTitle={material.title}
        itemUrl={safeHref}
        subjectName={`${material.subject_code} · ${material.subject_name}`}
        onClose={() => setReportOpen(false)}
      />
    </>
  )
}
