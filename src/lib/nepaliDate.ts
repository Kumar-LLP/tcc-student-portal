import NepaliDate from 'nepali-date-converter'

const NEPAL_TZ = 'Asia/Kathmandu'

const NEPALI_MONTHS_NP = [
  'बैशाख',
  'जेठ',
  'असार',
  'श्रावण',
  'भदौ',
  'आश्विन',
  'कार्तिक',
  'मंसिर',
  'पौष',
  'माघ',
  'फाल्गुन',
  'चैत्र',
] as const

const NEPALI_MONTHS_EN = [
  'Baisakh',
  'Jestha',
  'Ashadh',
  'Shrawan',
  'Bhadra',
  'Ashwin',
  'Kartik',
  'Mangsir',
  'Poush',
  'Magh',
  'Falgun',
  'Chaitra',
] as const

const NEPALI_WEEKDAYS_NP = [
  'आइतबार',
  'सोमबार',
  'मंगलबार',
  'बुधबार',
  'बिहिबार',
  'शुक्रबार',
  'शनिबार',
] as const

const DEVANAGARI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'] as const

export function toDevanagariDigits(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => DEVANAGARI_DIGITS[Number(digit)] ?? digit)
}

export interface NepalDateTimeInfo {
  /** e.g., "२०८३ मंसिर २२, मंगलबार" */
  bsFullNp: string
  /** e.g., "Mangsir 22, 2083 BS" */
  bsFullEn: string
  /** e.g., "Tue, Dec 8, 2026" */
  adFormatted: string
  /** e.g., "Dec 8, 2026" */
  adShort: string
  /** e.g., "23:34:05" (24h tabular) */
  time24: string
  /** e.g., "11:34:05 PM" */
  time12: string
  /** ISO date in Kathmandu, e.g., "2026-12-08" */
  adIsoDate: string
  /** BS numeric parts */
  bsYear: number
  bsMonth: number
  bsDay: number
}

const ktmPartsFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: NEPAL_TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
})

const adLongFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: NEPAL_TZ,
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})

const adShortFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: NEPAL_TZ,
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})

const time12Formatter = new Intl.DateTimeFormat('en-US', {
  timeZone: NEPAL_TZ,
  hour: 'numeric',
  minute: '2-digit',
  second: '2-digit',
  hour12: true,
})

/**
 * Computes Nepal Standard Time (Asia/Kathmandu) plus AD and Bikram Sambat (BS) dates.
 * Always anchors the AD->BS conversion to the calendar date in Asia/Kathmandu,
 * regardless of the visitor's local browser timezone.
 */
export function getNepalDateTimeInfo(now: Date = new Date()): NepalDateTimeInfo {
  const parts = ktmPartsFormatter.formatToParts(now)
  const map: Record<string, string> = {}
  for (const part of parts) {
    if (part.type !== 'literal') {
      map[part.type] = part.value
    }
  }

  const year = Number(map.year)
  const month = Number(map.month)
  const day = Number(map.day)
  const hourRaw = map.hour === '24' ? '00' : map.hour
  const time24 = `${hourRaw}:${map.minute}:${map.second}`

  // Construct noon local date from Kathmandu Y/M/D so converter never shifts day across timezones
  const ktmCalendarAnchor = new Date(year, month - 1, day, 12, 0, 0)
  const bs = NepaliDate.fromAD(ktmCalendarAnchor).getBS()

  const bsMonthNp = NEPALI_MONTHS_NP[bs.month] ?? ''
  const bsMonthEn = NEPALI_MONTHS_EN[bs.month] ?? ''
  const weekdayIndex = bs.day ?? ktmCalendarAnchor.getDay()
  const bsWeekdayNp = NEPALI_WEEKDAYS_NP[weekdayIndex] ?? ''

  const bsYearNp = toDevanagariDigits(bs.year)
  const bsDateNp = toDevanagariDigits(bs.date)

  return {
    bsFullNp: `${bsYearNp} ${bsMonthNp} ${bsDateNp}, ${bsWeekdayNp}`,
    bsFullEn: `${bsMonthEn} ${bs.date}, ${bs.year} BS`,
    adFormatted: adLongFormatter.format(now),
    adShort: adShortFormatter.format(now),
    time24,
    time12: time12Formatter.format(now),
    adIsoDate: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    bsYear: bs.year,
    bsMonth: bs.month + 1,
    bsDay: bs.date,
  }
}

/**
 * Formats an ISO date string (YYYY-MM-DD) into both AD and BS Nepali text.
 */
export function formatAdAndBsDate(isoDate: string): { ad: string; bsNp: string; bsEn: string } {
  const [y, m, d] = isoDate.split('-').map(Number)
  if (!y || !m || !d) {
    return { ad: isoDate, bsNp: isoDate, bsEn: isoDate }
  }
  const anchor = new Date(y, m - 1, d, 12, 0, 0)
  const bs = NepaliDate.fromAD(anchor).getBS()
  return {
    ad: adShortFormatter.format(anchor),
    bsNp: `${toDevanagariDigits(bs.year)} ${NEPALI_MONTHS_NP[bs.month]} ${toDevanagariDigits(bs.date)}`,
    bsEn: `${NEPALI_MONTHS_EN[bs.month]} ${bs.date}, ${bs.year} BS`,
  }
}
