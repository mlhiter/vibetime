# Vibetime Product Context

## Definition

Vibetime is a personal AI coding activity dashboard for developers who use more
than one coding agent. It turns local agent session logs into a normalized view
of focus time, token volume, model mix, project usage, agent usage, and budget
pressure.

## Users

- Solo developers who switch between Codex, Claude Code, and other coding agents.
- Tool builders who want a local-first way to inspect agent usage patterns.
- Future AI agents that need a concise project contract before changing code.

## Core Scenarios

- See which projects consumed the most coding-agent attention.
- Compare agent usage across Codex and Claude Code.
- Track token volume and estimated spend over `today`, `7d`, and `30d` windows.
- Keep monitoring running as the normal background-style workflow.
- Export or debug normalized session data as NDJSON when parser behavior needs inspection.

## Product Decisions

- Automatic monitoring is the main ingestion path. One-shot imports exist only for debugging.
- Local-first data wins over remote SaaS integration. Logs are read from local machine paths and stored in local SQLite.
- Sessions are normalized through `SessionInput` before storage or dashboard aggregation.
- Project and agent dimensions are first-class analytics surfaces, not filters hidden inside a settings page.
- Codex token totals come from rollout `token_count` events when present; cost remains an estimate for trend awareness.

## Out of Scope

- Cloud-hosted multi-user analytics.
- Billing-accurate cost computation.
- Editing or deleting raw agent logs.
- Writing database data without an explicit sync or monitor command.
- Productizing settings actions that are still placeholders in the UI.

## Register

Product. The UI is an operational dashboard for repeated scanning and comparison.
It should stay dense, calm, and utilitarian rather than marketing-like.

## Tone

Use concise product language. Favor exact nouns such as session, project, agent,
model, token, budget, and monitor. Avoid vague AI productivity claims.

## Success Signals

- A developer can start backend, monitor agents, and open the API-backed dashboard in under five minutes.
- New agent providers can be added by implementing one parser that emits `SessionInput[]`.
- Documentation makes it clear when commands read local logs, write NDJSON, or sync to SQLite.
