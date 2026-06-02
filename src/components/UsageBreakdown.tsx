import type { CSSProperties } from 'react'

import type { DimensionUsageItem } from '../types/dashboard'

const compactFormatter = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

interface UsageBreakdownProps {
  title: string
  subtitle: string
  items: DimensionUsageItem[]
  delayMs?: number
}

export function UsageBreakdown({ title, subtitle, items, delayMs = 260 }: UsageBreakdownProps) {
  return (
    <section
      className="usage-breakdown surface-l1"
      data-enter
      style={{ '--delay': `${delayMs}ms` } as CSSProperties}
    >
      <div className="section-head">
        <h3>{title}</h3>
        <p>{subtitle}</p>
      </div>

      <div className="usage-table" role="table" aria-label={title}>
        <div className="usage-header" role="row">
          <span role="columnheader">名称</span>
          <span role="columnheader">会话</span>
          <span role="columnheader">时长</span>
          <span role="columnheader">Token</span>
          <span role="columnheader">成本</span>
        </div>

        {items.map((item) => (
          <div className="usage-row" role="row" key={item.name}>
            <div className="usage-name" role="cell">
              <strong>{item.name}</strong>
              <span className="usage-bar" aria-label={`${item.percent}%`}>
                <span style={{ width: `${item.percent}%` }}></span>
              </span>
            </div>
            <span role="cell">{item.sessions}</span>
            <span role="cell">{item.hours.toFixed(1)}h</span>
            <span role="cell">{compactFormatter.format(item.tokens)}</span>
            <span role="cell">${item.costUsd.toFixed(2)}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
