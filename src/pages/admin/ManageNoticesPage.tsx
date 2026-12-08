import { Eye, EyeOff, Pencil, Pin, Plus, Search, Trash2 } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { ConfirmDeleteModal } from '../../components/admin/ConfirmDeleteModal'
import { CardGridSkeleton, EmptyState, ErrorState } from '../../components/ui/States'
import { useAsyncData } from '../../hooks/useAsyncData'
import { requireSupabase, slugify } from '../../lib/adminApi'
import { formatAdAndBsDate } from '../../lib/nepaliDate'
import { usePageSeo } from '../../lib/seo'
import { parseGoogleDriveUrl } from '../../lib/validators'
import type { Notice, NoticeCategory } from '../../types/academic'

const CATEGORIES: NoticeCategory[] = ['Exam', 'Result', 'Scholarship', 'General']

interface NoticeFormState {
  id?: string
  title: string
  category: NoticeCategory
  published_date: string
  summary: string
  bodyText: string
  drive_url: string
  is_pinned: boolean
  is_published: boolean
}

const EMPTY_FORM: NoticeFormState = {
  title: '',
  category: 'General',
  published_date: new Date().toISOString().slice(0, 10),
  summary: '',
  bodyText: '',
  drive_url: '',
  is_pinned: false,
  is_published: true,
}

