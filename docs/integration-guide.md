# Vibetime Integration Guide

## Primary Integration: Automatic Agent Monitoring

Start the backend:

```bash
bun run backend:dev
```

Start the monitor:

```bash
bun run cli -- monitor-agents --server http://localhost:8787
```

The monitor watches local Codex and Claude Code logs, normalizes sessions, and
calls `POST /api/v1/ingest/sessions`.

Use `--provider` to limit monitoring:

```bash
bun run cli -- monitor-agents --server http://localhost:8787 --provider codex
```

Use `--once` for one sync cycle:

```bash
bun run cli -- monitor-agents --server http://localhost:8787 --once
```

## External Session Ingestion

External tools can send sessions directly to the backend.

```bash
curl -X POST http://localhost:8787/api/v1/ingest/sessions \
  -H 'Content-Type: application/json' \
  -d '{
    "sessions": [
      {
        "sessionId": "custom:demo-1",
        "title": "Custom coding session",
        "startedAt": "2026-06-02T08:00:00.000Z",
        "endedAt": "2026-06-02T08:30:00.000Z",
        "project": "vibetime",
        "agent": "custom-agent",
        "model": "custom-model",
        "inputTokens": 1200,
        "outputTokens": 300,
        "costUsd": 0
      }
    ]
  }'
```

Response:

```json
{
  "received": 1,
  "inserted": 1,
  "updated": 0
}
```

`sessionId` is the upsert key. Sending the same `sessionId` updates the existing
row.

## Session Schema

| Field          | Required | Notes                                 |
| -------------- | -------- | ------------------------------------- |
| `sessionId`    | yes      | Non-empty string                      |
| `title`        | yes      | Non-empty string                      |
| `startedAt`    | yes      | Valid ISO timestamp                   |
| `endedAt`      | yes      | Valid ISO timestamp after `startedAt` |
| `project`      | no       | Defaults to `未归类项目`              |
| `agent`        | no       | Defaults to `unknown-agent`           |
| `model`        | yes      | Non-empty string                      |
| `inputTokens`  | yes      | Non-negative number, rounded          |
| `outputTokens` | yes      | Non-negative number, rounded          |
| `costUsd`      | yes      | Non-negative number                   |

## Dashboard API

```bash
curl 'http://localhost:8787/api/v1/dashboard?range=7d'
```

Supported ranges:

- `today`
- `7d`
- `30d`

The response includes:

- `metrics`
- `timeline`
- `modelUsage`
- `projectUsage`
- `agentUsage`
- `heatLevels`
- `budget`
- `summary`

## Debug NDJSON Flow

Generate demo sessions:

```bash
bun run cli -- collect --out ./tmp/sessions.ndjson --days 7 --sessions-per-day 3
```

Read Codex logs once without syncing:

```bash
bun run cli -- import-codex --since 7d --out ./tmp/codex.ndjson
```

Sync a file:

```bash
bun run cli -- sync --file ./tmp/sessions.ndjson --server http://localhost:8787
```
