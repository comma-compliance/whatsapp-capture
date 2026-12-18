// __tests__/config.test.js
import { jest } from '@jest/globals'
import { parseIdentifiers, systemIdentifiersFrom, SYSTEM_IDENTIFIERS, isSystemIdentifier, warnIfNoSystemIdentifiers } from '../src/config.js'

describe('isSystemIdentifier', () => {
  test('matches the number part of the sender exactly', () => {
    expect(isSystemIdentifier('15551234567@c.us', ['15551234567'])).toBe(true)
    expect(isSystemIdentifier('15551234567@c.us', ['+15551234567'])).toBe(true)
    expect(isSystemIdentifier('15551234567@c.us', ['15551234567@c.us'])).toBe(true)
  })

  test('does not match on a substring', () => {
    expect(isSystemIdentifier('15551234567@c.us', ['1'])).toBe(false)
    expect(isSystemIdentifier('15551234567@c.us', ['5551234567'])).toBe(false)
    expect(isSystemIdentifier('15551234567@c.us', ['c.us'])).toBe(false)
  })

  test('is false with no sender or no identifiers', () => {
    expect(isSystemIdentifier(undefined, ['15551234567'])).toBe(false)
    expect(isSystemIdentifier('15551234567@c.us', [])).toBe(false)
  })
})

describe('warnIfNoSystemIdentifiers', () => {
  test('warns when the list is empty', () => {
    const warn = jest.fn()
    warnIfNoSystemIdentifiers([], warn)
    expect(warn).toHaveBeenCalledTimes(1)
  })

  test('stays quiet when identifiers are set', () => {
    const warn = jest.fn()
    warnIfNoSystemIdentifiers(['15551234567'], warn)
    expect(warn).not.toHaveBeenCalled()
  })
})

describe('parseIdentifiers', () => {
  test('returns an empty list when the variable is unset', () => {
    expect(parseIdentifiers(undefined)).toEqual([])
    expect(parseIdentifiers('')).toEqual([])
  })

  test('drops blank entries so no identifier matches every sender', () => {
    expect(parseIdentifiers('worker1,')).toEqual(['worker1'])
    expect(parseIdentifiers(' worker1 , ,worker2')).toEqual(['worker1', 'worker2'])
  })
})

describe('systemIdentifiersFrom', () => {
  test('is an empty list when neither name is set', () => {
    expect(systemIdentifiersFrom({})).toEqual([])
  })

  test('falls back to the old WA_SYSTEM_IDENTIFIERS name', () => {
    expect(systemIdentifiersFrom({ WA_SYSTEM_IDENTIFIERS: 'worker1' })).toEqual(['worker1'])
  })

  test('prefers SYSTEM_IDENTIFIERS when both names are set', () => {
    expect(systemIdentifiersFrom({ SYSTEM_IDENTIFIERS: 'worker2', WA_SYSTEM_IDENTIFIERS: 'worker1' })).toEqual(['worker2'])
  })
})

describe('SYSTEM_IDENTIFIERS', () => {
  test('is always a list built from the environment', () => {
    expect(Array.isArray(SYSTEM_IDENTIFIERS)).toBe(true)
    expect(SYSTEM_IDENTIFIERS).toEqual(systemIdentifiersFrom(process.env))
  })
})
