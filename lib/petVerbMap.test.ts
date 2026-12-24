import { describe, it, expect } from 'vitest'
import {
  getPostVerb,
  getPostVerbPlural,
  getCommentVerb,
  getCommentVerbPlural,
  getPetSpecies,
  DEFAULT_POST_VERB,
  DEFAULT_COMMENT_VERB,
} from './petVerbMap'

describe('petVerbMap', () => {
  describe('DEFAULT constants', () => {
    it('DEFAULT_POST_VERB is Bark', () => {
      expect(DEFAULT_POST_VERB).toBe('Bark')
    })

    it('DEFAULT_COMMENT_VERB is Sniff', () => {
      expect(DEFAULT_COMMENT_VERB).toBe('Sniff')
    })
  })

  describe('getPostVerb – known species', () => {
    it('dog → Bark', () => expect(getPostVerb('dog')).toBe('Bark'))
    it('dogs (plural key) → Bark', () => expect(getPostVerb('dogs')).toBe('Bark'))
    it('cat → Meow', () => expect(getPostVerb('cat')).toBe('Meow'))
    it('cats → Meow', () => expect(getPostVerb('cats')).toBe('Meow'))
    it('rabbit → Thump', () => expect(getPostVerb('rabbit')).toBe('Thump'))
    it('bird → Chirp', () => expect(getPostVerb('bird')).toBe('Chirp'))
    it('fish → Bubble', () => expect(getPostVerb('fish')).toBe('Bubble'))
    it('hamster → Squeak', () => expect(getPostVerb('hamster')).toBe('Squeak'))
    it('parrot → Squawk', () => expect(getPostVerb('parrot')).toBe('Squawk'))
    it('turtle → Nudge', () => expect(getPostVerb('turtle')).toBe('Nudge'))
    it('guinea_pig → Wheek', () => expect(getPostVerb('guinea_pig')).toBe('Wheek'))
    it('other → Woof', () => expect(getPostVerb('other')).toBe('Woof'))
    it('unknown → Woof', () => expect(getPostVerb('unknown')).toBe('Woof'))
  })

  describe('getPostVerb – null / undefined / empty / unknown fallback', () => {
    it('null → DEFAULT_POST_VERB (Bark)', () => expect(getPostVerb(null)).toBe(DEFAULT_POST_VERB))
    it('undefined → DEFAULT_POST_VERB', () => expect(getPostVerb(undefined)).toBe(DEFAULT_POST_VERB))
    it('empty string → DEFAULT_POST_VERB', () => expect(getPostVerb('')).toBe(DEFAULT_POST_VERB))
    it('dragon (unknown species) → DEFAULT_POST_VERB', () => expect(getPostVerb('dragon')).toBe(DEFAULT_POST_VERB))
  })

  describe('getPostVerb – case-insensitive', () => {
    it('DOG → Bark (case-insensitive via normalize)', () => expect(getPostVerb('DOG')).toBe('Bark'))
    it('Cat → Meow', () => expect(getPostVerb('Cat')).toBe('Meow'))
    it('PARROT → Squawk', () => expect(getPostVerb('PARROT')).toBe('Squawk'))
  })

  describe('getPostVerbPlural', () => {
    it('dog, 1 → Bark (singular)', () => expect(getPostVerbPlural('dog', 1)).toBe('Bark'))
    it('dog, 2 → Barks', () => expect(getPostVerbPlural('dog', 2)).toBe('Barks'))
    it('cat, 3 → Meows', () => expect(getPostVerbPlural('cat', 3)).toBe('Meows'))
    it('hamster, 0 → Squeaks', () => expect(getPostVerbPlural('hamster', 0)).toBe('Squeaks'))
    it('turtle, 1 → Nudge', () => expect(getPostVerbPlural('turtle', 1)).toBe('Nudge'))
    it('null, 2 → Barks (default verb plural)', () => expect(getPostVerbPlural(null, 2)).toBe(`${DEFAULT_POST_VERB}s`))
  })

  describe('getCommentVerb', () => {
    it('no args → Sniff', () => expect(getCommentVerb()).toBe('Sniff'))
    it('dog → Sniff (always)', () => expect(getCommentVerb('dog')).toBe('Sniff'))
    it('cat → Sniff', () => expect(getCommentVerb('cat')).toBe('Sniff'))
    it('null → Sniff', () => expect(getCommentVerb(null)).toBe('Sniff'))
    it('undefined → Sniff', () => expect(getCommentVerb(undefined)).toBe('Sniff'))
  })

  describe('getCommentVerbPlural', () => {
    it('null, 1 → Sniff', () => expect(getCommentVerbPlural(null, 1)).toBe('Sniff'))
    it('null, 5 → Sniffs', () => expect(getCommentVerbPlural(null, 5)).toBe('Sniffs'))
    it('dog, 1 → Sniff', () => expect(getCommentVerbPlural('dog', 1)).toBe('Sniff'))
    it('dog, 2 → Sniffs', () => expect(getCommentVerbPlural('dog', 2)).toBe('Sniffs'))
    it('undefined, 0 → Sniffs', () => expect(getCommentVerbPlural(undefined, 0)).toBe('Sniffs'))
  })

  describe('getPetSpecies', () => {
    it('{species: cat} → cat', () => expect(getPetSpecies({ species: 'cat' })).toBe('cat'))
    it('{pet_type: dog} → dog', () => expect(getPetSpecies({ pet_type: 'dog' })).toBe('dog'))
    it('{species: cat, pet_type: dog} → cat (species wins)', () =>
      expect(getPetSpecies({ species: 'cat', pet_type: 'dog' })).toBe('cat'))
    it('null → undefined', () => expect(getPetSpecies(null)).toBeUndefined())
    it('undefined → undefined', () => expect(getPetSpecies(undefined)).toBeUndefined())
    it('{} → undefined', () => expect(getPetSpecies({})).toBeUndefined())
    it('{species: null, pet_type: null} → undefined', () =>
      expect(getPetSpecies({ species: null, pet_type: null })).toBeUndefined())
  })
})
