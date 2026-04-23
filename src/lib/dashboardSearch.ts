import { dashboardData } from '../data/dashboardData'
import type { DashboardRange } from '../types/dashboard'

export interface DashboardSearch {
  range: DashboardRange
}

const allowedRanges = new Set<DashboardRange>(dashboardData.rangeOptions.map((item) => item.value))

export const defaultDashboardRange = dashboardData.defaultRange

export function parseDashboardRange(value: unknown): DashboardRange {
  if (typeof value === 'string' && allowedRanges.has(value as DashboardRange)) {
    return value as DashboardRange
  }

  return defaultDashboardRange
}

export function validateDashboardSearch(search: Record<string, unknown>): DashboardSearch {
  return {
    range: parseDashboardRange(search.range),
  }
}
