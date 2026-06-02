import type { CSSProperties } from 'react'

import { MetricsGrid } from '../components/MetricsGrid'
import { UsageBreakdown } from '../components/UsageBreakdown'
import { Topbar } from '../components/Topbar'
import { useDashboardData } from '../hooks/useDashboardData'
import { useDashboardRange } from '../hooks/useDashboardRange'

export function ProjectsPage() {
  const activeRange = useDashboardRange()
  const data = useDashboardData(activeRange)
  const projectMetrics = data.metrics.filter(
    (metric) => metric.label === '今日有效时长' || metric.label === '估算成本'
  )
  const topProject = data.projectUsage[0]

  return (
    <>
      <Topbar
        modeLabel={data.modeLabel}
        title="项目分析"
        rangeOptions={data.rangeOptions}
        activeRange={activeRange}
      />

      <MetricsGrid metrics={projectMetrics} />

      <UsageBreakdown title="项目使用量" subtitle="按 token 体量排序" items={data.projectUsage} />

      <section
        className="panel-block surface-l1"
        data-enter
        style={{ '--delay': '340ms' } as CSSProperties}
      >
        <h3>项目洞察</h3>
        <p>
          {topProject
            ? `${topProject.name} 是当前区间最高负载项目，占总 token ${topProject.percent}%，累计 ${topProject.hours.toFixed(1)}h。`
            : '当前区间暂无项目数据。'}
        </p>
      </section>
    </>
  )
}
