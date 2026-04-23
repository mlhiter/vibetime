import { Link } from '@tanstack/react-router'
import type { CSSProperties } from 'react'

import type { DashboardRange, RangeOption } from '../types/dashboard'

interface TopbarProps {
  modeLabel: string
  title: string
  rangeOptions: RangeOption[]
  activeRange: DashboardRange
}

export function Topbar({ modeLabel, title, rangeOptions, activeRange }: TopbarProps) {
  return (
    <header className="topbar" data-enter style={{ '--delay': '80ms' } as CSSProperties}>
      <div>
        <p className="eyebrow">{modeLabel}</p>
        <h2>{title}</h2>
      </div>

      <div className="range-group" role="group" aria-label="Date range">
        {rangeOptions.map((range) => (
          <Link
            key={range.value}
            to="."
            search={(prev) => ({ ...prev, range: range.value })}
            className={`range-btn pressable ${range.value === activeRange ? 'range-btn-active' : ''}`}
            aria-current={range.value === activeRange ? 'true' : undefined}
          >
            {range.label}
          </Link>
        ))}
      </div>
    </header>
  )
}
