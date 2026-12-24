import { describe, it, expect } from 'vitest'
import {
  appendUniqueById,
  prependUniqueById,
  paginationFrom,
  pageCount,
  PAGE_SIZE,
} from './pagination'

describe('pagination', () => {
  describe('PAGE_SIZE constant', () => {
    it('is 10', () => {
      expect(PAGE_SIZE).toBe(10)
    })
  })

  describe('appendUniqueById', () => {
    it('appendUniqueById([], [{id: a}]) → [{id: a}]', () => {
      expect(appendUniqueById([], [{ id: 'a' }])).toEqual([{ id: 'a' }])
    })

    it('appendUniqueById([{id: a}], [{id: b}]) → [{id: a}, {id: b}]', () => {
      expect(appendUniqueById([{ id: 'a' }], [{ id: 'b' }])).toEqual([
        { id: 'a' },
        { id: 'b' },
      ])
    })

    it('appendUniqueById([{id: a}], [{id: a}]) → [{id: a}] (deduplication)', () => {
      expect(appendUniqueById([{ id: 'a' }], [{ id: 'a' }])).toEqual([{ id: 'a' }])
    })

    it('appendUniqueById([{id: a}, {id: b}], [{id: b}, {id: c}]) → [{id: a}, {id: b}, {id: c}]', () => {
      expect(
        appendUniqueById([{ id: 'a' }, { id: 'b' }], [{ id: 'b' }, { id: 'c' }])
      ).toEqual([{ id: 'a' }, { id: 'b' }, { id: 'c' }])
    })

    it('filters out items without id', () => {
      // @ts-expect-error testing missing id
      expect(appendUniqueById([{ id: 'a' }], [{ id: '' }, { other: 1 }])).toEqual([
        { id: 'a' },
      ])
    })
  })

  describe('prependUniqueById', () => {
    it('prependUniqueById([{id: b}], {id: a}) → [{id: a}, {id: b}]', () => {
      expect(prependUniqueById([{ id: 'b' }], { id: 'a' })).toEqual([
        { id: 'a' },
        { id: 'b' },
      ])
    })

    it('prependUniqueById([{id: a}], {id: a}) → [{id: a}] (no duplicate)', () => {
      expect(prependUniqueById([{ id: 'a' }], { id: 'a' })).toEqual([{ id: 'a' }])
    })

    it('returns prev unchanged if item has no id', () => {
      // @ts-expect-error testing missing id
      expect(prependUniqueById([{ id: 'b' }], {})).toEqual([{ id: 'b' }])
    })
  })

  describe('paginationFrom', () => {
    it('paginationFrom(null) → page=1, limit=10, totalCount=0, hasMore=false', () => {
      expect(paginationFrom(null)).toEqual({
        page: 1,
        limit: 10,
        totalCount: 0,
        hasMore: false,
      })
    })

    it('paginationFrom(undefined) → defaults', () => {
      expect(paginationFrom(undefined)).toEqual({
        page: 1,
        limit: 10,
        totalCount: 0,
        hasMore: false,
      })
    })

    it('paginationFrom({page: 2, limit: 5, totalCount: 20}) → hasMore=true (2*5=10 < 20)', () => {
      expect(paginationFrom({ page: 2, limit: 5, totalCount: 20 })).toEqual({
        page: 2,
        limit: 5,
        totalCount: 20,
        hasMore: true,
      })
    })

    it('paginationFrom({page: 4, limit: 5, totalCount: 20}) → hasMore=false (4*5=20 not < 20)', () => {
      expect(paginationFrom({ page: 4, limit: 5, totalCount: 20 })).toEqual({
        page: 4,
        limit: 5,
        totalCount: 20,
        hasMore: false,
      })
    })

    it('paginationFrom({hasMore: true}) → uses explicit hasMore=true even when totalCount=0', () => {
      const res = paginationFrom({ hasMore: true })
      expect(res.hasMore).toBe(true)
    })

    it('paginationFrom({hasMore: false}) → uses explicit hasMore=false', () => {
      const res = paginationFrom({ hasMore: false, page: 1, limit: 5, totalCount: 100 })
      expect(res.hasMore).toBe(false)
    })

    it('uses fallbackLimit when provided', () => {
      expect(paginationFrom(null, 25)).toEqual({
        page: 1,
        limit: 25,
        totalCount: 0,
        hasMore: false,
      })
    })
  })

  describe('pageCount', () => {
    it('pageCount(0, 10) → 1 (minimum 1)', () => {
      expect(pageCount(0, 10)).toBe(1)
    })

    it('pageCount(10, 10) → 1', () => {
      expect(pageCount(10, 10)).toBe(1)
    })

    it('pageCount(11, 10) → 2', () => {
      expect(pageCount(11, 10)).toBe(2)
    })

    it('pageCount(100, 10) → 10', () => {
      expect(pageCount(100, 10)).toBe(10)
    })

    it('pageCount(-5, 10) → 1 (negative count handled gracefully)', () => {
      expect(pageCount(-5, 10)).toBe(1)
    })

    it('uses default limit of PAGE_SIZE (10)', () => {
      expect(pageCount(25)).toBe(3)
    })
  })
})
