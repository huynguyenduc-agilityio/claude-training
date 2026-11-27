import { describe, expect, it } from 'vitest'
import { loadConfig } from './config.ts'

describe('loadConfig port (EXP-116)', () => {
  it.each([
    { API_PORT: '4100', PORT: '8080', expected: 4100 },
    { API_PORT: '', PORT: '8080', expected: 8080 },
    { API_PORT: undefined, PORT: '8080', expected: 8080 },
    { API_PORT: undefined, PORT: undefined, expected: 4000 },
  ])('API_PORT=$API_PORT PORT=$PORT gives $expected (scenario 6)', ({ API_PORT, PORT, expected }) => {
    expect(loadConfig({ API_PORT, PORT }).port).toBe(expected)
  })

  it('names PORT when PORT is not a number', () => {
    expect(() => loadConfig({ PORT: 'abc' })).toThrow('PORT must be a number, got "abc"')
  })

  it('names API_PORT when API_PORT is not a number', () => {
    expect(() => loadConfig({ API_PORT: 'abc', PORT: '8080' })).toThrow(
      'API_PORT must be a number, got "abc"',
    )
  })
})
