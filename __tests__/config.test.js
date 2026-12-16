// __tests__/config.test.js
import { parseIdentifiers } from '../src/config.js'

describe('parseIdentifiers', () => {
  test('returns an empty list when the variable is unset', () => {
    expect(parseIdentifiers(undefined)).toEqual([])
    expect(parseIdentifiers('')).toEqual([])
  })

  test('drops blank entries so no identifier matches every sender', () => {
    expect(parseIdentifiers('worker1,')).toEqual(['worker1'])
    expect(parseIdentifiers(' worker1 , ,worker2')).toEqual(['worker1', 'worker2'])
  })

  test('an empty list matches no sender', () => {
    expect(parseIdentifiers(undefined).some(id => '15550001111@c.us'.includes(id))).toBe(false)
  })
})
