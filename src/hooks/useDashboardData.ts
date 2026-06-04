import { useEffect, useMemo, useState } from 'react'

import { dashboardData } from '../data/dashboardData'
import type {
  DashboardData,
  DashboardRange,
  DashboardSnapshot,
  DashboardSnapshotResponse,
} from '../types/dashboard'

const cachedSnapshots = new Map<DashboardRange, DashboardSnapshot>()
const inflightSnapshots = new Map<DashboardRange, Promise<DashboardSnapshot>>()
const apiRefreshIntervalMs = 10000

function normalizeApiBaseUrl(): string {
  const envBaseUrl = import.meta.env.VITE_API_BASE_URL
  if (typeof envBaseUrl === 'string' && envBaseUrl.trim().length > 0) {
    return envBaseUrl.replace(/\/$/, '')
  }

  return 'http://localhost:8787'
}

function shouldUseApiDataSource(): boolean {
  return import.meta.env.VITE_DATA_SOURCE === 'api'
}

function toSnapshot(payload: DashboardSnapshotResponse): DashboardSnapshot {
  return {
    metrics: payload.metrics,
    timeline: payload.timeline,
    modelUsage: payload.modelUsage,
    projectUsage: payload.projectUsage,
    agentUsage: payload.agentUsage,
    heatLevels: payload.heatLevels,
    budget: payload.budget,
    summary: payload.summary,
  }
}

async function fetchDashboardSnapshot(range: DashboardRange): Promise<DashboardSnapshot> {
  const apiBaseUrl = normalizeApiBaseUrl()
  const endpoint = `${apiBaseUrl}/api/v1/dashboard?range=${encodeURIComponent(range)}`
  const response = await fetch(endpoint)

  if (!response.ok) {
    throw new Error(`Dashboard API request failed with status ${response.status}`)
  }

  const payload = (await response.json()) as DashboardSnapshotResponse
  return toSnapshot(payload)
}

async function loadDashboardSnapshot(range: DashboardRange): Promise<DashboardSnapshot> {
  const inflight = inflightSnapshots.get(range)
  if (inflight) {
    return inflight
  }

  const request = fetchDashboardSnapshot(range)
    .then((snapshot) => {
      cachedSnapshots.set(range, snapshot)
      return snapshot
    })
    .finally(() => {
      inflightSnapshots.delete(range)
    })

  inflightSnapshots.set(range, request)
  return request
}

function composeDashboardData(
  activeRange: DashboardRange,
  snapshot: DashboardSnapshot | null
): DashboardData {
  if (!snapshot) {
    return {
      ...dashboardData,
      defaultRange: activeRange,
    }
  }

  return {
    ...dashboardData,
    defaultRange: activeRange,
    metrics: snapshot.metrics,
    timeline: snapshot.timeline,
    modelUsage: snapshot.modelUsage,
    projectUsage: snapshot.projectUsage,
    agentUsage: snapshot.agentUsage,
    heatLevels: snapshot.heatLevels,
    budget: snapshot.budget,
    summary: snapshot.summary,
  }
}

export function useDashboardData(
  activeRange: DashboardRange = dashboardData.defaultRange
): DashboardData {
  const [resolvedSnapshot, setResolvedSnapshot] = useState<{
    range: DashboardRange
    snapshot: DashboardSnapshot
  } | null>(null)

  const snapshot =
    resolvedSnapshot?.range === activeRange
      ? resolvedSnapshot.snapshot
      : (cachedSnapshots.get(activeRange) ?? null)

  useEffect(() => {
    if (!shouldUseApiDataSource()) {
      return
    }

    let cancelled = false

    const refresh = () => {
      void loadDashboardSnapshot(activeRange)
        .then((nextSnapshot) => {
          if (!cancelled) {
            setResolvedSnapshot({ range: activeRange, snapshot: nextSnapshot })
          }
        })
        .catch((error) => {
          console.error('[vibetime] failed to fetch dashboard snapshot', error)
        })
    }

    refresh()
    const intervalId = window.setInterval(refresh, apiRefreshIntervalMs)

    return () => {
      cancelled = true
      window.clearInterval(intervalId)
    }
  }, [activeRange])

  return useMemo(() => composeDashboardData(activeRange, snapshot), [activeRange, snapshot])
}
