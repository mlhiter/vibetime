import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
  type Stats,
} from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'

import type { SessionInput } from '../../shared/sessionContract'

export type AgentProvider = 'codex' | 'claude-code'

export interface ImportOptions {
  root?: string
  since?: Date
  limit?: number
}

export interface AgentSessionFile {
  path: string
  mtimeMs: number
  size: number
}

export interface MonitorState {
  files: Record<string, AgentSessionFile>
  syncedSessions: Record<string, string>
}

interface CodexSessionAccumulator {
  sessionId: string
  timestamps: string[]
  cwd: string | null
  model: string | null
  inputTokens: number
  outputTokens: number
}

interface ClaudeSessionAccumulator {
  sessionId: string
  timestamps: string[]
  cwd: string | null
  model: string | null
  inputTokens: number
  outputTokens: number
}

export const CODEX_DEFAULT_ROOT = '~/.codex/sessions'
export const CLAUDE_DEFAULT_ROOT = '~/.claude/projects'
const JSONL_EXTENSION = '.jsonl'

export function expandHome(path: string): string {
  if (path === '~') {
    return process.env.HOME ?? path
  }

  if (path.startsWith('~/')) {
    return join(process.env.HOME ?? '', path.slice(2))
  }

  return path
}

function safeJsonParse(line: string): unknown {
  try {
    return JSON.parse(line)
  } catch {
    return null
  }
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : null
}

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null
}

function asNumber(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0
}

function estimateCostUsd(inputTokens: number, outputTokens: number): number {
  return Number((inputTokens * 0.0000016 + outputTokens * 0.0000032).toFixed(6))
}

function normalizeIso(value: unknown): string | null {
  const raw = asString(value)
  if (!raw) {
    return null
  }

  const date = new Date(raw)
  return Number.isNaN(date.valueOf()) ? null : date.toISOString()
}

function toProjectName(cwd: string | null, fallback: string): string {
  if (!cwd) {
    return fallback
  }

  const name = basename(cwd)
  return name.length > 0 ? name : fallback
}

function toTitle(project: string, agent: AgentProvider): string {
  return `${project} · ${agent}`
}

function toSessionWindow(timestamps: string[]): { startedAt: string; endedAt: string } | null {
  if (timestamps.length === 0) {
    return null
  }

  const sorted = timestamps
    .map((timestamp) => new Date(timestamp))
    .filter((date) => !Number.isNaN(date.valueOf()))
    .sort((left, right) => left.valueOf() - right.valueOf())

  const first = sorted[0]
  if (!first) {
    return null
  }

  const last = sorted[sorted.length - 1] ?? first
  const endedAt = last.valueOf() > first.valueOf() ? last : new Date(first.valueOf() + 60 * 1000)

  return {
    startedAt: first.toISOString(),
    endedAt: endedAt.toISOString(),
  }
}

function isAfterSince(timestamps: string[], since: Date | undefined): boolean {
  if (!since) {
    return true
  }

  return timestamps.some((timestamp) => new Date(timestamp).valueOf() >= since.valueOf())
}

function toSessionFingerprint(session: SessionInput): string {
  return [
    session.startedAt,
    session.endedAt,
    session.project,
    session.agent,
    session.model,
    session.inputTokens,
    session.outputTokens,
    session.costUsd,
  ].join('|')
}

function toFileKey(provider: AgentProvider, filePath: string): string {
  return `${provider}:${resolve(filePath)}`
}

export function createEmptyMonitorState(): MonitorState {
  return {
    files: {},
    syncedSessions: {},
  }
}

export function loadMonitorState(path: string): MonitorState {
  const resolvedPath = resolve(expandHome(path))
  if (!existsSync(resolvedPath)) {
    return createEmptyMonitorState()
  }

  try {
    const parsed = JSON.parse(readFileSync(resolvedPath, 'utf8')) as Partial<MonitorState>
    return {
      files: parsed.files && typeof parsed.files === 'object' ? parsed.files : {},
      syncedSessions:
        parsed.syncedSessions && typeof parsed.syncedSessions === 'object'
          ? parsed.syncedSessions
          : {},
    }
  } catch {
    return createEmptyMonitorState()
  }
}

