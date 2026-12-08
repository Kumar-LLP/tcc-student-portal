import {
  Bell,
  BookOpen,
  ExternalLink,
  GraduationCap,
  Image as ImageIcon,
  Info,
  Users,
} from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { CardGridSkeleton, ErrorState } from '../../components/ui/States'
import { useAsyncData } from '../../hooks/useAsyncData'
import { requireSupabase } from '../../lib/adminApi'
import { usePageSeo } from '../../lib/seo'

export function AdminDashboardPage() {
  usePageSeo({
    title: 'Admin Overview',
    description: 'Manage notices, study materials, programs, gallery, and committee records.',
    noIndex: true,
  })

  const { data: counts, loading, error, reload } = useAsyncData(async () => {
    const sb = requireSupabase()
    const [notices, materials, programs, subjects, gallery, committee] = await Promise.all([
      sb.from('notices').select('id', { count: 'exact', head: true }),
      sb.from('materials').select('id', { count: 'exact', head: true }),
      sb.from('programs').select('id', { count: 'exact', head: true }),
      sb.from('subjects').select('id', { count: 'exact', head: true }),
      sb.from('gallery').select('id', { count: 'exact', head: true }),
      sb.from('committee').select('id', { count: 'exact', head: true }),
    ])

    return {
      notices: notices.count ?? 0,
      materials: materials.count ?? 0,
      programs: programs.count ?? 0,
      subjects: subjects.count ?? 0,
      gallery: gallery.count ?? 0,
      committee: committee.count ?? 0,
    }
  }, 'Could not load Supabase record counts.')

  const cards = useMemo(
    () => [
      {
        label: 'Notices',
        count: counts?.notices ?? 0,
        to: '/admin/notices',
        icon: Bell,
        hint: 'Exam, Result, Scholarship, General & Pinned',
      },
      {
        label: 'Study Materials',
        count: counts?.materials ?? 0,
        to: '/admin/materials',
        icon: BookOpen,
        hint: 'Validated Google Drive & YouTube links',
      },
      {
        label: 'Programs & Subjects',
        count: (counts?.programs ?? 0) + (counts?.subjects ?? 0),
        to: '/admin/programs',
        icon: GraduationCap,
        hint: `${counts?.programs ?? 0} programs · ${counts?.subjects ?? 0} subjects`,
      },
      {
        label: 'Gallery Photos',
        count: counts?.gallery ?? 0,
        to: '/admin/gallery',
        icon: ImageIcon,
        hint: 'Compressed JPG/PNG/WebP (max 1 MB)',
      },
      {
        label: 'Committee Roster',
        count: counts?.committee ?? 0,
        to: '/admin/committee',
        icon: Users,
        hint: 'Ordered roles & contact consent flags',
      },
    ],
    [counts],
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--color-secondary)]">
            Admin Overview
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            Publish, update, or organize study resources, notices, gallery photos, and committee
            members.
          </p>
        </div>

        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2 text-xs font-bold text-[var(--color-text)] hover:border-[var(--color-primary)]"
        >
          <span>View Public Site</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* Drive Sharing Reminder */}
      <div className="flex items-start gap-3 rounded-2xl border border-[var(--color-accent-border)] bg-[var(--color-accent-soft)] p-4 text-xs leading-relaxed text-[var(--color-text)]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
        <div>
          <strong>Google Drive Reminder:</strong> Before adding any PDF, notes, or notice attachment
          link, make sure its sharing permission in Google Drive is set to{' '}
          <strong>&ldquo;Anyone with the link: Viewer&rdquo;</strong> so students can preview and
          open it without sign-in prompts.
        </div>
      </div>

      {loading ? (
        <CardGridSkeleton count={5} />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon
            return (
              <Link
                key={card.to}
                to={card.to}
                className="academic-card academic-card-interactive flex flex-col justify-between rounded-2xl p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="text-2xl font-extrabold text-[var(--color-secondary)]">
                    {card.count}
                  </span>
                </div>
                <div className="mt-4">
                  <h2 className="text-base font-bold text-[var(--color-text)]">{card.label}</h2>
                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">{card.hint}</p>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
