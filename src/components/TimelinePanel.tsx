import type { CSSProperties } from 'react'

import type { Timeline } from '../types/dashboard'

interface TimelinePanelProps {
  timeline: Timeline
}

export function TimelinePanel({ timeline }: TimelinePanelProps) {
  return (
    <section
      className="timeline surface-l1"
      data-enter
      style={{ '--delay': '220ms' } as CSSProperties}
    >
      <div className="section-head">
        <h3>{timeline.title}</h3>
        <p>{timeline.subtitle}</p>
      </div>

      <div className="timeline-plot" aria-hidden="true">
        <svg viewBox="0 0 860 180" preserveAspectRatio="none">
          <path
            className="plot-track"
            d="M0,138 C64,126 104,104 154,95 C207,86 258,76 308,92 C357,108 401,140 454,132 C503,124 548,76 595,78 C651,82 694,148 751,136 C801,124 829,104 860,92"
          />
          <path
            className="plot-line"
            d="M0,138 C64,126 104,104 154,95 C207,86 258,76 308,92 C357,108 401,140 454,132 C503,124 548,76 595,78 C651,82 694,148 751,136 C801,124 829,104 860,92"
          />
        </svg>
      </div>

      <ul className="session-list">
        {timeline.sessions.map((session) => (
          <li key={session.title} className="session-row pressable">
            <div>
              <p>{session.title}</p>
              <small>{session.detail}</small>
            </div>
            <span className="session-bar">
              <span style={{ width: `${session.percent}%` }}></span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
