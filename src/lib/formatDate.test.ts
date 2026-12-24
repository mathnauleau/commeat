import { describe, expect, it } from 'vitest'
import { formatDate } from './formatDate'

describe('formatDate', () => {
  it.each([
    ['2026-11-10', 'Nov 10th, 2026'],
    ['2026-06-01', 'Jun 1st, 2026'],
    ['2026-06-12', 'Jun 12th, 2026'],
    ['2026-06-22', 'Jun 22nd, 2026'],
    ['2026-06-23', 'Jun 23rd, 2026'],
  ])('writes %s as %s', (iso, expected) => {
    expect(formatDate(iso)).toBe(expected)
  })

  it('leaves a date it cannot read as written', () => {
    expect(formatDate('2026-13-01')).toBe('2026-13-01')
  })
})
