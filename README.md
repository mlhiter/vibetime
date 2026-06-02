# vibetime

![Vibetime logo](public/brand/logos/variant-01-chrono-pulse.svg)

`vibetime` is a local AI coding activity dashboard. It watches common agent logs,
stores normalized sessions, and shows focus time, token volume, cost, project
usage, agent usage, model mix, and hourly rhythm.

The product has three parts:

- Web dashboard: Vite, React 19, TypeScript, TanStack Router
- Backend API: Bun, SQLite
- CLI monitor: Codex and Claude Code log monitoring, NDJSON utilities, reports

## Routes

- `/`: overview
- `/sessions`: session analysis
- `/projects`: project usage
- `/agents`: agent usage
- `/models`: model usage
- `/cost`: cost tracking
- `/settings`: settings placeholders

## Quick Start

Install dependencies:

```bash
bun install
```

Start the backend:

```bash
bun run backend:dev
```

Start automatic local agent monitoring in another terminal:

```bash
bun run cli -- monitor-agents --server http://localhost:8787
```

Start the frontend:

```bash
VITE_DATA_SOURCE=api VITE_API_BASE_URL=http://localhost:8787 bun run dev
```

Open the dashboard at the Vite local URL, usually `http://localhost:5173`.

## Agent Monitoring

`monitor-agents` is the primary ingestion path. It continuously checks local
Codex and Claude Code logs, converts changed sessions into the shared
`SessionInput` contract, and syncs them to the backend. The monitor keeps local
state in `./tmp/agent-monitor-state.json` so the same session is not sent again
unless the source file changes.

```bash
bun run cli -- monitor-agents --server http://localhost:8787
```

Options:

- `--poll-ms 5000`: polling interval in milliseconds
- `--since 7d`: initial monitoring window, supports `7d`, `12h`, `30m`, ISO dates, or `all`
- `--provider codex`: monitor only one provider, supports `codex`, `claude-code`, or `all`
- `--state ./tmp/agent-monitor-state.json`: override the local monitor state file
- `--codex-root <path>`: override the Codex log root
- `--claude-root <path>`: override the Claude Code log root
- `--once`: scan and sync one cycle, useful for smoke tests

Default roots:

- Codex: `~/.codex/sessions/**/*.jsonl`
- Claude Code: `~/.claude/projects/**/*.jsonl`

Known mapping limits:

- Claude Code contributes token data from `message.usage`.
- Codex Desktop rollout logs expose stable timing, cwd, and model context in sampled files, but no stable token or cost field. Codex sessions are recorded with `inputTokens=0`, `outputTokens=0`, and `costUsd=0` until a reliable source appears.

## Backend API

Health check:

```bash
curl http://localhost:8787/api/v1/healthz
```

Ingest sessions:

```bash
curl -X POST http://localhost:8787/api/v1/ingest/sessions \
  -H 'Content-Type: application/json' \
  -d '{"sessions":[]}'
```

Read dashboard data:

```bash
curl 'http://localhost:8787/api/v1/dashboard?range=7d'
```

Supported ranges are `today`, `7d`, and `30d`.

## CLI Utilities

Generate demo data:

```bash
bun run cli -- collect --out ./tmp/sessions.ndjson --days 7 --sessions-per-day 3
```

Sync an NDJSON file:

```bash
bun run cli -- sync --file ./tmp/sessions.ndjson --server http://localhost:8787
```

Print a dashboard report:

```bash
bun run cli -- report --range 7d --server http://localhost:8787
```

One-shot provider reads are available for parser debugging:

```bash
bun run cli -- import-codex --since 7d --out ./tmp/codex.ndjson
bun run cli -- import-claude --since all --limit 20 --out ./tmp/claude.ndjson
```

## Environment

Backend:

- `VIBETIME_BACKEND_PORT`: backend port, default `8787`
- `VIBETIME_DB_PATH`: SQLite path, default `./backend/data/vibetime.sqlite`
- `VIBETIME_WEEKLY_BUDGET_USD`: weekly budget threshold, default `20`

Frontend:

- `VITE_DATA_SOURCE`: use `api` to fetch backend data, otherwise mock data is used
- `VITE_API_BASE_URL`: backend base URL, default `http://localhost:8787`

## Quality Checks

```bash
bun run lint
bun run typecheck
bun run test
bun run format:check
bun run check
```

`bun run check` runs lint, typecheck, and tests.

## More Docs

- [Product context](PRODUCT.md)
- [Design guide](DESIGN.md)
- [Roadmap](ROADMAP.md)
- [Architecture](docs/architecture.md)
- [Integration guide](docs/integration-guide.md)
- [Information architecture](docs/ia.md)
- [Runbook](docs/runbook.md)
- [References](docs/references.md)
