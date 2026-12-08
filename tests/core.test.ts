import assert from 'node:assert/strict'
import test from 'node:test'
import { formatAdAndBsDate, getNepalDateTimeInfo, toDevanagariDigits } from '../src/lib/nepaliDate.ts'
import {
  isSafeHttpUrl,
  isValidEmail,
  parseGoogleDriveUrl,
  parseYouTubeUrl,
} from '../src/lib/validators.ts'

test('AD to BS conversion matches official Nepali calendar year and month boundaries', () => {
  // 2081 Chaitra 31 -> 2025-04-13
  assert.equal(formatAdAndBsDate('2025-04-13').bsNp, '२०८१ चैत्र ३१')
  // 2082 Baisakh 1 -> 2025-04-14
  assert.equal(formatAdAndBsDate('2025-04-14').bsNp, '२०८२ बैशाख १')
  // 2082 Chaitra 30 -> 2026-04-13
  assert.equal(formatAdAndBsDate('2026-04-13').bsNp, '२०८२ चैत्र ३०')
  // 2083 Baisakh 1 -> 2026-04-14
  assert.equal(formatAdAndBsDate('2026-04-14').bsNp, '२०८३ बैशाख १')
  // 2083 Mangsir 22 -> 2026-12-08
  assert.equal(formatAdAndBsDate('2026-12-08').bsNp, '२०८३ मंसिर २२')
})

test('Nepal timezone conversion locks BS calendar date to Asia/Kathmandu', () => {
  // 2026-04-13 20:00 UTC is 2026-04-14 01:45 NST (already Baisakh 1, 2083 BS in Nepal!)
  const utcEveningApr13 = new Date('2026-04-13T20:00:00.000Z')
  const info = getNepalDateTimeInfo(utcEveningApr13)
  assert.equal(info.adIsoDate, '2026-04-14')
  assert.equal(info.bsYear, 2083)
  assert.equal(info.bsMonth, 1)
  assert.equal(info.bsDay, 1)
  assert.equal(toDevanagariDigits('2083'), '२०८३')
})

test('Google Drive, YouTube, email, and safe URL validators reject unsafe inputs', () => {
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false)
  assert.equal(isSafeHttpUrl('https://drive.google.com/file/d/abc123/view'), true)

  const driveFile = parseGoogleDriveUrl('https://drive.google.com/file/d/1AbCdEfGhIjK/view?usp=sharing')
  assert.equal(driveFile.valid, true)
  assert.equal(driveFile.previewUrl, 'https://drive.google.com/file/d/1AbCdEfGhIjK/preview')

  assert.equal(parseGoogleDriveUrl('https://evil.example.com/file/d/123').valid, false)

  const ytWatch = parseYouTubeUrl('https://www.youtube.com/watch?v=0IAPZzGSbME')
  assert.equal(ytWatch.valid, true)
  assert.equal(ytWatch.embedUrl, 'https://www.youtube-nocookie.com/embed/0IAPZzGSbME')

  const ytShort = parseYouTubeUrl('https://youtu.be/0IAPZzGSbME')
  assert.equal(ytShort.valid, true)
  assert.equal(ytShort.embedUrl, 'https://www.youtube-nocookie.com/embed/0IAPZzGSbME')

  assert.equal(parseYouTubeUrl('https://vimeo.com/12345').valid, false)
  assert.equal(isValidEmail('student@ioewrc.edu.np'), true)
  assert.equal(isValidEmail('not-an-email'), false)
})
