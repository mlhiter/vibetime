# Vibetime References

## Local Source Formats

Codex Desktop:

- Default root: `~/.codex/sessions`
- File type: JSONL
- Stable fields used by Vibetime: `session_meta.payload.id`, `session_meta.payload.cwd`, `turn_context.payload.cwd`, `turn_context.payload.model`, top-level `timestamp`
- Token mapping: latest cumulative `event_msg.payload.info.total_token_usage.input_tokens` and `output_tokens` from `token_count` events map into `inputTokens` and `outputTokens`

Claude Code:

- Default root: `~/.claude/projects`
- File type: JSONL
- Stable fields used by Vibetime: top-level `sessionId`, `cwd`, `timestamp`, `message.model`, `message.usage`
- Token mapping: `input_tokens`, `cache_creation_input_tokens`, and `cache_read_input_tokens` map into `inputTokens`; `output_tokens` maps into `outputTokens`

## Internal Artifacts

- `.workflow/vibetime-agent-monitoring-support/plan.md`
- `.workflow/vibetime-agent-monitoring-support/results/packet-a-discovery.md`
- `.workflow/vibetime-agent-monitoring-support/results/packet-d-verification.md`

These artifacts record the 2026-06-02 implementation workflow for local agent
monitoring.

## Comparable Product Ideas

- Local observability dashboards: compact summaries, time range controls, status-first layouts.
- Developer activity trackers: session history, project grouping, weekly cadence.
- Cost dashboards: budget threshold, model breakdown, and token volume.

## Open Research Questions

- Whether provider pricing should be configured locally or embedded in the app.
- Which additional providers should be supported after Codex and Claude Code.
