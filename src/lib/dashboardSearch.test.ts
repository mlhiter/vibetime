import { describe, expect, it } from 'vitest'

import {
  defaultDashboardRange,
  parseDashboardRange,
  validateDashboardSearch,
} from './dashboardSearch'

describe('dashboard search parser', () => {
  it('falls back to default range when range is invalid', () => {
    expect(parseDashboardRange('invalid')).toBe(defaultDashboardRange)
    expect(parseDashboardRange(undefined)).toBe(defaultDashboardRange)
  })

  it('accepts supported ranges', () => {
    expect(parseDashboardRange('today')).toBe('today')
    expect(parseDashboardRange('7d')).toBe('7d')
    expect(parseDashboardRange('30d')).toBe('30d')
  })

  it('normalizes route search payload', () => {
    expect(validateDashboardSearch({ range: '7d' })).toEqual({ range: '7d' })
    expect(validateDashboardSearch({ range: 'foo' })).toEqual({ range: defaultDashboardRange })
  })
})
