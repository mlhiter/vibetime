import { MetricsGrid } from '../components/MetricsGrid'
import { ModelPanel } from '../components/ModelPanel'
import { TimelinePanel } from '../components/TimelinePanel'
import { Topbar } from '../components/Topbar'
import { useDashboardData } from '../hooks/useDashboardData'
import { useDashboardRange } from '../hooks/useDashboardRange'

export function OverviewPage() {
  const activeRange = useDashboardRange()
  const data = useDashboardData(activeRange)

  return (
    <>
      <Topbar
        modeLabel={data.modeLabel}
        title={data.title}
        rangeOptions={data.rangeOptions}
        activeRange={activeRange}
      />

      <MetricsGrid metrics={data.metrics} />
      <TimelinePanel timeline={data.timeline} />

      <section className="model-grid">
        <ModelPanel modelUsage={data.modelUsage} heatLevels={data.heatLevels} />
      </section>
    </>
  )
}
