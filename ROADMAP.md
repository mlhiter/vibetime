# Vibetime Roadmap

## Now

- Stabilize automatic agent monitoring for Codex and Claude Code.
- Keep project, agent, model, cost, and session surfaces coherent.
- Document parser limitations and operational commands.

## Next

- Add model pricing rules so `costUsd` is computed from known provider/model rates.
- Add richer Codex parser fixtures for old rollout files and unusual `token_count` variants.
- Add monitor health status to the dashboard settings or action panel.
- Add empty/error states for API-backed dashboards.
- Add provider parser fixtures for larger real-world log variants.

## Later

- Add more local providers such as opencode or Cursor.
- Add export workflows for weekly reports.
- Add budget configuration UI backed by persisted settings.
- Add historical retention controls for SQLite data.
- Add a packaged local launcher that starts backend, monitor, and frontend together.

## Non Goals

- Multi-tenant cloud analytics.
- Remote collection of private local logs.
- Billing-grade accounting before pricing sources are explicit.
