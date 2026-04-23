export function ActionPanel({ actions, budget, summary }) {
  return (
    <aside className="action-panel surface-l1">
      <section className="panel-block" data-enter style={{ '--delay': '220ms' }}>
        <h3>快速操作</h3>
        {actions.map((action) => (
          <button key={action} className="action-btn pressable">
            {action}
          </button>
        ))}
      </section>

      <section className="panel-block warning" data-enter style={{ '--delay': '280ms' }}>
        <h3>{budget.title}</h3>
        <p>
          {budget.message} <strong>{budget.value}</strong>
          {budget.suffix}
        </p>
        <button className="ghost-btn pressable" aria-label="Adjust Budget">
          调整阈值
        </button>
      </section>

      <section className="panel-block" data-enter style={{ '--delay': '340ms' }}>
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
