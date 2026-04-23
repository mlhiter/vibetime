import { Outlet } from '@tanstack/react-router'

import { ActionPanel } from '../components/ActionPanel'
import { Sidebar } from '../components/Sidebar'
import { useDashboardData } from '../hooks/useDashboardData'
import '../styles/dashboard.css'

export function DashboardLayout() {
  const data = useDashboardData()

  return (
    <div className="app-shell">
      <Sidebar brand={data.brand} navItems={data.navItems} goal={data.goal} />

      <main className="workspace surface-l0">
        <Outlet />
      </main>

      <ActionPanel actions={data.actions} budget={data.budget} summary={data.summary} />
    </div>
  )
}
