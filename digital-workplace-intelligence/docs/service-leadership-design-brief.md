# Service leadership: design brief

**Status:** proposal for review. No app code changes. Everything here is invented sample data.
**Builds on:** the Support operations page in pull request 101 and [its brief](support-operations-brief.md).

## The question this page answers

A services leader opens it to answer three things, in this order:

1. Can our service supply meet demand over the time I care about?
2. If it can't, which service is the constraint?
3. Which supply change should we make next, and what will it cost?

The leader runs the team that operates products like Joonta. The meeting-to-report workflow stays as it is.

## Is the proposed structure sound?

Yes. Use **Service leadership** as the label and put it above Support operations.

| Navigation | Route | Who it's for | Decision |
| --- | --- | --- | --- |
| Operations > Service leadership | `#leadership` | Head of services | Where to add, move or build supply this quarter |
| Operations > Support operations | `#supportops` | Support desk lead | Who to move and what to fix this week |

Four choices make this work:

- **Support operations covers one service.** It becomes the drill-down for the support desk. The other services open a short detail panel, because they have no queue-level page yet.
- **The desk's numbers come from the existing model.** Service leadership calls `evaluate()` in `supportOpsModel.js` for that row. The two pages can then never disagree.
- **An average must not hide a bad queue.** In the release scenario the desk is at 83% overall while its notes queue is at 133%. The desk row shows both numbers.
- **Coming back keeps your place.** Hold both pages' selections in the app shell, which already tracks where to return with `back`. Today Support operations keeps its own state and loses it when you leave.

## Page layout

```text
Service leadership                                       [Sample data] [Start over]
Horizon: This week | 4 weeks | Quarter    Scenario    Service area    Region

ANSWER   Supply covers demand overall (91%), but onboarding is short by 87 h a week.
         By week 13 that is 1,135 h of waiting work.

Demand | Capacity | Utilization | Right first time | Good work per hour | Waiting work | Cost per user

Service        Demand / capacity      Load   Trend   Quality   Data health   What needs attention
Onboarding     ==============|====    129%   up      94%       Good          Not enough trained people
Integrations   ==========|            88%    up      93%       Partial       Close to its limit
Support desk   ==========|            83%    up      91%       Good          Notes queue at 133%   [Open]
...

WHAT TO CHANGE   for the selected service
[ People ]  [ Tools and automation ]  [ Training ]  [ Product changes ]
each: impact, cost, when it helps, owner, depends on, evidence      [x] include

BEFORE AND AFTER   waiting work by week, with and without the selected changes
```

- The answer is one sentence, written from the model. It names the constraint even when the total looks healthy.
- The comparison is a **table with load bars**, sorted by the size of the shortfall. A color heatmap would hide the numbers and lean on color. Every flag has an icon and words.
- On a phone, each service becomes a stacked row using the existing `.tbl.stack` pattern.

## Measures

Speed and cost never appear without the quality measure they could harm.

| Measure | Definition | Read it with |
| --- | --- | --- |
| Demand | Hours of work arriving, including rework | Waiting work |
| Available capacity | Hours people can spend on service work | Utilization |
| Utilization | Demand divided by capacity. Over 90% is flagged. | Right first time |
| Good work per hour | Items finished and not reopened, divided by capacity hours | Right first time |
| Right first time | Share of items that need no rework | Utilization and cost |
| Waiting work | Hours not yet done, and the week it clears | Utilization |
| Cost per user | Monthly pay and tools, plus one-off costs spread over the horizon | Right first time |

"Good work per hour" leaves out reopened items, so rushing can't raise it.

## Sample data model

Keep it in one new file, `src/serviceLeadershipModel.js`, with no React.

| Record | Fields |
| --- | --- |
| `SERVICES` | id, name, area, owner role, people, weekly items, hours per item, rework rate, share by region, data health |
| `SCENARIOS` | id, name, matching Support operations scenario, demand change by service, people away by service |
| `HORIZONS` | this week (1), 4 weeks (4), quarter (13) |
| `LEVERS` | id, type, service, capacity added, demand removed, first week it helps, weeks to reach full effect, one-off cost, monthly cost, owner role, dependency, evidence |
| `HISTORY` | eight earlier weeks per service, ending at the current value |
| `ASSUMPTIONS` | hours per person, pay rate, users supported, load limit |

The simulation steps through each week:

```text
waiting work = max(0, waiting work last week + demand - capacity)
```

A lever does nothing before its first week, then builds to full effect. This is how the page shows that a good change can still arrive too late.

### Starting services

| Service | Area | People | Normal load | Release scenario |
| --- | --- | --- | --- | --- |
| Support desk | Support | 20 | 67% | 83% |
| On-site room support | Support | 11 | 76% | 76% |
| Onboarding and training | Adoption | 10 | 89% | **129%** |
| Integrations | Platform | 12 | 78% | 88% |
| Report review | Quality | 9 | 81% | 89% |
| **Portfolio** | | **62** | | **91%** |

