import { CheckCircle2, ExternalLink, Mail, MapPin, Phone, Send } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { SITE_CONTACT_INFO } from '../../data/sampleData'
import { usePageSeo } from '../../lib/seo'
import { isValidEmail } from '../../lib/validators'

export function ContactPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const [formLoadedAt] = useState(() => Date.now())

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)

  usePageSeo({
    title: submittedNotice ? 'Message Sent — Contact' : 'Contact',
    description:
      'Reach Terai Creative Committee at IOE Campus Lamachaur, Pokhara-16 via email, campus desk, or the contact form.',
  })

  const validate = (): Record<string, string> => {
    const next: Record<string, string> = {}
    if (name.trim().length < 2) next.name = 'Please enter your full name (at least 2 characters).'
    if (!isValidEmail(email)) next.email = 'Please enter a valid email address.'
    if (subject.trim().length < 3) next.subject = 'Please provide a short subject.'
    if (message.trim().length < 10)
      next.message = 'Please write at least 10 characters in your message.'
    return next
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitError(null)
    setSubmittedNotice(null)

    // Honeypot & instant-bot spam protection
    if (honeypot.trim() !== '') {
      setSubmittedNotice('Thank you! Your message has been received.')
      return
    }
    if (Date.now() - formLoadedAt < 2000) {
      setSubmitError('Please take a moment before submitting the form.')
      return
    }

    const validationErrors = validate()
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    setSubmitting(true)
    const endpoint = import.meta.env.VITE_FORMSPREE_ENDPOINT

    try {
      if (endpoint) {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ name, email, subject, message, _gotcha: honeypot }),
        })
        if (!res.ok) throw new Error('Formspree returned an error')
        setSubmittedNotice('Your message was sent successfully via Formspree. We will reply soon!')
      } else {
        setSubmittedNotice(
          'Form validated cleanly in sample mode. Connect VITE_FORMSPREE_ENDPOINT in .env to deliver live submissions.',
        )
      }
      setName('')
      setEmail('')
      setSubject('')
      setMessage('')
      setErrors({})
    } catch {
      setSubmitError(
        `Could not send right now. You can also email us directly at ${SITE_CONTACT_INFO.email}.`,
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-accent)]">
          Get in Touch · Sample Contact Info Marked
        </span>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[var(--color-secondary)] sm:text-3xl">
          Contact Us
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-[var(--color-text-muted)]">
          Share study notes, report missing syllabi, request committee help, or send general
          campus inquiries.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Campus Info Column */}
        <aside className="space-y-5 lg:col-span-5" aria-label="Campus Contact Information">
          <div className="academic-card space-y-5 rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[var(--color-secondary)]">
                Campus Desk Details
              </h2>
              {SITE_CONTACT_INFO.isSample && (
                <span className="rounded-md bg-[var(--color-accent-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--color-accent)]">
                  Sample Details
                </span>
              )}
            </div>

            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-bold text-[var(--color-text)]">Address</p>
                  <p className="text-[var(--color-text-muted)]">{SITE_CONTACT_INFO.address}</p>
                  <a
                    href={SITE_CONTACT_INFO.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:underline"
                  >
                    Open in Google Maps
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <Mail
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-bold text-[var(--color-text)]">Email</p>
                  <a
                    href={`mailto:${SITE_CONTACT_INFO.email}`}
                    className="text-[var(--color-text-muted)] hover:text-[var(--color-primary)] hover:underline"
                  >
                    {SITE_CONTACT_INFO.email}
                  </a>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <Phone
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-bold text-[var(--color-text)]">Phone</p>
                  <p className="text-[var(--color-text-muted)]">{SITE_CONTACT_INFO.phone}</p>
                </div>
              </li>
            </ul>

            <div className="border-t border-[var(--color-border)] pt-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-secondary)]">
                Social Channels (Sample Links)
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {SITE_CONTACT_INFO.socials.map((soc) => (
                  <a
                    key={soc.label}
                    href={soc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                  >
                    <span>{soc.label}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Formspree Form Column */}
        <section className="lg:col-span-7" aria-labelledby="contact-form-heading">
          <div className="academic-card rounded-2xl p-6 sm:p-8">
            <h2
              id="contact-form-heading"
              className="text-lg font-extrabold text-[var(--color-secondary)] sm:text-xl"
            >
              Send a Message
            </h2>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Protected against automated spam via Formspree honeypot &amp; client-side validation.
            </p>

            {submittedNotice && (
              <div
                role="status"
                className="mt-4 flex items-start gap-2.5 rounded-xl border border-[var(--color-success)]/30 bg-[var(--color-success-soft)] p-4 text-sm text-[var(--color-text)]"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]"
                  aria-hidden="true"
                />
                <span>{submittedNotice}</span>
              </div>
            )}

            {submitError && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-[var(--color-error)]/30 bg-[var(--color-error-soft)] p-4 text-sm text-[var(--color-error)]"
              >
                {submitError}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
              {/* Honeypot field hidden from users and screen readers */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-company">Leave this field empty</label>
                <input
                  id="contact-company"
                  type="text"
                  name="_gotcha"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-bold text-[var(--color-text)]"
                  >
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'contact-name-error' : undefined}
                    className="mt-1.5 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2.5 text-sm text-[var(--color-text)]"
                  />
                  {errors.name && (
                    <p id="contact-name-error" className="mt-1 text-xs text-[var(--color-error)]">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-bold text-[var(--color-text)]"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'contact-email-error' : undefined}
                    className="mt-1.5 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2.5 text-sm text-[var(--color-text)]"
                  />
                  {errors.email && (
                    <p id="contact-email-error" className="mt-1 text-xs text-[var(--color-error)]">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block text-xs font-bold text-[var(--color-text)]"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  aria-invalid={Boolean(errors.subject)}
                  aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                  className="mt-1.5 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2.5 text-sm text-[var(--color-text)]"
                />
                {errors.subject && (
                  <p id="contact-subject-error" className="mt-1 text-xs text-[var(--color-error)]">
                    {errors.subject}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-bold text-[var(--color-text)]"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'contact-message-error' : undefined}
                  className="mt-1.5 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2.5 text-sm text-[var(--color-text)]"
                />
                {errors.message && (
                  <p id="contact-message-error" className="mt-1 text-xs text-[var(--color-error)]">
                    {errors.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[var(--color-primary-hover)] disabled:opacity-60"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                {submitting ? 'Sending…' : 'Send Message'}
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  )
}
