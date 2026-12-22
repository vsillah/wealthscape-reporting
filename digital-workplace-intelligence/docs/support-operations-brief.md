# Support operations: build brief

**Status:** working first version on `claude/support-operations-dashboard`. Sample data only. Not merged.
**For:** Codex, or anyone picking this up. This file and the code it names are all you need.

## What it is for

A support leader opens this page when something goes wrong with Joonta and needs to answer three questions:

1. Which measure is outside its limit, and which queue is causing it?
2. Who should move, and what does that cost the queue they leave?
3. What do we fix, fund or stop?

The page shows how a leader would run support. It is a decision tool, so each number should lead to a choice.

## What exists now

Open `#supportops` ("Support operations" in the navigation, under Operations).

| File | What it holds |
| --- | --- |
| `src/supportOpsModel.js` | Queues, regions, scenarios, limits and the staffing model. No React. |
| `src/views/SupportOps.jsx` | The page. |
| `src/views/SupportOps.css` | Its styles. Every class starts with `so`. |
| `src/supportOpsModel.test.js` | Tests for the model, the route and the sample label. |

Two shared files changed: a label in `src/evidence.js`, and the import, navigation item and view line in `src/DigitalWorkplacePrototype.jsx`.

### Scenarios

| Scenario | What it teaches | Recommended call |
| --- | --- | --- |
| Normal week | Not every week needs action | Hold |
| New release | Demand doubles in one queue after a launch | Move one person, publish a fix guide, remove the root cause |
| Calendar outage | Many people report one problem | Publish a notice and workaround, remove the root cause |
| Short-staffed | The gap lands in one place | Move people and fund one week of cover |
| Assistant misses | Automation rises while service gets worse | Limit the assistant to simple requests |

### Measures

| Measure | Limit | Read it with |
| --- | --- | --- |
| User time lost per issue | 1.5 h or less | Satisfaction |
| Fixed on first contact | 70% or more | Issues that come back |
| Time to resolve | 12 h or less | Issues that come back, and the slowest queue |
| Satisfaction | 85% or more | The region table |
| Cost to serve per user | $32 a month or less | Satisfaction and time lost |
| Issues that come back | 10% or less | Share the assistant closes |

A queue over 90% of capacity is also flagged. All limits are invented and should be set from a real baseline.

## Rules to keep

- Keep the "Sample data" label visible, and keep every figure invented until a pilot is approved.
- Keep employer, client and interview details out of the code, the copy and the pull request. This repository is public.
- Pair each speed or cost measure with a quality measure.
- Each recommended plan must clear every limit without pushing a queue over 90%. A test checks this.
- Use the app's existing colors, icons and components. Add no chart library.
- Never show status by color alone.

## Next work, in order

1. **Review this version.** Check the model's logic, keyboard use, and light and dark themes. Fix what you find on this branch.
2. **Add a trend.** Show the last eight weeks for each measure when it is selected, so a leader can tell a spike from a slow decline. Done when each scenario has a believable eight-week history that ends at its current value.
3. **Record the decision.** Let the leader save the call with an owner and a review date, and list past calls. Keep it in component memory. Done when a saved call shows its before and after numbers.
4. **Let the leader change the scenario.** Add controls for demand and people away. Done when the page still explains which queue breaks and why.

Leave live ticketing, survey or staffing connections out. They need the pilot approval described in `joonta-product-charter.md`.

## Known issue outside this page

In the light theme, page labels (`.crumb`) and the day bar's small label (`.db-n`) are white on a pale background across the app. The shared rule near "Dark hierarchy uses slate for structure" in `src/styles.css` sets `--marker-ink` as their color. This branch corrects the label on this page only. The shared fix belongs in its own pull request.

## Check it

```bash
cd digital-workplace-intelligence
npm ci
node --test src/*.test.js
npm run build
npm run dev   # then open http://localhost:5173/#supportops
```
