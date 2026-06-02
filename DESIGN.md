# Vibetime Design Guide

## Design Thesis

Vibetime is a quiet, work-focused local dashboard. The interface should feel like
a precise desk instrument: compact, readable, and steady under repeated use.

## Visual Language

- Light operational surface with cool tinted neutrals.
- Restrained accent color, used for active states, bars, and progress.
- Compact app shell with persistent sidebar, central workspace, and right action panel.
- Cards are used for metric units and repeated rows, not as decorative page sections.
- Motion is short and functional: subtle entrance animation and press feedback.

## Typography

- Primary UI stack: `Sora`, then system sans fonts.
- Numeric data uses `JetBrains Mono`, `SFMono-Regular`, Menlo, monospace.
- Headings should be small enough for dashboard density.
- Numbers should use tabular rhythm and avoid oversized hero treatment.

## Color System

The current CSS uses OKLCH tokens:

- `--canvas`: page background
- `--surface-0`, `--surface-1`, `--surface-2`: layered app surfaces
- `--line-soft`: low-contrast borders
- `--text-1`, `--text-2`: primary and secondary text
- `--accent`, `--accent-soft`: action and progress emphasis
- `--warn`: budget warning accent

Keep the palette restrained. Do not turn the dashboard into a single-hue
gradient theme.

## Components

- Sidebar: brand, route navigation, weekly focus target.
- Topbar: mode label, route title, range segmented control.
- Metric cards: label, animated numeric value, hint.
- Timeline panel: latest sessions and focus curve.
- Usage breakdown: project and agent tables with compact bars.
- Model panel: model percentage bars and hourly heat blocks.
- Action panel: quick actions, budget warning, summary.

## Responsive Rules

- Desktop uses three columns: sidebar, workspace, action panel.
- Medium widths move the action panel below the main grid.
- Mobile becomes a single column with horizontal nav and stacked usage rows.
- Usage tables must not introduce horizontal overflow at 375px.

## Interaction Rules

- Range changes preserve route context.
- Sidebar navigation preserves the selected range.
- Press states may scale controls slightly, but layout must not shift.
- Empty data states should be plain and operational.

## Do

- Keep copy specific to the data surface.
- Use compact row layouts for comparisons.
- Prefer bars, tables, and summaries over decorative charts.
- Keep route labels short.

## Do Not

- Add landing-page hero sections.
- Add nested cards.
- Use gradient text.
- Add decorative blobs, orbs, or bokeh backgrounds.
- Hide monitor limitations behind vague wording.
