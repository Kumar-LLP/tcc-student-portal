import { Eye, EyeOff, Pencil, Plus, Search, Trash2, Upload } from 'lucide-react'
import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react'
import { ConfirmDeleteModal } from '../../components/admin/ConfirmDeleteModal'
import { CardGridSkeleton, EmptyState, ErrorState } from '../../components/ui/States'
import { useAsyncData } from '../../hooks/useAsyncData'
import { requireSupabase, uploadAdminMedia } from '../../lib/adminApi'
import { usePageSeo } from '../../lib/seo'
import type { GalleryItem } from '../../types/academic'

interface GalleryForm {
  id?: string
  album: string
  title: string
  caption: string
  image_url: string
  taken_date: string
  is_published: boolean
}

export function ManageGalleryPage() {
  usePageSeo({ title: 'Manage Gallery', noIndex: true })

  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<GalleryForm | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<GalleryItem | null>(null)
  const [deleting, setDeleting] = useState(false)

  const { data: items, loading, error, reload } = useAsyncData(async () => {
    const sb = requireSupabase()
    const { data, error: err } = await sb
      .from('gallery')
      .select('*')
      .order('taken_date', { ascending: false })
    if (err) throw err
    return (data ?? []) as GalleryItem[]
  }, 'Failed to load gallery records.')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return (items ?? []).filter(
      (g) =>
        !q ||
        g.title.toLowerCase().includes(q) ||
        g.album.toLowerCase().includes(q) ||
        g.caption.toLowerCase().includes(q),
    )
  }, [items, search])

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFormError(null)
    const file = e.target.files?.[0] ?? null
    if (file && !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setFormError('Only JPG, PNG, or WebP images are allowed.')
      setSelectedFile(null)
      return
    }
    setSelectedFile(file)
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    if (!editing) return
    setFormError(null)

    if (!editing.album.trim() || !editing.title.trim()) {
      setFormError('Album and Title are required.')
      return
    }
    if (!selectedFile && !editing.image_url.trim()) {
      setFormError('Please select a JPG, PNG, or WebP photo to upload.')
      return
    }

    setSaving(true)
    try {
      const sb = requireSupabase()
      let imageUrl = editing.image_url.trim()
      if (selectedFile) {
        imageUrl = await uploadAdminMedia('gallery', selectedFile)
      }

      const payload = {
        album: editing.album.trim(),
        title: editing.title.trim(),
        caption: editing.caption.trim(),
        image_url: imageUrl,
        taken_date: editing.taken_date,
        is_published: editing.is_published,
      }

      if (editing.id) {
        const { error: err } = await sb.from('gallery').update(payload).eq('id', editing.id)
        if (err) throw err
      } else {
        const { error: err } = await sb.from('gallery').insert(payload)
        if (err) throw err
      }

      setEditing(null)
      setSelectedFile(null)
      reload()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save gallery photo.')
    } finally {
      setSaving(false)
    }
  }

  const togglePublish = async (item: GalleryItem) => {
    const sb = requireSupabase()
    await sb.from('gallery').update({ is_published: !item.is_published }).eq('id', item.id)
    reload()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const sb = requireSupabase()
      await sb.from('gallery').delete().eq('id', deleteTarget.id)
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
          <h1 className="text-2xl font-extrabold text-[var(--color-secondary)]">Manage Gallery</h1>
          <p className="text-xs text-[var(--color-text-muted)]">
            Photos are compressed automatically in-browser to JPG/WebP under 1 MB before saving to
            Supabase Storage.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setFormError(null)
            setSelectedFile(null)
            setEditing({
              album: 'Campus Life',
              title: '',
              caption: '',
              image_url: '',
              taken_date: new Date().toISOString().slice(0, 10),
              is_published: true,
            })
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-4 py-2 text-xs font-bold text-white"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Upload Photo
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="academic-card space-y-4 rounded-2xl p-5 sm:p-6">
          <h2 className="text-base font-bold text-[var(--color-secondary)]">
            {editing.id ? 'Edit Photo' : 'Upload Gallery Photo'}
          </h2>
          {formError && (
            <p role="alert" className="rounded-xl bg-[var(--color-error-soft)] p-3 text-xs font-semibold text-[var(--color-error)]">
              {formError}
            </p>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="gal-album" className="block text-xs font-bold">
                Album
              </label>
              <input
                id="gal-album"
                required
                value={editing.album}
                onChange={(e) => setEditing({ ...editing, album: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="gal-title" className="block text-xs font-bold">
                Title
              </label>
              <input
                id="gal-title"
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="gal-date" className="block text-xs font-bold">
                Date Taken
              </label>
              <input
                id="gal-date"
                type="date"
                value={editing.taken_date}
                onChange={(e) => setEditing({ ...editing, taken_date: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="gal-file" className="block text-xs font-bold">
              Photo File (JPG, PNG, or WebP · compressed &le; 1 MB)
            </label>
            <div className="mt-1 flex items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2 text-xs font-semibold hover:border-[var(--color-primary)]">
                <Upload className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                <span>{selectedFile ? selectedFile.name : 'Choose image file'}</span>
                <input
                  id="gal-file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          <div>
            <label htmlFor="gal-cap" className="block text-xs font-bold">
              Caption
            </label>
            <textarea
              id="gal-cap"
              rows={2}
              value={editing.caption}
              onChange={(e) => setEditing({ ...editing, caption: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={editing.is_published}
              onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
            />
            Published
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
              className="rounded-xl bg-[var(--color-primary)] px-4 py-2 text-xs font-bold text-white"
            >
              {saving ? 'Compressing & Saving…' : 'Save Photo'}
            </button>
          </div>
        </form>
      )}

      <div className="relative max-w-sm">
        <label htmlFor="admin-gal-search" className="sr-only">
          Search gallery
        </label>
        <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[var(--color-text-muted)]" />
        <input
          id="admin-gal-search"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search album or caption…"
          className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] py-2 pr-3 pl-9 text-sm"
        />
      </div>

      {loading ? (
        <CardGridSkeleton count={3} />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : filtered.length === 0 ? (
        <EmptyState title="No gallery photos yet" description="Upload event photos above." />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <div key={item.id} className="academic-card overflow-hidden rounded-2xl">
              <img
                src={item.image_url}
                alt={item.title}
                loading="lazy"
                className="aspect-[16/10] w-full bg-[var(--color-bg)] object-cover"
              />
              <div className="p-4">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="rounded-md bg-[var(--color-primary-soft)] px-2 py-0.5 font-bold text-[var(--color-primary)]">
                    {item.album}
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 font-bold ${
                      item.is_published
                        ? 'bg-[var(--color-success-soft)] text-[var(--color-success)]'
                        : 'bg-[var(--color-bg)] text-[var(--color-text-muted)]'
                    }`}
                  >
                    {item.is_published ? 'Published' : 'Draft'}
                  </span>
                </div>
                <p className="mt-2 truncate text-sm font-bold">{item.title}</p>
                <div className="mt-3 flex justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => void togglePublish(item)}
                    className="rounded-lg border border-[var(--color-border)] px-2.5 py-1 text-xs font-semibold"
                  >
                    {item.is_published ? (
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
                      setSelectedFile(null)
                      setEditing({
                        id: item.id,
                        album: item.album,
                        title: item.title,
                        caption: item.caption,
                        image_url: item.image_url,
                        taken_date: item.taken_date,
                        is_published: item.is_published,
                      })
                    }}
                    aria-label={`Edit ${item.title}`}
                    className="rounded-lg border border-[var(--color-border)] p-1.5"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    aria-label={`Delete ${item.title}`}
                    className="rounded-lg border border-[var(--color-border)] p-1.5 text-[var(--color-error)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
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
