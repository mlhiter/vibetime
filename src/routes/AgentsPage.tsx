import type { CSSProperties } from 'react'

import { MetricsGrid } from '../components/MetricsGrid'
import { UsageBreakdown } from '../components/UsageBreakdown'
import { Topbar } from '../components/Topbar'
import { useDashboardData } from '../hooks/useDashboardData'
import { useDashboardRange } from '../hooks/useDashboardRange'

export function AgentsPage() {
  const activeRange = useDashboardRange()
  const data = useDashboardData(activeRange)
  const agentMetrics = data.metrics.filter(
    (metric) => metric.label === '今日 Token' || metric.label === '专注会话数'
  )
  const topAgent = data.agentUsage[0]

  return (
    <>
      <Topbar
        modeLabel={data.modeLabel}
        title="Agent 分析"
        rangeOptions={data.rangeOptions}
        activeRange={activeRange}
      />

      <MetricsGrid metrics={agentMetrics} />

      <UsageBreakdown title="Agent 使用量" subtitle="按 token 体量排序" items={data.agentUsage} />

      <section
        className="panel-block surface-l1"
        data-enter
        style={{ '--delay': '340ms' } as CSSProperties}
      >
        <h3>Agent 洞察</h3>
        <p>
          {topAgent
            ? `${topAgent.name} 是当前区间最高频 agent，占总 token ${topAgent.percent}%，累计 ${topAgent.sessions} 次会话。`
            : '当前区间暂无 agent 数据。'}
        </p>
      </section>
    </>
  )
}
