# Service Leadership Slice 1 validation

Source: Claude's design brief in PR #102, commit `1257a8f2ef8642aa9160badcc26ec4cf56d85c99`, `digital-workplace-intelligence/docs/service-leadership-design-brief.md`. Implementation base: PR #101, `7da022ede3d389bba6f86d47f24903e9ec1511d2`.

The new `#leadership` workspace follows the brief's table, seven measures, five onboarding changes and week-by-week simulation. It uses invented sample data only. Both workspace states live in the shell, so a matching Support operations drill-down and return keep selections. Desk totals come directly from `evaluate()` before desk staffing or action changes.

Slice 2 filters, trends and data-health columns, and Slice 3 decision records are excluded. The source brief and existing support model are unchanged.

## Validation

Commands from `digital-workplace-intelligence`:

```sh
npm ci
node --test --test-concurrency=1 src/*.test.js
npm run build
JOONTA_LEADERSHIP_URL=http://127.0.0.1:43871/ node scripts/service-leadership-walkthrough.cjs
JOONTA_TODAY_URL=http://127.0.0.1:43871/ node scripts/today-product-walkthrough.cjs
```

From the repository root: `git diff --check`.

- 54 unit tests pass, including all eight acceptance checks and checked-example/cost checks in the ten new model tests.
- Build passes. The existing large-bundle warning remains.
- Leadership browser checks pass at **1440 × 1000, 1000 × 1000 and 390 × 1000**, each in light and dark themes. Captured renders were visually inspected at each width/theme, including the stacked mobile service rows. No horizontal page overflow, browser errors or write requests.
- Keyboard exercises cover both scenarios, every horizon, individual and combined changes, all five service details, evidence disclosures and links, reset, navigation and the matching support drill-down/return. The answer has a polite atomic live region. This is not a screen-reader listening audit.
- Round-trip checks verify leadership selections and Support operations staffing/actions survive; switching to the normal scenario opens Normal week in Support operations.
- Existing Today walkthrough passes at 1280 × 800, 768 × 900 and 390 × 844 (light), plus 390 × 844 (dark). It covers local preparation confirmation, room readiness, transcript, report-handoff and case-plan links, work-pattern switching, blocked closeout, tooltips and no overflow. It reports zero console errors and zero write requests.
- No live workflow, customer-data smoke, authenticated provider run or production deployment was performed. Neither Portfolio Vercel context applies to this repository. No deployment command was run.

## Checked results and brief differences

- Release baseline: 91% overall load, onboarding short by 87 hours per week; 1,135 hours waiting at week 13.
- Support desk: 83% total load with the notes queue at 133%, both visible.
- Borrow + train + automate: waiting clears in week 11; onboarding ends at 79% load, on-site support at 84%; $39,000 one-off cost.
- Four-week first recommendation: borrow one person. Quarter first recommendation: automate account setup.
- The brief prints **716 hours** for training alone. Its exact formula produces **716.90208 hours**, displayed as **717 hours**. The formula is preserved.
- Quality remains fixed for non-desk services as a labeled sample assumption; this slice does not model quality changes caused by the new levers. Cost per user is a monthly equivalent, with one-off commitments spread over the horizon and recurring costs starting in the first helpful week. These assumptions are visible on the page.
- This session exposes no integrated in-app browser (`iab` was absent from inventory; direct selection returned “Browser is not available: iab”). Automated local browser checks and captured renders are available, but no durable in-app review tab or Human-QA approval is claimed.
- `npm audit --json` reports two inherited high-severity findings: `convex` through `ws`, and `ws` memory exhaustion through automatic pong responses. No dependencies or lockfile were changed.

## Screenshots

Default release scenario, quarter horizon, no changes selected:

![Desktop at 1440 pixels, light theme](service-leadership-slice-1/desktop-light.png)

![Phone at 390 pixels, light theme](service-leadership-slice-1/phone-light.png)

Combined plan, quarter horizon, phone in dark theme:

![Phone combined-plan simulation](service-leadership-slice-1/phone-plan-dark.png)

## Integration boundary

This is a development draft targeting `claude/support-operations-dashboard`. PR #101 and PR #102 remain untouched. No merge, ready-for-review transition, provider activation or deployment is authorized. Next gate: captain validation and Claude's review of the implementation against the authored brief. Client-facing Human QA remains for the captain's later handoff with a current in-app build and playable walkthrough.
