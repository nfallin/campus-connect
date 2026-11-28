import { describe, expect, it } from 'vitest'
import {
  formatDateForScreenReader,
  formatUtcDateTimeForScreenReader,
  fromUtcDateTime,
  fromUtcDateTimeToLocalDisplayTime,
  sortEventsChronologically,
  toUtcDateTime,
} from './eventDateTime'

describe('event date/time conversion', () => {
  it('converts the selected local date and time to a UTC timestamp', () => {
    expect(toUtcDateTime('2026-01-15', '10', '30', 'AM')).toBe(
      new Date(2026, 0, 15, 10, 30).toISOString(),
    )
  })

  it('uses the local date as well as local time when displaying a UTC timestamp', () => {
    const dateTime = new Date('2026-01-15T02:30:00.000Z')
    const localDate = [
      dateTime.getFullYear(),
      String(dateTime.getMonth() + 1).padStart(2, '0'),
      String(dateTime.getDate()).padStart(2, '0'),
    ].join('-')

    expect(fromUtcDateTime(dateTime.toISOString())).toEqual({
      date: localDate,
      time: dateTime.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
    })
  })

  it('formats the displayed end time the same way as the start time', () => {
    const dateTime = new Date('2026-01-15T02:30:00.000Z')

    expect(fromUtcDateTimeToLocalDisplayTime(dateTime.toISOString())).toBe(
      dateTime.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
    )
  })

  it('formats ISO dates as natural spoken dates without local timezone shifts', () => {
    expect(formatDateForScreenReader('2026-12-01')).toBe('December 1, 2026')
  })

  it('formats whole-hour event times without unnecessary zero minutes', () => {
    const localDateTime = new Date(2026, 11, 1, 14, 0).toISOString()

    expect(formatUtcDateTimeForScreenReader(localDateTime)).toBe('2 PM')
  })

  it('formats event times with minutes and an AM/PM period', () => {
    const localDateTime = new Date(2026, 11, 1, 15, 30).toISOString()

    expect(formatUtcDateTimeForScreenReader(localDateTime)).toBe('3:30 PM')
  })

  it('returns invalid values unchanged rather than hiding them', () => {
    expect(formatDateForScreenReader('not-a-date')).toBe('not-a-date')
    expect(formatUtcDateTimeForScreenReader('not-a-time')).toBe('not-a-time')
  })

  it('sorts events by UTC date and time, with ID as a deterministic tie-breaker', () => {
    const events = [
      { id: 3, dateTime: '2026-01-15T10:00:00.000Z' },
      { id: 2, dateTime: '2026-01-15T09:00:00.000Z' },
      { id: 1, dateTime: '2026-01-15T09:00:00.000Z' },
    ]

    expect(sortEventsChronologically(events).map((event) => event.id)).toEqual([1, 2, 3])
  })
})
