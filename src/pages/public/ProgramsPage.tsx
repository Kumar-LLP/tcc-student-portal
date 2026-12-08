import { BookOpen, Clock, GraduationCap, ShieldCheck } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CardGridSkeleton, EmptyState, ErrorState } from '../../components/ui/States'
import { useAsyncData } from '../../hooks/useAsyncData'
import { fetchPublishedPrograms, fetchPublishedSubjects } from '../../lib/repository'
import { usePageSeo } from '../../lib/seo'

export function ProgramsPage() {
  const [levelFilter, setLevelFilter] = useState<string>('All')

  usePageSeo({
    title: 'Programs',
    description:
      'Explore Bachelor and Master academic programs, eligibility, duration, semesters, and subject catalogs.',
  })

  const { data, loading, error, reload: loadData } = useAsyncData(
    async () => {
      const [programs, subjects] = await Promise.all([
        fetchPublishedPrograms(),
        fetchPublishedSubjects(),
      ])
      return { programs, subjects }
    },
    'Unable to load academic programs right now.',
  )

  const programs = useMemo(() => data?.programs ?? [], [data])
  const subjects = useMemo(() => data?.subjects ?? [], [data])

  const levels = ['All', ...Array.from(new Set(programs.map((p) => p.level)))]
  const visiblePrograms =
    levelFilter === 'All' ? programs : programs.filter((p) => p.level === levelFilter)

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--color-accent)]">
            <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
            Academic Structure · Sample Catalog
          </span>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[var(--color-secondary)] sm:text-3xl">
            Faculties &amp; Programs
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[var(--color-text-muted)]">
            Program overview, duration, eligibility, semester structure, and direct links to every
            indexed subject.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter programs by level">
          {levels.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              aria-pressed={levelFilter === lvl}
              className={[
                'rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors',
                levelFilter === lvl
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] hover:border-[var(--color-primary)]',
              ].join(' ')}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <CardGridSkeleton count={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : visiblePrograms.length === 0 ? (
        <EmptyState
          title="No programs in this level"
          description="Select All levels to view all academic programs."
        />
      ) : (
        <div className="space-y-6">
          {visiblePrograms.map((program) => {
            const progSubjects = subjects
              .filter((s) => s.program_id === program.id)
              .sort((a, b) => a.semester - b.semester)

            const semesterNumbers = Array.from(
              { length: program.total_semesters },
              (_, i) => i + 1,
            )

            return (
              <article key={program.id} className="academic-card rounded-2xl p-6 sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-[var(--color-primary)] px-2.5 py-0.5 text-xs font-bold text-white">
                        {program.short_code}
                      </span>
                      <span className="rounded-md bg-[var(--color-primary-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--color-primary)]">
                        {program.level}
                      </span>
                      {program.is_sample && (
                        <span className="rounded-md bg-[var(--color-accent-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--color-accent)]">
                          Sample
                        </span>
                      )}
                    </div>
                    <h2 className="text-xl font-extrabold text-[var(--color-secondary)] sm:text-2xl">
                      {program.name}
                    </h2>
                    <p className="max-w-3xl text-sm leading-relaxed text-[var(--color-text-muted)]">
                      {program.description}
                    </p>
                  </div>

                  <Link
                    to={`/dashboard?faculty=${encodeURIComponent(program.faculty)}`}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--color-primary-hover)]"
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    Open in Dashboard
                  </Link>
                </div>

                {/* Metadata Grid */}
                <dl className="mt-5 grid grid-cols-1 gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:grid-cols-3">
                  <div>
                    <dt className="flex items-center gap-1.5 text-xs font-bold text-[var(--color-text-muted)]">
                      <Clock className="h-3.5 w-3.5 text-[var(--color-accent)]" aria-hidden="true" />
                      Duration &amp; Semesters
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-[var(--color-text)]">
                      {program.duration}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="flex items-center gap-1.5 text-xs font-bold text-[var(--color-text-muted)]">
                      <ShieldCheck
                        className="h-3.5 w-3.5 text-[var(--color-accent)]"
                        aria-hidden="true"
                      />
                      Eligibility
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-[var(--color-text)]">
                      {program.eligibility}
                    </dd>
                  </div>
                </dl>

                {/* Semester Breakdown */}
                <div className="mt-6">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-secondary)]">
                    Semesters &amp; Indexed Sample Subjects
                  </h3>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {semesterNumbers.map((sem) => {
                      const semSubs = progSubjects.filter((s) => s.semester === sem)
                      return (
                        <div
                          key={sem}
                          className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3.5"
                        >
                          <p className="text-xs font-extrabold text-[var(--color-secondary)]">
                            Semester {sem}
                          </p>
                          {semSubs.length === 0 ? (
                            <p className="mt-1.5 text-xs text-[var(--color-text-muted)]">
                              Subjects can be added from Admin.
                            </p>
                          ) : (
                            <ul className="mt-2 space-y-1.5">
                              {semSubs.map((sub) => (
                                <li key={sub.id}>
                                  <Link
                                    to={`/subjects/${sub.slug}`}
                                    className="block rounded-lg bg-[var(--color-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--color-text)] transition-colors hover:text-[var(--color-primary)]"
                                  >
                                    <span className="font-bold text-[var(--color-primary)]">
                                      {sub.code}
                                    </span>{' '}
                                    · {sub.name}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
