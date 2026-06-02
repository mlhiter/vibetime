export type DashboardRoutePath =
  | '/'
  | '/sessions'
  | '/projects'
  | '/agents'
  | '/models'
  | '/cost'
  | '/settings'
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

export interface DimensionUsageItem {
  name: string
  sessions: number
  hours: number
  tokens: number
  costUsd: number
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

export interface DashboardSnapshot {
  metrics: Metric[]
  timeline: Timeline
  modelUsage: ModelUsageItem[]
  projectUsage: DimensionUsageItem[]
  agentUsage: DimensionUsageItem[]
  heatLevels: number[]
  budget: Budget
  summary: SummaryItem[]
}

export interface DashboardSnapshotResponse extends DashboardSnapshot {
  range: DashboardRange
  generatedAt: string
}

export interface DashboardData extends DashboardSnapshot {
  brand: Brand
  navItems: NavItem[]
  goal: Goal
  modeLabel: string
  title: string
  rangeOptions: RangeOption[]
  defaultRange: DashboardRange
  actions: string[]
}
