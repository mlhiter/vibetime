import { ActionPanel } from './components/ActionPanel'
import { MetricsGrid } from './components/MetricsGrid'
import { ModelPanel } from './components/ModelPanel'
import { Sidebar } from './components/Sidebar'
import { TimelinePanel } from './components/TimelinePanel'
import { Topbar } from './components/Topbar'
import { useDashboardData } from './hooks/useDashboardData'
import './styles/dashboard.css'

function App() {
  const data = useDashboardData()

  return (
    <div className="app-shell">
      <Sidebar
        brand={data.brand}
        navItems={data.navItems}
        goal={data.goal}
      />

      <main className="workspace surface-l0">
        <Topbar
          modeLabel={data.modeLabel}
          title={data.title}
          ranges={data.ranges}
          activeRange={data.activeRange}
        />

        <MetricsGrid metrics={data.metrics} />

        <TimelinePanel timeline={data.timeline} />

        <section className="model-grid">
          <ModelPanel modelUsage={data.modelUsage} heatLevels={data.heatLevels} />
        </section>
      </main>

      <ActionPanel
        actions={data.actions}
        budget={data.budget}
        summary={data.summary}
      />
    </div>
  )
}

export default App
