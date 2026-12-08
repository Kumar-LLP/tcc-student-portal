import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react'
import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react'
import { ConfirmDeleteModal } from '../../components/admin/ConfirmDeleteModal'
import { CardGridSkeleton, EmptyState, ErrorState } from '../../components/ui/States'
import { useAsyncData } from '../../hooks/useAsyncData'
import { requireSupabase, uploadAdminMedia } from '../../lib/adminApi'
import { usePageSeo } from '../../lib/seo'
import { isValidEmail } from '../../lib/validators'
import {
  COMMITTEE_ROLE_ORDER,
  type CommitteeMember,
  type CommitteeRoleGroup,
} from '../../types/academic'

interface CommitteeForm {
  id?: string
  name: string
  role_title: string
  role_group: CommitteeRoleGroup
  term: string
  message: string
  photo_url: string
  email: string
  phone: string
  show_contact: boolean
  sort_order: number
  is_published: boolean
}

export function ManageCommitteePage() {
  usePageSeo({ title: 'Manage Committee', noIndex: true })

  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<CommitteeForm | null>(null)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<CommitteeMember | null>(null)
  const [deleting, setDeleting] = useState(false)

  const { data: members, loading, error, reload } = useAsyncData(async () => {
    const sb = requireSupabase()
    const { data, error: err } = await sb
      .from('committee')
      .select('*')
      .order('sort_order', { ascending: true })
    if (err) throw err
    return (data ?? []) as CommitteeMember[]
  }, 'Failed to load committee members.')

  const list = useMemo(() => members ?? [], [members])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return list.filter(
      (m) =>
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.role_title.toLowerCase().includes(q) ||
        m.role_group.toLowerCase().includes(q),
    )
  }, [list, search])

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFormError(null)
    const file = e.target.files?.[0] ?? null
    if (file && !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setFormError('Only JPG, PNG, or WebP portraits are allowed.')
      setPhotoFile(null)
      return
    }
    setPhotoFile(file)
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    if (!editing) return
    setFormError(null)

    if (editing.name.trim().length < 2 || editing.role_title.trim().length < 2) {
      setFormError('Name and role title are required.')
      return
    }
    if (editing.email.trim() && !isValidEmail(editing.email)) {
      setFormError('Enter a valid email address or leave blank.')
      return
    }

    setSaving(true)
    try {
      const sb = requireSupabase()
      let photoUrl = editing.photo_url.trim()
      if (photoFile) {
        photoUrl = await uploadAdminMedia('committee', photoFile)
      }

      const payload = {
        name: editing.name.trim(),
        role_title: editing.role_title.trim(),
        role_group: editing.role_group,
        term: editing.term.trim(),
        message: editing.message.trim(),
        photo_url: photoUrl || null,
        email: editing.email.trim() || null,
        phone: editing.phone.trim() || null,
        show_contact: editing.show_contact,
        sort_order: Number(editing.sort_order),
        is_published: editing.is_published,
      }

      if (editing.id) {
        const { error: err } = await sb.from('committee').update(payload).eq('id', editing.id)
        if (err) throw err
      } else {
        const { error: err } = await sb.from('committee').insert(payload)
        if (err) throw err
      }

      setEditing(null)
      setPhotoFile(null)
      reload()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save member.')
    } finally {
      setSaving(false)
    }
  }

  const moveOrder = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction
    if (targetIdx < 0 || targetIdx >= list.length) return
    const current = list[index]
    const sibling = list[targetIdx]
    if (!current || !sibling) return

    const sb = requireSupabase()
    await Promise.all([
      sb.from('committee').update({ sort_order: sibling.sort_order }).eq('id', current.id),
      sb.from('committee').update({ sort_order: current.sort_order }).eq('id', sibling.id),
    ])
    reload()
  }

  const togglePublish = async (member: CommitteeMember) => {
    const sb = requireSupabase()
    await sb
      .from('committee')
      .update({ is_published: !member.is_published })
      .eq('id', member.id)
    reload()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const sb = requireSupabase()
      await sb.from('committee').delete().eq('id', deleteTarget.id)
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
            Manage Committee
          </h1>
          <p className="text-xs text-[var(--color-text-muted)]">
            Reorder members, upload photos (&le; 1 MB), and control contact visibility consent.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setFormError(null)
            setPhotoFile(null)
            const nextOrder =
              list.length > 0 ? Math.max(...list.map((m) => m.sort_order)) + 1 : 1
            setEditing({
              name: '',
              role_title: '',
              role_group: 'Members',
              term: '2082–2083 BS',
              message: '',
              photo_url: '',
              email: '',
              phone: '',
              show_contact: false,
              sort_order: nextOrder,
              is_published: true,
            })
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-4 py-2 text-xs font-bold text-white"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Member
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="academic-card space-y-4 rounded-2xl p-5 sm:p-6">
          <h2 className="text-base font-bold text-[var(--color-secondary)]">
            {editing.id ? 'Edit Committee Member' : 'Add Committee Member'}
          </h2>
          {formError && (
            <p role="alert" className="rounded-xl bg-[var(--color-error-soft)] p-3 text-xs font-semibold text-[var(--color-error)]">
              {formError}
            </p>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="com-name" className="block text-xs font-bold">
                Full Name
              </label>
              <input
                id="com-name"
                required
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="com-group" className="block text-xs font-bold">
                Section Group
              </label>
              <select
                id="com-group"
                value={editing.role_group}
                onChange={(e) =>
                  setEditing({ ...editing, role_group: e.target.value as CommitteeRoleGroup })
                }
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              >
                {COMMITTEE_ROLE_ORDER.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="com-role" className="block text-xs font-bold">
                Role Title
              </label>
              <input
                id="com-role"
                required
                value={editing.role_title}
                onChange={(e) => setEditing({ ...editing, role_title: e.target.value })}
                placeholder="e.g., General Secretary"
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="com-term" className="block text-xs font-bold">
                Term
              </label>
              <input
                id="com-term"
                value={editing.term}
                onChange={(e) => setEditing({ ...editing, term: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="com-email" className="block text-xs font-bold">
                Email (optional)
              </label>
              <input
                id="com-email"
                type="email"
                value={editing.email}
                onChange={(e) => setEditing({ ...editing, email: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="com-phone" className="block text-xs font-bold">
                Phone (optional)
              </label>
              <input
                id="com-phone"
                value={editing.phone}
                onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="com-photo" className="block text-xs font-bold">
              Member Photo (JPG, PNG, or WebP · compressed &le; 1 MB)
            </label>
            <div className="mt-1">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2 text-xs font-semibold hover:border-[var(--color-primary)]">
                <Upload className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                <span>{photoFile ? photoFile.name : 'Upload portrait photo'}</span>
                <input
                  id="com-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoChange}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          <div>
            <label htmlFor="com-msg" className="block text-xs font-bold">
              Short Message
            </label>
            <textarea
              id="com-msg"
              rows={2}
              value={editing.message}
              onChange={(e) => setEditing({ ...editing, message: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-5 text-xs font-semibold">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={editing.show_contact}
                onChange={(e) => setEditing({ ...editing, show_contact: e.target.checked })}
              />
              Member agreed to show email/phone publicly
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={editing.is_published}
                onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
              />
              Published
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
              className="rounded-xl bg-[var(--color-primary)] px-4 py-2 text-xs font-bold text-white"
            >
              {saving ? 'Saving…' : 'Save Member'}
            </button>
          </div>
        </form>
      )}

      <div className="relative max-w-sm">
        <label htmlFor="admin-com-search" className="sr-only">
          Search committee
        </label>
        <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[var(--color-text-muted)]" />
        <input
          id="admin-com-search"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name or role…"
          className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] py-2 pr-3 pl-9 text-sm"
        />
      </div>

      {loading ? (
        <CardGridSkeleton count={3} />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : filtered.length === 0 ? (
        <EmptyState title="No committee members yet" description="Add executive members above." />
      ) : (
        <div className="space-y-3">
          {filtered.map((m) => {
            const globalIdx = list.findIndex((item) => item.id === m.id)
            return (
              <div
                key={m.id}
                className="academic-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4"
              >
                <div className="flex items-center gap-3">
                  {m.photo_url && (
                    <img
                      src={m.photo_url}
                      alt={m.name}
                      className="h-11 w-11 rounded-xl border border-[var(--color-border)] object-cover"
                    />
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="rounded-md bg-[var(--color-accent-soft)] px-2 py-0.5 font-bold text-[var(--color-accent)]">
                        {m.role_group}
                      </span>
                      <span className="text-[var(--color-text-muted)]">
                        #{m.sort_order} · {m.role_title}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 font-bold ${
                          m.show_contact
                            ? 'bg-[var(--color-primary-soft)] text-[var(--color-primary)]'
                            : 'bg-[var(--color-bg)] text-[var(--color-text-muted)]'
                        }`}
                      >
                        {m.show_contact ? 'Contact Public' : 'Contact Private'}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-bold">{m.name}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {!search && (
                    <>
                      <button
                        type="button"
                        disabled={globalIdx <= 0}
                        onClick={() => void moveOrder(globalIdx, -1)}
                        aria-label={`Move ${m.name} up`}
                        className="rounded-lg border border-[var(--color-border)] p-1.5 disabled:opacity-40"
                      >
                        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={globalIdx >= list.length - 1}
                        onClick={() => void moveOrder(globalIdx, 1)}
                        aria-label={`Move ${m.name} down`}
                        className="rounded-lg border border-[var(--color-border)] p-1.5 disabled:opacity-40"
                      >
                        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => void togglePublish(m)}
                    className="rounded-lg border border-[var(--color-border)] px-2.5 py-1.5 text-xs font-semibold"
                  >
                    {m.is_published ? (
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
                      setPhotoFile(null)
                      setEditing({
                        id: m.id,
                        name: m.name,
                        role_title: m.role_title,
                        role_group: m.role_group,
                        term: m.term,
                        message: m.message,
                        photo_url: m.photo_url ?? '',
                        email: m.email ?? '',
                        phone: m.phone ?? '',
                        show_contact: m.show_contact,
                        sort_order: m.sort_order,
                        is_published: m.is_published,
                      })
                    }}
                    aria-label={`Edit ${m.name}`}
                    className="rounded-lg border border-[var(--color-border)] p-1.5"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(m)}
                    aria-label={`Delete ${m.name}`}
                    className="rounded-lg border border-[var(--color-border)] p-1.5 text-[var(--color-error)]"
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
        itemName={deleteTarget?.name ?? ''}
        deleting={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  )
}
