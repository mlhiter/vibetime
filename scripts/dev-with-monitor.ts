const backend = Bun.spawn({
  cmd: ['bun', '--watch', 'backend/src/index.ts'],
  stdout: 'inherit',
  stderr: 'inherit',
})

async function waitForBackend(): Promise<void> {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch('http://localhost:8787/api/v1/healthz')
      if (response.ok) {
        return
      }
    } catch {
      // Backend is still starting.
    }

    await Bun.sleep(250)
  }

  throw new Error('Backend did not become ready at http://localhost:8787')
}

await waitForBackend()

const monitor = Bun.spawn({
  cmd: [
    'bun',
    'cli/src/index.ts',
    'monitor-agents',
    '--server',
    'http://localhost:8787',
    '--since',
    '30d',
    '--poll-ms',
    '5000',
  ],
  stdout: 'inherit',
  stderr: 'inherit',
})

const frontend = Bun.spawn({
  cmd: ['bun', 'run', 'dev'],
  env: {
    ...process.env,
    VITE_DATA_SOURCE: process.env.VITE_DATA_SOURCE ?? 'api',
    VITE_API_BASE_URL: process.env.VITE_API_BASE_URL ?? 'http://localhost:8787',
  },
  stdout: 'inherit',
  stderr: 'inherit',
})

const children = [backend, monitor, frontend]

let shuttingDown = false

function stopChildren(): void {
  if (shuttingDown) {
    return
  }

  shuttingDown = true
  for (const child of children) {
    child.kill()
  }
}

process.on('SIGINT', () => {
  stopChildren()
  process.exit(130)
})

process.on('SIGTERM', () => {
  stopChildren()
  process.exit(143)
})

await Promise.race(children.map((child) => child.exited))
stopChildren()