Inputs behind that table. Load is items × hours × (1 + rework) ÷ (people × 30 hours). The support desk row comes from `evaluate()`.

| Service | Items a week | Hours each | Rework | Release demand |
| --- | --- | --- | --- | --- |
| On-site room support | 60 | 4 | 5% | ×1.00 |
| Onboarding and training | 36 | 7 | 6% | ×1.45 |
| Integrations | 22 | 12 | 7% | ×1.12 |
| Report review | 150 | 1.4 | 4% | ×1.10 |

Scenario demand holds steady for the whole horizon, which keeps the first version easy to check.

### Checked example: onboarding in the release scenario

I ran these numbers in a throwaway model to test that the example holds up.

| Change | Starts helping | Waiting work at week 13 | One-off cost |
| --- | --- | --- | --- |
| None | | 1,135 h | $0 |
| Hire three people | Week 9 | 820 h | $12,000 |
| Borrow one person from on-site support | Week 1 | 823 h | $0 |
| Train users in groups | Week 4 | 716 h | $9,000 |
| Automate account setup | Week 6 | 457 h | $30,000 |
| Improve in-product setup | Week 8 | 709 h | $22,000 |
| **Borrow one, train and automate** | Week 1 | **0 h, cleared in week 11** | $39,000 |

Inputs behind each change. Effect builds evenly from the start week, and demand cuts multiply together.

| Change | Effect at full strength | Weeks to full effect | Monthly cost |
| --- | --- | --- | --- |
| Hire three people | +90 h of capacity a week | 4 | $26,813 |
| Borrow one person | +24 h here, −30 h in on-site support | 1 | $0 |
| Train users in groups | −12% demand | 3 | $0 |
| Automate account setup | −25% demand | 3 | $1,500 |
| Improve in-product setup | −20% demand | 2 | $0 |

The combined plan ends the quarter with onboarding at 79% load. On-site support stays at 84%. Borrowing two people instead of one would push it to 93%, over the limit. Hiring alone helps too late to clear the backlog this quarter.

## Recommendations

Group them as People, Tools and automation, Training, and Product changes. Each one states:

- expected impact, as hours of waiting work removed by the end of the horizon
- one-off and monthly cost
- when it starts to help and when it reaches full effect
- owner role and dependency
- evidence, linked to the row or assumption behind it, and marked as sample

Rank them by waiting work removed within the chosen horizon. The order should change when the horizon changes. A plan that pushes another service over 90% shows a warning naming that service.

## Data health

Show Good, Partial or Missing with an icon, the word and a short reason, such as "Hours are estimated." These labels are samples too, and the page must say so. A service with Missing data shows "Not enough data" and gets no recommendation.

## Decision record

Hold it in component memory: chosen changes, owner role, review date, before and after measures, and status (Proposed, Agreed or Under review). The page says it clears on refresh. Use roles, never people's names.

## Build order

**Slice 1: the answer, end to end.** One page that answers all three questions for one case.

- Route, navigation item and Sample data label
- Normal quarter and release scenarios, with all three horizons
- Answer sentence, seven measures and the five-service table
- The five changes for onboarding, with the before-and-after view
- Open Support operations in the matching scenario, then return with selections kept

**Slice 2: compare and filter.** Service area and region filters, eight-week trends, data health, changes for every service, and two more scenarios: steady growth and people leaving.

**Slice 3: decide.** The decision record and its before-and-after measures.

Until slice 2, leave the unfinished filters and columns off the page.

## Slice 1 acceptance checks

Model tests:

1. The support desk row equals the totals from `evaluate()` for the matching scenario.
2. The same inputs always give the same result.
3. In the normal quarter no service is over 90%. In the release scenario only onboarding is.
4. No change affects a week before its first week.
5. Borrowing a person removes that person's capacity from the service they leave.
6. The combined plan clears waiting work within the quarter and keeps every other service at or under 90%.
7. Changing the horizon from a quarter to 4 weeks changes which change ranks first.
8. The page and model name no employer or client.

Browser checks:

1. A first-time reader can name the constraint and the recommended change without scrolling past the table on a desktop screen.
2. Opening Support operations and returning keeps the horizon, scenario and selected changes.
3. Every control works by keyboard, and changes to the answer are announced.
4. No sideways page scroll at 390, 1000 and 1440 pixels wide, in light and dark themes.
5. The existing test suite and the build pass, and the Today workflow behaves as before.

## Boundaries

- No saved data, outgoing messages, or connections to ticketing, survey, staffing, calendar or product systems.
- No personal, employer, client or live operational data. This repository is public.
- Use the app's existing colors, icons, controls and responsive patterns. Add no chart library.
- Pull request 101 stays a draft and is not merged or deployed as part of this work.

## Decisions for the owner

1. **Are these the right five services?** I chose them to fit Joonta. Recommended: keep them for slice 1.
2. **Who builds slice 1?** Recommended: Codex builds it on a new branch from pull request 101, and Claude reviews the design on that pull request.
