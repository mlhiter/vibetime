# Orchestration: Vibetime agent monitoring support

## Execution Rules

- Keep the original objective intact.
- Ask for approval before risky, expensive, external, or destructive actions.
- Keep immediate blocking work local.
- Delegate only bounded, disjoint, materially useful packets.
- Integrate packet results before final verification.

## Branching Rules

- If a provider lacks token usage, monitor session duration and count with `inputTokens=0`, `outputTokens=0`, `costUsd=0`, and document that limitation.
- If a file cannot be parsed, skip it rather than failing the whole import unless it is explicitly supplied as a single root.
- If CLI sync is requested in tests, stop: database writes require explicit user approval outside this workflow run.

## Packet Prompts

### Packet A: Source Discovery

Read small samples from Codex and Claude Code local JSONL logs. Do not include message content in outputs. Produce a field mapping and confidence notes.

### Packet B: Parser Implementation

Create reusable monitor/import functions for Codex and Claude Code. Inputs are
local root, since timestamp, and optional limit. Output is `SessionInput[]`.

### Packet C: CLI and Docs

Add `monitor-agents` as the primary command and keep `import-codex`,
`import-claude`, and `import-agents` as debug commands. Update README with safe
examples.

### Packet D: Verification

Run unit tests, typecheck, lint, formatting, and dry-run local imports to NDJSON only.

## Completion Audit

- [x] Source discovery result recorded.
- [x] Parser commands implemented.
- [x] Tests and docs updated.
- [x] Verification passed.
- [x] Final report updated.
