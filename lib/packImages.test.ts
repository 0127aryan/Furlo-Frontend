import { describe, expect, it } from 'vitest'
import { canEditPack, packInitial, packProfilePicUrl } from './packImages'

describe('packProfilePicUrl', () => {
  it('returns a distinct logo', () => {
    expect(
      packProfilePicUrl({
        logo_image_url: 'https://cdn.example/logo.webp',
        cover_image_url: 'https://cdn.example/cover.webp',
      }),
    ).toBe('https://cdn.example/logo.webp')
  })

  it('ignores a logo that is just the banner copy', () => {
    expect(
      packProfilePicUrl({
        logo_image_url: 'https://cdn.example/cover.webp',
        cover_image_url: 'https://cdn.example/cover.webp',
      }),
    ).toBeNull()
  })
})

describe('packInitial', () => {
  it('skips leading emoji and uses the first letter', () => {
    expect(packInitial('🧐 Myth or Fact')).toBe('M')
  })
})

describe('canEditPack', () => {
  it('allows the creator pet or an admin', () => {
    expect(canEditPack({ activePetId: 'pet-1', createdByPetId: 'pet-1' })).toBe(true)
    expect(canEditPack({ isAdmin: true })).toBe(true)
    expect(canEditPack({ activePetId: 'pet-2', createdByPetId: 'pet-1' })).toBe(false)
  })
})
