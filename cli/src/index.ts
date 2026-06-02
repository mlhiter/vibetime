#!/usr/bin/env bun

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

import {
  parseDashboardRange,
  parseNdjsonSessions,
  toNdjson,
  type DashboardSnapshotResponse,
  type SessionInput,
} from '../../shared/sessionContract'
import {
  collectChangedAgentSessions,
  getDefaultAgentRoot,
  importAgentSessions,
  loadMonitorState,
  parseSinceOption,
  saveMonitorState,
  type AgentProvider,
  type ImportOptions,
  type MonitorState,
} from './agentImport'

interface ParsedArgs {
  command: string | undefined
  options: Record<string, string>
}

function parseArgs(argv: string[]): ParsedArgs {
  const [command, ...rest] = argv
  const options: Record<string, string> = {}

  for (let index = 0; index < rest.length; index += 1) {
    const token = rest[index]
    if (!token) {
      continue
    }

    if (!token.startsWith('--')) {
      continue
    }

    const key = token.slice(2)
    const nextValue = rest[index + 1]
    if (!nextValue || nextValue.startsWith('--')) {
      options[key] = 'true'
      continue
    }

    options[key] = nextValue
    index += 1
  }

  return { command, options }
}

function optionOrThrow(options: Record<string, string>, key: string): string {
  const value = options[key]
  if (!value || value === 'true') {
    throw new Error(`Missing required option --${key}`)
  }

  return value
}

function optionAsNumber(options: Record<string, string>, key: string, fallback: number): number {
  const raw = options[key]
  if (!raw) {
    return fallback
  }

  const parsed = Number(raw)
  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error(`Option --${key} must be a positive number`)
  }

  return Math.floor(parsed)
}

function optionAsBoolean(options: Record<string, string>, key: string): boolean {
  return options[key] === 'true'
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolveSleep) => {
    setTimeout(resolveSleep, ms)
  })
}

function pseudoRandom(seed: number): number {
  const raw = Math.sin(seed * 12.9898) * 43758.5453123
  return raw - Math.floor(raw)
}

function generateDemoSessions(
  days: number,
  sessionsPerDay: number,
  models: string[]
): SessionInput[] {
  const now = new Date()
  const sessions: SessionInput[] = []
  const projects = ['maestro', 'mspace', 'devbox', 'vibetime']
  const agents = ['codex', 'claude-code', 'opencode']

  for (let dayOffset = days - 1; dayOffset >= 0; dayOffset -= 1) {
    const day = new Date(now)
    day.setDate(day.getDate() - dayOffset)

    for (let slot = 0; slot < sessionsPerDay; slot += 1) {
      const seed = dayOffset * 100 + slot * 17 + 7
      const baseHours = [9, 14, 21]
      const baseHour = baseHours[slot % baseHours.length] ?? 9

      const start = new Date(day)
      start.setHours(
        baseHour + Math.floor(pseudoRandom(seed + 1) * 2),
        Math.floor(pseudoRandom(seed + 2) * 60),
        0,
        0
      )

      const durationMinutes = 25 + Math.floor(pseudoRandom(seed + 3) * 55)
      const end = new Date(start)
      end.setMinutes(start.getMinutes() + durationMinutes)

      const inputTokens = 6000 + Math.floor(pseudoRandom(seed + 4) * 18000)
      const outputTokens = 1800 + Math.floor(pseudoRandom(seed + 5) * 12000)
      const costUsd = Number((inputTokens * 0.0000016 + outputTokens * 0.0000032).toFixed(4))
      const model = models[(dayOffset + slot) % models.length] ?? 'gpt-5.4'
      const project = projects[(dayOffset + slot * 2) % projects.length] ?? 'vibetime'
      const agent = agents[(dayOffset * 2 + slot) % agents.length] ?? 'codex'
      const dateKey = start.toISOString().slice(0, 10)

      sessions.push({
        sessionId: `${dateKey}-${slot}-${model}`,
        title: `Focus block ${slot + 1}`,
        startedAt: start.toISOString(),
        endedAt: end.toISOString(),
        project,
        agent,
        model,
        inputTokens,
        outputTokens,
        costUsd,
      })
    }
  }

  return sessions.sort(
    (left, right) => new Date(left.startedAt).valueOf() - new Date(right.startedAt).valueOf()
  )
}

