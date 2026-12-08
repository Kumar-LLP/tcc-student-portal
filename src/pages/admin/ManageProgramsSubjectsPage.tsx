import { Eye, EyeOff, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { ConfirmDeleteModal } from '../../components/admin/ConfirmDeleteModal'
import { CardGridSkeleton, EmptyState, ErrorState } from '../../components/ui/States'
import { useAsyncData } from '../../hooks/useAsyncData'
import { requireSupabase, slugify } from '../../lib/adminApi'
import { usePageSeo } from '../../lib/seo'
import type { Program } from '../../types/academic'

interface AdminSubject {
  id: string
  slug: string
  code: string
  name: string
  program_id: string
  semester: number
  credits: number
  description: string
  chapters: string[]
  is_popular: boolean
  is_published: boolean
  programs?: { name: string; short_code: string } | null
}

interface ProgramForm {
  id?: string
  name: string
  short_code: string
  level: string
  faculty: string
  duration: string
  eligibility: string
  total_semesters: number
  description: string
  is_published: boolean
}

interface SubjectForm {
  id?: string
  code: string
  name: string
  program_id: string
  semester: number
  credits: number
  description: string
  chaptersText: string
  is_popular: boolean
  is_published: boolean
}

export function ManageProgramsSubjectsPage() {
  usePageSeo({ title: 'Manage Programs & Subjects', noIndex: true })

  const [section, setSection] = useState<'programs' | 'subjects'>('programs')
  const [search, setSearch] = useState('')
  const [progForm, setProgForm] = useState<ProgramForm | null>(null)
  const [subForm, setSubForm] = useState<SubjectForm | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<{
    table: 'programs' | 'subjects'
    id: string
    name: string
  } | null>(null)
  const [deleting, setDeleting] = useState(false)

  const { data, loading, error, reload } = useAsyncData(async () => {
    const sb = requireSupabase()
    const [progs, subs] = await Promise.all([
      sb.from('programs').select('*').order('level').order('name'),
      sb.from('subjects').select('*, programs(name, short_code)').order('semester').order('code'),
    ])
    if (progs.error) throw progs.error
    if (subs.error) throw subs.error
    return {
      programs: (progs.data ?? []) as Program[],
      subjects: (subs.data ?? []) as AdminSubject[],
    }
  }, 'Failed to load programs and subjects.')

  const programs = useMemo(() => data?.programs ?? [], [data])
  const subjects = useMemo(() => data?.subjects ?? [], [data])

  const filteredPrograms = useMemo(() => {
    const q = search.trim().toLowerCase()
    return programs.filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.short_code.toLowerCase().includes(q) ||
        p.faculty.toLowerCase().includes(q),
    )
  }, [programs, search])

  const filteredSubjects = useMemo(() => {
    const q = search.trim().toLowerCase()
    return subjects.filter(
      (s) =>
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        (s.programs?.short_code ?? '').toLowerCase().includes(q),
    )
  }, [subjects, search])

  const saveProgram = async (e: FormEvent) => {
    e.preventDefault()
    if (!progForm) return
    setFormError(null)
    if (progForm.name.trim().length < 3 || progForm.short_code.trim().length < 2) {
      setFormError('Provide a valid program name and short code.')
      return
    }
    setSaving(true)
    try {
      const sb = requireSupabase()
      const payload = {
        slug: progForm.id ? undefined : slugify(progForm.name),
        name: progForm.name.trim(),
        short_code: progForm.short_code.trim().toUpperCase(),
        level: progForm.level.trim(),
        faculty: progForm.faculty.trim(),
        duration: progForm.duration.trim(),
        eligibility: progForm.eligibility.trim(),
        total_semesters: Number(progForm.total_semesters),
        description: progForm.description.trim(),
        is_published: progForm.is_published,
      }
      if (progForm.id) {
        const { slug: _omit, ...rest } = payload
        const { error: err } = await sb.from('programs').update(rest).eq('id', progForm.id)
        if (err) throw err
      } else {
        const { error: err } = await sb.from('programs').insert(payload)
        if (err) throw err
      }
      setProgForm(null)
      reload()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save program.')
    } finally {
      setSaving(false)
    }
  }

  const saveSubject = async (e: FormEvent) => {
    e.preventDefault()
    if (!subForm) return
    setFormError(null)
    if (!subForm.program_id) {
      setFormError('Create or select a Program first.')
      return
    }
    if (subForm.code.trim().length < 2 || subForm.name.trim().length < 2) {
      setFormError('Subject code and name are required.')
      return
    }
    const chapters = subForm.chaptersText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)

    setSaving(true)
    try {
      const sb = requireSupabase()
      const payload = {
        slug: subForm.id ? undefined : slugify(`${subForm.name}-${subForm.code}`),
        code: subForm.code.trim().toUpperCase(),
        name: subForm.name.trim(),
        program_id: subForm.program_id,
        semester: Number(subForm.semester),
        credits: Number(subForm.credits),
        description: subForm.description.trim(),
        chapters,
        is_popular: subForm.is_popular,
        is_published: subForm.is_published,
      }
      if (subForm.id) {
        const { slug: _omit, ...rest } = payload
        const { error: err } = await sb.from('subjects').update(rest).eq('id', subForm.id)
        if (err) throw err
      } else {
        const { error: err } = await sb.from('subjects').insert(payload)
        if (err) throw err
      }
      setSubForm(null)
      reload()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save subject.')
    } finally {
      setSaving(false)
    }
  }

  const togglePublish = async (
    table: 'programs' | 'subjects',
    id: string,
    current: boolean,
  ) => {
    const sb = requireSupabase()
    await sb.from(table).update({ is_published: !current }).eq('id', id)
    reload()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const sb = requireSupabase()
      await sb.from(deleteTarget.table).delete().eq('id', deleteTarget.id)
      setDeleteTarget(null)
      reload()
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--color-secondary)]">
            Manage Programs &amp; Subjects
          </h1>
          <p className="text-xs text-[var(--color-text-muted)]">
            Organize Levels, Faculties, Semesters, Subjects, and Chapter outlines.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setSection('programs')
              setSubForm(null)
              setFormError(null)
              setProgForm({
                name: '',
                short_code: '',
                level: 'Bachelor (B.E.)',
                faculty: '',
                duration: '4 Years (8 Semesters)',
                eligibility: '10+2 Science / Diploma in Engineering with IOE Entrance',
                total_semesters: 8,
                description: '',
                is_published: true,
              })
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2 text-xs font-bold hover:border-[var(--color-primary)]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Program
          </button>
          <button
            type="button"
            onClick={() => {
              setSection('subjects')
              setProgForm(null)
              setFormError(null)
              setSubForm({
                code: '',
                name: '',
                program_id: programs[0]?.id ?? '',
                semester: 1,
                credits: 3,
                description: '',
                chaptersText: 'Ch 1: Introduction',
                is_popular: false,
                is_published: true,
              })
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--color-primary-hover)]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Subject
          </button>
        </div>
      </div>

      {/* Section Switcher + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5" role="group" aria-label="Switch management view">
          <button
            type="button"
            onClick={() => setSection('programs')}
            className={`rounded-xl px-4 py-2 text-xs font-bold ${
              section === 'programs'
                ? 'bg-[var(--color-primary)] text-white'
                : 'border border-[var(--color-border)] bg-[var(--color-surface)]'
            }`}
          >
            Programs ({programs.length})
          </button>
          <button
            type="button"
            onClick={() => setSection('subjects')}
            className={`rounded-xl px-4 py-2 text-xs font-bold ${
              section === 'subjects'
                ? 'bg-[var(--color-primary)] text-white'
                : 'border border-[var(--color-border)] bg-[var(--color-surface)]'
            }`}
          >
            Subjects ({subjects.length})
          </button>
        </div>

        <div className="relative w-full max-w-xs">
          <label htmlFor="admin-ps-search" className="sr-only">
            Search programs or subjects
          </label>
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[var(--color-text-muted)]" />
          <input
            id="admin-ps-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search…"
            className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] py-2 pr-3 pl-9 text-sm"
          />
        </div>
      </div>

      {/* Program Form */}
      {progForm && (
        <form onSubmit={saveProgram} className="academic-card space-y-4 rounded-2xl p-5 sm:p-6">
          <h2 className="text-base font-bold text-[var(--color-secondary)]">
            {progForm.id ? 'Edit Program' : 'Create Program'}
          </h2>
          {formError && (
            <p role="alert" className="rounded-xl bg-[var(--color-error-soft)] p-3 text-xs font-semibold text-[var(--color-error)]">
              {formError}
            </p>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="prog-name" className="block text-xs font-bold">
                Program Name
              </label>
              <input
                id="prog-name"
                required
                value={progForm.name}
                onChange={(e) => setProgForm({ ...progForm, name: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="prog-code" className="block text-xs font-bold">
                Short Code (e.g., BCT)
              </label>
              <input
                id="prog-code"
                required
                value={progForm.short_code}
                onChange={(e) => setProgForm({ ...progForm, short_code: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="prog-lvl" className="block text-xs font-bold">
                Level
              </label>
              <input
                id="prog-lvl"
                required
                value={progForm.level}
                onChange={(e) => setProgForm({ ...progForm, level: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="prog-fac" className="block text-xs font-bold">
                Faculty
              </label>
              <input
                id="prog-fac"
                required
                value={progForm.faculty}
                onChange={(e) => setProgForm({ ...progForm, faculty: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="prog-sems" className="block text-xs font-bold">
                Total Semesters
              </label>
              <input
                id="prog-sems"
                type="number"
                min={1}
                max={12}
                required
                value={progForm.total_semesters}
                onChange={(e) =>
                  setProgForm({ ...progForm, total_semesters: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prog-dur" className="block text-xs font-bold">
                Duration
              </label>
              <input
                id="prog-dur"
                value={progForm.duration}
                onChange={(e) => setProgForm({ ...progForm, duration: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="prog-elig" className="block text-xs font-bold">
                Eligibility
              </label>
              <input
                id="prog-elig"
                value={progForm.eligibility}
                onChange={(e) => setProgForm({ ...progForm, eligibility: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="prog-desc" className="block text-xs font-bold">
              Description
            </label>
            <textarea
              id="prog-desc"
              rows={2}
              value={progForm.description}
              onChange={(e) => setProgForm({ ...progForm, description: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={progForm.is_published}
              onChange={(e) => setProgForm({ ...progForm, is_published: e.target.checked })}
            />
            Published
          </label>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setProgForm(null)}
              className="rounded-xl border border-[var(--color-border)] px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[var(--color-primary)] px-4 py-2 text-xs font-bold text-white"
            >
              {saving ? 'Saving…' : 'Save Program'}
            </button>
          </div>
        </form>
      )}

      {/* Subject Form */}
      {subForm && (
        <form onSubmit={saveSubject} className="academic-card space-y-4 rounded-2xl p-5 sm:p-6">
          <h2 className="text-base font-bold text-[var(--color-secondary)]">
            {subForm.id ? 'Edit Subject' : 'Create Subject'}
          </h2>
          {formError && (
            <p role="alert" className="rounded-xl bg-[var(--color-error-soft)] p-3 text-xs font-semibold text-[var(--color-error)]">
              {formError}
            </p>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div>
              <label htmlFor="sub-code" className="block text-xs font-bold">
                Subject Code
              </label>
              <input
                id="sub-code"
                required
                value={subForm.code}
                onChange={(e) => setSubForm({ ...subForm, code: e.target.value })}
                placeholder="CT 552"
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="sub-name" className="block text-xs font-bold">
                Subject Name
              </label>
              <input
                id="sub-name"
                required
                value={subForm.name}
                onChange={(e) => setSubForm({ ...subForm, name: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="sub-prog" className="block text-xs font-bold">
                Program
              </label>
              <select
                id="sub-prog"
                value={subForm.program_id}
                onChange={(e) => setSubForm({ ...subForm, program_id: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              >
                {programs.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.short_code} · {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="sub-sem" className="block text-xs font-bold">
                Semester
              </label>
              <input
                id="sub-sem"
                type="number"
                min={1}
                max={12}
                value={subForm.semester}
                onChange={(e) => setSubForm({ ...subForm, semester: Number(e.target.value) })}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="sub-cred" className="block text-xs font-bold">
                Credits
              </label>
              <input
                id="sub-cred"
                type="number"
                min={1}
                max={10}
                value={subForm.credits}
                onChange={(e) => setSubForm({ ...subForm, credits: Number(e.target.value) })}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="sub-desc" className="block text-xs font-bold">
              Description
            </label>
            <textarea
              id="sub-desc"
              rows={2}
              value={subForm.description}
              onChange={(e) => setSubForm({ ...subForm, description: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="sub-chaps" className="block text-xs font-bold">
              Chapters (one per line)
            </label>
            <textarea
              id="sub-chaps"
              rows={3}
              value={subForm.chaptersText}
              onChange={(e) => setSubForm({ ...subForm, chaptersText: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-5 text-xs font-semibold">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={subForm.is_popular}
                onChange={(e) => setSubForm({ ...subForm, is_popular: e.target.checked })}
              />
              Show in Popular Subjects on Home
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={subForm.is_published}
                onChange={(e) => setSubForm({ ...subForm, is_published: e.target.checked })}
              />
              Published
            </label>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setSubForm(null)}
              className="rounded-xl border border-[var(--color-border)] px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[var(--color-primary)] px-4 py-2 text-xs font-bold text-white"
            >
              {saving ? 'Saving…' : 'Save Subject'}
            </button>
          </div>
        </form>
      )}

      {/* List */}
      {loading ? (
        <CardGridSkeleton count={3} />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : section === 'programs' ? (
        filteredPrograms.length === 0 ? (
          <EmptyState title="No programs found" description="Create your first academic program." />
        ) : (
          <div className="space-y-3">
            {filteredPrograms.map((p) => (
              <div
                key={p.id}
                className="academic-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="rounded-md bg-[var(--color-primary-soft)] px-2 py-0.5 font-bold text-[var(--color-primary)]">
                      {p.short_code}
                    </span>
                    <span className="text-[var(--color-text-muted)]">
                      {p.level} · {p.faculty} · {p.total_semesters} Semesters
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-bold">{p.name}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void togglePublish('programs', p.id, p.is_published)}
                    className="rounded-lg border border-[var(--color-border)] px-2.5 py-1.5 text-xs font-semibold"
                  >
                    {p.is_published ? (
                      <>
                        <EyeOff className="inline h-3.5 w-3.5" aria-hidden="true" /> Unpublish
                      </>
                    ) : (
                      <>
                        <Eye className="inline h-3.5 w-3.5" aria-hidden="true" /> Publish
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSubForm(null)
                      setProgForm({
                        id: p.id,
                        name: p.name,
                        short_code: p.short_code,
                        level: p.level,
                        faculty: p.faculty,
                        duration: p.duration,
                        eligibility: p.eligibility,
                        total_semesters: p.total_semesters,
                        description: p.description,
                        is_published: p.is_published,
                      })
                    }}
                    aria-label={`Edit ${p.name}`}
                    className="rounded-lg border border-[var(--color-border)] p-1.5"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget({ table: 'programs', id: p.id, name: p.name })}
                    aria-label={`Delete ${p.name}`}
                    className="rounded-lg border border-[var(--color-border)] p-1.5 text-[var(--color-error)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : filteredSubjects.length === 0 ? (
        <EmptyState title="No subjects found" description="Create your first subject." />
      ) : (
        <div className="space-y-3">
          {filteredSubjects.map((s) => (
            <div
              key={s.id}
              className="academic-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4"
            >
              <div>
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="rounded-md bg-[var(--color-primary-soft)] px-2 py-0.5 font-bold text-[var(--color-primary)]">
                    {s.code}
                  </span>
                  <span className="text-[var(--color-text-muted)]">
                    {s.programs?.short_code ?? ''} · Sem {s.semester} · {s.chapters.length} chapters
                  </span>
                </div>
                <p className="mt-1 text-sm font-bold">{s.name}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void togglePublish('subjects', s.id, s.is_published)}
                  className="rounded-lg border border-[var(--color-border)] px-2.5 py-1.5 text-xs font-semibold"
                >
                  {s.is_published ? 'Unpublish' : 'Publish'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProgForm(null)
                    setSubForm({
                      id: s.id,
                      code: s.code,
                      name: s.name,
                      program_id: s.program_id,
                      semester: s.semester,
                      credits: s.credits,
                      description: s.description,
                      chaptersText: (s.chapters ?? []).join('\n'),
                      is_popular: s.is_popular,
                      is_published: s.is_published,
                    })
                  }}
                  aria-label={`Edit ${s.name}`}
                  className="rounded-lg border border-[var(--color-border)] p-1.5"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget({ table: 'subjects', id: s.id, name: s.name })}
                  aria-label={`Delete ${s.name}`}
                  className="rounded-lg border border-[var(--color-border)] p-1.5 text-[var(--color-error)]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        itemName={deleteTarget?.name ?? ''}
        deleting={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  )
}
