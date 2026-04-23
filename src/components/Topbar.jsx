export function Topbar({ modeLabel, title, ranges, activeRange }) {
  return (
    <header className="topbar" data-enter style={{ '--delay': '80ms' }}>
      <div>
        <p className="eyebrow">{modeLabel}</p>
        <h2>{title}</h2>
      </div>

      <div className="range-group">
        {ranges.map((range) => (
          <button
            key={range}
            className={`range-btn pressable ${range === activeRange ? 'range-btn-active' : ''}`}
          >
            {range}
          </button>
        ))}
      </div>
    </header>
  )
}
