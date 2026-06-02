export const DASHBOARD_RANGES = ['today', '7d', '30d'] as const

export type DashboardRange = (typeof DASHBOARD_RANGES)[number]

export type MetricFormat = 'decimal' | 'compact' | 'integer'

export interface MetricSnapshot {
  label: string
  value: number
  hint: string
  format: MetricFormat
}

export interface TimelineItemSnapshot {
  title: string
  detail: string
  percent: number
}

export interface TimelineSnapshot {
  title: string
  subtitle: string
  sessions: TimelineItemSnapshot[]
}

export interface ModelUsageSnapshot {
  name: string
  percent: number
}

export interface DimensionUsageSnapshot {
  name: string
  sessions: number
  hours: number
  tokens: number
  costUsd: number
  percent: number
}

export interface BudgetSnapshot {
  title: string
  message: string
  value: string
  suffix: string
}

export interface SummarySnapshot {
  label: string
  value: string
}

export interface DashboardSnapshotResponse {
  range: DashboardRange
  generatedAt: string
  metrics: MetricSnapshot[]
  timeline: TimelineSnapshot
  modelUsage: ModelUsageSnapshot[]
  projectUsage: DimensionUsageSnapshot[]
  agentUsage: DimensionUsageSnapshot[]
  heatLevels: number[]
  budget: BudgetSnapshot
  summary: SummarySnapshot[]
}

export interface SessionInput {
  sessionId: string
  title: string
  startedAt: string
  endedAt: string
  project: string
  agent: string
  model: string
  inputTokens: number
  outputTokens: number
  costUsd: number
}

export class SessionValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'SessionValidationError'
  }
}

export function parseDashboardRange(value: string | null | undefined): DashboardRange {
  if (!value) {
    return '30d'
  }

  if (DASHBOARD_RANGES.includes(value as DashboardRange)) {
    return value as DashboardRange
  }

  return '30d'
}

function assertNonEmptyString(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new SessionValidationError(`Field "${field}" must be a non-empty string`)
  }

  return value.trim()
}

function optionalNonEmptyString(value: unknown, field: string, fallback: string): string {
  if (value === undefined || value === null) {
    return fallback
  }

  return assertNonEmptyString(value, field)
}

function assertNonNegativeNumber(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new SessionValidationError(`Field "${field}" must be a non-negative number`)
  }

  return value
}

function normalizeIsoTimestamp(value: unknown, field: string): string {
  const raw = assertNonEmptyString(value, field)
  const timestamp = new Date(raw)

  if (Number.isNaN(timestamp.valueOf())) {
    throw new SessionValidationError(`Field "${field}" must be a valid ISO timestamp`)
  }

  return timestamp.toISOString()
}

export function parseSessionInput(input: unknown): SessionInput {
  if (!input || typeof input !== 'object') {
    throw new SessionValidationError('Session entry must be a JSON object')
  }

  const payload = input as Record<string, unknown>
  const startedAt = normalizeIsoTimestamp(payload.startedAt, 'startedAt')
  const endedAt = normalizeIsoTimestamp(payload.endedAt, 'endedAt')

  if (new Date(endedAt).valueOf() <= new Date(startedAt).valueOf()) {
    throw new SessionValidationError('Field "endedAt" must be after "startedAt"')
  }

  return {
    sessionId: assertNonEmptyString(payload.sessionId, 'sessionId'),
    title: assertNonEmptyString(payload.title, 'title'),
    startedAt,
    endedAt,
    project: optionalNonEmptyString(payload.project, 'project', '未归类项目'),
    agent: optionalNonEmptyString(payload.agent, 'agent', 'unknown-agent'),
    model: assertNonEmptyString(payload.model, 'model'),
    inputTokens: Math.round(assertNonNegativeNumber(payload.inputTokens, 'inputTokens')),
    outputTokens: Math.round(assertNonNegativeNumber(payload.outputTokens, 'outputTokens')),
    costUsd: Number(assertNonNegativeNumber(payload.costUsd, 'costUsd').toFixed(6)),
  }
}

export function parseNdjsonSessions(rawContent: string): SessionInput[] {
  const entries: SessionInput[] = []
  const lines = rawContent.split(/\r?\n/)

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]?.trim() ?? ''
    if (!line) {
      continue
    }

    let parsed: unknown
    try {
      parsed = JSON.parse(line)
    } catch {
      throw new SessionValidationError(`Line ${index + 1}: invalid JSON`)
    }

    try {
      entries.push(parseSessionInput(parsed))
    } catch (error) {
      if (error instanceof SessionValidationError) {
        throw new SessionValidationError(`Line ${index + 1}: ${error.message}`)
      }

      throw error
    }
  }

  return entries
}

export function toNdjson(sessions: SessionInput[]): string {
  return sessions.map((session) => JSON.stringify(session)).join('\n')
}
