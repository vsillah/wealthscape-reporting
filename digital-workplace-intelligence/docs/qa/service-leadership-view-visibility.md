# Service Leadership: planning context and visible selection

Base: approved Slice 1 commit `e62a07d51721b21bdf3754fc5ee07ebbcf31c219` (PR #103). This follow-up leaves that branch and PR unchanged. PR #104 remains draft.

## Result

Service-table View results are immediately visible: a sticky detail panel beside the table at 1200px and above; below that width, immediate reveal and focus on the detail heading. A four-second “Details updated” message, check icon and border make the result perceptible. Back to service table restores focus to the selected row. Repeated selection works; there is no animated movement.

All seven KPI cards and the table's demand/capacity, load and quality metrics show compact text/icon signals. The planning legend explains their basis:

- Coverage uses the existing 90% planning limit: Good through 90%, Watch above 90% through 100%, Needs attention above actual capacity. Demand, capacity and utilization share that coverage interpretation.
- Waiting work needs attention when any remains at the horizon end; zero remaining work is Good.
- Quality, good work per hour and cost compare with the same scenario's no-change sample. “Reference met” and “Watch” describe that comparison, not an approved business target. No new business floor or target is asserted.

Headline and service-row lines/deltas use the existing weekly simulation, labeled “Projected week 1 → N” and “synthetic projection.” They are not historical telemetry. This week shows Single week / no interval. Demand, load, waiting and cost falling, or capacity, quality and good work per hour rising, are favorable directions. All changes should still be read with quality. A good total can hide a bad service or queue; the desk's overloaded notes queue remains explicit.

KPI values retain the original horizon averages/end balance/monthly equivalent. Their trends compare the weekly endpoints. The service table and selected detail show the final projected week when changes are selected, with that state labeled; otherwise they show the baseline. People counts are labeled Baseline. This keeps row values, statuses and load trends on the same plan. The executive baseline question and supply-change simulation remain intact.

No new scenario inputs, historical values, integrations, persistence, routes, business targets or chart libraries. The original simulation and support model calculations are unchanged; new interpretation functions derive context from their outputs.

## Validation

From `digital-workplace-intelligence`:

```sh
node --test --test-concurrency=1 src/*.test.js
npm run build
JOONTA_LEADERSHIP_URL=http://127.0.0.1:43873/ node scripts/service-leadership-view-visibility.cjs
JOONTA_LEADERSHIP_URL=http://127.0.0.1:43873/ node scripts/service-leadership-walkthrough.cjs
```

From repository root: `git diff --check`.

- All 57 unit tests pass. The three added model tests exercise signal boundaries, reference direction, all seven KPI/five-row contexts across both scenarios and every horizon, determinism, single-week handling and the plan's waiting-work/status/trend transitions.
- Build passes with the existing large-bundle warning. No separate typecheck script is configured.
- New browser suite passes at 1440×900, 1000×900 and 390×900, in light/dark with reduced motion. Rendered metric, table and selected-detail screenshots were inspected at all widths/themes.
- Every View button is exercised at each size/theme. Focus/reveal, visible bounds, desktop adjacency, keyboard activation, return focus, repeat selection and update-cue expiry pass.
- Status/trend presence is checked for all seven KPIs and all five service rows in normal/release and four-week/quarter states. The combined quarter plan improves projected onboarding load and clears waiting work; the four-week horizon retains waiting work; one week has no interval. The legend is accessible and the small good-work delta remains nonzero when displayed.
- Selected service and matching Support Operations drill-down/return are preserved. Simulation, scenarios, horizons and reset pass. Zero horizontal overflow, console/runtime errors or write requests.
- The existing Slice 1 browser suite passes at all six width/theme combinations, including its original workflow controls and Today/report navigation.
- No screen-reader listening audit, live/customer-data smoke, provider run or deployment. Neither Portfolio Vercel context applies to this repository. No dependencies, migrations or environment changes.

## Review boundary

Draft PR #104 only, based on PR #103's approved commit. No Human QA request, mark-ready, merge, deployment or live activation. The earlier MP4 for `92ab3b0` is superseded. A refreshed exact-commit walkthrough is required for captain review before any Human QA gate. The integrated browser is unavailable in this development lane; the captain must provide the later durable in-app review surface.
