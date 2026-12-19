import { describe, it, expect } from 'vitest'
import { cn } from './utils'

describe('cn (clsx + tailwind-merge)', () => {
  it('single class', () => {
    expect(cn('px-2')).toBe('px-2')
  })

  it('multiple classes', () => {
    expect(cn('px-2', 'py-1')).toBe('px-2 py-1')
  })

  it('Tailwind conflict resolved: p-4 p-2 → p-2 (last wins)', () => {
    expect(cn('p-4', 'p-2')).toBe('p-2')
  })

  it('Tailwind conflict resolved: text-red-500 text-blue-500 → text-blue-500', () => {
    expect(cn('text-red-500', 'text-blue-500')).toBe('text-blue-500')
  })

  it('conditional class true: base + extra → base extra', () => {
    expect(cn('base', true && 'extra')).toBe('base extra')
  })

  it('conditional class false: base + false → base', () => {
    expect(cn('base', false && 'extra')).toBe('base')
  })

  it('undefined and null ignored: base + undefined + null → base', () => {
    expect(cn('base', undefined, null)).toBe('base')
  })

  it('empty → empty string', () => {
    expect(cn()).toBe('')
  })

  it('object syntax: {text-red: true, text-blue: false} → text-red', () => {
    expect(cn({ 'text-red': true, 'text-blue': false })).toBe('text-red')
  })

  it('array syntax: [px-1 py-1] → px-1 py-1', () => {
    expect(cn(['px-1', 'py-1'])).toBe('px-1 py-1')
  })

  it('mixed object and string', () => {
    expect(cn('base', { active: true, disabled: false })).toBe('base active')
  })

  it('nested arrays', () => {
    expect(cn(['a', ['b', 'c']])).toBe('a b c')
  })

  it('Tailwind conflict: bg-red-500 bg-green-300 → bg-green-300', () => {
    expect(cn('bg-red-500', 'bg-green-300')).toBe('bg-green-300')
  })
})
