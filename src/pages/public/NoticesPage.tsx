import { ArrowRight, Bell, Paperclip, Pin, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CardGridSkeleton, EmptyState, ErrorState } from '../../components/ui/States'
import { useAsyncData } from '../../hooks/useAsyncData'
import { formatAdAndBsDate } from '../../lib/nepaliDate'
import { fetchPublishedNotices } from '../../lib/repository'
import { usePageSeo } from '../../lib/seo'
import type { NoticeCategory } from '../../types/academic'

const NOTICE_CATEGORIES: Array<'All' | NoticeCategory> = [
  'All',
  'Exam',
  'Result',
  'Scholarship',
  'General',
]

export function NoticesPage() {
  const [category, setCategory] = useState<'All' | NoticeCategory>('All')
  const [query, setQuery] = useState('')

  usePageSeo({
    title: 'Notices',
    description:
      'Official Exam, Result, Scholarship, and General notices for IOE Campus Lamachaur students.',
  })

  const { data, loading, error, reload: loadNotices } = useAsyncData(
    fetchPublishedNotices,
    'Unable to load notices right now.',
  )
  const notices = useMemo(() => data ?? [], [data])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return notices.filter((n) => {
      if (category !== 'All' && n.category !== category) return false
      if (
        q &&
        !n.title.toLowerCase().includes(q) &&
        !n.summary.toLowerCase().includes(q) &&
        !n.body.some((p) => p.toLowerCase().includes(q))
      ) {
        return false
      }
      return true
    })
  }, [notices, category, query])

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--color-accent)]">
          <Bell className="h-3.5 w-3.5" aria-hidden="true" />
          Campus Bulletins
        </span>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[var(--color-secondary)] sm:text-3xl">
          Official Notices
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">
          Filter exam routines, results, scholarship calls, and general student notices.
        </p>
      </div>

      {/* Filter + Search */}
      <div className="academic-card flex flex-col justify-between gap-4 rounded-2xl p-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter notices by category">
          {NOTICE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              aria-pressed={category === cat}
              className={[
                'rounded-xl px-3 py-1.5 text-xs font-bold transition-colors',
                category === cat
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text)] hover:border-[var(--color-primary)]',
              ].join(' ')}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <label htmlFor="notice-search" className="sr-only">
            Search notices
          </label>
          <Search
            className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[var(--color-text-muted)]"
            aria-hidden="true"
          />
          <input
            id="notice-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notices…"
            className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] py-2 pr-3 pl-9 text-sm text-[var(--color-text)]"
          />
        </div>
      </div>

      {/* Notices List */}
      {loading ? (
        <CardGridSkeleton count={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadNotices} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No matching notices found"
          description="Try selecting All categories or clearing your search keyword."
          action={
            <button
              type="button"
              onClick={() => {
                setCategory('All')
                setQuery('')
              }}
              className="rounded-lg bg-[var(--color-primary)] px-4 py-2 text-xs font-semibold text-white"
            >
              Clear Filters
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((notice) => {
            const dates = formatAdAndBsDate(notice.published_date)
            return (
              <Link
                key={notice.id}
                to={`/notices/${notice.slug}`}
                className="academic-card academic-card-interactive flex flex-col justify-between rounded-2xl p-5"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md bg-[var(--color-primary-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--color-primary)]">
                        {notice.category}
                      </span>
                      {notice.is_pinned && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[var(--color-accent-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--color-accent)]">
                          <Pin className="h-3 w-3" aria-hidden="true" />
                          Pinned
                        </span>
                      )}
                      {notice.drive_url && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-[var(--color-border)] px-2 py-0.5 text-[11px] font-medium text-[var(--color-text-muted)]">
                          <Paperclip className="h-3 w-3" aria-hidden="true" />
                          Attachment
                        </span>
                      )}
                    </div>

                    <span className="text-xs text-[var(--color-text-muted)]">
                      <span className="font-nepali" lang="ne">
                        {dates.bsNp}
                      </span>{' '}
                      · {dates.ad}
                    </span>
                  </div>

                  <h2 className="mt-3 text-base font-bold leading-snug text-[var(--color-text)] sm:text-lg">
                    {notice.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-text-muted)]">
                    {notice.summary}
                  </p>
                </div>

                <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[var(--color-primary)]">
                  Read full notice
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
