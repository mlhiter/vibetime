export function Sidebar({ brand, navItems, goal }) {
  const progressPercent = Math.round((goal.completedHours / goal.targetHours) * 100)
  const remainHours = Math.max(goal.targetHours - goal.completedHours, 0)

  return (
    <aside className="sidebar surface-l1">
      <div className="brand" data-enter style={{ '--delay': '0ms' }}>
        <div className="brand-mark" aria-hidden="true"></div>
        <div>
          <p className="brand-eyebrow">{brand.eyebrow}</p>
          <h1>{brand.title}</h1>
        </div>
      </div>

      <nav className="nav" aria-label="Primary">
        {navItems.map((item, index) => (
          <button
            key={item}
            className={`nav-item pressable ${index === 0 ? 'nav-item-active' : ''}`}
            data-enter
            style={{ '--delay': `${80 + index * 40}ms` }}
          >
            {item}
          </button>
        ))}
      </nav>

      <section className="sidebar-meta" data-enter style={{ '--delay': '300ms' }}>
        <h2>{goal.title}</h2>
        <p>有效编码 {goal.targetHours}h</p>
        <div
          className="goal-track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={goal.targetHours}
          aria-valuenow={goal.completedHours}
        >
          <span style={{ width: `${progressPercent}%` }}></span>
        </div>
        <small>
          已完成 {goal.completedHours}h · 还差 {remainHours}h
        </small>
      </section>
    </aside>
  )
}
