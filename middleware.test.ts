import { describe, it, expect, vi, beforeEach } from 'vitest'
import { middleware } from './middleware'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

describe('middleware', () => {
  let redirectSpy: ReturnType<typeof vi.spyOn>
  let nextSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    vi.restoreAllMocks()
    redirectSpy = vi.spyOn(NextResponse, 'redirect').mockImplementation(((url: string | URL) => ({
      type: 'redirect',
      url: url.toString(),
    })) as any)
    nextSpy = vi.spyOn(NextResponse, 'next').mockImplementation((() => ({
      type: 'next',
    })) as any)
  })

  function createMockRequest(pathname: string, sessionCookie?: string): NextRequest {
    const base = 'http://localhost:3000'
    const url = new URL(pathname, base)
    return {
      url: url.toString(),
      nextUrl: url,
      cookies: {
        get: vi.fn((name: string) => {
          if (name === 'furlo_session' && sessionCookie) {
            return { value: sessionCookie }
          }
          return undefined
        }),
      },
    } as unknown as NextRequest
  }

  describe('Unauthenticated users (no session)', () => {
    it('protected route /feed redirects to /join?mode=signin&redirect=/feed', () => {
      const req = createMockRequest('/feed')
      const res = middleware(req) as any
      expect(redirectSpy).toHaveBeenCalled()
      expect(res.url).toContain('/join')
      expect(res.url).toContain('mode=signin')
      expect(res.url).toContain('redirect=%2Ffeed')
    })

    it('/admin redirects to /join?mode=signin&redirect=/admin', () => {
      const req = createMockRequest('/admin')
      const res = middleware(req) as any
      expect(redirectSpy).toHaveBeenCalled()
      expect(res.url).toContain('/join')
      expect(res.url).toContain('mode=signin')
      expect(res.url).toContain('redirect=%2Fadmin')
    })

    it('/notifications redirects to /join with redirect param', () => {
      const req = createMockRequest('/notifications')
      const res = middleware(req) as any
      expect(redirectSpy).toHaveBeenCalled()
      expect(res.url).toContain('/join')
      expect(res.url).toContain('redirect=%2Fnotifications')
    })

    it('/saved redirects to /join with redirect param', () => {
      const req = createMockRequest('/saved')
      const res = middleware(req) as any
      expect(redirectSpy).toHaveBeenCalled()
      expect(res.url).toContain('/join')
      expect(res.url).toContain('redirect=%2Fsaved')
    })

    it('/public-page calls next() (not protected)', () => {
      const req = createMockRequest('/public-page')
      const res = middleware(req) as any
      expect(nextSpy).toHaveBeenCalled()
      expect(res.type).toBe('next')
    })

    it('/privacy calls next() (public)', () => {
      const req = createMockRequest('/privacy')
      const res = middleware(req) as any
      expect(nextSpy).toHaveBeenCalled()
      expect(res.type).toBe('next')
    })

    it('/terms calls next() (public)', () => {
      const req = createMockRequest('/terms')
      const res = middleware(req) as any
      expect(nextSpy).toHaveBeenCalled()
      expect(res.type).toBe('next')
    })

    it('/login without session redirects to /join?mode=signin', () => {
      const req = createMockRequest('/login')
      const res = middleware(req) as any
      expect(redirectSpy).toHaveBeenCalled()
      const url = new URL(res.url)
      expect(url.pathname).toBe('/join')
      expect(url.searchParams.get('mode')).toBe('signin')
    })

    it('/signup without session redirects to /join?mode=signin', () => {
      const req = createMockRequest('/signup')
      const res = middleware(req) as any
      expect(redirectSpy).toHaveBeenCalled()
      const url = new URL(res.url)
      expect(url.pathname).toBe('/join')
      expect(url.searchParams.get('mode')).toBe('signin')
    })
  })

  describe('Authenticated users (session present)', () => {
    const SESSION_TOKEN = 'valid_session_token_123'

    it('/join redirects to /feed', () => {
      const req = createMockRequest('/join', SESSION_TOKEN)
      const res = middleware(req) as any
      expect(redirectSpy).toHaveBeenCalled()
      const url = new URL(res.url)
      expect(url.pathname).toBe('/feed')
    })

    it('/feed calls next() (allowed)', () => {
      const req = createMockRequest('/feed', SESSION_TOKEN)
      const res = middleware(req) as any
      expect(nextSpy).toHaveBeenCalled()
      expect(res.type).toBe('next')
    })

    it('/admin calls next() (allowed, does not re-redirect)', () => {
      const req = createMockRequest('/admin', SESSION_TOKEN)
      const res = middleware(req) as any
      expect(nextSpy).toHaveBeenCalled()
      expect(res.type).toBe('next')
    })

    it('/login with session redirects to /feed', () => {
      const req = createMockRequest('/login', SESSION_TOKEN)
      const res = middleware(req) as any
      expect(redirectSpy).toHaveBeenCalled()
      const url = new URL(res.url)
      expect(url.pathname).toBe('/feed')
    })

    it('/signup with session redirects to /feed', () => {
      const req = createMockRequest('/signup', SESSION_TOKEN)
      const res = middleware(req) as any
      expect(redirectSpy).toHaveBeenCalled()
      const url = new URL(res.url)
      expect(url.pathname).toBe('/feed')
    })
  })
})
