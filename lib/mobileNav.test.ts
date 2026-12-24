import { describe, it, expect } from 'vitest'
import { ownProfileHref, isOwnProfilePath, showsMobileTabBar } from './mobileNav'

// Minimal Pet type to satisfy the import without loading the full store
type MinimalPet = { id?: string; username?: string | null }

describe('ownProfileHref', () => {
  it('username present → /pet/username', () => {
    expect(ownProfileHref({ id: 'abc', username: 'fluffy' })).toBe('/pet/fluffy')
  })

  it('id only, username null → /pet/id', () => {
    expect(ownProfileHref({ id: 'abc', username: null })).toBe('/pet/abc')
  })

  it('id only, username empty string → /pet/id', () => {
    expect(ownProfileHref({ id: 'abc', username: '' })).toBe('/pet/abc')
  })

  it('no activePet, userId present → /profile', () => {
    expect(ownProfileHref(null, 'u1')).toBe('/profile')
  })

  it('no activePet, no userId → /join', () => {
    expect(ownProfileHref(null, null)).toBe('/join')
  })

  it('undefined, undefined → /join', () => {
    expect(ownProfileHref(undefined, undefined)).toBe('/join')
  })

  it('activePet with username overrides userId', () => {
    expect(ownProfileHref({ id: 'abc', username: 'fluffy' }, 'u1')).toBe('/pet/fluffy')
  })
})

describe('isOwnProfilePath', () => {
  it('/pet/fluffy with username fluffy → true', () => {
    expect(isOwnProfilePath('/pet/fluffy', { id: 'abc', username: 'fluffy' })).toBe(true)
  })

  it('/p/fluffy with username fluffy → true', () => {
    expect(isOwnProfilePath('/p/fluffy', { id: 'abc', username: 'fluffy' })).toBe(true)
  })

  it('/pet/abc with id abc (username fluffy) → true (id fallback)', () => {
    expect(isOwnProfilePath('/pet/abc', { id: 'abc', username: 'fluffy' })).toBe(true)
  })

  it('/pet/other with username fluffy → false', () => {
    expect(isOwnProfilePath('/pet/other', { id: 'abc', username: 'fluffy' })).toBe(false)
  })

  it('empty pathname → false', () => {
    expect(isOwnProfilePath('', null, null)).toBe(false)
  })

  it('/profile with no activePet and userId u1 → true', () => {
    expect(isOwnProfilePath('/profile', null, 'u1')).toBe(true)
  })

  it('/feed → false (not a profile path)', () => {
    expect(isOwnProfilePath('/feed', { id: 'abc', username: 'fluffy' })).toBe(false)
  })

  it('/pet/fluffy with no activePet → false', () => {
    expect(isOwnProfilePath('/pet/fluffy', null)).toBe(false)
  })

  it('/profile with activePet → false (requires !activePet)', () => {
    // When activePet is present, /profile is not in candidates
    expect(isOwnProfilePath('/profile', { id: 'abc', username: 'fluffy' })).toBe(false)
  })
})

describe('showsMobileTabBar', () => {
  it('/feed → true', () => expect(showsMobileTabBar('/feed', null)).toBe(true))
  it('/packs → true', () => expect(showsMobileTabBar('/packs', null)).toBe(true))
  it('/create → true', () => expect(showsMobileTabBar('/create', null)).toBe(true))
  it('/qa → true', () => expect(showsMobileTabBar('/qa', null)).toBe(true))
  it('/notifications → true', () => expect(showsMobileTabBar('/notifications', null)).toBe(true))
  it('/saved → true', () => expect(showsMobileTabBar('/saved', null)).toBe(true))
  it('/settings → false', () => expect(showsMobileTabBar('/settings', null)).toBe(false))

  it('/pet/fluffy with own profile (username fluffy) → true', () => {
    expect(showsMobileTabBar('/pet/fluffy', { id: 'abc', username: 'fluffy' })).toBe(true)
  })

  it('/pet/other with own profile (username fluffy) → false', () => {
    expect(showsMobileTabBar('/pet/other', { id: 'abc', username: 'fluffy' })).toBe(false)
  })

  it('empty pathname → false', () => expect(showsMobileTabBar('', null)).toBe(false))

  it('/join → false', () => expect(showsMobileTabBar('/join', null)).toBe(false))

  it('/profile with no activePet and userId → true', () => {
    expect(showsMobileTabBar('/profile', null, 'u1')).toBe(true)
  })
})
