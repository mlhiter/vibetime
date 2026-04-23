import { describe, expect, it } from 'vitest'

import { useDashboardData } from './useDashboardData'

describe('useDashboardData', () => {
  it('returns dashboard navigation metadata', () => {
    const data = useDashboardData()

    expect(data.navItems).toHaveLength(5)
    expect(data.navItems[0]).toEqual({ label: '总览', to: '/' })
  })
})