function printHelp() {
  console.log(`
Usage:
  vibetime <command> [options]

Commands:
  collect  Generate NDJSON sessions for local bootstrap
  monitor-agents  Watch Codex and Claude Code logs and sync automatically
  sync     Push NDJSON sessions to backend
  report   Fetch range dashboard summary from backend

Debug commands:
  import-codex   Read Codex local session logs once
  import-claude  Read Claude Code local session logs once
  import-agents  Read Codex and Claude Code local session logs once

Examples:
  bun run cli -- collect --out ./tmp/sessions.ndjson --days 7 --sessions-per-day 3
  bun run cli -- monitor-agents --server http://localhost:8787
  bun run cli -- import-codex --since 7d --out ./tmp/codex.ndjson
  bun run cli -- import-claude --since 7d --out ./tmp/claude.ndjson
  bun run cli -- import-agents --since 7d --server http://localhost:8787
  bun run cli -- sync --file ./tmp/sessions.ndjson --server http://localhost:8787
  bun run cli -- report --range 7d --server http://localhost:8787
`)
}

async function runCollect(options: Record<string, string>): Promise<void> {
  const out = optionOrThrow(options, 'out')
  const days = optionAsNumber(options, 'days', 7)
  const sessionsPerDay = optionAsNumber(options, 'sessions-per-day', 3)
  const modelList = (options.models ?? 'gpt-5.4,claude-sonnet,opencode-local')
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)

  if (modelList.length === 0) {
    throw new Error('Option --models must provide at least one model name')
  }

  const sessions = generateDemoSessions(days, sessionsPerDay, modelList)
  const outputPath = resolve(out)
  mkdirSync(dirname(outputPath), { recursive: true })
  writeFileSync(outputPath, `${toNdjson(sessions)}\n`, 'utf8')

  console.log(`Collected ${sessions.length} sessions -> ${outputPath}`)
}