export function saveMonitorState(path: string, state: MonitorState): void {
  const resolvedPath = resolve(expandHome(path))
  mkdirSync(dirname(resolvedPath), { recursive: true })
  writeFileSync(resolvedPath, `${JSON.stringify(state, null, 2)}\n`, 'utf8')
}

export function getDefaultAgentRoot(provider: AgentProvider): string {
  return provider === 'codex' ? CODEX_DEFAULT_ROOT : CLAUDE_DEFAULT_ROOT
}

export function findJsonlFiles(root: string): AgentSessionFile[] {
  const resolvedRoot = resolve(expandHome(root))
  if (!existsSync(resolvedRoot)) {
    return []
  }

  const files: AgentSessionFile[] = []
  const pending = [resolvedRoot]

  while (pending.length > 0) {
    const current = pending.pop()
    if (!current) {
      continue
    }

    let currentStat: Stats
    try {
      currentStat = statSync(current)
    } catch {
      continue
    }

    if (currentStat.isFile()) {
      if (current.endsWith(JSONL_EXTENSION)) {
        files.push({
          path: current,
          mtimeMs: currentStat.mtimeMs,
          size: currentStat.size,
        })
      }
      continue
    }

    if (!currentStat.isDirectory()) {
      continue
    }

    let children: string[]
    try {
      children = readdirSync(current)
    } catch {
      continue
    }

    for (const child of children) {
      pending.push(join(current, child))
    }
  }

  return files.sort((left, right) => left.path.localeCompare(right.path))
}

export function parseSinceOption(value: string | undefined): Date | undefined {
  if (!value || value === 'all') {
    return undefined
  }

  const relativeMatch = value.match(/^(\d+)([dhm])$/)
  if (relativeMatch) {
    const amount = Number(relativeMatch[1])
    const unit = relativeMatch[2]
    const now = Date.now()
    const multiplier = unit === 'd' ? 86400000 : unit === 'h' ? 3600000 : 60000
    return new Date(now - amount * multiplier)
  }

  const parsed = new Date(value)
  if (Number.isNaN(parsed.valueOf())) {
    throw new Error('Option --since must be "all", an ISO date, or a duration like 7d, 12h, 30m')
  }

  return parsed
}

export function parseCodexJsonl(content: string, sourcePath: string): SessionInput | null {
  const fallbackId = basename(sourcePath, JSONL_EXTENSION)
  const accumulator: CodexSessionAccumulator = {
    sessionId: fallbackId,
    timestamps: [],
    cwd: null,
    model: null,
    inputTokens: 0,
    outputTokens: 0,
  }

  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed) {
      continue
    }

    const entry = asRecord(safeJsonParse(trimmed))
    if (!entry) {
      continue
    }

    const timestamp = normalizeIso(entry.timestamp)
    if (timestamp) {
      accumulator.timestamps.push(timestamp)
    }

    const payload = asRecord(entry.payload)
    if (!payload) {
      continue
    }

    if (entry.type === 'session_meta') {
      accumulator.sessionId = asString(payload.id) ?? accumulator.sessionId
      accumulator.cwd = asString(payload.cwd) ?? accumulator.cwd
    }

    if (entry.type === 'turn_context') {
      accumulator.cwd = asString(payload.cwd) ?? accumulator.cwd
      accumulator.model = asString(payload.model) ?? accumulator.model
    }

    if (entry.type === 'event_msg' && payload.type === 'token_count') {
      const info = asRecord(payload.info)
      const totalUsage = asRecord(info?.total_token_usage)
      if (totalUsage) {
        accumulator.inputTokens = Math.max(accumulator.inputTokens, asNumber(totalUsage.input_tokens))
        accumulator.outputTokens = Math.max(accumulator.outputTokens, asNumber(totalUsage.output_tokens))
      }
    }
  }

  const window = toSessionWindow(accumulator.timestamps)
  if (!window) {
    return null
  }

  const project = toProjectName(accumulator.cwd, 'codex-session')
  return {
    sessionId: `codex:${accumulator.sessionId}`,
    title: toTitle(project, 'codex'),
    startedAt: window.startedAt,
    endedAt: window.endedAt,
    project,
    agent: 'codex',
    model: accumulator.model ?? 'codex',
    inputTokens: Math.round(accumulator.inputTokens),
    outputTokens: Math.round(accumulator.outputTokens),
    costUsd: estimateCostUsd(accumulator.inputTokens, accumulator.outputTokens),
  }
}

