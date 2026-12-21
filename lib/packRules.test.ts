import { describe, expect, it } from 'vitest'
import { DEFAULT_PACK_RULES, extraPackRules, packDisplayRules } from './packRules'

describe('packDisplayRules', () => {
  it('always starts with the four basic rules', () => {
    expect(packDisplayRules([])).toEqual(DEFAULT_PACK_RULES)
    expect(packDisplayRules(['Bring water for every dog.'])).toEqual([
      ...DEFAULT_PACK_RULES,
      'Bring water for every dog.',
    ])
  })

  it('drops extras that repeat a basic rule', () => {
    expect(extraPackRules([DEFAULT_PACK_RULES[0], 'No off-leash greetings.'])).toEqual([
      'No off-leash greetings.',
    ])
  })
})
