# Service Leadership: compact signals, weekly graph and visible selection

Approved base: `e62a07d51721b21bdf3754fc5ee07ebbcf31c219` (PR #103). PR #104 remains draft on `codex/service-leadership-view-visibility`. PR #103 and its branch are unchanged.

## Product behavior

KPI and service metrics use icon-only signals. A single Planning key at the bottom of the Service Leadership content, after the simulation and sample notes, explains the three distinct shapes: check in a circle (Good), clock (Watch), warning triangle (Needs attention). The key is not duplicated above the primary KPI, graph or table read. Each metric icon has its own accessible label and hover explanation. The key's native disclosure preserves thresholds: the existing 90% planning load limit, the mathematical 100% capacity boundary, and waiting work remaining at horizon end. Quality, good work per hour and cost use no-change sample references, explicitly without approved business targets. No repeated status words appear on the cards or service rows. Non-constraint rows show a quiet dash instead of repeated “Within limit” copy. Actual onboarding and notes-queue constraints remain explicit.

The weeks ahead graph shows three existing synthetic projection series: demand and capacity in hours per week, and waiting work in hours at week end. A common zero-based hours axis avoids a dual-axis comparison. Solid, dashed and dotted strokes distinguish the series beyond color. The horizontal axis labels projected weeks; the scenario and chosen horizon remain visible. The graph explains that lower demand and waiting favor recovery, and capacity must be read against demand. There is no claim of historical telemetry.

The graph responds to scenario, horizon and selected levers. A native week-inspection slider supports keyboard, mouse and touch; its live readout gives exact rounded values. A native disclosure exposes every projected week in a data table. A one-week horizon shows three points without invented connecting trends and disables the inspector. Responsive SVG sizing keeps axis text legible at 390px. There are no animations or chart dependencies.

The selected-service visibility correction is preserved: sticky detail beside the table at 1200px and above; immediate focus/reveal below that; four-second update cue and mobile return focus. The executive question, supply simulation, support round-trip, routes, themes, fixture/auth boundaries and no-write behavior are preserved. KPI figures retain the original horizon calculations; rows/detail show the labeled final projected week when a plan is selected. People counts are labeled Baseline.

## Validation

From `digital-workplace-intelligence`:

```sh
node --test --test-concurrency=1 src/*.test.js
npm run build
JOONTA_LEADERSHIP_URL=http://127.0.0.1:43875/ node scripts/service-leadership-view-visibility.cjs
JOONTA_LEADERSHIP_URL=http://127.0.0.1:43875/ node scripts/service-leadership-walkthrough.cjs
```

From repository root: `git diff --check`.

- 59 unit tests pass. The two new chart tests verify exact source-series correspondence for both scenarios, every horizon, with/without the plan; bounded finite values; the quarter's 1,135-hour baseline backlog, week-11 clearance and single-week handling. Existing signal/reference/model tests remain green.
- Build passes with the inherited large-bundle warning. No separate typecheck script is configured.
- Full browser suites cover 1440×900, 1000×900 and 390×900 in light/dark; the focused suite enables reduced motion. Rendered icon/metric, graph, table and detail states are visually inspected at all sizes/themes.
- Coverage includes every View button, focus/reveal, return focus, repeated selection and cue expiry; icon-only visible content and accessible semantics; exactly one shared key, verified as the final content section after the chart; all graph series, one/four/thirteen-week horizons, normal/release scenarios, plan changes, keyboard slider Home/ArrowRight/End, inspector values, data-table disclosure and row counts, support return, reset, existing controls and Today/report navigation.
- Zero horizontal page overflow, console/runtime errors or write requests. Graphs use only existing weekly simulation outputs; no new scenario data or historical values.
- No live/customer-data workflow, authenticated provider run, production smoke, screen-reader listening audit or Human QA. Neither Portfolio Vercel context applies here. No dependencies, migrations, env changes or deployment commands.

## Review boundary

Draft PR #104 only; no mark-ready, Human QA request, merge, deployment or live activation. Earlier MP4s are superseded. A fresh exact-commit MP4 and playback evidence accompany the development handoff. The integrated browser remains unavailable in this lane; the captain supplies any later durable in-app Human QA surface.
