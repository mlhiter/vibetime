import type { CSSProperties } from 'react'

import type { Budget, SummaryItem } from '../types/dashboard'

interface ActionPanelProps {
  actions: string[]
  budget: Budget
  summary: SummaryItem[]
}

export function ActionPanel({ actions, budget, summary }: ActionPanelProps) {
  return (
    <aside className="action-panel surface-l1">
      <section className="panel-block" data-enter style={{ '--delay': '220ms' } as CSSProperties}>
        <h3>快速操作</h3>
        {actions.map((action) => (
          <button key={action} type="button" className="action-btn pressable">
            {action}
          </button>
        ))}
      </section>

      <section
        className="panel-block warning"
        data-enter
        style={{ '--delay': '280ms' } as CSSProperties}
      >
        <h3>{budget.title}</h3>
        <p>
          {budget.message} <strong>{budget.value}</strong>
          {budget.suffix}
        </p>
        <button type="button" className="ghost-btn pressable" aria-label="Adjust Budget">
          调整阈值
        </button>
      </section>

      <section className="panel-block" data-enter style={{ '--delay': '340ms' } as CSSProperties}>
        <h3>今日摘要</h3>
        <ul className="summary">
          {summary.map((row) => (
            <li key={row.label}>
              <span>{row.label}</span>
              <strong>{row.value}</strong>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  )
}
