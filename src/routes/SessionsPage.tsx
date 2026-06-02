import type { CSSProperties } from 'react'

import { MetricsGrid } from '../components/MetricsGrid'
import { TimelinePanel } from '../components/TimelinePanel'
import { Topbar } from '../components/Topbar'
import { useDashboardData } from '../hooks/useDashboardData'
import { useDashboardRange } from '../hooks/useDashboardRange'

export function SessionsPage() {
  const activeRange = useDashboardRange()
  const data = useDashboardData(activeRange)
  const sessionMetrics = data.metrics.filter(
    (metric) => metric.label === '今日有效时长' || metric.label === '专注会话数'
  )

  return (
    <>
      <Topbar
        modeLabel={data.modeLabel}
        title="会话分析"
        rangeOptions={data.rangeOptions}
        activeRange={activeRange}
      />

      <MetricsGrid metrics={sessionMetrics} />
      <TimelinePanel timeline={data.timeline} />

      <section
        className="panel-block surface-l1"
        data-enter
        style={{ '--delay': '340ms' } as CSSProperties}
      >
        <h3>会话洞察</h3>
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
