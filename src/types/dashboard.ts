export type DashboardRoutePath = '/' | '/sessions' | '/models' | '/cost' | '/settings'
export type DashboardRange = 'today' | '7d' | '30d'

export type MetricFormat = 'decimal' | 'compact' | 'integer'

export interface Brand {
  eyebrow: string
  title: string
}

export interface NavItem {
  label: string
  to: DashboardRoutePath
}

export interface Goal {
  title: string
  targetHours: number
  completedHours: number
}

export interface RangeOption {
  label: string
  value: DashboardRange
}

export interface Metric {
  label: string
  value: number
  hint: string
  format: MetricFormat
}

export interface SessionItem {
  title: string
  detail: string
  percent: number
}

export interface Timeline {
  title: string
  subtitle: string
  sessions: SessionItem[]
}

export interface ModelUsageItem {
  name: string
  percent: number
}

export interface Budget {
  title: string
  message: string
  value: string
  suffix: string
}

export interface SummaryItem {
  label: string
  value: string
}

export interface DashboardData {
  brand: Brand
  navItems: NavItem[]
  goal: Goal
  modeLabel: string
  title: string
  rangeOptions: RangeOption[]
  defaultRange: DashboardRange
  metrics: Metric[]
  timeline: Timeline
  modelUsage: ModelUsageItem[]
  heatLevels: number[]
  actions: string[]
  budget: Budget
  summary: SummaryItem[]
}
