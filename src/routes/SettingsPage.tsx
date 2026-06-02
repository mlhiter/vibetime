import type { CSSProperties } from 'react'

import { Topbar } from '../components/Topbar'
import { useDashboardData } from '../hooks/useDashboardData'
import { useDashboardRange } from '../hooks/useDashboardRange'

export function SettingsPage() {
  const activeRange = useDashboardRange()
  const data = useDashboardData(activeRange)

  return (
    <>
      <Topbar
        modeLabel={data.modeLabel}
        title="设置"
        rangeOptions={data.rangeOptions}
        activeRange={activeRange}
      />

      <section className="panel-block" data-enter style={{ '--delay': '260ms' } as CSSProperties}>
        <h3>通知与预算</h3>
        <p>在这里管理预算预警、日报推送和 CLI 提示频率。</p>
      </section>

      <section className="panel-block" data-enter style={{ '--delay': '320ms' } as CSSProperties}>
        <h3>数据源</h3>
        <p>支持本地 mock 与后端 API 切换，可通过环境变量控制。</p>
      </section>

      <section className="panel-block" data-enter style={{ '--delay': '380ms' } as CSSProperties}>
        <h3>快捷操作</h3>
        {data.actions.map((action) => (
          <button key={action} type="button" className="ghost-btn pressable">
            {action}
          </button>
        ))}
      </section>
    </>
  )
}
