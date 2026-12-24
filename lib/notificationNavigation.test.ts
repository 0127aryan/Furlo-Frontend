import { describe, it, expect } from 'vitest'
import { parseNotificationData, buildNotificationPath } from './notificationNavigation'

describe('parseNotificationData', () => {
  it('undefined input → {}', () => {
    expect(parseNotificationData(undefined)).toEqual({})
  })

  it('empty object → all fields undefined', () => {
    const result = parseNotificationData({})
    expect(result.notificationId).toBeUndefined()
    expect(result.type).toBeUndefined()
    expect(result.entityType).toBeUndefined()
    expect(result.entityId).toBeUndefined()
    expect(result.actorPetId).toBeUndefined()
    expect(result.linkUrl).toBeUndefined()
  })

  it('valid entityType and entityId are parsed correctly', () => {
    const result = parseNotificationData({ entityType: 'post', entityId: 'abc' })
    expect(result.entityType).toBe('post')
    expect(result.entityId).toBe('abc')
  })

  it('blank strings stripped → fields are undefined', () => {
    const result = parseNotificationData({ entityType: '  ', entityId: '' })
    expect(result.entityType).toBeUndefined()
    expect(result.entityId).toBeUndefined()
  })

  it('non-string linkUrl (number) is stripped', () => {
    const result = parseNotificationData({ linkUrl: 123 })
    expect(result.linkUrl).toBeUndefined()
  })

  it('valid linkUrl is parsed', () => {
    const result = parseNotificationData({ linkUrl: '/feed' })
    expect(result.linkUrl).toBe('/feed')
  })

  it('notificationId is parsed', () => {
    const result = parseNotificationData({ notificationId: 'nid-1' })
    expect(result.notificationId).toBe('nid-1')
  })

  it('type is parsed', () => {
    const result = parseNotificationData({ type: 'treat' })
    expect(result.type).toBe('treat')
  })

  it('actorPetId is parsed', () => {
    const result = parseNotificationData({ actorPetId: 'fluffy' })
    expect(result.actorPetId).toBe('fluffy')
  })

  it('boolean value stripped as non-string', () => {
    const result = parseNotificationData({ entityType: true })
    expect(result.entityType).toBeUndefined()
  })

  it('whitespace-only string returns undefined', () => {
    const result = parseNotificationData({ actorPetId: '   ' })
    expect(result.actorPetId).toBeUndefined()
  })

  it('string with whitespace gets trimmed', () => {
    const result = parseNotificationData({ entityId: '  abc  ' })
    expect(result.entityId).toBe('abc')
  })
})

describe('buildNotificationPath', () => {
  it('linkUrl starting with / wins → returns that path', () => {
    expect(buildNotificationPath({ linkUrl: '/feed' })).toBe('/feed')
  })

  it('linkUrl=https://external.com (not / path) falls through → /notifications', () => {
    expect(buildNotificationPath({ linkUrl: 'https://external.com' })).toBe('/notifications')
  })

  it('entityType=post + entityId=abc → /qa/abc', () => {
    expect(buildNotificationPath({ entityType: 'post', entityId: 'abc' })).toBe('/qa/abc')
  })

  it('entityType=pet + entityId=xyz → /pet/xyz', () => {
    expect(buildNotificationPath({ entityType: 'pet', entityId: 'xyz' })).toBe('/pet/xyz')
  })

  it('actorPetId=fluffy → /pet/fluffy', () => {
    expect(buildNotificationPath({ actorPetId: 'fluffy' })).toBe('/pet/fluffy')
  })

  it('empty data → /notifications', () => {
    expect(buildNotificationPath({})).toBe('/notifications')
  })

  it('entityType=post without entityId → falls through (uses actorPetId if present)', () => {
    expect(buildNotificationPath({ entityType: 'post', actorPetId: 'fluffy' })).toBe('/pet/fluffy')
  })

  it('entityType=pet without entityId → falls through (default /notifications)', () => {
    expect(buildNotificationPath({ entityType: 'pet' })).toBe('/notifications')
  })

  it('linkUrl=/ → returns /', () => {
    expect(buildNotificationPath({ linkUrl: '/' })).toBe('/')
  })

  it('linkUrl=/pet/fluffy with entityType=post → linkUrl wins', () => {
    expect(buildNotificationPath({ linkUrl: '/pet/fluffy', entityType: 'post', entityId: 'abc' })).toBe('/pet/fluffy')
  })

  it('entityType=post without entityId, no actorPetId → /notifications', () => {
    expect(buildNotificationPath({ entityType: 'post' })).toBe('/notifications')
  })
})
