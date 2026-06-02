# Vibetime agent monitoring support

## Goal

Implement automatic local usage monitoring for common coding agents, starting
with Codex and Claude Code, and feed the existing Vibetime session ingest
contract.

## Success Criteria

- CLI can monitor Codex sessions from `~/.codex/sessions/**/*.jsonl`.
- CLI can monitor Claude Code sessions from `~/.claude/projects/**/*.jsonl`.
- Monitored rows include stable `sessionId`, `startedAt`, `endedAt`, `project`, `agent`, `model`, token fields, and zero cost when pricing is unavailable.
- `monitor-agents` is the primary path and syncs automatically with an explicit backend `--server`.
- One-shot `import-*` commands remain debug-only parser reads.
- Existing dashboard aggregation continues to work with monitored agent/project dimensions.
- Tests cover parser behavior without reading or writing real user logs.

## Current Context

- Vibetime already has `SessionInput`, backend ingest, SQLite storage, and dashboard aggregation by `projectUsage` / `agentUsage`.
- Existing CLI has `collect`, `sync`, and `report`.
- Codex local logs exist under `~/.codex/sessions`.
- Claude Code local logs exist under `~/.claude/projects`.
- Codex rollout files expose session metadata, timestamps, cwd, and model context, but no direct token usage in the sampled files.
- Claude Code JSONL assistant messages expose `message.usage`.

## Constraints

- Do not execute database writes during implementation or verification.
- Do not dump sensitive local message content into workflow results.
- Keep parser code deterministic and file-system local.
- Preserve current dirty worktree changes from earlier implementation.

## Risks

- Local agent log formats may drift.
- Codex token/cost data may not be available in current local rollout files.
- Claude Code cache tokens need a pragmatic mapping into Vibetime's current input token field.
- Scanning all historical logs can be large, so commands need range filtering.

## Approval Required

No approval required for local read-only parsing, code edits, tests, or writing project workflow artifacts.
Approval required before running commands that sync monitored sessions into the backend database.

## Work Packets

- Packet A: Discover local Codex and Claude Code log structure, record safe field mapping.
- Packet B: Implement reusable parser/monitor module and CLI commands.
- Packet C: Add parser tests and README examples.
- Packet D: Run verification and workflow completeness checks.

## Integration Policy

Keep parsing in `cli/src/agentImport.ts`; keep `cli/src/index.ts` as command orchestration.
Do not add provider-specific fields to the backend schema until the shared session contract needs them.

## Verification

- `bun run lint`
- `bun run typecheck`
- `bun run test`
- `bun run format:check`
- Parser dry runs to `--out` only, no backend sync.
- Workflow artifact validation.

## Reusable Artifacts

Save parser field mapping and command recipe in workflow results/final report
for future opencode/cursor monitoring work.
