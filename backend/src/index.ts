import {
  parseDashboardRange,
  parseSessionInput,
  SessionValidationError,
} from '../../shared/sessionContract'

import { buildDashboardSnapshot, getRangeWindow } from './dashboard'
import { createSessionStorage } from './storage'

const backendPort = Number(process.env.VIBETIME_BACKEND_PORT ?? 8787)
const weeklyBudgetUsd = Number(process.env.VIBETIME_WEEKLY_BUDGET_USD ?? 20)
const storage = createSessionStorage(process.env.VIBETIME_DB_PATH)

function withCors(headers?: HeadersInit): Headers {
  const responseHeaders = new Headers(headers)
  responseHeaders.set('Access-Control-Allow-Origin', '*')
  responseHeaders.set('Access-Control-Allow-Headers', 'Content-Type')
  responseHeaders.set('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
  return responseHeaders
}

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: withCors({ 'Content-Type': 'application/json; charset=utf-8' }),
  })
}

function errorResponse(status: number, message: string): Response {
  return jsonResponse({ error: message }, status)
}

const server = Bun.serve({
  port: backendPort,
  async fetch(request) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: withCors() })
    }

    const url = new URL(request.url)

    if (request.method === 'GET' && url.pathname === '/api/v1/healthz') {
      return jsonResponse({
        ok: true,
        service: 'vibetime-backend',
        dbPath: storage.dbPath,
        now: new Date().toISOString(),
      })
    }

    if (request.method === 'POST' && url.pathname === '/api/v1/ingest/sessions') {
      let body: unknown
      try {
        body = await request.json()
      } catch {
        return errorResponse(400, 'Request body must be valid JSON')
      }

      if (!body || typeof body !== 'object') {
        return errorResponse(400, 'Request body must be a JSON object')
      }

      const sessionsRaw = (body as Record<string, unknown>).sessions
      if (!Array.isArray(sessionsRaw)) {
        return errorResponse(400, 'Field "sessions" must be an array')
      }

      try {
        const sessions = sessionsRaw.map((entry) => parseSessionInput(entry))
        const result = storage.ingestSessions(sessions)

        return jsonResponse({
          received: sessions.length,
          inserted: result.inserted,
          updated: result.updated,
        })
      } catch (error) {
        if (error instanceof SessionValidationError) {
          return errorResponse(400, error.message)
        }

        return errorResponse(500, 'Failed to ingest sessions')
      }
    }

    if (request.method === 'GET' && url.pathname === '/api/v1/dashboard') {
      const now = new Date()
      const requestedRange = parseDashboardRange(url.searchParams.get('range'))
      const rangeWindow = getRangeWindow(requestedRange, now)
      const weeklyWindow = getRangeWindow('7d', now)

      const sessions = storage.listSessionsBetween(rangeWindow.startIso, rangeWindow.endIso)
      const weeklyCostUsd = storage.getTotalCostBetween(weeklyWindow.startIso, weeklyWindow.endIso)

      return jsonResponse(
        buildDashboardSnapshot({
          range: requestedRange,
          sessions,
          weeklyCostUsd,
          weeklyBudgetUsd,
          now,
        })
      )
    }

    return errorResponse(404, 'Route not found')
  },
})

console.log(
  `[vibetime-backend] listening on http://localhost:${server.port} using DB at ${storage.dbPath}`
)
