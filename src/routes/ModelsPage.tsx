import { MetricsGrid } from '../components/MetricsGrid'
import { ModelPanel } from '../components/ModelPanel'
import { Topbar } from '../components/Topbar'
import { useDashboardData } from '../hooks/useDashboardData'
import { useDashboardRange } from '../hooks/useDashboardRange'

export function ModelsPage() {
  const activeRange = useDashboardRange()
  const data = useDashboardData(activeRange)
  const modelMetrics = data.metrics.filter(
    (metric) => metric.label === '今日 Token' || metric.label === '专注会话数'
  )

  return (
    <>
      <Topbar
        modeLabel={data.modeLabel}
        title="模型分析"
        rangeOptions={data.rangeOptions}
        activeRange={activeRange}
      />

      <MetricsGrid metrics={modelMetrics} />

      <section className="model-grid">
        <ModelPanel modelUsage={data.modelUsage} heatLevels={data.heatLevels} />
      </section>
    </>
  )
}
