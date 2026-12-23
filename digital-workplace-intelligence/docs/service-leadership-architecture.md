# Service leadership: page architecture

This replaces the page layout in the design brief (pull request 102). The five services, the scenarios, the horizons and the weekly model are unchanged. Every figure is invented sample data.

## What was wrong with the first layout

The first build stacked seven sections of equal weight. A leader ticked a change near the bottom, then scrolled to see what it did. The chosen service opened below the table, out of sight. "Before" and "after" had separate sections, so the page told the story twice.

## The structure

Three levels, each one step closer to the work:

| Level | Where | Question |
| --- | --- | --- |
| Portfolio | Top of `#leadership` | Can supply meet demand, and what should we do? |
| Service | Lower half of `#leadership` | Which service can't keep up, when, and what would fix it? |
| Queue | `#supportops` | Who should move this week? |

Two things apply to the whole page: the **context** (scenario and horizon) and **your plan** (the changes that are ticked). Every number, bar and line reads from both.

```text
Service leadership                                  [Sample data] [Start over]
What's happening: Normal quarter | New release     Looking ahead: Week | 4 weeks | Quarter

THE ANSWER    one sentence                          Suggested plan  [Try this plan]
Can supply meet demand?  (4)      Is the work good?  (2)      What does it cost?  (1)

SERVICES (choose one)             THE CHOSEN SERVICE
name, status, load, quality       weeks ahead: demand and capacity, then waiting work
planning key                      what would fix it, or the desk's queues
```

## Where each part went, and why

| Part | Decision |
| --- | --- |
| Scenario controls | Above everything, because they change everything. |
| Executive measures | Inside the answer, grouped under three questions. Quality and cost sit beside speed, so a gain in one can't hide a loss in another. |
| Demand and capacity table | A list on the left that drives the panel on the right. It shows the plan's effect, with a mark for where each load started. The order stays fixed while changes are tested. |
| Weeks ahead | The first thing in the chosen service. Two panels share the weeks, because hours a week and hours waiting are different measures. Shading marks the shortfall, and dotted lines mark when each change starts. |
| Supply changes | Directly under the chart they move. Each shows its timing, effect and cost in one row. |
| Before and after | No longer a section. The dashed line, the load marks and the "was" figures show it in place. |
| Support operations | Reached from the support desk's panel, which previews its five queues. Returning keeps the service, the scenario, the horizon and the plan. |
| Planning key | At the foot of the service list, beside the symbols it explains. The "before your changes" mark appears in it only when there is a plan. Each measure explains itself in a tooltip. |

## The suggested plan

The page used to suggest the best single change, which still left 457 hours waiting. `suggestPlan()` checks all 32 mixes of the five changes. It picks the least waiting work, then the lowest cost, and skips any mix that puts another service over 90%.

| Horizon | Suggested plan | Result |
| --- | --- | --- |
| This week | Borrow one person | 63 h waiting |
| 4 weeks | Borrow and train | 238 h waiting |
| Quarter | Borrow, train and automate | Clears in week 11 |

## Limits

- The weeks ahead are a projection. There is no history behind them, and the page says so.
- Only onboarding has supply changes. The other services say this plainly.
- Each service's quality rate is held steady, so the page can't show a plan harming quality.
- Filters by service area and region, data health and the decision record are still to come.

## Boundaries kept

No change to routes, the app shell, the meeting-to-report workflow, sign-in or fixtures. Nothing is stored or sent. No new dependencies.
