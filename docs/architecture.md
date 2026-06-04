# Vibetime Architecture

## System Overview

Vibetime has four layers:

1. Local agent logs from Codex and Claude Code.
2. CLI monitor and parser code in `cli/src/`.
3. Backend API and SQLite storage in `backend/src/`.
4. React dashboard in `src/`.

```mermaid
flowchart LR
  Codex["Codex JSONL logs"] --> Monitor["CLI monitor-agents"]
  Claude["Claude Code JSONL logs"] --> Monitor
  Monitor --> Contract["SessionInput contract"]
  Contract --> API["POST /api/v1/ingest/sessions"]
  API --> DB["SQLite sessions table"]
  DB --> DashboardAPI["GET /api/v1/dashboard"]
  DashboardAPI --> UI["React dashboard"]
```

## Shared Contract

`shared/sessionContract.ts` owns the cross-layer data shape:

| Field          | Meaning                                         |
| -------------- | ----------------------------------------------- |
| `sessionId`    | Stable provider-prefixed id, used for upsert    |
| `title`        | Short display title                             |
| `startedAt`    | ISO start timestamp                             |
| `endedAt`      | ISO end timestamp, must be after start          |
| `project`      | Project name derived from log cwd or fallback   |
| `agent`        | Provider label such as `codex` or `claude-code` |
| `model`        | Model label from source log or fallback         |
| `inputTokens`  | Non-negative integer                            |
| `outputTokens` | Non-negative integer                            |
| `costUsd`      | Non-negative number                             |

The parser validates timestamps, required strings, token counts, and cost before
data reaches storage.

## CLI Monitor

`cli/src/agentImport.ts` contains provider-specific parsing and monitor state.

Provider roots:

- Codex: `~/.codex/sessions`
- Claude Code: `~/.claude/projects`

Monitor state:

- `files`: file path, mtime, and size for change detection
- `syncedSessions`: session id to fingerprint for de-duplication

`cli/src/index.ts` exposes:

- `monitor-agents`: continuous monitoring and sync
- `import-codex`, `import-claude`, `import-agents`: one-shot debug reads
- `collect`: demo data generation
- `sync`: NDJSON file sync
- `report`: terminal dashboard summary

## Backend API

`backend/src/index.ts` serves:

- `GET /api/v1/healthz`
- `POST /api/v1/ingest/sessions`
- `GET /api/v1/dashboard?range=today|7d|30d`

All responses are JSON and CORS-enabled for local frontend development.

## Storage

`backend/src/storage.ts` creates and migrates a SQLite `sessions` table:

| Column          | Notes                             |
| --------------- | --------------------------------- |
| `session_id`    | primary key                       |
| `title`         | required                          |
| `started_at`    | required ISO string               |
| `ended_at`      | required ISO string               |
| `project`       | required, default `未归类项目`    |
| `agent`         | required, default `unknown-agent` |
| `model`         | required                          |
| `input_tokens`  | integer, non-negative             |
| `output_tokens` | integer, non-negative             |
| `cost_usd`      | real, non-negative                |
| `created_at`    | insert timestamp                  |
| `updated_at`    | upsert timestamp                  |

Indexes:

- `idx_sessions_started_at`
- `idx_sessions_model`
- `idx_sessions_project`
- `idx_sessions_agent`

## Dashboard Aggregation

`backend/src/dashboard.ts` builds `DashboardSnapshotResponse`:

- Core metrics: focus hours, token total, estimated cost, session count
- Timeline: latest three sessions
- Model usage: token share by model
- Project usage: sessions, hours, tokens, cost, percent
- Agent usage: sessions, hours, tokens, cost, percent
- Heat levels: hourly focus buckets
- Budget summary: weekly cost against threshold

Ranges:

- `today`
- `7d`
- `30d`

## Frontend

The frontend uses TanStack Router and a dashboard app shell:

- Sidebar navigation
- Central workspace route content
- Right action panel

`src/hooks/useDashboardData.ts` uses mock data by default. With
`VITE_DATA_SOURCE=api`, it fetches `/api/v1/dashboard` and caches snapshots by
range.

Routes:

- `/`
- `/sessions`
- `/projects`
- `/agents`
- `/models`
- `/cost`
- `/settings`

## Known Tradeoffs

- Codex local logs contribute cumulative token totals from `token_count` events when present.
- Cost is estimated from token totals with local coefficients, not provider billing records.
- The settings page has placeholder actions.
- The monitor uses polling instead of file-system watchers for portability.
