import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { useDashboardData } from './useDashboardData'

describe('useDashboardData', () => {
  it('returns dashboard navigation metadata from mock data by default', () => {
    const { result } = renderHook(() => useDashboardData('30d'))

    expect(result.current.navItems).toHaveLength(7)
    expect(result.current.navItems[0]).toEqual({ label: '总览', to: '/' })
    expect(result.current.navItems).toContainEqual({ label: '项目', to: '/projects' })
    expect(result.current.navItems).toContainEqual({ label: 'Agent', to: '/agents' })
  })
})
