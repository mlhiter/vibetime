import {
  type DashboardRange,
  type DashboardSnapshotResponse,
  type DimensionUsageSnapshot,
  type ModelUsageSnapshot,
} from '../../shared/sessionContract'

import type { SessionRow } from './storage'

interface WindowRange {
  startIso: string
  endIso: string
}

interface BuildDashboardSnapshotInput {
  range: DashboardRange
  sessions: SessionRow[]
  weeklyCostUsd: number
  weeklyBudgetUsd: number
  now: Date
}

const compactFormatter = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

const timeFormatter = new Intl.DateTimeFormat('zh-CN', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

function toMinutes(startedAt: string, endedAt: string): number {
  const start = new Date(startedAt).valueOf()
  const end = new Date(endedAt).valueOf()
  return Math.max(1, Math.round((end - start) / 60000))
}

function toDurationLabel(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60

  if (hours <= 0) {
    return `${minutes}m`
  }

  return `${hours}h ${minutes}m`
}

function toHourBuckets(sessions: SessionRow[]): number[] {
  const buckets = Array.from({ length: 24 }, () => 0)

  for (const session of sessions) {
    const hour = new Date(session.startedAt).getHours()
    buckets[hour] = (buckets[hour] ?? 0) + toMinutes(session.startedAt, session.endedAt)
  }

  const maxValue = Math.max(...buckets, 0)
  if (maxValue === 0) {
    return buckets
  }

  return buckets.map((value) => {
    if (value === 0) {
      return 0
    }

    return Math.max(1, Math.round((value / maxValue) * 3))
  })
}

function toModelUsage(sessions: SessionRow[]): ModelUsageSnapshot[] {
  if (sessions.length === 0) {
    return []
  }

  const tokenByModel = new Map<string, number>()
  for (const session of sessions) {
    const tokenTotal = session.inputTokens + session.outputTokens
    tokenByModel.set(session.model, (tokenByModel.get(session.model) ?? 0) + tokenTotal)
  }

  const totalTokens = Array.from(tokenByModel.values()).reduce((acc, value) => acc + value, 0)
  if (totalTokens <= 0) {
    return []
  }

  return Array.from(tokenByModel.entries())
    .map(([name, tokenCount]) => ({
      name,
      percent: Math.max(1, Math.round((tokenCount / totalTokens) * 100)),
      tokenCount,
    }))
    .sort((a, b) => b.tokenCount - a.tokenCount)
    .map(({ name, percent }) => ({ name, percent }))
}

function toDimensionUsage(
  sessions: SessionRow[],
  getName: (session: SessionRow) => string
): DimensionUsageSnapshot[] {
  if (sessions.length === 0) {
    return []
  }

  const totalTokens = sessions.reduce(
    (accumulator, session) => accumulator + session.inputTokens + session.outputTokens,
    0
  )
  const usageByName = new Map<
    string,
    {
      sessions: number
      minutes: number
      tokens: number
      costUsd: number
    }
  >()

  for (const session of sessions) {
    const name = getName(session)
    const current = usageByName.get(name) ?? {
      sessions: 0,
      minutes: 0,
      tokens: 0,
      costUsd: 0,
    }
    const tokenTotal = session.inputTokens + session.outputTokens

    current.sessions += 1
    current.minutes += toMinutes(session.startedAt, session.endedAt)
    current.tokens += tokenTotal
    current.costUsd += session.costUsd
    usageByName.set(name, current)
  }

  return Array.from(usageByName.entries())
    .map(([name, usage]) => ({
      name,
      sessions: usage.sessions,
      hours: Number((usage.minutes / 60).toFixed(1)),
      tokens: usage.tokens,
      costUsd: Number(usage.costUsd.toFixed(2)),
      percent: totalTokens > 0 ? Math.max(1, Math.round((usage.tokens / totalTokens) * 100)) : 0,
    }))
    .sort((left, right) => right.tokens - left.tokens)
    .slice(0, 6)
}

function countContextSwitches(sessions: SessionRow[]): number {
  if (sessions.length <= 1) {
    return 0
  }

  let switches = 0
  for (let index = 1; index < sessions.length; index += 1) {
    if (sessions[index - 1]?.model !== sessions[index]?.model) {
      switches += 1
    }
  }

  return switches
}

export function getRangeWindow(range: DashboardRange, now: Date): WindowRange {
  const end = new Date(now)

  if (range === 'today') {
    const start = new Date(now)
    start.setHours(0, 0, 0, 0)

    return {
      startIso: start.toISOString(),
      endIso: end.toISOString(),
    }
  }

  const offsetDays = range === '7d' ? 7 : 30
  const start = new Date(now)
  start.setDate(start.getDate() - offsetDays)

  return {
    startIso: start.toISOString(),
    endIso: end.toISOString(),
  }
}

export function buildDashboardSnapshot(
  input: BuildDashboardSnapshotInput
): DashboardSnapshotResponse {
  const { sessions, range, weeklyBudgetUsd, weeklyCostUsd, now } = input

  const totalMinutes = sessions.reduce(
    (accumulator, session) => accumulator + toMinutes(session.startedAt, session.endedAt),
    0
  )
  const totalTokens = sessions.reduce(
    (accumulator, session) => accumulator + session.inputTokens + session.outputTokens,
    0
  )
  const totalCost = sessions.reduce((accumulator, session) => accumulator + session.costUsd, 0)

  const latestSessions = [...sessions]
    .sort((left, right) => new Date(right.startedAt).valueOf() - new Date(left.startedAt).valueOf())
    .slice(0, 3)

  const peakTokenVolume = latestSessions.reduce((accumulator, session) => {
    const tokenTotal = session.inputTokens + session.outputTokens
    return Math.max(accumulator, tokenTotal)
  }, 1)

  const timelineSessions = latestSessions.map((session) => {
    const durationMinutes = toMinutes(session.startedAt, session.endedAt)
    const tokenTotal = session.inputTokens + session.outputTokens

    return {
      title: `${timeFormatter.format(new Date(session.startedAt))} - ${timeFormatter.format(new Date(session.endedAt))} · ${session.title}`,
      detail: `${durationMinutes} min · ${compactFormatter.format(tokenTotal)} tokens`,
      percent: Math.max(10, Math.round((tokenTotal / peakTokenVolume) * 100)),
    }
  })

  const longestMinutes = sessions.reduce(
    (accumulator, session) => Math.max(accumulator, toMinutes(session.startedAt, session.endedAt)),
    0
  )
  const peakTokensPerMinute = sessions.reduce((accumulator, session) => {
    const tokenTotal = session.inputTokens + session.outputTokens
    const durationMinutes = toMinutes(session.startedAt, session.endedAt)

    return Math.max(accumulator, tokenTotal / durationMinutes)
  }, 0)

  const weeklyUsage = weeklyBudgetUsd > 0 ? (weeklyCostUsd / weeklyBudgetUsd) * 100 : 0
  const boundedWeeklyUsage = Math.max(0, Math.round(weeklyUsage))

  return {
    range,
    generatedAt: now.toISOString(),
    metrics: [
      {
        label: '今日有效时长',
        value: Number((totalMinutes / 60).toFixed(1)),
        hint: '小时',
        format: 'decimal',
      },
      {
        label: '今日 Token',
        value: totalTokens,
        hint: 'in/out 总量',
        format: 'compact',
      },
      {
        label: '估算成本',
        value: Number(totalCost.toFixed(2)),
        hint: 'USD',
        format: 'decimal',
      },
      {
        label: '专注会话数',
        value: sessions.length,
        hint:
          totalMinutes > 0
            ? `平均 ${Math.round(totalMinutes / Math.max(sessions.length, 1))} min`
            : '暂无数据',
        format: 'integer',
      },
    ],
    timeline: {
      title: '今天的会话时间线',
      subtitle:
        sessions.length === 0
          ? '当前区间暂无会话数据。'
          : `最近 ${Math.min(3, sessions.length)} 次会话来自 ${range} 区间。`,
      sessions: timelineSessions,
    },
    modelUsage: toModelUsage(sessions),
    projectUsage: toDimensionUsage(sessions, (session) => session.project),
    agentUsage: toDimensionUsage(sessions, (session) => session.agent),
    heatLevels: toHourBuckets(sessions),
    budget: {
      title: '预算提醒',
      message: '本周预算已使用',
      value: `${boundedWeeklyUsage}%`,
      suffix:
        boundedWeeklyUsage >= 100
          ? '，已超出预算阈值，建议收紧高成本模型占比。'
          : '，若保持当前节奏将在周内持续增长。',
    },
    summary: [
      {
        label: '最长连续专注',
        value: toDurationLabel(longestMinutes),
      },
      {
        label: '峰值 token/min',
        value: peakTokensPerMinute > 0 ? compactFormatter.format(peakTokensPerMinute) : '0',
      },
      {
        label: '上下文切换',
        value: `${countContextSwitches(sessions)} 次`,
      },
    ],
  }
}
