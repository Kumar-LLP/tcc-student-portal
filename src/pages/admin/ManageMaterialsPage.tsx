import { Eye, EyeOff, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { ConfirmDeleteModal } from '../../components/admin/ConfirmDeleteModal'
import { CardGridSkeleton, EmptyState, ErrorState } from '../../components/ui/States'
import { useAsyncData } from '../../hooks/useAsyncData'
import { requireSupabase } from '../../lib/adminApi'
import { usePageSeo } from '../../lib/seo'
import { parseGoogleDriveUrl, parseYouTubeUrl } from '../../lib/validators'
import { MATERIAL_TABS, type MaterialCategory } from '../../types/academic'

interface AdminSubjectOption {
  id: string
  code: string
  name: string
}

interface AdminMaterialRow {
  id: string
  subject_id: string
  category: MaterialCategory
  title: string
  chapter: string
  description: string
  url: string
  resource_type: 'drive' | 'youtube'
  author_or_source: string
  uploaded_at: string
  is_published: boolean
  subjects?: { code: string; name: string } | null
}

interface MaterialFormState {
  id?: string
  subject_id: string
  category: MaterialCategory
  title: string
  chapter: string
  description: string
  url: string
  resource_type: 'drive' | 'youtube'
  author_or_source: string
  uploaded_at: string
  is_published: boolean
}

export function ManageMaterialsPage() {
  usePageSeo({ title: 'Manage Study Materials', noIndex: true })

  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<MaterialFormState | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<AdminMaterialRow | null>(null)
  const [deleting, setDeleting] = useState(false)

  const { data, loading, error, reload } = useAsyncData(async () => {
    const sb = requireSupabase()
    const [matsRes, subsRes] = await Promise.all([
      sb
        .from('materials')
        .select('*, subjects(code, name)')
        .order('uploaded_at', { ascending: false }),
      sb.from('subjects').select('id, code, name').order('code', { ascending: true }),
    ])
    if (matsRes.error) throw matsRes.error
    if (subsRes.error) throw subsRes.error
    return {
      materials: (matsRes.data ?? []) as AdminMaterialRow[],
      subjects: (subsRes.data ?? []) as AdminSubjectOption[],
    }
  }, 'Failed to fetch study materials.')

  const materials = useMemo(() => data?.materials ?? [], [data])
  const subjects = useMemo(() => data?.subjects ?? [], [data])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return materials.filter(
      (m) =>
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.chapter.toLowerCase().includes(q) ||
        (m.subjects?.name ?? '').toLowerCase().includes(q) ||
        (m.subjects?.code ?? '').toLowerCase().includes(q),
    )
  }, [materials, search])

  const openNew = () => {
    setFormError(null)
    setEditing({
      subject_id: subjects[0]?.id ?? '',
      category: 'notes',
      title: '',
      chapter: 'Ch 1: Introduction',
      description: '',
      url: '',
      resource_type: 'drive',
      author_or_source: 'TCC Academic Team',
      uploaded_at: new Date().toISOString().slice(0, 10),
      is_published: true,
    })
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    if (!editing) return
    setFormError(null)

    if (!editing.subject_id) {
      setFormError('Create or select a Subject first.')
      return
    }
    if (editing.title.trim().length < 3) {
      setFormError('Title must be at least 3 characters.')
      return
    }

    const rawUrl = editing.url.trim()
    if (editing.resource_type === 'drive') {
      if (!parseGoogleDriveUrl(rawUrl).valid) {
        setFormError(
          'Please enter a valid Google Drive or Docs URL (drive.google.com or docs.google.com).',
        )
        return
      }
    } else if (!parseYouTubeUrl(rawUrl).valid) {
      setFormError('Please enter a valid YouTube video or playlist URL (youtube.com or youtu.be).')
      return
    }

    const payload = {
      subject_id: editing.subject_id,
      category: editing.category,
      title: editing.title.trim(),
      chapter: editing.chapter.trim() || 'General',
      description: editing.description.trim(),
      url: rawUrl,
      resource_type: editing.resource_type,
      author_or_source: editing.author_or_source.trim() || 'TCC Academic Team',
      uploaded_at: editing.uploaded_at,
      is_published: editing.is_published,
    }

    setSaving(true)
    try {
      const sb = requireSupabase()
      if (editing.id) {
        const { error: err } = await sb.from('materials').update(payload).eq('id', editing.id)
        if (err) throw err
      } else {
        const { error: err } = await sb.from('materials').insert(payload)
        if (err) throw err
      }
      setEditing(null)
      reload()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save material.')
    } finally {
      setSaving(false)
    }
  }

  const togglePublish = async (mat: AdminMaterialRow) => {
    const sb = requireSupabase()
    await sb.from('materials').update({ is_published: !mat.is_published }).eq('id', mat.id)
    reload()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const sb = requireSupabase()
      await sb.from('materials').delete().eq('id', deleteTarget.id)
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
            Manage Study Materials
          </h1>
          <p className="text-xs text-[var(--color-text-muted)]">
            Google Drive files must be set to &ldquo;Anyone with the link: Viewer&rdquo;. Both Drive
            and YouTube URLs are validated automatically.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--color-primary-hover)]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Material
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="academic-card space-y-4 rounded-2xl p-5 sm:p-6">
          <h2 className="text-base font-bold text-[var(--color-secondary)]">
            {editing.id ? 'Edit Study Material' : 'Add Study Material'}
          </h2>
          {formError && (
            <p role="alert" className="rounded-xl bg-[var(--color-error-soft)] p-3 text-xs font-semibold text-[var(--color-error)]">
              {formError}
            </p>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="mat-sub" className="block text-xs font-bold">
                Subject
              </label>
              <select
                id="mat-sub"
                value={editing.subject_id}
                onChange={(e) => setEditing({ ...editing, subject_id: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code} · {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="mat-cat" className="block text-xs font-bold">
                Tab Category
              </label>
              <select
                id="mat-cat"
                value={editing.category}
                onChange={(e) => {
                  const cat = e.target.value as MaterialCategory
                  setEditing({
                    ...editing,
                    category: cat,
                    resource_type: cat === 'youtube_courses' ? 'youtube' : editing.resource_type,
                  })
                }}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              >
                {MATERIAL_TABS.map((t) => (
                  <option key={t.key} value={t.key}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="mat-type" className="block text-xs font-bold">
                Resource Type
              </label>
              <select
                id="mat-type"
                value={editing.resource_type}
                onChange={(e) =>
                  setEditing({ ...editing, resource_type: e.target.value as 'drive' | 'youtube' })
                }
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              >
                <option value="drive">Google Drive Link</option>
                <option value="youtube">YouTube Video / Playlist</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="mat-title" className="block text-xs font-bold">
                Material Title
              </label>
              <input
                id="mat-title"
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="mat-chap" className="block text-xs font-bold">
                Chapter Tag
              </label>
              <input
                id="mat-chap"
                value={editing.chapter}
                onChange={(e) => setEditing({ ...editing, chapter: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="mat-url" className="block text-xs font-bold">
              {editing.resource_type === 'drive' ? 'Google Drive URL' : 'YouTube URL'}
            </label>
            <input
              id="mat-url"
              type="url"
              required
              value={editing.url}
              onChange={(e) => setEditing({ ...editing, url: e.target.value })}
              placeholder={
                editing.resource_type === 'drive'
                  ? 'https://drive.google.com/file/d/FILE_ID/view'
                  : 'https://www.youtube.com/watch?v=VIDEO_ID'
              }
              className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="mat-desc" className="block text-xs font-bold">
              Description
            </label>
            <textarea
              id="mat-desc"
              rows={2}
              value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="mat-author" className="block text-xs font-bold">
                Author / Source
              </label>
              <input
                id="mat-author"
                value={editing.author_or_source}
                onChange={(e) => setEditing({ ...editing, author_or_source: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="mat-date" className="block text-xs font-bold">
                Upload Date
              </label>
              <input
                id="mat-date"
                type="date"
                value={editing.uploaded_at}
                onChange={(e) => setEditing({ ...editing, uploaded_at: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={editing.is_published}
              onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
            />
            Published (visible to students)
          </label>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-xl border border-[var(--color-border)] px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[var(--color-primary)] px-4 py-2 text-xs font-bold text-white disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save Material'}
            </button>
          </div>
        </form>
      )}

      <div className="relative max-w-sm">
        <label htmlFor="admin-mat-search" className="sr-only">
          Search materials
        </label>
        <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[var(--color-text-muted)]" />
        <input
          id="admin-mat-search"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search title, subject, chapter…"
          className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] py-2 pr-3 pl-9 text-sm"
        />
      </div>

      {loading ? (
        <CardGridSkeleton count={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No study materials yet"
          description="Add subjects first under Programs & Subjects, then attach Google Drive or YouTube links here."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((mat) => (
            <div
              key={mat.id}
              className="academic-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="rounded-md bg-[var(--color-primary-soft)] px-2 py-0.5 font-bold text-[var(--color-primary)]">
                    {mat.subjects?.code ?? 'Subject'}
                  </span>
                  <span className="rounded-md border border-[var(--color-border)] px-2 py-0.5 font-semibold">
                    {MATERIAL_TABS.find((t) => t.key === mat.category)?.shortLabel ?? mat.category}
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 font-bold ${
                      mat.is_published
                        ? 'bg-[var(--color-success-soft)] text-[var(--color-success)]'
                        : 'bg-[var(--color-bg)] text-[var(--color-text-muted)]'
                    }`}
                  >
                    {mat.is_published ? 'Published' : 'Draft'}
                  </span>
                </div>
                <p className="mt-1.5 truncate text-sm font-bold text-[var(--color-text)]">
                  {mat.title}
                </p>
                <p className="truncate text-xs text-[var(--color-text-muted)]">{mat.chapter}</p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void togglePublish(mat)}
                  className="rounded-lg border border-[var(--color-border)] px-2.5 py-1.5 text-xs font-semibold hover:border-[var(--color-primary)]"
                >
                  {mat.is_published ? (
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
                    setFormError(null)
                    setEditing({
                      id: mat.id,
                      subject_id: mat.subject_id,
                      category: mat.category,
                      title: mat.title,
                      chapter: mat.chapter,
                      description: mat.description,
                      url: mat.url,
                      resource_type: mat.resource_type,
                      author_or_source: mat.author_or_source,
                      uploaded_at: mat.uploaded_at,
                      is_published: mat.is_published,
                    })
                  }}
                  aria-label={`Edit ${mat.title}`}
                  className="rounded-lg border border-[var(--color-border)] p-1.5 hover:border-[var(--color-primary)]"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(mat)}
                  aria-label={`Delete ${mat.title}`}
                  className="rounded-lg border border-[var(--color-border)] p-1.5 text-[var(--color-error)] hover:bg-[var(--color-error-soft)]"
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
        itemName={deleteTarget?.title ?? ''}
        deleting={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  )
}
