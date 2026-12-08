import { ExternalLink, Mail, MapPin, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'

const CURRENT_YEAR = new Date().getFullYear()

export function Footer() {
  const year = CURRENT_YEAR

  return (
    <footer className="mt-16 border-t border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Identity */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-3">
              <img
                src="/logo.jpg"
                alt="Terai Creative Committee official seal"
                width={48}
                height={48}
                className="h-12 w-12 rounded-full border border-[var(--color-accent-border)] bg-white object-contain p-0.5"
              />
              <div>
                <p className="text-sm font-extrabold text-[var(--color-secondary)]">
                  TCC Academic Hub
                </p>
                <p className="text-xs text-[var(--color-text-muted)]">
                  Terai Creative Committee · Est. 2059 BS
                </p>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-[var(--color-text-muted)]">
              Student-led open academic archive serving IOE Campus Lamachaur, Pokhara-16 with
              organized notes, syllabus outlines, old questions, and campus notices.
            </p>
          </div>

          {/* Academic Links */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--color-secondary)]">
              Academic Portal
            </h2>
            <ul className="mt-3.5 space-y-2 text-sm">
              <li>
                <Link
                  to="/dashboard"
                  className="text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-primary)]"
                >
                  Study Dashboard
                </Link>
              </li>
              <li>
                <Link
                  to="/programs"
                  className="text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-primary)]"
                >
                  Faculties & Programs
                </Link>
              </li>
              <li>
                <Link
                  to="/notices"
                  className="text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-primary)]"
                >
                  Official Notices
                </Link>
              </li>
              <li>
                <Link
                  to="/gallery"
                  className="text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-primary)]"
                >
                  Campus Gallery
                </Link>
              </li>
            </ul>
          </div>

          {/* Organization & Support */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--color-secondary)]">
              Committee & Support
            </h2>
            <ul className="mt-3.5 space-y-2 text-sm">
              <li>
                <Link
                  to="/committee"
                  className="text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-primary)]"
                >
                  Our Committee
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-primary)]"
                >
                  About TCC
                </Link>
              </li>
              <li>
                <Link
                  to="/help"
                  className="text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-primary)]"
                >
                  Help & FAQ
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-primary)]"
                >
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Campus Contact (Sample marked until finalized) */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--color-secondary)]">
              Campus Desk
            </h2>
            <ul className="mt-3.5 space-y-2.5 text-sm text-[var(--color-text-muted)]">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
                <span>IOE Pashchimanchal Campus, Lamachaur, Pokhara-16</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
                <a
                  href="mailto:tcc.ioewrc.sample@example.edu.np"
                  className="truncate hover:text-[var(--color-primary)]"
                >
                  tcc.ioewrc.sample@example.edu.np
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
                <span>+977-61-000000 (Sample)</span>
              </li>
              <li>
                <a
                  href="https://maps.google.com/?q=IOE+Pashchimanchal+Campus+Lamachaur+Pokhara"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:underline"
                >
                  <span>View Campus on Google Maps</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[var(--color-border)] pt-6 text-xs text-[var(--color-text-muted)] sm:flex-row sm:items-center">
          <p>
            © {year} Terai Creative Committee (IOE Campus Lamachaur, Pokhara-16). Built for
            students, free & open access.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/privacy" className="hover:text-[var(--color-primary)]">
              Privacy
            </Link>
            <Link to="/terms" className="hover:text-[var(--color-primary)]">
              Terms
            </Link>
            <Link to="/copyright" className="hover:text-[var(--color-primary)]">
              Copyright & Takedown
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
