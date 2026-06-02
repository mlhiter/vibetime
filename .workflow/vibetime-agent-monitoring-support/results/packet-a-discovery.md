# Packet A: Source Discovery

## Codex

- Source root: `~/.codex/sessions/**/*.jsonl`.
- Stable session id: `session_meta.payload.id`, fallback to file basename.
- Time range: top-level JSONL `timestamp` across events.
- Project: `session_meta.payload.cwd` or `turn_context.payload.cwd`, mapped to the cwd basename.
- Agent label: `codex`.
- Model: `turn_context.payload.model`, fallback to `codex`.
- Tokens: sampled Codex Desktop rollout files did not expose usage fields.
- Monitor behavior: preserve real session duration/count/project, set `inputTokens=0`, `outputTokens=0`, `costUsd=0`.

## Claude Code

- Source root: `~/.claude/projects/**/*.jsonl`.
- Stable session id: top-level `sessionId`, fallback to file basename.
- Time range: top-level `timestamp` on `user` / `assistant` events.
- Project: top-level `cwd`, mapped to cwd basename.
- Agent label: `claude-code`.
- Model: `message.model` from assistant messages, fallback to `claude-code`.
- Tokens: sum assistant `message.usage.input_tokens`, `cache_creation_input_tokens`, and `cache_read_input_tokens` into Vibetime `inputTokens`; sum `output_tokens` into `outputTokens`.
- Cost: not computed yet, set `costUsd=0`.

## Notes

- Message content was not copied into this workflow artifact.
- Both providers need range filtering to avoid importing the entire local history by accident.
