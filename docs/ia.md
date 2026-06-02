# Vibetime Information Architecture

## App Shell

The app uses a persistent three-part shell:

- Sidebar: brand, navigation, weekly goal
- Workspace: route-specific analysis
- Action panel: quick actions, budget warning, summary

On smaller screens, the action panel moves below the workspace and the sidebar
navigation becomes horizontal.

## Routes

| Route       | Purpose                                         | Main components                                              |
| ----------- | ----------------------------------------------- | ------------------------------------------------------------ |
| `/`         | Overview of activity, timeline, models, heat    | `OverviewPage`, `MetricsGrid`, `TimelinePanel`, `ModelPanel` |
| `/sessions` | Session-focused metrics and latest session list | `SessionsPage`, `TimelinePanel`                              |
| `/projects` | Project usage comparison                        | `ProjectsPage`, `UsageBreakdown`                             |
| `/agents`   | Agent usage comparison                          | `AgentsPage`, `UsageBreakdown`                               |
| `/models`   | Model token share and active hours              | `ModelsPage`, `ModelPanel`                                   |
| `/cost`     | Token and cost tracking with budget warning     | `CostPage`                                                   |
| `/settings` | Placeholder settings groups                     | `SettingsPage`                                               |

## Shared Route State

Routes share a `range` search parameter:

- `today`
- `7d`
- `30d`

Sidebar navigation preserves the selected range. Invalid ranges fall back to the
dashboard default.

## Data Source Modes

Mock mode:

- Default when `VITE_DATA_SOURCE` is not `api`.
- Uses `src/data/dashboardData.ts`.

API mode:

- Enabled with `VITE_DATA_SOURCE=api`.
- Uses `VITE_API_BASE_URL` or `http://localhost:8787`.
- Caches dashboard snapshots per range in `useDashboardData`.

## Expected Future IA

- Settings should become the place for monitor status, budget threshold, and data source configuration.
- Cost should eventually show pricing provenance when model pricing is implemented.
- Agents can support provider-specific detail pages after provider coverage expands.
