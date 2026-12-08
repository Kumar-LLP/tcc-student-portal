import { ChevronRight, Filter, FolderOpen, RotateCcw, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { MaterialCard } from '../../components/study/MaterialCard'
import { CardGridSkeleton, EmptyState, ErrorState } from '../../components/ui/States'
import { useAsyncData } from '../../hooks/useAsyncData'
import { fetchPublishedMaterials, fetchPublishedSubjects } from '../../lib/repository'
import { usePageSeo } from '../../lib/seo'

export function DashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [keyword, setKeyword] = useState('')

  const selectedLevel = searchParams.get('level') || ''
  const selectedFaculty = searchParams.get('faculty') || ''
  const selectedSemester = searchParams.get('semester') || ''
  const selectedSubjectSlug = searchParams.get('subject') || ''
  const selectedChapter = searchParams.get('chapter') || ''

  usePageSeo({
    title: 'Study Dashboard',
    description:
      'Navigate study materials by Level, Faculty, Semester, Subject, and Chapter with breadcrumbs and instant filters.',
  })

  const { data, loading, error, reload: loadData } = useAsyncData(
    async () => {
      const [subjects, materials] = await Promise.all([
        fetchPublishedSubjects(),
        fetchPublishedMaterials(),
      ])
      return { subjects, materials }
    },
    'Could not load the Study Dashboard catalog.',
  )

  const subjects = useMemo(() => data?.subjects ?? [], [data])
  const materials = useMemo(() => data?.materials ?? [], [data])

  const updateFilter = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)

    // Clear downstream hierarchy when an upstream level changes
    if (key === 'level') {
      next.delete('faculty')
      next.delete('semester')
      next.delete('subject')
      next.delete('chapter')
    } else if (key === 'faculty') {
      next.delete('semester')
      next.delete('subject')
      next.delete('chapter')
    } else if (key === 'semester') {
      next.delete('subject')
      next.delete('chapter')
    } else if (key === 'subject') {
      next.delete('chapter')
    }

    setSearchParams(next)
  }

  const clearAllFilters = () => {
    setKeyword('')
    setSearchParams({})
  }

  const levels = useMemo(() => Array.from(new Set(subjects.map((s) => s.level))), [subjects])

  const faculties = useMemo(
    () =>
      Array.from(
        new Set(
          subjects
            .filter((s) => !selectedLevel || s.level === selectedLevel)
            .map((s) => s.faculty),
        ),
      ),
    [subjects, selectedLevel],
  )

  const semesters = useMemo(
    () =>
      Array.from(
        new Set(
          subjects
            .filter(
              (s) =>
                (!selectedLevel || s.level === selectedLevel) &&
                (!selectedFaculty || s.faculty === selectedFaculty),
            )
            .map((s) => s.semester),
        ),
      ).sort((a, b) => a - b),
    [subjects, selectedLevel, selectedFaculty],
  )

  const filteredSubjects = useMemo(() => {
    const q = keyword.trim().toLowerCase()
    return subjects.filter((s) => {
      if (selectedLevel && s.level !== selectedLevel) return false
      if (selectedFaculty && s.faculty !== selectedFaculty) return false
      if (selectedSemester && String(s.semester) !== selectedSemester) return false
      if (
        q &&
        !s.name.toLowerCase().includes(q) &&
        !s.code.toLowerCase().includes(q) &&
        !s.chapters.some((c) => c.toLowerCase().includes(q))
      ) {
        return false
      }
      return true
    })
  }, [subjects, selectedLevel, selectedFaculty, selectedSemester, keyword])

  const activeSubject = useMemo(
    () => subjects.find((s) => s.slug === selectedSubjectSlug) ?? null,
    [subjects, selectedSubjectSlug],
  )

  const activeChapters = useMemo(() => activeSubject?.chapters ?? [], [activeSubject])

  const filteredMaterials = useMemo(() => {
    if (!activeSubject) return []
    const q = keyword.trim().toLowerCase()
    return materials.filter((m) => {
      if (m.subject_slug !== activeSubject.slug) return false
      if (selectedChapter && m.chapter !== selectedChapter) return false
      if (
        q &&
        !m.title.toLowerCase().includes(q) &&
        !m.description.toLowerCase().includes(q) &&
        !m.chapter.toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [materials, activeSubject, selectedChapter, keyword])

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      {/* Header & Breadcrumbs */}
      <div className="space-y-3">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={clearAllFilters}
            className="font-semibold text-[var(--color-primary)] hover:underline"
          >
            All Levels
          </button>

          {selectedLevel && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-[var(--color-text-muted)]" aria-hidden="true" />
              <button
                type="button"
                onClick={() => updateFilter('level', selectedLevel)}
                className="font-semibold text-[var(--color-primary)] hover:underline"
              >
                {selectedLevel}
              </button>
            </>
          )}

          {selectedFaculty && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-[var(--color-text-muted)]" aria-hidden="true" />
              <button
                type="button"
                onClick={() => updateFilter('faculty', selectedFaculty)}
                className="font-semibold text-[var(--color-primary)] hover:underline"
              >
                {selectedFaculty}
              </button>
            </>
          )}

          {selectedSemester && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-[var(--color-text-muted)]" aria-hidden="true" />
              <button
                type="button"
                onClick={() => updateFilter('semester', selectedSemester)}
                className="font-semibold text-[var(--color-primary)] hover:underline"
              >
                Semester {selectedSemester}
              </button>
            </>
          )}

          {activeSubject && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-[var(--color-text-muted)]" aria-hidden="true" />
              <button
                type="button"
                onClick={() => updateFilter('subject', activeSubject.slug)}
                className="font-semibold text-[var(--color-primary)] hover:underline"
              >
                {activeSubject.code} · {activeSubject.name}
              </button>
            </>
          )}

          {selectedChapter && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-[var(--color-text-muted)]" aria-hidden="true" />
              <span className="font-semibold text-[var(--color-text)]">{selectedChapter}</span>
            </>
          )}
        </nav>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[var(--color-secondary)] sm:text-3xl">
              Study Dashboard
            </h1>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
              Filter by Level, Faculty, Semester, Subject, and Chapter. Sample curriculum data is
              clearly marked until your live catalog is published.
            </p>
          </div>
          {(selectedLevel ||
            selectedFaculty ||
            selectedSemester ||
            selectedSubjectSlug ||
            keyword) && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Hierarchy Filters */}
      <section className="academic-card rounded-2xl p-4 sm:p-5" aria-label="Catalog Filters">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--color-secondary)]">
          <Filter className="h-3.5 w-3.5 text-[var(--color-accent)]" aria-hidden="true" />
          <span>Level &gt; Faculty &gt; Semester &gt; Subject &gt; Chapter</span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label htmlFor="filter-level" className="block text-xs font-semibold text-[var(--color-text)]">
              Level
            </label>
            <select
              id="filter-level"
              value={selectedLevel}
              onChange={(e) => updateFilter('level', e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-text)]"
            >
              <option value="">All Levels</option>
              {levels.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-faculty" className="block text-xs font-semibold text-[var(--color-text)]">
              Faculty
            </label>
            <select
              id="filter-faculty"
              value={selectedFaculty}
              onChange={(e) => updateFilter('faculty', e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-text)]"
            >
              <option value="">All Faculties</option>
              {faculties.map((fac) => (
                <option key={fac} value={fac}>
                  {fac}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-semester" className="block text-xs font-semibold text-[var(--color-text)]">
              Semester
            </label>
            <select
              id="filter-semester"
              value={selectedSemester}
              onChange={(e) => updateFilter('semester', e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-text)]"
            >
              <option value="">All Semesters</option>
              {semesters.map((sem) => (
                <option key={sem} value={String(sem)}>
                  Semester {sem}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-subject" className="block text-xs font-semibold text-[var(--color-text)]">
              Subject
            </label>
            <select
              id="filter-subject"
              value={selectedSubjectSlug}
              onChange={(e) => updateFilter('subject', e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-text)]"
            >
              <option value="">All Subjects ({filteredSubjects.length})</option>
              {filteredSubjects.map((sub) => (
                <option key={sub.id} value={sub.slug}>
                  {sub.code} — {sub.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-keyword" className="block text-xs font-semibold text-[var(--color-text)]">
              Keyword Search
            </label>
            <div className="relative mt-1">
              <Search
                className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[var(--color-text-muted)]"
                aria-hidden="true"
              />
              <input
                id="filter-keyword"
                type="search"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Code, name, chapter…"
                className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] py-2 pr-3 pl-9 text-sm text-[var(--color-text)]"
              />
            </div>
          </div>
        </div>

        {/* Chapter Pill Bar when a Subject is selected */}
        {activeSubject && activeChapters.length > 0 && (
          <div className="mt-4 border-t border-[var(--color-border)] pt-4">
            <p className="text-xs font-bold text-[var(--color-secondary)]">
              Chapters in {activeSubject.code} · {activeSubject.name}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => updateFilter('chapter', '')}
                aria-pressed={!selectedChapter}
                className={[
                  'rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                  !selectedChapter
                    ? 'bg-[var(--color-primary)] text-white'
                    : 'border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text)] hover:border-[var(--color-primary)]',
                ].join(' ')}
              >
                All Chapters
              </button>
              {activeChapters.map((chap) => (
                <button
                  key={chap}
                  type="button"
                  onClick={() => updateFilter('chapter', chap)}
                  aria-pressed={selectedChapter === chap}
                  className={[
                    'rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                    selectedChapter === chap
                      ? 'bg-[var(--color-primary)] text-white'
                      : 'border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text)] hover:border-[var(--color-primary)]',
                  ].join(' ')}
                >
                  {chap}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Main Results */}
      {loading ? (
        <CardGridSkeleton count={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : activeSubject ? (
        <section className="space-y-4">
          <div className="academic-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-accent)]">
                {activeSubject.level} · {activeSubject.faculty} · Semester {activeSubject.semester}
              </span>
              <h2 className="mt-1 text-xl font-extrabold text-[var(--color-secondary)]">
                {activeSubject.code} — {activeSubject.name}
              </h2>
              <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                {activeSubject.description}
              </p>
            </div>
            <Link
              to={`/subjects/${activeSubject.slug}`}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-xs font-bold text-white hover:bg-[var(--color-primary-hover)]"
            >
              <FolderOpen className="h-4 w-4" aria-hidden="true" />
              Open Full 8-Tab Subject Page
            </Link>
          </div>

          {filteredMaterials.length === 0 ? (
            <EmptyState
              title="No materials in this chapter yet"
              description="Try selecting All Chapters or open the full Subject page to check all 8 resource tabs."
              action={
                <Link
                  to={`/subjects/${activeSubject.slug}`}
                  className="inline-flex rounded-lg bg-[var(--color-primary)] px-4 py-2 text-xs font-semibold text-white"
                >
                  View All Subject Tabs
                </Link>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {filteredMaterials.map((mat) => (
                <MaterialCard key={mat.id} material={mat} />
              ))}
            </div>
          )}
        </section>
      ) : filteredSubjects.length === 0 ? (
        <EmptyState
          title="No subjects match your filters"
          description="Try clearing your level, faculty, semester, or keyword filters to see all available subjects."
          action={
            <button
              type="button"
              onClick={clearAllFilters}
              className="rounded-lg bg-[var(--color-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--color-primary-hover)]"
            >
              Reset All Filters
            </button>
          }
        />
      ) : (
        <section aria-label="Matching Subjects">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredSubjects.map((sub) => {
              const count = materials.filter((m) => m.subject_id === sub.id).length
              return (
                <div
                  key={sub.id}
                  className="academic-card flex flex-col justify-between rounded-2xl p-5"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-md bg-[var(--color-primary-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--color-primary)]">
                        {sub.code}
                      </span>
                      <span className="text-xs font-semibold text-[var(--color-text-muted)]">
                        {sub.level} · Sem {sub.semester}
                      </span>
                    </div>
                    <h2 className="mt-3 text-base font-bold text-[var(--color-text)]">
                      {sub.name}
                    </h2>
                    <p className="mt-0.5 text-xs font-medium text-[var(--color-accent)]">
                      {sub.faculty}
                    </p>
                    <p className="mt-2 line-clamp-2 text-sm text-[var(--color-text-muted)]">
                      {sub.description}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] pt-3.5">
                    <button
                      type="button"
                      onClick={() => updateFilter('subject', sub.slug)}
                      className="text-xs font-semibold text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
                    >
                      Filter chapters ({sub.chapters.length})
                    </button>
                    <Link
                      to={`/subjects/${sub.slug}`}
                      className="rounded-lg bg-[var(--color-primary)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[var(--color-primary-hover)]"
                    >
                      Open ({count}) →
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
