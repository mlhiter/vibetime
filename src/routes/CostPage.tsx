import type { CSSProperties } from 'react'

import { MetricsGrid } from '../components/MetricsGrid'
import { Topbar } from '../components/Topbar'
import { useDashboardData } from '../hooks/useDashboardData'
import { useDashboardRange } from '../hooks/useDashboardRange'

export function CostPage() {
  const activeRange = useDashboardRange()
  const data = useDashboardData(activeRange)
  const costMetrics = data.metrics.filter(
    (metric) => metric.label === '今日 Token' || metric.label === '估算成本'
  )

  return (
    <>
      <Topbar
        modeLabel={data.modeLabel}
        title="成本追踪"
        rangeOptions={data.rangeOptions}
        activeRange={activeRange}
      />

      <MetricsGrid metrics={costMetrics} />

      <section
        className="panel-block warning"
        data-enter
        style={{ '--delay': '320ms' } as CSSProperties}
      >
        <h3>{data.budget.title}</h3>
        <p>
          {data.budget.message} <strong>{data.budget.value}</strong>
          {data.budget.suffix}
        </p>
      </section>

      <section className="panel-block" data-enter style={{ '--delay': '360ms' } as CSSProperties}>
        <h3>成本摘要</h3>
        <ul className="summary">
          {data.summary.map((row) => (
            <li key={row.label}>
              <span>{row.label}</span>
              <strong>{row.value}</strong>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
