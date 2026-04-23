import type { CSSProperties } from 'react'

import { useCountUp } from '../hooks/useCountUp'
import type { Metric } from '../types/dashboard'

interface MetricCardProps {
  metric: Metric
  index: number
}

function MetricCard({ metric, index }: MetricCardProps) {
  const value = useCountUp(metric.value, metric.format, {
    delayMs: 320 + index * 70,
    durationMs: 720,
  })

  return (
    <article
      className="metric surface-l2"
      data-enter
      style={{ '--delay': `${120 + index * 50}ms` } as CSSProperties}
    >
      <p>{metric.label}</p>
      <h3>{value}</h3>
      <small>{metric.hint}</small>
    </article>
  )
}

interface MetricsGridProps {
  metrics: Metric[]
}

export function MetricsGrid({ metrics }: MetricsGridProps) {
  return (
    <section className="metrics" aria-label="核心指标">
      {metrics.map((metric, index) => (
        <MetricCard key={metric.label} metric={metric} index={index} />
      ))}
    </section>
  )
}