export function parseClaudeJsonl(content: string, sourcePath: string): SessionInput | null {
  const fallbackId = basename(sourcePath, JSONL_EXTENSION)
  const accumulator: ClaudeSessionAccumulator = {
    sessionId: fallbackId,
    timestamps: [],
    cwd: null,
    model: null,
    inputTokens: 0,
    outputTokens: 0,
  }

  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed) {
      continue
    }

    const entry = asRecord(safeJsonParse(trimmed))
    if (!entry) {
      continue
    }

    const timestamp = normalizeIso(entry.timestamp)
    if (timestamp) {
      accumulator.timestamps.push(timestamp)
    }

    accumulator.sessionId = asString(entry.sessionId) ?? accumulator.sessionId
    accumulator.cwd = asString(entry.cwd) ?? accumulator.cwd

    const message = asRecord(entry.message)
    if (!message) {
      continue
    }

    accumulator.model = asString(message.model) ?? accumulator.model
    const usage = asRecord(message.usage)
    if (!usage) {
      continue
    }

    accumulator.inputTokens +=
      asNumber(usage.input_tokens) +
      asNumber(usage.cache_creation_input_tokens) +
      asNumber(usage.cache_read_input_tokens)
    accumulator.outputTokens += asNumber(usage.output_tokens)
  }

  const window = toSessionWindow(accumulator.timestamps)
  if (!window) {
    return null
  }

  const project = toProjectName(accumulator.cwd, 'claude-session')
  return {
    sessionId: `claude-code:${accumulator.sessionId}`,
    title: toTitle(project, 'claude-code'),
    startedAt: window.startedAt,
    endedAt: window.endedAt,
    project,
    agent: 'claude-code',
    model: accumulator.model ?? 'claude-code',
    inputTokens: Math.round(accumulator.inputTokens),
    outputTokens: Math.round(accumulator.outputTokens),
    costUsd: estimateCostUsd(accumulator.inputTokens, accumulator.outputTokens),
  }
}

export function readSessionFile(filePath: string, provider: AgentProvider): SessionInput | null {
  let content: string
  try {
    content = readFileSync(filePath, 'utf8')
  } catch {
    return null
  }

  return provider === 'codex'
    ? parseCodexJsonl(content, filePath)
    : parseClaudeJsonl(content, filePath)
}

export function importAgentSessions(
  provider: AgentProvider,
  options: ImportOptions = {}
): SessionInput[] {
  const root = options.root ?? (provider === 'codex' ? CODEX_DEFAULT_ROOT : CLAUDE_DEFAULT_ROOT)
  const sessions: SessionInput[] = []

  for (const file of findJsonlFiles(root)) {
    const session = readSessionFile(file.path, provider)
    if (!session || !isAfterSince([session.startedAt, session.endedAt], options.since)) {
      continue
    }

    sessions.push(session)
    if (options.limit && sessions.length >= options.limit) {
      break
    }
  }

  return sessions.sort(
    (left, right) => new Date(left.startedAt).valueOf() - new Date(right.startedAt).valueOf()
  )
}

export function collectChangedAgentSessions(
  provider: AgentProvider,
  state: MonitorState,
  options: ImportOptions = {}
): SessionInput[] {
  const root = options.root ?? getDefaultAgentRoot(provider)
  const sessions: SessionInput[] = []

  for (const file of findJsonlFiles(root)) {
    const fileKey = toFileKey(provider, file.path)
    const previousFile = state.files[fileKey]
    const fileChanged =
      !previousFile || previousFile.mtimeMs !== file.mtimeMs || previousFile.size !== file.size

    if (!fileChanged) {
      continue
    }

    state.files[fileKey] = file

    const session = readSessionFile(file.path, provider)
    if (!session || !isAfterSince([session.startedAt, session.endedAt], options.since)) {
      continue
    }

    const fingerprint = toSessionFingerprint(session)
    if (state.syncedSessions[session.sessionId] === fingerprint) {
      continue
    }

    state.syncedSessions[session.sessionId] = fingerprint
    sessions.push(session)

    if (options.limit && sessions.length >= options.limit) {
      break
    }
  }

  return sessions.sort(
    (left, right) => new Date(left.startedAt).valueOf() - new Date(right.startedAt).valueOf()
  )
}
