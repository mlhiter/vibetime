import type { DashboardData } from '../types/dashboard'

export const dashboardData: DashboardData = {
  brand: {
    eyebrow: 'VIBETIME',
    title: 'Dev Focus',
  },
  navItems: [
    { label: '总览', to: '/' },
    { label: '会话', to: '/sessions' },
    { label: '项目', to: '/projects' },
    { label: 'Agent', to: '/agents' },
    { label: '模型', to: '/models' },
    { label: '成本', to: '/cost' },
    { label: '设置', to: '/settings' },
  ],
  goal: {
    title: '本周目标',
    targetHours: 20,
    completedHours: 13,
  },
  modeLabel: '个人开发者模式',
  title: 'AI 编程活动仪表盘',
  rangeOptions: [
    { label: '今天', value: 'today' },
    { label: '7 天', value: '7d' },
    { label: '30 天', value: '30d' },
  ],
  defaultRange: '30d',
  metrics: [
    {
      label: '今日有效时长',
      value: 4.8,
      hint: '小时',
      format: 'decimal',
    },
    {
      label: '今日 Token',
      value: 186400,
      hint: 'in/out 总量',
      format: 'compact',
    },
    {
      label: '估算成本',
      value: 5.73,
      hint: 'USD',
      format: 'decimal',
    },
    {
      label: '专注会话数',
      value: 14,
      hint: '平均 21 min',
      format: 'integer',
    },
  ],
  timeline: {
    title: '今天的会话时间线',
    subtitle: '高密度区间集中在上午 10:00 与晚间 21:00。',
    sessions: [
      {
        title: '09:42 - 10:26 · Refactor auth adapter',
        detail: '43 min · 29.8K tokens',
        percent: 78,
      },
      {
        title: '14:10 - 14:41 · Build CLI parser',
        detail: '31 min · 21.1K tokens',
        percent: 59,
      },
      {
        title: '20:55 - 21:39 · Dashboard polish',
        detail: '44 min · 36.7K tokens',
        percent: 88,
      },
    ],
  },
  modelUsage: [
    { name: 'gpt-5.4', percent: 49 },
    { name: 'claude-sonnet', percent: 33 },
    { name: 'opencode-local', percent: 18 },
  ],
  projectUsage: [
    { name: 'maestro', sessions: 7, hours: 4.4, tokens: 94200, costUsd: 2.98, percent: 41 },
    { name: 'mspace', sessions: 4, hours: 2.7, tokens: 68500, costUsd: 1.86, percent: 30 },
    { name: 'devbox', sessions: 3, hours: 1.8, tokens: 41400, costUsd: 0.89, percent: 18 },
    { name: 'vibetime', sessions: 2, hours: 1.2, tokens: 25800, costUsd: 0.62, percent: 11 },
  ],
  agentUsage: [
    { name: 'codex', sessions: 8, hours: 5.1, tokens: 112300, costUsd: 3.16, percent: 49 },
    { name: 'claude-code', sessions: 5, hours: 3.2, tokens: 73600, costUsd: 1.82, percent: 32 },
    { name: 'opencode', sessions: 3, hours: 1.8, tokens: 44000, costUsd: 1.37, percent: 19 },
  ],
  heatLevels: [1, 2, 3, 2, 1, 0, 0, 0, 1, 2, 3, 2, 1, 0, 0, 0, 1, 2, 3, 3, 1],
  actions: ['开始新会话', '导出今日报告', '打开 CLI 历史'],
  budget: {
    title: '预算提醒',
    message: '本周预算已使用',
    value: '72%',
    suffix: '，若保持当前节奏将在周五触顶。',
  },
  summary: [
    { label: '最长连续专注', value: '1h 12m' },
    { label: '峰值 token/min', value: '2.4K' },
    { label: '上下文切换', value: '5 次' },
  ],
}
