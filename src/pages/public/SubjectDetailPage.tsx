import { ArrowLeft, BookOpen, ChevronRight, Info } from 'lucide-react'
import { useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { MaterialCard } from '../../components/study/MaterialCard'
import { EmptyState, ErrorState, PageSkeleton } from '../../components/ui/States'
import { useAsyncData } from '../../hooks/useAsyncData'
import { fetchPublishedMaterials, fetchSubjectBySlug } from '../../lib/repository'
import { usePageSeo } from '../../lib/seo'
import { MATERIAL_TABS, type MaterialCategory } from '../../types/academic'

export function SubjectDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>()
  const [activeTab, setActiveTab] = useState<MaterialCategory>('notes')
  const [selectedChapter, setSelectedChapter] = useState<string>('')
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const { data, loading, error, reload: loadSubject } = useAsyncData(
    async () => {
      const sub = await fetchSubjectBySlug(slug)
      const mats = sub ? await fetchPublishedMaterials(sub.slug) : []
      return { subject: sub, materials: mats }
    },
    'Failed to load subject resources.',
    [slug],
  )

  const subject = data?.subject ?? null
  const materials = useMemo(() => data?.materials ?? [], [data])

  usePageSeo({
    title: subject ? `${subject.code} ${subject.name}` : 'Subject Resources',
    description:
      subject?.description ??
      'Subject notes, textbooks, syllabus, old questions, model solutions, lab reports, project samples, and YouTube courses.',
  })

  const tabCounts = useMemo(() => {
    const counts = {} as Record<MaterialCategory, number>
    for (const tab of MATERIAL_TABS) {
      counts[tab.key] = materials.filter(
        (m) => m.category === tab.key && (!selectedChapter || m.chapter === selectedChapter),
      ).length
    }
    return counts
  }, [materials, selectedChapter])

  const activeMaterials = useMemo(
    () =>
      materials.filter(
        (m) => m.category === activeTab && (!selectedChapter || m.chapter === selectedChapter),
      ),
    [materials, activeTab, selectedChapter],
  )

  const activeTabMeta = MATERIAL_TABS.find((t) => t.key === activeTab) ?? MATERIAL_TABS[0]

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    const nextIndex =
      event.key === 'ArrowRight'
        ? (index + 1) % MATERIAL_TABS.length
        : (index - 1 + MATERIAL_TABS.length) % MATERIAL_TABS.length
    const nextTab = MATERIAL_TABS[nextIndex]
    if (nextTab) {
      setActiveTab(nextTab.key)
      tabRefs.current[nextIndex]?.focus()
    }
  }

  if (loading) return <PageSkeleton />
  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <ErrorState message={error} onRetry={loadSubject} />
      </div>
    )
  }

  if (!subject) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <EmptyState
          title="Subject not found"
          description="The requested subject could not be located in our academic catalog."
          action={
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-4 py-2 text-xs font-semibold text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Study Dashboard
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs">
        <Link to="/dashboard" className="font-semibold text-[var(--color-primary)] hover:underline">
          Dashboard
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-[var(--color-text-muted)]" aria-hidden="true" />
        <Link
          to={`/dashboard?faculty=${encodeURIComponent(subject.faculty)}`}
          className="font-semibold text-[var(--color-primary)] hover:underline"
        >
          {subject.faculty}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-[var(--color-text-muted)]" aria-hidden="true" />
        <Link
          to={`/dashboard?faculty=${encodeURIComponent(subject.faculty)}&semester=${subject.semester}`}
          className="font-semibold text-[var(--color-primary)] hover:underline"
        >
          Semester {subject.semester}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-[var(--color-text-muted)]" aria-hidden="true" />
        <span className="font-semibold text-[var(--color-text)]">{subject.code}</span>
      </nav>

      {/* Subject Overview Banner */}
      <section className="academic-card rounded-2xl p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-[var(--color-primary)] px-2.5 py-0.5 text-xs font-bold text-white">
                {subject.code}
              </span>
              <span className="rounded-md bg-[var(--color-primary-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--color-primary)]">
                {subject.level} · Semester {subject.semester}
              </span>
              <span className="rounded-md border border-[var(--color-border)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-text-muted)]">
                {subject.credits} Credits
              </span>
              {subject.is_sample && (
                <span className="rounded-md bg-[var(--color-accent-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--color-accent)]">
                  Sample Subject
                </span>
              )}
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-[var(--color-secondary)] sm:text-3xl">
              {subject.name}
            </h1>
            <p className="max-w-3xl text-sm leading-relaxed text-[var(--color-text-muted)]">
              {subject.description}
            </p>
          </div>

          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            All Subjects
          </Link>
        </div>

        {/* Drive viewer hint */}
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-[var(--color-accent-border)]/50 bg-[var(--color-accent-soft)] px-3.5 py-2.5 text-xs text-[var(--color-text)]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
          <span>
            Use <strong>Preview</strong> to view Google Drive PDFs or YouTube lectures inline,{' '}
            <strong>Open</strong> for full-screen Drive view, <strong>Save</strong> to bookmark in
            your browser, or <strong>Report</strong> if a link asks for access.
          </span>
        </div>

        {/* Optional Chapter Filter */}
        {subject.chapters.length > 0 && (
          <div className="mt-5 border-t border-[var(--color-border)] pt-4">
            <p className="text-xs font-bold text-[var(--color-secondary)]">Filter by Chapter</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedChapter('')}
                aria-pressed={!selectedChapter}
                className={[
                  'rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                  !selectedChapter
                    ? 'bg-[var(--color-secondary)] text-white'
                    : 'border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text)] hover:border-[var(--color-primary)]',
                ].join(' ')}
              >
                All Chapters ({materials.length})
              </button>
              {subject.chapters.map((chapter) => (
                <button
                  key={chapter}
                  type="button"
                  onClick={() => setSelectedChapter(chapter)}
                  aria-pressed={selectedChapter === chapter}
                  className={[
                    'rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                    selectedChapter === chapter
                      ? 'bg-[var(--color-secondary)] text-white'
                      : 'border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text)] hover:border-[var(--color-primary)]',
                  ].join(' ')}
                >
                  {chapter}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 8 Subject Resource Tabs */}
      <section aria-label="Subject Resource Categories" className="space-y-5">
        <div
          role="tablist"
          aria-label="Resource categories"
          className="flex flex-wrap gap-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-2"
        >
          {MATERIAL_TABS.map((tab, index) => {
            const isSelected = activeTab === tab.key
            return (
              <button
                key={tab.key}
                ref={(el) => {
                  tabRefs.current[index] = el
                }}
                id={`tab-${tab.key}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`panel-${tab.key}`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setActiveTab(tab.key)}
                onKeyDown={(e) => handleTabKeyDown(e, index)}
                className={[
                  'inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors',
                  isSelected
                    ? 'bg-[var(--color-primary)] text-white shadow-xs'
                    : 'text-[var(--color-text-muted)] hover:bg-[var(--color-bg)] hover:text-[var(--color-text)]',
                ].join(' ')}
              >
                <span>{tab.label}</span>
                <span
                  className={[
                    'rounded-full px-1.5 py-0.5 text-[10px]',
                    isSelected
                      ? 'bg-white/20 text-white'
                      : 'bg-[var(--color-bg)] text-[var(--color-text-muted)]',
                  ].join(' ')}
                >
                  {tabCounts[tab.key]}
                </span>
              </button>
            )
          })}
        </div>

        <div
          id={`panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`tab-${activeTab}`}
          className="space-y-4"
        >
          <div className="flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
            <BookOpen className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
            <span>{activeTabMeta.description}</span>
          </div>

          {activeMaterials.length === 0 ? (
            <EmptyState
              title={`No items in "${activeTabMeta.label}" yet`}
              description={
                selectedChapter
                  ? `No resources matched "${selectedChapter}" under this tab. Try switching back to All Chapters.`
                  : 'Resources for this tab can be uploaded and linked by admins from Google Drive or YouTube.'
              }
              action={
                selectedChapter ? (
                  <button
                    type="button"
                    onClick={() => setSelectedChapter('')}
                    className="rounded-lg bg-[var(--color-primary)] px-4 py-2 text-xs font-semibold text-white"
                  >
                    Show All Chapters
                  </button>
                ) : undefined
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {activeMaterials.map((mat) => (
                <MaterialCard key={mat.id} material={mat} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
