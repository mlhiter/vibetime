import { useSearch } from '@tanstack/react-router'

import { defaultDashboardRange, parseDashboardRange } from '../lib/dashboardSearch'
import type { DashboardRange } from '../types/dashboard'

export function useDashboardRange(): DashboardRange {
  const search = useSearch({ strict: false }) as Record<string, unknown>

  if (!search || typeof search !== 'object') {
    return defaultDashboardRange
  }

  return parseDashboardRange(search.range)
}
