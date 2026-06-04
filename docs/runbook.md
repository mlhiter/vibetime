# Vibetime Runbook

## Install

```bash
bun install
```

## Run Backend

Full local stack:

```bash
bun run dev:all
```

This starts the backend, waits for `/api/v1/healthz`, starts automatic agent
monitoring, and launches the API-backed frontend.

Backend only:

```bash
bun run backend:dev
```

Default backend URL: `http://localhost:8787`.

Health check:

```bash
curl http://localhost:8787/api/v1/healthz
```

## Run Agent Monitor

`bun run dev:all` starts the monitor automatically. Run it manually only for
ingestion debugging:

```bash
bun run cli -- monitor-agents --server http://localhost:8787
```

Useful variants:

```bash
bun run cli -- monitor-agents --server http://localhost:8787 --provider codex
bun run cli -- monitor-agents --server http://localhost:8787 --provider claude-code
bun run cli -- monitor-agents --server http://localhost:8787 --once
bun run cli -- monitor-agents --server http://localhost:8787 --poll-ms 10000
```

Monitor state defaults to `./tmp/agent-monitor-state.json`.

Reset monitor state:

```bash
rm -f ./tmp/agent-monitor-state.json
```

Only reset state when you intentionally want changed sessions to be reconsidered
for sync.

## Run Frontend

Mock data:

```bash
bun run dev
```

Backend data:

```bash
VITE_DATA_SOURCE=api VITE_API_BASE_URL=http://localhost:8787 bun run dev
```

## Generate Demo Data

```bash
bun run cli -- collect --out ./tmp/sessions.ndjson --days 7 --sessions-per-day 3
bun run cli -- sync --file ./tmp/sessions.ndjson --server http://localhost:8787
```

## Reports

```bash
bun run cli -- report --range 7d --server http://localhost:8787
```

## Quality Checks

```bash
bun run lint
bun run typecheck
bun run test
bun run format:check
bun run check
```

## Build

```bash
bun run build
bun run preview
```

## Environment Variables

| Variable                     | Default                          | Purpose                       |
| ---------------------------- | -------------------------------- | ----------------------------- |
| `VIBETIME_BACKEND_PORT`      | `8787`                           | Backend port                  |
| `VIBETIME_DB_PATH`           | `./backend/data/vibetime.sqlite` | SQLite database path          |
| `VIBETIME_WEEKLY_BUDGET_USD` | `20`                             | Weekly budget threshold       |
| `VITE_DATA_SOURCE`           | mock mode                        | Set to `api` for backend data |
| `VITE_API_BASE_URL`          | `http://localhost:8787`          | Backend base URL              |

## Troubleshooting

### Monitor says `Missing required option --server`

`monitor-agents` is a sync command. Pass the backend URL:

```bash
bun run cli -- monitor-agents --server http://localhost:8787
```

### Dashboard shows mock data

Set `VITE_DATA_SOURCE=api` before starting Vite.

### No Claude Code sessions appear in a short window

Run a one-shot debug read with a wider window:

```bash
bun run cli -- import-claude --since all --limit 20 --out ./tmp/claude.ndjson
```

### Codex sessions have zero tokens

Check whether the source rollout file contains `event_msg` entries whose payload
type is `token_count`. Current Codex rollout logs usually expose cumulative
input/output totals there. If token values remain zero, the file likely predates
that event shape or the session ended before usage was emitted.

### Vitest fails on macOS native binding policy

If `rolldown-binding.darwin-arm64.node` is blocked by macOS code signing policy,
re-sign the local dependency:

```bash
codesign --force --sign - node_modules/@rolldown/binding-darwin-arm64/rolldown-binding.darwin-arm64.node
```
