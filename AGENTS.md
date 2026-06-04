# Vibetime Agent Guide

## Project Overview

Vibetime is a local AI coding activity dashboard. It monitors local Codex and
Claude Code logs, normalizes sessions through `shared/sessionContract.ts`, stores
them in SQLite, and renders dashboard pages for sessions, projects, agents,
models, and cost.

## Safety Rules

- Do not execute database write operations unless the user explicitly asks.
- `monitor-agents`, `sync`, and backend ingest write SQLite data. Treat those as
  database writes.
- Parser dry runs with `--out ./tmp/*.ndjson` are safe because `tmp` and
  `*.ndjson` are ignored.
- Do not copy raw agent message content into docs, workflow artifacts, or memory.
- Preserve existing dirty worktree changes. Several current files are part of an
  active uncommitted feature set.

## Main Commands

```bash
bun install
bun run dev:all
```

`dev:all` starts the backend, waits for `/api/v1/healthz`, starts
`monitor-agents`, and launches the frontend in API mode.

Quality:

```bash
bun run lint
bun run typecheck
bun run test
bun run format:check
bun run check
```

## Environment Variables

- `VIBETIME_BACKEND_PORT`: backend port, default `8787`
- `VIBETIME_DB_PATH`: SQLite path, default `./backend/data/vibetime.sqlite`
- `VIBETIME_WEEKLY_BUDGET_USD`: weekly budget threshold, default `20`
- `VITE_DATA_SOURCE`: set to `api` to use backend data
- `VITE_API_BASE_URL`: backend base URL, default `http://localhost:8787`

## Data Contract

All providers emit `SessionInput`:

- `sessionId`
- `title`
- `startedAt`
- `endedAt`
- `project`
- `agent`
- `model`
- `inputTokens`
- `outputTokens`
- `costUsd`

Validation lives in `shared/sessionContract.ts`.

## Backend

- `GET /api/v1/healthz`: backend and DB status
- `POST /api/v1/ingest/sessions`: upsert normalized sessions
- `GET /api/v1/dashboard?range=today|7d|30d`: aggregated dashboard snapshot

SQLite table: `sessions`.

Indexed fields: `started_at`, `model`, `project`, `agent`.

## Frontend Routes

- `/`: overview
- `/sessions`: session analysis
- `/projects`: project usage
- `/agents`: agent usage
- `/models`: model usage
- `/cost`: cost tracking
- `/settings`: settings placeholders

## Agent Monitor

`monitor-agents` watches:

- Codex: `~/.codex/sessions/**/*.jsonl`
- Claude Code: `~/.claude/projects/**/*.jsonl`

Monitor state is stored at `./tmp/agent-monitor-state.json` by default. The
state tracks file metadata and synced session fingerprints to avoid duplicate
syncs.

Codex rollout logs expose cumulative `token_count` events. The parser reads the
latest cumulative input/output totals and derives `costUsd` as an estimate for
dashboard trends. Treat this as directional usage, not billing-grade accounting.

## Documentation Baseline

Keep these files aligned with code changes:

- `README.md`
- `PRODUCT.md`
- `DESIGN.md`
- `ROADMAP.md`
- `AGENTS.md`
- `docs/architecture.md`
- `docs/integration-guide.md`
- `docs/ia.md`
- `docs/references.md`
- `docs/runbook.md`
