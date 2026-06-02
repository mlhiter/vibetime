import { Link } from '@tanstack/react-router'
import type { CSSProperties } from 'react'

import { defaultDashboardRange } from '../lib/dashboardSearch'
import type { Brand, Goal, NavItem } from '../types/dashboard'

interface SidebarProps {
  brand: Brand
  navItems: NavItem[]
  goal: Goal
}

export function Sidebar({ brand, navItems, goal }: SidebarProps) {
  const progressPercent =
    goal.targetHours > 0 ? Math.round((goal.completedHours / goal.targetHours) * 100) : 0
  const remainHours = Math.max(goal.targetHours - goal.completedHours, 0)

  return (
    <aside className="sidebar surface-l1">
      <div className="brand" data-enter style={{ '--delay': '0ms' } as CSSProperties}>
        <div className="brand-mark" aria-hidden="true">
          <img className="brand-mark-logo" src="/brand/logos/variant-01-chrono-pulse.svg" alt="" />
        </div>
        <div>
          <p className="brand-eyebrow">{brand.eyebrow}</p>
          <h1>{brand.title}</h1>
        </div>
      </div>

      <nav className="nav" aria-label="Primary">
        {navItems.map((item, index) => (
          <Link
            key={item.to}
            to={item.to}
            search={(prev) => ({ range: prev.range ?? defaultDashboardRange })}
            activeOptions={{ exact: true }}
            className="nav-item pressable"
            activeProps={{ className: 'nav-item pressable nav-item-active' }}
            data-enter
            style={{ '--delay': `${80 + index * 40}ms` } as CSSProperties}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <section className="sidebar-meta" data-enter style={{ '--delay': '300ms' } as CSSProperties}>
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
