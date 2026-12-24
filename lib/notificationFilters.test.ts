import { describe, it, expect } from 'vitest'
import { normalizeNotificationType, notificationMatchesFilter } from './notificationFilters'
import type { NotificationLike } from './notificationFilters'

function makeItem(type: string, metaType?: string): NotificationLike {
  return {
    id: 'test-id',
    type: type as NotificationLike['type'],
    metadata: metaType ? { notificationType: metaType } : undefined,
  }
}

describe('normalizeNotificationType', () => {
  it('like → treat', () => {
    const result = normalizeNotificationType(makeItem('like'))
    expect(result.type).toBe('treat')
  })

  it('comment_reply → comment', () => {
    const result = normalizeNotificationType(makeItem('comment_reply'))
    expect(result.type).toBe('comment')
  })

  it('community_announcement → pack_announcement', () => {
    const result = normalizeNotificationType(makeItem('community_announcement'))
    expect(result.type).toBe('pack_announcement')
  })

  it('treat stays treat', () => {
    const result = normalizeNotificationType(makeItem('treat'))
    expect(result.type).toBe('treat')
  })

  it('follow stays follow', () => {
    const result = normalizeNotificationType(makeItem('follow'))
    expect(result.type).toBe('follow')
  })

  it('best_answer stays best_answer', () => {
    const result = normalizeNotificationType(makeItem('best_answer'))
    expect(result.type).toBe('best_answer')
  })

  it('system stays system', () => {
    const result = normalizeNotificationType(makeItem('system'))
    expect(result.type).toBe('system')
  })

  it('metadata.notificationType overrides item.type (comment + treat meta → treat)', () => {
    const item = makeItem('comment', 'treat')
    const result = normalizeNotificationType(item)
    expect(result.type).toBe('treat')
  })

  it('metadata.notificationType=follow overrides like → follow', () => {
    const item = makeItem('like', 'follow')
    const result = normalizeNotificationType(item)
    expect(result.type).toBe('follow')
  })
})

describe('notificationMatchesFilter', () => {
  it('filter=all → true for treat', () => {
    expect(notificationMatchesFilter(makeItem('treat'), 'all')).toBe(true)
  })

  it('filter=all → true for follow', () => {
    expect(notificationMatchesFilter(makeItem('follow'), 'all')).toBe(true)
  })

  it('filter=all → true for comment', () => {
    expect(notificationMatchesFilter(makeItem('comment'), 'all')).toBe(true)
  })

  it('filter=all → true for system', () => {
    expect(notificationMatchesFilter(makeItem('system'), 'all')).toBe(true)
  })

  it('filter=all → true for pack_announcement', () => {
    expect(notificationMatchesFilter(makeItem('pack_announcement'), 'all')).toBe(true)
  })

  it('filter=treats + type=treat → true', () => {
    expect(notificationMatchesFilter(makeItem('treat'), 'treats')).toBe(true)
  })

  it('filter=treats + type=follow → false', () => {
    expect(notificationMatchesFilter(makeItem('follow'), 'treats')).toBe(false)
  })

  it('filter=treats + type=comment → false', () => {
    expect(notificationMatchesFilter(makeItem('comment'), 'treats')).toBe(false)
  })

  it('filter=treats + type=like (normalized to treat) → true', () => {
    expect(notificationMatchesFilter(makeItem('like'), 'treats')).toBe(true)
  })

  it('filter=comments + type=comment → true', () => {
    expect(notificationMatchesFilter(makeItem('comment'), 'comments')).toBe(true)
  })

  it('filter=comments + type=treat → false', () => {
    expect(notificationMatchesFilter(makeItem('treat'), 'comments')).toBe(false)
  })

  it('filter=comments + type=comment_reply (normalized to comment) → true', () => {
    expect(notificationMatchesFilter(makeItem('comment_reply'), 'comments')).toBe(true)
  })

  it('filter=followers + type=follow → true', () => {
    expect(notificationMatchesFilter(makeItem('follow'), 'followers')).toBe(true)
  })

  it('filter=followers + type=comment → false', () => {
    expect(notificationMatchesFilter(makeItem('comment'), 'followers')).toBe(false)
  })

  it('filter=qa + type=best_answer → true', () => {
    expect(notificationMatchesFilter(makeItem('best_answer'), 'qa')).toBe(true)
  })

  it('filter=qa + type=treat → false', () => {
    expect(notificationMatchesFilter(makeItem('treat'), 'qa')).toBe(false)
  })

  it('filter=qa + type=follow → false', () => {
    expect(notificationMatchesFilter(makeItem('follow'), 'qa')).toBe(false)
  })
})