export function ManageNoticesPage() {
  usePageSeo({ title: 'Manage Notices', noIndex: true })

  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<NoticeFormState | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Notice | null>(null)
  const [deleting, setDeleting] = useState(false)

  const { data: notices, loading, error, reload } = useAsyncData(async () => {
    const sb = requireSupabase()
    const { data, error: err } = await sb
      .from('notices')
      .select('*')
      .order('is_pinned', { ascending: false })
      .order('published_date', { ascending: false })
    if (err) throw err
    return (data ?? []) as Notice[]
  }, 'Failed to fetch notices.')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return (notices ?? []).filter(
      (n) =>
        !q ||
        n.title.toLowerCase().includes(q) ||
        n.category.toLowerCase().includes(q) ||
        n.summary.toLowerCase().includes(q),
    )
  }, [notices, search])

  const openEdit = (notice: Notice) => {
    setFormError(null)
    setEditing({
      id: notice.id,
      title: notice.title,
      category: notice.category,
      published_date: notice.published_date,
      summary: notice.summary,
      bodyText: (notice.body ?? []).join('\n\n'),
      drive_url: notice.drive_url ?? '',
      is_pinned: notice.is_pinned,
      is_published: notice.is_published,
    })
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    if (!editing) return
    setFormError(null)

    if (editing.title.trim().length < 4) {
      setFormError('Notice title must be at least 4 characters.')
      return
    }
    if (editing.summary.trim().length < 8) {
      setFormError('Summary must be at least 8 characters.')
      return
    }
    const driveUrl = editing.drive_url.trim()
    if (driveUrl && !parseGoogleDriveUrl(driveUrl).valid) {
      setFormError('Attachment URL must be a valid Google Drive link (drive.google.com or docs.google.com).')
      return
    }

    const bodyParagraphs = editing.bodyText
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean)

    const payload = {
      slug: editing.id ? undefined : `${slugify(editing.title)}-${Date.now().toString(36)}`,
      title: editing.title.trim(),
      category: editing.category,
      published_date: editing.published_date,
      summary: editing.summary.trim(),
      body: bodyParagraphs.length > 0 ? bodyParagraphs : [editing.summary.trim()],
      drive_url: driveUrl || null,
      is_pinned: editing.is_pinned,
      is_published: editing.is_published,
    }

    setSaving(true)
    try {
      const sb = requireSupabase()
      if (editing.id) {
        const { slug: _omit, ...updatePayload } = payload
        const { error: err } = await sb.from('notices').update(updatePayload).eq('id', editing.id)
        if (err) throw err
      } else {
        const { error: err } = await sb.from('notices').insert(payload)
        if (err) throw err
      }
      setEditing(null)
      reload()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save notice.')
    } finally {
      setSaving(false)
    }
  }

  const toggleFlag = async (notice: Notice, field: 'is_published' | 'is_pinned') => {
    const sb = requireSupabase()
    await sb
      .from('notices')
      .update({ [field]: !notice[field] })
      .eq('id', notice.id)
    reload()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const sb = requireSupabase()
      const { error: err } = await sb.from('notices').delete().eq('id', deleteTarget.id)
      if (err) throw err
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
          <h1 className="text-2xl font-extrabold text-[var(--color-secondary)]">Manage Notices</h1>
          <p className="text-xs text-[var(--color-text-muted)]">
            Add, edit, pin, publish/unpublish, and attach Google Drive PDFs (set to Viewer).
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setFormError(null)
            setEditing({ ...EMPTY_FORM })
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--color-primary-hover)]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Notice
        </button>
      </div>

      {/* Add / Edit Form */}
      {editing && (
        <form onSubmit={handleSave} className="academic-card space-y-4 rounded-2xl p-5 sm:p-6">
          <h2 className="text-base font-bold text-[var(--color-secondary)]">
            {editing.id ? 'Edit Notice' : 'Create Notice'}
          </h2>
          {formError && (
            <p role="alert" className="rounded-xl bg-[var(--color-error-soft)] p-3 text-xs font-semibold text-[var(--color-error)]">
              {formError}
            </p>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="not-title" className="block text-xs font-bold">
                Title
              </label>
              <input
                id="not-title"
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="not-category" className="block text-xs font-bold">
                Category
              </label>
              <select
                id="not-category"
                value={editing.category}
                onChange={(e) =>
                  setEditing({ ...editing, category: e.target.value as NoticeCategory })
                }
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="not-date" className="block text-xs font-bold">
                Published Date (AD)
              </label>
              <input
                id="not-date"
                type="date"
                required
                value={editing.published_date}
                onChange={(e) => setEditing({ ...editing, published_date: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="not-drive" className="block text-xs font-bold">
                Google Drive Attachment URL (optional, must be Viewer)
              </label>
              <input
                id="not-drive"
                type="url"
                value={editing.drive_url}
                onChange={(e) => setEditing({ ...editing, drive_url: e.target.value })}
                placeholder="https://drive.google.com/file/d/.../view"
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="not-summary" className="block text-xs font-bold">
              Short Summary
            </label>
            <input
              id="not-summary"
              required
              value={editing.summary}
              onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="not-body" className="block text-xs font-bold">
              Full Notice Text (separate paragraphs with a blank line)
            </label>
            <textarea
              id="not-body"
              rows={4}
              value={editing.bodyText}
              onChange={(e) => setEditing({ ...editing, bodyText: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-5 text-xs font-semibold">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={editing.is_pinned}
                onChange={(e) => setEditing({ ...editing, is_pinned: e.target.checked })}
              />
              Pin notice to top
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={editing.is_published}
                onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
              />
              Published (visible to students)
            </label>
          </div>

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
              {saving ? 'Saving…' : 'Save Notice'}
            </button>
          </div>
        </form>
      )}

      {/* Search */}
      <div className="relative max-w-sm">
        <label htmlFor="admin-notice-search" className="sr-only">
          Search notices
        </label>
        <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[var(--color-text-muted)]" />
        <input
          id="admin-notice-search"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search notices…"
          className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] py-2 pr-3 pl-9 text-sm"
        />
      </div>

      {/* List */}
      {loading ? (
        <CardGridSkeleton count={3} />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No notices found"
          description="Create a new notice or adjust your search query."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((n) => {
            const dates = formatAdAndBsDate(n.published_date)
            return (
              <div
                key={n.id}
                className="academic-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="rounded-md bg-[var(--color-primary-soft)] px-2 py-0.5 font-bold text-[var(--color-primary)]">
                      {n.category}
                    </span>
                    {n.is_pinned && (
                      <span className="rounded-md bg-[var(--color-accent-soft)] px-2 py-0.5 font-bold text-[var(--color-accent)]">
                        Pinned
                      </span>
                    )}
                    <span
                      className={`rounded-md px-2 py-0.5 font-bold ${
                        n.is_published
                          ? 'bg-[var(--color-success-soft)] text-[var(--color-success)]'
                          : 'bg-[var(--color-bg)] text-[var(--color-text-muted)]'
                      }`}
                    >
                      {n.is_published ? 'Published' : 'Draft'}
                    </span>
                    <span className="text-[var(--color-text-muted)]">
                      {dates.bsNp} · {dates.ad}
                    </span>
                  </div>
                  <p className="mt-1.5 truncate text-sm font-bold text-[var(--color-text)]">
                    {n.title}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void toggleFlag(n, 'is_pinned')}
                    className="rounded-lg border border-[var(--color-border)] px-2.5 py-1.5 text-xs font-semibold hover:border-[var(--color-accent)]"
                    title={n.is_pinned ? 'Unpin notice' : 'Pin notice'}
                  >
                    <Pin className="inline h-3.5 w-3.5" aria-hidden="true" />{' '}
                    {n.is_pinned ? 'Unpin' : 'Pin'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void toggleFlag(n, 'is_published')}
                    className="rounded-lg border border-[var(--color-border)] px-2.5 py-1.5 text-xs font-semibold hover:border-[var(--color-primary)]"
                  >
                    {n.is_published ? (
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
                    onClick={() => openEdit(n)}
                    aria-label={`Edit ${n.title}`}
                    className="rounded-lg border border-[var(--color-border)] p-1.5 hover:border-[var(--color-primary)]"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(n)}
                    aria-label={`Delete ${n.title}`}
                    className="rounded-lg border border-[var(--color-border)] p-1.5 text-[var(--color-error)] hover:bg-[var(--color-error-soft)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )
          })}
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
