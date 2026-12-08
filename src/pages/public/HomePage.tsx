import {
  ArrowRight,
  Bell,
  BookOpen,
  Compass,
  FileText,
  GraduationCap,
  Pin,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { MaterialCard } from '../../components/study/MaterialCard'
import { CardGridSkeleton, EmptyState, ErrorState } from '../../components/ui/States'
import { useAsyncData } from '../../hooks/useAsyncData'
import { formatAdAndBsDate } from '../../lib/nepaliDate'
import {
  fetchPublishedMaterials,
  fetchPublishedNotices,
  fetchPublishedPrograms,
  fetchPublishedSubjects,
} from '../../lib/repository'
import { usePageSeo } from '../../lib/seo'

export function HomePage() {
  const [query, setQuery] = useState('')

  usePageSeo({
    title: 'Home',
    description:
      'TCC Academic Hub — Free study notes, syllabus, old questions, model solutions, and campus notices for IOE Campus Lamachaur, Pokhara-16.',
  })

  const { data, loading, error, reload: loadData } = useAsyncData(
    async () => {
      const [subjects, materials, notices, programs] = await Promise.all([
        fetchPublishedSubjects(),
        fetchPublishedMaterials(),
        fetchPublishedNotices(),
        fetchPublishedPrograms(),
      ])
      return { subjects, materials, notices, programs }
    },
    'Unable to load academic resources right now. Please try again.',
  )

  const subjects = useMemo(() => data?.subjects ?? [], [data])
  const materials = useMemo(() => data?.materials ?? [], [data])
  const notices = useMemo(() => data?.notices ?? [], [data])
  const programs = useMemo(() => data?.programs ?? [], [data])

  const popularSubjects = useMemo(() => subjects.filter((s) => s.is_popular).slice(0, 6), [subjects])

  const latestUploads = useMemo(
    () =>
      [...materials]
        .sort((a, b) => b.uploaded_at.localeCompare(a.uploaded_at))
        .slice(0, 4),
    [materials],
  )

  const latestNotices = useMemo(() => notices.slice(0, 3), [notices])

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return null

    const matchedSubjects = subjects
      .filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.code.toLowerCase().includes(q) ||
          s.faculty.toLowerCase().includes(q) ||
          s.chapters.some((c) => c.toLowerCase().includes(q)),
      )
      .slice(0, 4)

    const matchedMaterials = materials
      .filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          m.subject_name.toLowerCase().includes(q) ||
          m.chapter.toLowerCase().includes(q),
      )
      .slice(0, 4)

    const matchedNotices = notices
      .filter((n) => n.title.toLowerCase().includes(q) || n.summary.toLowerCase().includes(q))
      .slice(0, 3)

    const matchedPrograms = programs
      .filter((p) => p.name.toLowerCase().includes(q) || p.short_code.toLowerCase().includes(q))
      .slice(0, 3)

    return {
      total:
        matchedSubjects.length +
        matchedMaterials.length +
        matchedNotices.length +
        matchedPrograms.length,
      subjects: matchedSubjects,
      materials: matchedMaterials,
      notices: matchedNotices,
      programs: matchedPrograms,
    }
  }, [query, subjects, materials, notices, programs])

  return (
    <div className="space-y-12 pb-10">
      {/* Hero + Global Search */}
      <section className="relative overflow-hidden border-b border-[var(--color-border)] bg-gradient-to-br from-[#060B44] via-[#0A1AE6] to-[#0B125E] text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 85% 20%, #D6B06A 0%, transparent 40%), radial-gradient(circle at 12% 85%, #6887FF 0%, transparent 45%)',
          }}
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-8">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#D6B06A]/50 bg-white/10 px-3.5 py-1 text-xs font-semibold text-[#FDF6E7]">
                <Sparkles className="h-3.5 w-3.5 text-[#D6B06A]" aria-hidden="true" />
                <span>Terai Creative Committee · Est. 2059 BS · Free &amp; Open Student Archive</span>
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
                Every Note, Syllabus &amp; Past Paper in One Place
              </h1>

              <p className="font-nepali text-sm font-medium text-white/90 sm:text-base" lang="ne">
                तेराई क्रिएटिभ कमिटी · इन्जिनियरिङ अध्ययन संस्थान, पश्चिमाञ्चल क्याम्पस लामाचौर (पोखरा-१६)
              </p>

              {/* Global Search */}
              <div className="relative max-w-2xl">
                <label htmlFor="global-portal-search" className="sr-only">
                  Search subjects, notes, chapters, programs, or notices
                </label>
                <div className="relative flex items-center">
                  <Search
                    className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#4A5173]"
                    aria-hidden="true"
                  />
                  <input
                    id="global-portal-search"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search subjects, chapters, notes, old questions, or notices…"
                    className="w-full rounded-xl border border-white/25 bg-white py-3 pr-10 pl-10 text-sm font-medium text-[#0B1033] placeholder-[#4A5173] shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B06A]"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2.5 inline-flex h-7 w-7 items-center justify-center rounded-md text-[#4A5173] hover:bg-[#E8ECFF]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {/* Instant Search Results Panel */}
                {searchResults && (
                  <div
                    className="academic-card mt-2 max-h-96 overflow-y-auto rounded-2xl p-4 text-[var(--color-text)] shadow-2xl"
                    role="region"
                    aria-label="Search results"
                  >
                    {searchResults.total === 0 ? (
                      <p className="py-3 text-center text-sm text-[var(--color-text-muted)]">
                        No matches for &ldquo;{query}&rdquo;. Try a subject code like{' '}
                        <button
                          type="button"
                          onClick={() => setQuery('CT 552')}
                          className="font-bold text-[var(--color-primary)] underline"
                        >
                          CT 552
                        </button>{' '}
                        or browse the{' '}
                        <Link to="/dashboard" className="font-bold text-[var(--color-primary)] underline">
                          Study Dashboard
                        </Link>
                        .
                      </p>
                    ) : (
                      <div className="space-y-4">
                        {searchResults.subjects.length > 0 && (
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                              Subjects
                            </p>
                            <ul className="mt-1.5 space-y-1">
                              {searchResults.subjects.map((sub) => (
                                <li key={sub.id}>
                                  <Link
                                    to={`/subjects/${sub.slug}`}
                                    className="flex items-center justify-between rounded-lg px-2.5 py-2 text-sm font-semibold hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary)]"
                                  >
                                    <span>
                                      {sub.code} · {sub.name}
                                    </span>
                                    <span className="text-xs text-[var(--color-text-muted)]">
                                      Sem {sub.semester}
                                    </span>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {searchResults.materials.length > 0 && (
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                              Study Materials
                            </p>
                            <ul className="mt-1.5 space-y-1">
                              {searchResults.materials.map((mat) => (
                                <li key={mat.id}>
                                  <Link
                                    to={`/subjects/${mat.subject_slug}`}
                                    className="block rounded-lg px-2.5 py-2 text-sm hover:bg-[var(--color-primary-soft)]"
                                  >
                                    <span className="font-semibold text-[var(--color-text)]">
                                      {mat.title}
                                    </span>
                                    <span className="block text-xs text-[var(--color-text-muted)]">
                                      {mat.subject_code} · {mat.chapter}
                                    </span>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {searchResults.notices.length > 0 && (
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                              Notices
                            </p>
                            <ul className="mt-1.5 space-y-1">
                              {searchResults.notices.map((not) => (
                                <li key={not.id}>
                                  <Link
                                    to={`/notices/${not.slug}`}
                                    className="block rounded-lg px-2.5 py-2 text-sm font-semibold hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary)]"
                                  >
                                    {not.title}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {searchResults.programs.length > 0 && (
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                              Programs
                            </p>
                            <ul className="mt-1.5 space-y-1">
                              {searchResults.programs.map((prog) => (
                                <li key={prog.id}>
                                  <Link
                                    to="/programs"
                                    className="block rounded-lg px-2.5 py-2 text-sm font-semibold hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary)]"
                                  >
                                    {prog.name}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-[#060F9E] shadow-md transition-colors hover:bg-[#E8ECFF]"
                >
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  Explore Study Dashboard
                </Link>
                <Link
                  to="/programs"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/20"
                >
                  Browse Programs
                </Link>
              </div>
            </div>

            <div className="flex justify-center lg:col-span-4 lg:justify-end">
              <div className="rounded-3xl border border-[#D6B06A]/45 bg-white/10 p-5 text-center backdrop-blur-sm">
                <img
                  src="/logo.jpg"
                  alt="Terai Creative Committee official seal"
                  width={176}
                  height={176}
                  className="mx-auto h-36 w-36 rounded-full border-2 border-[#D6B06A] bg-white object-contain p-1 shadow-lg sm:h-44 sm:w-44"
                />
                <p className="mt-3 text-xs font-semibold tracking-wide text-[#FDF6E7]">
                  IOE Campus Lamachaur · Pokhara-16
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Links Strip */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6" aria-label="Quick Links">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            {
              to: '/dashboard',
              label: 'Study Dashboard',
              hint: 'Level > Faculty > Chapter',
              icon: BookOpen,
            },
            {
              to: '/notices',
              label: 'Exam & Result Notices',
              hint: 'Latest campus bulletins',
              icon: Bell,
            },
            {
              to: '/programs',
              label: 'Faculties & Programs',
              hint: 'B.E. & M.Sc. syllabi',
              icon: GraduationCap,
            },
            {
              to: '/committee',
              label: 'Our Committee',
              hint: 'Executive team & contacts',
              icon: Users,
            },
          ].map((tile) => {
            const Icon = tile.icon
            return (
              <Link
                key={tile.to}
                to={tile.to}
                className="academic-card academic-card-interactive flex items-center gap-3 rounded-2xl p-4"
              >
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[var(--color-text)]">{tile.label}</p>
                  <p className="truncate text-xs text-[var(--color-text-muted)]">{tile.hint}</p>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Popular Subjects */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6" aria-labelledby="popular-subjects-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-accent)]">
              Student Favorites · Sample Catalog
            </span>
            <h2
              id="popular-subjects-heading"
              className="mt-1 text-xl font-extrabold text-[var(--color-secondary)] sm:text-2xl"
            >
              Popular Subjects
            </h2>
          </div>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1 text-xs font-bold text-[var(--color-primary)] hover:underline"
          >
            View all subjects
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-5">
          {loading ? (
            <CardGridSkeleton count={6} />
          ) : error ? (
            <ErrorState message={error} onRetry={loadData} />
          ) : popularSubjects.length === 0 ? (
            <EmptyState
              title="No popular subjects yet"
              description="Browse the Study Dashboard to explore all faculties and semesters."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {popularSubjects.map((subject) => {
                const count = materials.filter((m) => m.subject_id === subject.id).length
                return (
                  <Link
                    key={subject.id}
                    to={`/subjects/${subject.slug}`}
                    className="academic-card academic-card-interactive group flex flex-col justify-between rounded-2xl p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-md bg-[var(--color-primary-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--color-primary)]">
                          {subject.code}
                        </span>
                        <span className="text-xs font-semibold text-[var(--color-text-muted)]">
                          {subject.faculty} · Sem {subject.semester}
                        </span>
                      </div>
                      <h3 className="mt-3 text-base font-bold text-[var(--color-text)] group-hover:text-[var(--color-primary)]">
                        {subject.name}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-sm text-[var(--color-text-muted)]">
                        {subject.description}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-[var(--color-border)] pt-3 text-xs">
                      <span className="font-medium text-[var(--color-text-muted)]">
                        {count} {count === 1 ? 'resource' : 'resources'} · 8 tabs
                      </span>
                      <span className="font-bold text-[var(--color-primary)]">Open subject →</span>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* Latest Uploads & Latest 3 Notices */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6" aria-label="Latest Uploads and Notices">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Latest Uploads */}
          <div className="space-y-4 lg:col-span-7">
            <div className="flex items-end justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-accent)]">
                  Recently Added
                </span>
                <h2 className="mt-1 text-xl font-extrabold text-[var(--color-secondary)]">
                  Latest Uploads
                </h2>
              </div>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1 text-xs font-bold text-[var(--color-primary)] hover:underline"
              >
                Explore archive
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {loading ? (
              <CardGridSkeleton count={2} />
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {latestUploads.map((mat) => (
                  <MaterialCard key={mat.id} material={mat} showSubjectLink />
                ))}
              </div>
            )}
          </div>

          {/* Latest 3 Notices */}
          <div className="space-y-4 lg:col-span-5">
            <div className="flex items-end justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-accent)]">
                  Campus Bulletins
                </span>
                <h2 className="mt-1 text-xl font-extrabold text-[var(--color-secondary)]">
                  Latest 3 Notices
                </h2>
              </div>
              <Link
                to="/notices"
                className="inline-flex items-center gap-1 text-xs font-bold text-[var(--color-primary)] hover:underline"
              >
                All notices
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="space-y-3">
              {latestNotices.map((notice) => {
                const dateInfo = formatAdAndBsDate(notice.published_date)
                return (
                  <Link
                    key={notice.id}
                    to={`/notices/${notice.slug}`}
                    className="academic-card academic-card-interactive block rounded-2xl p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="rounded-md bg-[var(--color-primary-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--color-primary)]">
                          {notice.category}
                        </span>
                        {notice.is_pinned && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[var(--color-accent-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--color-accent)]">
                            <Pin className="h-3 w-3" aria-hidden="true" />
                            Pinned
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

                    <h3 className="mt-2.5 text-sm font-bold leading-snug text-[var(--color-text)]">
                      {notice.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--color-text-muted)]">
                      {notice.summary}
                    </p>
                    <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-[var(--color-primary)]">
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      Read notice
                    </span>
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