async function syncSessionsToServer(sessions: SessionInput[], server: string): Promise<void> {
  const normalizedServer = server.replace(/\/$/, '')
  const response = await fetch(`${normalizedServer}/api/v1/ingest/sessions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ sessions }),
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`Sync failed (${response.status}): ${text}`)
  }

  const payload = (await response.json()) as {
    received: number
    inserted: number
    updated: number
  }
  console.log(
    `Synced ${payload.received} sessions (inserted ${payload.inserted}, updated ${payload.updated})`
  )
}

function writeSessionsIfRequested(sessions: SessionInput[], out: string | undefined): void {
  if (!out) {
    return
  }

  const outputPath = resolve(out)
  mkdirSync(dirname(outputPath), { recursive: true })
  writeFileSync(outputPath, sessions.length > 0 ? `${toNdjson(sessions)}\n` : '', 'utf8')
  console.log(`Wrote ${sessions.length} sessions -> ${outputPath}`)
}

function printImportSummary(sessions: SessionInput[]): void {
  const byAgent = new Map<string, number>()
  const byProject = new Map<string, number>()
  let inputTokens = 0
  let outputTokens = 0

  for (const session of sessions) {
    byAgent.set(session.agent, (byAgent.get(session.agent) ?? 0) + 1)
    byProject.set(session.project, (byProject.get(session.project) ?? 0) + 1)
    inputTokens += session.inputTokens
    outputTokens += session.outputTokens
  }

  console.log(`Imported ${sessions.length} sessions`)
  console.log(`Tokens: ${inputTokens} input, ${outputTokens} output`)
  console.log(
    `Agents: ${Array.from(byAgent.entries())
      .map(([agent, count]) => `${agent}=${count}`)
      .join(', ')}`
  )
  console.log(
    `Projects: ${Array.from(byProject.entries())
      .sort((left, right) => right[1] - left[1])
      .slice(0, 5)
      .map(([project, count]) => `${project}=${count}`)
      .join(', ')}`
  )
}

function toImportOptions(options: Record<string, string>, provider?: AgentProvider): ImportOptions {
  const root =
    provider === 'codex'
      ? options['codex-root']
      : provider === 'claude-code'
        ? options['claude-root']
        : undefined
  const since = parseSinceOption(options.since ?? '7d')
  const limit = options.limit ? optionAsNumber(options, 'limit', 0) : undefined

  return {
    ...(root ? { root } : {}),
    ...(since ? { since } : {}),
    ...(limit ? { limit } : {}),
  }
}

function cloneMonitorState(state: MonitorState): MonitorState {
  return {
    files: { ...state.files },
    syncedSessions: { ...state.syncedSessions },
  }
}

async function runImportAgents(
  providers: AgentProvider[],
  options: Record<string, string>
): Promise<void> {
  const sessions = providers.flatMap((provider) =>
    importAgentSessions(provider, toImportOptions(options, provider))
  )

  writeSessionsIfRequested(sessions, options.out)
  printImportSummary(sessions)

  if (options.server) {
    await syncSessionsToServer(sessions, options.server)
  } else {
    console.log('No --server provided; skipped backend sync.')
  }
}

function toMonitorProviders(options: Record<string, string>): AgentProvider[] {
  const providerOption = options.provider
  if (!providerOption || providerOption === 'all') {
    return ['codex', 'claude-code']
  }

  if (providerOption === 'codex') {
    return ['codex']
  }

  if (providerOption === 'claude-code' || providerOption === 'claude') {
    return ['claude-code']
  }

  throw new Error('Option --provider must be one of all, codex, claude-code')
}

function toProviderRoot(provider: AgentProvider, options: Record<string, string>): string {
  if (provider === 'codex') {
    return options['codex-root'] ?? getDefaultAgentRoot(provider)
  }

  return options['claude-root'] ?? getDefaultAgentRoot(provider)
}

async function runMonitorAgents(options: Record<string, string>): Promise<void> {
  const server = optionOrThrow(options, 'server')
  const providers = toMonitorProviders(options)
  const pollIntervalMs = optionAsNumber(options, 'poll-ms', 5000)
  const statePath = options.state ?? './tmp/agent-monitor-state.json'
  const since = parseSinceOption(options.since ?? '7d')
  const once = optionAsBoolean(options, 'once')
  let state = loadMonitorState(statePath)

  console.log(
    `Monitoring ${providers.join(', ')} every ${pollIntervalMs}ms; state=${resolve(statePath)}`
  )

  while (true) {
    const nextState = cloneMonitorState(state)
    const sessions = providers.flatMap((provider) =>
      collectChangedAgentSessions(provider, nextState, {
        root: toProviderRoot(provider, options),
        ...(since ? { since } : {}),
      })
    )

    if (sessions.length > 0) {
      await syncSessionsToServer(sessions, server)
      state = nextState
      saveMonitorState(statePath, state)
      printImportSummary(sessions)
    } else {
      state = nextState
      saveMonitorState(statePath, state)
      console.log(`[${new Date().toISOString()}] No changed agent sessions.`)
    }

    if (once) {
      return
    }

    await sleep(pollIntervalMs)
  }
}

async function runSync(options: Record<string, string>): Promise<void> {
  const sourceFile = optionOrThrow(options, 'file')
  const server = (options.server ?? 'http://localhost:8787').replace(/\/$/, '')
  const content = readFileSync(resolve(sourceFile), 'utf8')
  const sessions = parseNdjsonSessions(content)

  await syncSessionsToServer(sessions, server)
}

async function runReport(options: Record<string, string>): Promise<void> {
  const server = (options.server ?? 'http://localhost:8787').replace(/\/$/, '')
  const range = parseDashboardRange(options.range)

  const response = await fetch(`${server}/api/v1/dashboard?range=${encodeURIComponent(range)}`)
  if (!response.ok) {
    const text = await response.text()
    throw new Error(`Report request failed (${response.status}): ${text}`)
  }

  const payload = (await response.json()) as DashboardSnapshotResponse

  console.log(`Range: ${payload.range}`)
  console.log('Metrics:')
  for (const metric of payload.metrics) {
    console.log(`  - ${metric.label}: ${metric.value} (${metric.hint})`)
  }

  console.log('Summary:')
  for (const row of payload.summary) {
    console.log(`  - ${row.label}: ${row.value}`)
  }

  const topProject = payload.projectUsage[0]
  if (topProject) {
    console.log(`Top project: ${topProject.name} (${topProject.percent}%)`)
  }

  const topAgent = payload.agentUsage[0]
  if (topAgent) {
    console.log(`Top agent: ${topAgent.name} (${topAgent.percent}%)`)
  }

  const topModel = payload.modelUsage[0]
  if (topModel) {
    console.log(`Top model: ${topModel.name} (${topModel.percent}%)`)
  }
}

async function main() {
  const { command, options } = parseArgs(Bun.argv.slice(2))

  if (!command || command === 'help' || options.help === 'true') {
    printHelp()
    return
  }

  if (command === 'collect') {
    await runCollect(options)
    return
  }

  if (command === 'monitor-agents') {
    await runMonitorAgents(options)
    return
  }

  if (command === 'import-codex') {
    await runImportAgents(['codex'], options)
    return
  }

  if (command === 'import-claude') {
    await runImportAgents(['claude-code'], options)
    return
  }

  if (command === 'import-agents') {
    await runImportAgents(['codex', 'claude-code'], options)
    return
  }

  if (command === 'sync') {
    await runSync(options)
    return
  }

  if (command === 'report') {
    await runReport(options)
    return
  }

  throw new Error(`Unknown command: ${command}`)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error))
  process.exitCode = 1
})
