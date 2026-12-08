import { Check, Copy, Lock, Mail, Phone, Users } from 'lucide-react'
import { useMemo, useState } from 'react'
import { CardGridSkeleton, EmptyState, ErrorState } from '../../components/ui/States'
import { useAsyncData } from '../../hooks/useAsyncData'
import { fetchPublishedCommittee } from '../../lib/repository'
import { usePageSeo } from '../../lib/seo'
import { COMMITTEE_ROLE_ORDER } from '../../types/academic'

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // Fallback ignored if clipboard blocked
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy ${label}: ${value}`}
      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1 text-[11px] font-semibold text-[var(--color-text-muted)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
    >
      {copied ? (
        <>
          <Check className="h-3 w-3 text-[var(--color-success)]" aria-hidden="true" />
          <span className="text-[var(--color-success)]">Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3 w-3" aria-hidden="true" />
          <span>Copy</span>
        </>
      )}
    </button>
  )
}

function getInitials(name: string): string {
  const clean = name.replace(/^\[SAMPLE\]\s*/i, '').trim()
  const parts = clean.split(/\s+/).filter(Boolean)
  return ((parts[0]?.[0] ?? '') + (parts[parts.length - 1]?.[0] ?? '')).toUpperCase() || 'TC'
}

export function CommitteePage() {
  usePageSeo({
    title: 'Our Committee',
    description:
      'Executive board and members of Terai Creative Committee, organized by role with consent-protected contact info.',
  })

  const { data, loading, error, reload: loadCommittee } = useAsyncData(
    fetchPublishedCommittee,
    'Unable to load committee directory right now.',
  )
  const members = useMemo(() => data ?? [], [data])

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--color-accent)]">
          <Users className="h-3.5 w-3.5" aria-hidden="true" />
          Executive Leadership · Sample Directory
        </span>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[var(--color-secondary)] sm:text-3xl">
          Our Committee
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-[var(--color-text-muted)]">
          Organized by role. Contact details are displayed only for members who explicitly agreed
          to publish them.
        </p>
      </div>

      {loading ? (
        <CardGridSkeleton count={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadCommittee} />
      ) : members.length === 0 ? (
        <EmptyState
          title="Committee roster is empty"
          description="Published executive committee members will appear here once added in Admin."
        />
      ) : (
        <div className="space-y-10">
          {COMMITTEE_ROLE_ORDER.map((group) => {
            const groupMembers = members.filter((m) => m.role_group === group)
            if (groupMembers.length === 0) return null

            return (
              <section key={group} aria-labelledby={`role-group-${group.replace(/\s+/g, '-')}`}>
                <div className="flex items-center gap-3 border-b border-[var(--color-border)] pb-2.5">
                  <h2
                    id={`role-group-${group.replace(/\s+/g, '-')}`}
                    className="text-lg font-extrabold text-[var(--color-secondary)] sm:text-xl"
                  >
                    {group}
                  </h2>
                  <span className="rounded-full bg-[var(--color-primary-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--color-primary)]">
                    {groupMembers.length}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {groupMembers.map((member) => (
                    <article
                      key={member.id}
                      className="academic-card flex flex-col justify-between rounded-2xl p-5"
                    >
                      <div>
                        <div className="flex items-start gap-4">
                          {member.photo_url ? (
                            <img
                              src={member.photo_url}
                              alt={`${member.name} portrait`}
                              loading="lazy"
                              className="h-16 w-16 shrink-0 rounded-2xl border border-[var(--color-border)] object-cover"
                            />
                          ) : (
                            <div
                              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[var(--color-accent-border)] bg-[var(--color-primary-soft)] text-lg font-extrabold text-[var(--color-primary)]"
                              aria-hidden="true"
                            >
                              {getInitials(member.name)}
                            </div>
                          )}

                          <div className="min-w-0">
                            <span className="inline-block rounded-md bg-[var(--color-accent-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--color-accent)]">
                              {member.role_title}
                            </span>
                            <h3 className="mt-1.5 text-base font-bold text-[var(--color-text)]">
                              {member.name}
                            </h3>
                            <p className="text-xs font-medium text-[var(--color-text-muted)]">
                              Term: {member.term}
                            </p>
                          </div>
                        </div>

                        {member.message && (
                          <blockquote className="mt-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3 text-xs leading-relaxed text-[var(--color-text-muted)]">
                            &ldquo;{member.message}&rdquo;
                          </blockquote>
                        )}
                      </div>

                      <div className="mt-4 border-t border-[var(--color-border)] pt-3.5">
                        {member.show_contact && (member.email || member.phone) ? (
                          <div className="space-y-2 text-xs">
                            {member.email && (
                              <div className="flex items-center justify-between gap-2">
                                <span className="flex min-w-0 items-center gap-1.5 text-[var(--color-text)]">
                                  <Mail
                                    className="h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]"
                                    aria-hidden="true"
                                  />
                                  <a
                                    href={`mailto:${member.email}`}
                                    className="truncate hover:text-[var(--color-primary)] hover:underline"
                                  >
                                    {member.email}
                                  </a>
                                </span>
                                <CopyButton value={member.email} label={`${member.name} email`} />
                              </div>
                            )}
                            {member.phone && (
                              <div className="flex items-center justify-between gap-2">
                                <span className="flex min-w-0 items-center gap-1.5 text-[var(--color-text)]">
                                  <Phone
                                    className="h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]"
                                    aria-hidden="true"
                                  />
                                  <a
                                    href={`tel:${member.phone}`}
                                    className="truncate hover:text-[var(--color-primary)] hover:underline"
                                  >
                                    {member.phone}
                                  </a>
                                </span>
                                <CopyButton value={member.phone} label={`${member.name} phone`} />
                              </div>
                            )}
                          </div>
                        ) : (
                          <p className="inline-flex items-center gap-1.5 text-xs text-[var(--color-text-muted)]">
                            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Contact details withheld by member preference</span>
                          </p>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}
