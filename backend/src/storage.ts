import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

import { Database } from 'bun:sqlite'

import type { SessionInput } from '../../shared/sessionContract'

export interface SessionRow {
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

export interface IngestResult {
  inserted: number
  updated: number
}

export interface SessionStorage {
  dbPath: string
  ingestSessions: (sessions: SessionInput[]) => IngestResult
  listSessionsBetween: (startIso: string, endIso: string) => SessionRow[]
  getTotalCostBetween: (startIso: string, endIso: string) => number
}

function toSessionRow(entry: Record<string, unknown>): SessionRow {
  return {
    sessionId: String(entry.session_id),
    title: String(entry.title),
    startedAt: String(entry.started_at),
    endedAt: String(entry.ended_at),
    project: String(entry.project),
    agent: String(entry.agent),
    model: String(entry.model),
    inputTokens: Number(entry.input_tokens),
    outputTokens: Number(entry.output_tokens),
    costUsd: Number(entry.cost_usd),
  }
}

export function createSessionStorage(pathFromEnv: string | undefined): SessionStorage {
  const dbPath = resolve(pathFromEnv ?? './backend/data/vibetime.sqlite')
  mkdirSync(dirname(dbPath), { recursive: true })

  const db = new Database(dbPath, { create: true, strict: true })

  db.run('PRAGMA journal_mode = WAL;')
  db.run(`
    CREATE TABLE IF NOT EXISTS sessions (
      session_id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      started_at TEXT NOT NULL,
      ended_at TEXT NOT NULL,
      project TEXT NOT NULL DEFAULT '未归类项目',
      agent TEXT NOT NULL DEFAULT 'unknown-agent',
      model TEXT NOT NULL,
      input_tokens INTEGER NOT NULL CHECK (input_tokens >= 0),
      output_tokens INTEGER NOT NULL CHECK (output_tokens >= 0),
      cost_usd REAL NOT NULL CHECK (cost_usd >= 0),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `)
  const tableColumns = db.query('PRAGMA table_info(sessions)').all() as Array<{ name: string }>
  const columnNames = new Set(tableColumns.map((column) => column.name))

  if (!columnNames.has('project')) {
    db.run("ALTER TABLE sessions ADD COLUMN project TEXT NOT NULL DEFAULT '未归类项目'")
  }

  if (!columnNames.has('agent')) {
    db.run("ALTER TABLE sessions ADD COLUMN agent TEXT NOT NULL DEFAULT 'unknown-agent'")
  }

  db.run('CREATE INDEX IF NOT EXISTS idx_sessions_started_at ON sessions (started_at)')
  db.run('CREATE INDEX IF NOT EXISTS idx_sessions_model ON sessions (model)')
  db.run('CREATE INDEX IF NOT EXISTS idx_sessions_project ON sessions (project)')
  db.run('CREATE INDEX IF NOT EXISTS idx_sessions_agent ON sessions (agent)')

  const existsStatement = db.query('SELECT 1 FROM sessions WHERE session_id = ?1 LIMIT 1')
  const upsertStatement = db.query(`
    INSERT INTO sessions (
      session_id,
      title,
      started_at,
      ended_at,
      project,
      agent,
      model,
      input_tokens,
      output_tokens,
      cost_usd,
      created_at,
      updated_at
    ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?11)
    ON CONFLICT(session_id) DO UPDATE SET
      title = excluded.title,
      started_at = excluded.started_at,
      ended_at = excluded.ended_at,
      project = excluded.project,
      agent = excluded.agent,
      model = excluded.model,
      input_tokens = excluded.input_tokens,
      output_tokens = excluded.output_tokens,
      cost_usd = excluded.cost_usd,
      updated_at = excluded.updated_at
  `)
  const listBetweenStatement = db.query(`
    SELECT
      session_id,
      title,
      started_at,
      ended_at,
      project,
      agent,
      model,
      input_tokens,
      output_tokens,
      cost_usd
    FROM sessions
    WHERE started_at >= ?1 AND started_at <= ?2
    ORDER BY started_at ASC
  `)
  const totalCostBetweenStatement = db.query(`
    SELECT COALESCE(SUM(cost_usd), 0) AS total_cost
    FROM sessions
    WHERE started_at >= ?1 AND started_at <= ?2
  `)

  const ingestTransaction = db.transaction((sessions: SessionInput[]): IngestResult => {
    let inserted = 0
    let updated = 0

    for (const session of sessions) {
      const exists = Boolean(existsStatement.get(session.sessionId))
      const nowIso = new Date().toISOString()

      upsertStatement.run(
        session.sessionId,
        session.title,
        session.startedAt,
        session.endedAt,
        session.project,
        session.agent,
        session.model,
        session.inputTokens,
        session.outputTokens,
        session.costUsd,
        nowIso
      )

      if (exists) {
        updated += 1
      } else {
        inserted += 1
      }
    }

    return { inserted, updated }
  })

  return {
    dbPath,
    ingestSessions(sessions) {
      return ingestTransaction(sessions)
    },
    listSessionsBetween(startIso, endIso) {
      const rows = listBetweenStatement.all(startIso, endIso) as Record<string, unknown>[]
      return rows.map(toSessionRow)
    },
    getTotalCostBetween(startIso, endIso) {
      const row = totalCostBetweenStatement.get(startIso, endIso) as { total_cost?: number } | null
      return Number(row?.total_cost ?? 0)
    },
  }
}
