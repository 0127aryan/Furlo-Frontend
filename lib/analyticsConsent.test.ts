import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  readAnalyticsConsent,
  writeAnalyticsConsent,
  hasAnalyticsConsent,
  ANALYTICS_CONSENT_KEY,
  ANALYTICS_CONSENT_EVENT,
} from './analyticsConsent'

describe('analyticsConsent', () => {
  let store: Record<string, string> = {}
  let setItemSpy: ReturnType<typeof vi.fn>
  let getItemSpy: ReturnType<typeof vi.fn>
  let removeItemSpy: ReturnType<typeof vi.fn>
  let dispatchEventSpy: ReturnType<typeof vi.fn>

  beforeEach(() => {
    store = {}
    getItemSpy = vi.fn((key: string) => store[key] ?? null)
    setItemSpy = vi.fn((key: string, value: string) => {
      store[key] = value
    })
    removeItemSpy = vi.fn((key: string) => {
      delete store[key]
    })
    dispatchEventSpy = vi.fn()

    const mockLocalStorage = {
      getItem: getItemSpy,
      setItem: setItemSpy,
      removeItem: removeItemSpy,
      clear: vi.fn(() => {
        store = {}
      }),
      key: vi.fn(),
      length: 0,
    }

    vi.stubGlobal('localStorage', mockLocalStorage)
    vi.stubGlobal('dispatchEvent', dispatchEventSpy)
  })

  describe('readAnalyticsConsent', () => {
    it('returns null when localStorage is empty', () => {
      expect(readAnalyticsConsent()).toBeNull()
      expect(getItemSpy).toHaveBeenCalledWith(ANALYTICS_CONSENT_KEY)
    })

    it('returns granted when localStorage has granted', () => {
      store[ANALYTICS_CONSENT_KEY] = 'granted'
      expect(readAnalyticsConsent()).toBe('granted')
    })

    it('returns denied when localStorage has denied', () => {
      store[ANALYTICS_CONSENT_KEY] = 'denied'
      expect(readAnalyticsConsent()).toBe('denied')
    })

    it('returns null for invalid value like yes', () => {
      store[ANALYTICS_CONSENT_KEY] = 'yes'
      expect(readAnalyticsConsent()).toBeNull()
    })

    it('returns null for arbitrary strings', () => {
      store[ANALYTICS_CONSENT_KEY] = 'true'
      expect(readAnalyticsConsent()).toBeNull()
    })
  })

  describe('writeAnalyticsConsent', () => {
    it('calls localStorage.setItem(ANALYTICS_CONSENT_KEY, granted) for granted', () => {
      writeAnalyticsConsent('granted')
      expect(setItemSpy).toHaveBeenCalledWith(ANALYTICS_CONSENT_KEY, 'granted')
      expect(store[ANALYTICS_CONSENT_KEY]).toBe('granted')
    })

    it('calls localStorage.setItem(ANALYTICS_CONSENT_KEY, denied) for denied', () => {
      writeAnalyticsConsent('denied')
      expect(setItemSpy).toHaveBeenCalledWith(ANALYTICS_CONSENT_KEY, 'denied')
      expect(store[ANALYTICS_CONSENT_KEY]).toBe('denied')
    })

    it('calls localStorage.removeItem(ANALYTICS_CONSENT_KEY) for null', () => {
      store[ANALYTICS_CONSENT_KEY] = 'granted'
      writeAnalyticsConsent(null)
      expect(removeItemSpy).toHaveBeenCalledWith(ANALYTICS_CONSENT_KEY)
      expect(store[ANALYTICS_CONSENT_KEY]).toBeUndefined()
    })

    it('dispatches window event with ANALYTICS_CONSENT_EVENT', () => {
      writeAnalyticsConsent('granted')
      expect(dispatchEventSpy).toHaveBeenCalledTimes(1)
      const eventArg = dispatchEventSpy.mock.calls[0][0] as Event
      expect(eventArg.type).toBe(ANALYTICS_CONSENT_EVENT)
    })
  })

  describe('hasAnalyticsConsent', () => {
    it('returns true when consent is granted', () => {
      store[ANALYTICS_CONSENT_KEY] = 'granted'
      expect(hasAnalyticsConsent()).toBe(true)
    })

    it('returns false when consent is denied', () => {
      store[ANALYTICS_CONSENT_KEY] = 'denied'
      expect(hasAnalyticsConsent()).toBe(false)
    })

    it('returns false when no consent stored', () => {
      expect(hasAnalyticsConsent()).toBe(false)
    })

    it('returns false for invalid value stored', () => {
      store[ANALYTICS_CONSENT_KEY] = 'invalid'
      expect(hasAnalyticsConsent()).toBe(false)
    })
  })
})
