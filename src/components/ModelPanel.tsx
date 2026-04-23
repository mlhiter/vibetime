import type { CSSProperties } from 'react'

import type { ModelUsageItem } from '../types/dashboard'

function HeatBlock({ level }: { level: number }) {
  return <span className={`lv${level}`}></span>
}

interface ModelPanelProps {
  modelUsage: ModelUsageItem[]
  heatLevels: number[]
}

export function ModelPanel({ modelUsage, heatLevels }: ModelPanelProps) {
  return (
    <>
      <article
        className="models surface-l1"
        data-enter
        style={{ '--delay': '260ms' } as CSSProperties}
      >
        <div className="section-head">
          <h3>模型使用占比</h3>
          <p>过去 7 天</p>
        </div>

        <ul>
          {modelUsage.map((item) => (
            <li key={`${item.name}-group`} className="model-row">
              <div className="model-label">
                <span>{item.name}</span>
                <span>{item.percent}%</span>
              </div>
              <div className="fill" style={{ width: `${item.percent}%` }}></div>
            </li>
          ))}
        </ul>
      </article>

      <article
        className="rhythm surface-l1"
        data-enter
        style={{ '--delay': '320ms' } as CSSProperties}
      >
        <div className="section-head">
          <h3>专注热力</h3>
          <p>本周活跃时段</p>
        </div>
        <div className="heat">
          {heatLevels.map((level, index) => (
            <HeatBlock key={`heat-${index}`} level={level} />
          ))}
        </div>
      </article>
    </>
  )
}
