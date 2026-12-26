import { describe, expect, it } from 'vitest'

import { canOpen } from '@/lib/access'
import { safeRedirect } from '@/lib/safe-redirect'

describe('canOpen', () => {
  const free = { role: 'member', plan: 'free' } as const
  const premium = { role: 'member', plan: 'premium' } as const
  const editor = { role: 'editor', plan: 'free' } as const

  it.each([
    ['visitor', null, true, false, false],
    ['free member', free, true, true, false],
    ['premium member', premium, true, true, true],
    ['editor', editor, true, true, true],
  ])('%s', (_name, person, open, toFree, toPremium) => {
    expect(canOpen(person, 'public')).toBe(open)
    expect(canOpen(person, 'free')).toBe(toFree)
    expect(canOpen(person, 'premium')).toBe(toPremium)
  })
})

describe('safeRedirect', () => {
  it('keeps paths on this site', () => {
    expect(safeRedirect('/account/security?reason=staff')).toBe('/account/security?reason=staff')
  })

  it.each([
    'https://evil.example',
    '//evil.example',
    '/\\evil.example',
    '/\t/evil.example',
    'javascript:alert(1)',
    undefined,
    ['/a', '/b'],
  ])('refuses %j', (target) => {
    expect(safeRedirect(target)).toBe('/account')
  })
})
