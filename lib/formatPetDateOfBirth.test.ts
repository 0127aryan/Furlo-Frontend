import { describe, it, expect } from 'vitest'
import { formatPetDateOfBirth, todayIsoDate } from './formatPetDateOfBirth'

describe('formatPetDateOfBirth', () => {
  it('formats 2020-05-15 as 15 May 2020', () => {
    // Using en-IN locale which gives day month year
    const result = formatPetDateOfBirth('2020-05-15')
    expect(result).toContain('15')
    expect(result).toContain('May')
    expect(result).toContain('2020')
  })

  it('formats 2019-01-01 as 1 January 2019', () => {
    const result = formatPetDateOfBirth('2019-01-01')
    expect(result).toContain('1')
    expect(result).toContain('January')
    expect(result).toContain('2019')
  })

  it('formats 2000-12-31 as 31 December 2000', () => {
    const result = formatPetDateOfBirth('2000-12-31')
    expect(result).toContain('31')
    expect(result).toContain('December')
    expect(result).toContain('2000')
  })

  it('formats 1999-02-28 as 28 February 1999', () => {
    const result = formatPetDateOfBirth('1999-02-28')
    expect(result).toContain('28')
    expect(result).toContain('February')
    expect(result).toContain('1999')
  })

  it('returns input unchanged for invalid string not-a-date', () => {
    const result = formatPetDateOfBirth('not-a-date')
    expect(result).toBe('not-a-date')
  })

  it('handles invalid date components like 2020-13-01 gracefully (no throw)', () => {
    // Should not throw
    expect(() => formatPetDateOfBirth('2020-13-01')).not.toThrow()
    // Returns something (either input or a formatted date)
    const result = formatPetDateOfBirth('2020-13-01')
    expect(typeof result).toBe('string')
  })
})

describe('todayIsoDate', () => {
  it('matches YYYY-MM-DD format', () => {
    const result = todayIsoDate()
    expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  it('month is zero-padded (always 2 digits)', () => {
    const result = todayIsoDate()
    const parts = result.split('-')
    expect(parts[1]).toHaveLength(2)
    // Leading zero check: single-digit months must be padded
    const month = parseInt(parts[1], 10)
    if (month < 10) {
      expect(parts[1][0]).toBe('0')
    }
  })

  it('day is zero-padded', () => {
    const result = todayIsoDate()
    const parts = result.split('-')
    expect(parts[2]).toHaveLength(2)
    const day = parseInt(parts[2], 10)
    if (day < 10) {
      expect(parts[2][0]).toBe('0')
    }
  })

  it('returns a valid date', () => {
    const result = todayIsoDate()
    const date = new Date(result)
    expect(date.getTime()).not.toBeNaN()
  })

  it('year is current year', () => {
    const result = todayIsoDate()
    const year = parseInt(result.split('-')[0], 10)
    expect(year).toBe(new Date().getFullYear())
  })
})
