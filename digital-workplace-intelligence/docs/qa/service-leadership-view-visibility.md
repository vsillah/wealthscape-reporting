# Service Leadership: visible service selection

Base: approved Slice 1 commit `e62a07d51721b21bdf3754fc5ee07ebbcf31c219` (PR #103). This follow-up leaves that branch and PR unchanged.

Clicking a service-table View button now exposes its result immediately. At 1200 pixels and above, the selected-service card sits beside the table and stays visible while the table scrolls. Below 1200 pixels, selecting a service reveals the card below the table and focuses its heading. A return button focuses the originating row's View control. All sizes show a four-second “Details updated” message with a check icon and a stronger border. Movement is immediate, including with reduced motion enabled. Re-selecting the same service also reveals the detail.

Only the ServiceLeadership component and its scoped styles change product behavior. Service calculations, shell state, support operations, routes, data boundaries and supply levers are unchanged.

## Validation

From `digital-workplace-intelligence`:

```sh
node --test --test-concurrency=1 src/*.test.js
npm run build
JOONTA_LEADERSHIP_URL=http://127.0.0.1:43873/ node scripts/service-leadership-view-visibility.cjs
JOONTA_LEADERSHIP_URL=http://127.0.0.1:43873/ node scripts/service-leadership-walkthrough.cjs
```

From repository root: `git diff --check`.

- All 54 unit tests pass. Build passes; existing large-bundle warning remains. No separate typecheck script is configured.
- The new browser checks pass at 1440×900, 1000×900 and 390×900, in both light and dark themes with reduced motion enabled. Actual rendered screenshots were inspected at all six combinations.
- Every service-table View button was exercised at every size/theme. Checks cover heading focus, visible detail bounds without manual scrolling, adjacent placement at desktop, keyboard activation, return focus, repeated selection, update-message expiry, zero horizontal overflow, zero console/runtime errors and zero write requests.
- Matching Support operations drill-down/return, selected-service persistence, combined supply simulation, scenario/horizon controls and reset pass.
- The existing full Slice 1 browser walkthrough also passes in all six width/theme combinations, covering the original workflow controls and Today/report navigation.
- Product behavior uses no animation, so reduced-motion users receive the same immediate focus/reveal. A screen-reader listening audit was not performed.
- No live/customer-data smoke, provider integration, deployment or Human QA approval. No dependencies, migrations or environment changes. Neither Portfolio Vercel context applies to this repository.

## Review boundary

Draft PR only, based on `codex/service-leadership-slice-1`. No modification of PR #103 or its approved commit, no mark-ready, merge, deployment, Human QA request or activation of live integrations. Captain review is the next gate. The development lane's integrated browser remains unavailable; recorded browser proof does not replace the captain's later durable in-app review surface.
