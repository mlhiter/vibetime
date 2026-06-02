import {
  createRootRoute,
  createRoute,
  createRouter,
  type RouterHistory,
} from '@tanstack/react-router'

import { AgentsPage } from './routes/AgentsPage'
import { CostPage } from './routes/CostPage'
import { validateDashboardSearch } from './lib/dashboardSearch'
import { DashboardLayout } from './routes/DashboardLayout'
import { ModelsPage } from './routes/ModelsPage'
import { NotFoundPage } from './routes/NotFoundPage'
import { OverviewPage } from './routes/OverviewPage'
import { ProjectsPage } from './routes/ProjectsPage'
import { SessionsPage } from './routes/SessionsPage'
import { SettingsPage } from './routes/SettingsPage'

const rootRoute = createRootRoute({
  validateSearch: validateDashboardSearch,
  component: DashboardLayout,
  notFoundComponent: NotFoundPage,
})

const overviewRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: OverviewPage,
})

const sessionsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'sessions',
  component: SessionsPage,
})

const projectsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'projects',
  component: ProjectsPage,
})

const agentsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'agents',
  component: AgentsPage,
})

const modelsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'models',
  component: ModelsPage,
})

const costRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'cost',
  component: CostPage,
})

const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'settings',
  component: SettingsPage,
})

const routeTree = rootRoute.addChildren([
  overviewRoute,
  sessionsRoute,
  projectsRoute,
  agentsRoute,
  modelsRoute,
  costRoute,
  settingsRoute,
])

export function createAppRouter(options?: { history?: RouterHistory }) {
  return createRouter({
    routeTree,
    scrollRestoration: true,
    ...(options?.history ? { history: options.history } : {}),
  })
}

export const router = createAppRouter()

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
