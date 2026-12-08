import { Calendar, Clock, Moon, Sun } from 'lucide-react'
import { useNepalClock } from '../../hooks/useNepalClock'
import type { ResolvedTheme } from '../../hooks/useTheme'

interface DateTimeBarProps {
  resolvedTheme: ResolvedTheme
  onToggleTheme: () => void
}

export function DateTimeBar({ resolvedTheme, onToggleTheme }: DateTimeBarProps) {
  const clock = useNepalClock()

  return (
    <div
      className="border-b border-white/10 bg-[var(--color-topbar-bg)] text-white"
      role="region"
      aria-label="Nepal Standard Time and Calendar"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-3 py-1.5 text-xs sm:px-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-[#D6B06A]" aria-hidden="true" />
            <span className="font-nepali font-semibold tracking-wide" lang="ne">
              {clock.bsFullNp}
            </span>
          </span>
          <span className="hidden text-white/45 sm:inline" aria-hidden="true">
            |
          </span>
          <span className="text-white/90">{clock.adFormatted}</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-1.5 rounded-md bg-white/10 px-2 py-0.5">
            <Clock className="h-3.5 w-3.5 shrink-0 text-[#D6B06A]" aria-hidden="true" />
            <time
              dateTime={clock.adIsoDate}
              className="font-mono-clock font-semibold tracking-tight text-white"
              aria-label={`Nepal Standard Time ${clock.time12}`}
            >
              {clock.time24}
            </time>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#D6B06A]">
              NST
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-white/10 px-2 py-0.5 text-xs font-medium text-white transition-colors hover:bg-white/20 focus-visible:outline-white"
            aria-label={
              resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            title={resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {resolvedTheme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5 text-[#D6B06A]" aria-hidden="true" />
                <span className="hidden sm:inline">Light</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-[#D6B06A]" aria-hidden="true" />
                <span className="hidden sm:inline">Dark</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
