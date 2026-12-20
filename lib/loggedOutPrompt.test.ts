import { describe, expect, it } from 'vitest'
import { isPublicAuthPath, loginHref, shouldPromptLogin } from './loggedOutPrompt'

describe('loggedOutPrompt', () => {
  it('treats marketing and auth pages as public', () => {
    expect(isPublicAuthPath('/')).toBe(true)
    expect(isPublicAuthPath('/join')).toBe(true)
    expect(isPublicAuthPath('/join/profile')).toBe(true)
    expect(isPublicAuthPath('/privacy')).toBe(true)
    expect(shouldPromptLogin('/packs')).toBe(true)
    expect(shouldPromptLogin('/community/test-pack')).toBe(true)
    expect(shouldPromptLogin('/feed')).toBe(true)
  })

  it('builds a sign-in link that returns to the current app page', () => {
    expect(loginHref('/packs')).toBe('/join?mode=signin&redirect=%2Fpacks')
    expect(loginHref('/join')).toBe('/join?mode=signin')
  })
})
