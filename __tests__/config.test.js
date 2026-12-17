// __tests__/config.test.js
import { parseIdentifiers, systemIdentifiersFrom, SYSTEM_IDENTIFIERS } from '../src/config.js'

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
