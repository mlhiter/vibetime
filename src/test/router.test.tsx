import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { RouterProvider, createMemoryHistory } from '@tanstack/react-router'
import { afterEach, describe, expect, it } from 'vitest'

import { createAppRouter } from '../router'

afterEach(() => {
  window.history.replaceState(null, 'root', '/')
})

describe('router navigation', () => {
  it('renders overview route by default', async () => {
    const router = createAppRouter({
      history: createMemoryHistory({
        initialEntries: ['/'],
      }),
    })

    render(<RouterProvider router={router} />)

    expect(await screen.findByRole('heading', { name: 'AI 编程活动仪表盘' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '30 天' })).toHaveClass('range-btn-active')
  })

  it('renders models route and reads range from search params', async () => {
    const router = createAppRouter({
      history: createMemoryHistory({
        initialEntries: ['/models?range=7d'],
      }),
    })

    render(<RouterProvider router={router} />)

    expect(await screen.findByRole('heading', { name: '模型分析' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '7 天' })).toHaveClass('range-btn-active')
  })

  it('renders project and agent metric routes', async () => {
    const projectRouter = createAppRouter({
      history: createMemoryHistory({
        initialEntries: ['/projects?range=7d'],
      }),
    })

    const { unmount } = render(<RouterProvider router={projectRouter} />)

    expect(await screen.findByRole('heading', { name: '项目分析' })).toBeInTheDocument()
    expect(screen.getByRole('table', { name: '项目使用量' })).toBeInTheDocument()

    unmount()

    const agentRouter = createAppRouter({
      history: createMemoryHistory({
        initialEntries: ['/agents?range=7d'],
      }),
    })

    render(<RouterProvider router={agentRouter} />)

    expect(await screen.findByRole('heading', { name: 'Agent 分析' })).toBeInTheDocument()
    expect(screen.getByRole('table', { name: 'Agent 使用量' })).toBeInTheDocument()
  })

  it('updates range in search params when selecting a range button', async () => {
    const router = createAppRouter({
      history: createMemoryHistory({
        initialEntries: ['/'],
      }),
    })

    render(<RouterProvider router={router} />)

    fireEvent.click(await screen.findByRole('link', { name: '7 天' }))

    await waitFor(() => {
      expect(router.state.location.search).toEqual({ range: '7d' })
    })
    expect(screen.getByRole('link', { name: '7 天' })).toHaveClass('range-btn-active')
  })

  it('preserves range search params when navigating via sidebar links', async () => {
    const router = createAppRouter({
      history: createMemoryHistory({
        initialEntries: ['/models?range=7d'],
      }),
    })

    render(<RouterProvider router={router} />)

    fireEvent.click(await screen.findByRole('link', { name: '会话' }))

    expect(await screen.findByRole('heading', { name: '会话分析' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '7 天' })).toHaveClass('range-btn-active')
  })
})
