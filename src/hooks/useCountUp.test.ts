import { describe, expect, it } from 'vitest'

import { formatMetricValue } from './useCountUp'

describe('formatMetricValue', () => {
  it('formats integer values without decimals', () => {
    expect(formatMetricValue(14.2, 'integer')).toBe('14')
  })

  it('formats decimal values with one decimal place', () => {
    expect(formatMetricValue(5.73, 'decimal')).toBe('5.7')
  })

  it('formats compact values using locale compact notation', () => {
    expect(formatMetricValue(186400, 'compact')).toMatch(/K$/)
  })
})
