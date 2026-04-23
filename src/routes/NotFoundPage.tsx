import { Link } from '@tanstack/react-router'
import type { CSSProperties } from 'react'

import { defaultDashboardRange } from '../lib/dashboardSearch'

export function NotFoundPage() {
  return (
    <section
      className="panel-block warning"
      data-enter
      style={{ '--delay': '200ms' } as CSSProperties}
    >
      <h3>页面不存在</h3>
      <p>你访问的页面未找到，返回总览继续查看仪表盘数据。</p>
      <Link
        to="/"
        search={(prev) => ({ range: prev.range ?? defaultDashboardRange })}
        className="ghost-btn pressable"
        activeOptions={{ exact: true }}
      >
        返回总览
      </Link>
    </section>
  )
}
