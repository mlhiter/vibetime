import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'

import {
  collectChangedAgentSessions,
  createEmptyMonitorState,
  importAgentSessions,
  loadMonitorState,
  parseClaudeJsonl,
  parseCodexJsonl,
  parseSinceOption,
  saveMonitorState,
} from './agentImport'

const tempRoots: string[] = []

function createTempRoot(): string {
  const root = mkdtempSync(join(tmpdir(), 'vibetime-agent-import-'))
  tempRoots.push(root)
  return root
}

afterEach(() => {
  for (const root of tempRoots.splice(0)) {
    rmSync(root, { recursive: true, force: true })
  }
})

describe('agent import parsers', () => {
  it('parses Codex session metadata without token usage', () => {
    const session = parseCodexJsonl(
      [
        JSON.stringify({
          type: 'session_meta',
          timestamp: '2026-06-01T10:00:00.000Z',
          payload: {
            id: 'codex-session-1',
            cwd: '/Users/mlhiter/personal-projects/vibetime',
          },
        }),
        JSON.stringify({
          type: 'turn_context',
          timestamp: '2026-06-01T10:15:00.000Z',
          payload: {
            model: 'gpt-5.4-codex',
            cwd: '/Users/mlhiter/personal-projects/vibetime',
          },
        }),
      ].join('\n'),
      '/tmp/rollout.jsonl'
    )

    expect(session).toMatchObject({
      sessionId: 'codex:codex-session-1',
      project: 'vibetime',
      agent: 'codex',
      model: 'gpt-5.4-codex',
      inputTokens: 0,
      outputTokens: 0,
      costUsd: 0,
    })
    expect(session?.startedAt).toBe('2026-06-01T10:00:00.000Z')
    expect(session?.endedAt).toBe('2026-06-01T10:15:00.000Z')
  })

  it('parses Codex cumulative token usage from token_count events', () => {
    const session = parseCodexJsonl(
      [
        JSON.stringify({
          type: 'session_meta',
          timestamp: '2026-06-01T10:00:00.000Z',
          payload: {
            id: 'codex-session-usage',
            cwd: '/Users/mlhiter/personal-projects/vibetime',
          },
        }),
        JSON.stringify({
          type: 'turn_context',
          timestamp: '2026-06-01T10:01:00.000Z',
          payload: {
            model: 'gpt-5.5',
            cwd: '/Users/mlhiter/personal-projects/vibetime',
          },
        }),
        JSON.stringify({
          type: 'event_msg',
          timestamp: '2026-06-01T10:02:00.000Z',
          payload: {
            type: 'token_count',
            info: {
              total_token_usage: {
                input_tokens: 120,
                cached_input_tokens: 60,
                output_tokens: 15,
                reasoning_output_tokens: 5,
                total_tokens: 135,
              },
              last_token_usage: {
                input_tokens: 120,
                output_tokens: 15,
                total_tokens: 135,
              },
            },
          },
        }),
        JSON.stringify({
          type: 'event_msg',
          timestamp: '2026-06-01T10:05:00.000Z',
          payload: {
            type: 'token_count',
            info: {
              total_token_usage: {
                input_tokens: 160,
                cached_input_tokens: 80,
                output_tokens: 20,
                reasoning_output_tokens: 6,
                total_tokens: 180,
              },
              last_token_usage: {
                input_tokens: 40,
                output_tokens: 5,
                total_tokens: 45,
              },
            },
          },
        }),
      ].join('\n'),
      '/tmp/rollout.jsonl'
    )

    expect(session).toMatchObject({
      sessionId: 'codex:codex-session-usage',
      project: 'vibetime',
      agent: 'codex',
      model: 'gpt-5.5',
      inputTokens: 160,
      outputTokens: 20,
      costUsd: 0.00032,
    })
  })

  it('parses Claude Code usage from assistant messages', () => {
    const session = parseClaudeJsonl(
      [
        JSON.stringify({
          type: 'user',
          timestamp: '2026-06-01T10:00:00.000Z',
          sessionId: 'claude-session-1',
          cwd: '/Users/mlhiter/labring/maestro',
          message: { role: 'user', content: 'hello' },
        }),
        JSON.stringify({
          type: 'assistant',
          timestamp: '2026-06-01T10:02:00.000Z',
          sessionId: 'claude-session-1',
          cwd: '/Users/mlhiter/labring/maestro',
          message: {
            role: 'assistant',
            model: 'claude-sonnet-4-5',
            usage: {
              input_tokens: 100,
              cache_creation_input_tokens: 20,
              cache_read_input_tokens: 30,
              output_tokens: 40,
            },
          },
        }),
      ].join('\n'),
      '/tmp/claude.jsonl'
    )

    expect(session).toMatchObject({
      sessionId: 'claude-code:claude-session-1',
      project: 'maestro',
      agent: 'claude-code',
      model: 'claude-sonnet-4-5',
      inputTokens: 150,
      outputTokens: 40,
      costUsd: 0.000368,
    })
  })

  it('imports provider files from a local root with since and limit filters', () => {
    const root = createTempRoot()
    mkdirSync(root, { recursive: true })
    writeFileSync(
      join(root, 'one.jsonl'),
      JSON.stringify({
        type: 'session_meta',
        timestamp: '2026-06-01T10:00:00.000Z',
        payload: {
          id: 'codex-1',
          cwd: '/repo/one',
        },
      })
    )
    writeFileSync(
      join(root, 'two.jsonl'),
      JSON.stringify({
        type: 'session_meta',
        timestamp: '2026-06-02T10:00:00.000Z',
        payload: {
          id: 'codex-2',
          cwd: '/repo/two',
        },
      })
    )

    const sessions = importAgentSessions('codex', {
      root,
      since: new Date('2026-06-02T00:00:00.000Z'),
      limit: 1,
    })

    expect(sessions).toHaveLength(1)
    expect(sessions[0]?.sessionId).toBe('codex:codex-2')
    expect(sessions[0]?.project).toBe('two')
  })

  it('parses relative since options', () => {
    expect(parseSinceOption('all')).toBeUndefined()
    expect(parseSinceOption('7d')).toBeInstanceOf(Date)
    expect(() => parseSinceOption('soon')).toThrow('Option --since')
  })

  it('collects changed sessions once and persists monitor state', () => {
    const root = createTempRoot()
    const statePath = join(root, 'state.json')
    const sessionPath = join(root, 'session.jsonl')
    const firstLine = JSON.stringify({
      type: 'session_meta',
      timestamp: '2026-06-01T10:00:00.000Z',
      payload: {
        id: 'codex-monitor-1',
        cwd: '/repo/watchable',
      },
    })
    writeFileSync(sessionPath, firstLine)

    const state = createEmptyMonitorState()
    const first = collectChangedAgentSessions('codex', state, { root })
    const second = collectChangedAgentSessions('codex', state, { root })

    expect(first).toHaveLength(1)
    expect(second).toHaveLength(0)

    writeFileSync(
      sessionPath,
      `${firstLine}\n${JSON.stringify({
        type: 'turn_context',
        timestamp: '2026-06-01T10:05:00.000Z',
        payload: {
          model: 'gpt-monitor',
          cwd: '/repo/watchable',
        },
      })}`
    )

    const third = collectChangedAgentSessions('codex', state, { root })
    expect(third).toHaveLength(1)
    expect(third[0]?.endedAt).toBe('2026-06-01T10:05:00.000Z')

    saveMonitorState(statePath, state)
    expect(readFileSync(statePath, 'utf8')).toContain('codex-monitor-1')
    expect(loadMonitorState(statePath).syncedSessions['codex:codex-monitor-1']).toBeDefined()
  })
})
