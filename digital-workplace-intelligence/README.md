# Joonta — Digital Workplace prototype

This README records the original BCG work-sample prototype and its implementation. Joonta's independent AmaduTown product direction is defined in [the product charter](docs/joonta-product-charter.md); [the copy and provenance inventory](docs/joonta-copy-provenance-boundary.md) identifies BCG-specific material for a separate case-study surface. The deployed interface has not yet completed that separation.

An outside-in working prototype for BCG's Digital Workplace portfolio: a decision
brief, a BCGer's workday, four working tools, an outcome ranking, a wave planner, a
portfolio scorecard and an evidence review workspace. Prepared by Vambah Sillah as a
job-application exhibit for the Global IT Executive Director, Digital Workplace
Solutions role.

It reuses the **method, data contract and workspace framework** of this repo's
`value-stack-discovery` toolkit and reference prototypes. It carries **no content
from the other prototypes in this repo**: every claim, outcome, group, investment and
tool record is new.

## The day hub

The app opens on **Today** (`#today`), the orchestration layer over every other
workspace.

- **Cockpit.** Today's objective, the next best action, the largest open friction and
  what is ready to hand off, for the group in context.
- **Day spine.** Plan, Find, Set up, Check, Do, Track, Fix, Close out. Each step opens
  an existing workspace with the group's task already selected, and completes from
  what happens there (a check finishes, a tool is reused, first tasks are confirmed).
- **Journeys.** `src/journey.js` gives each of the five sample groups its own
  objective, priority outcomes, recommended path through the spine, friction sequence,
  tool presets and wave implication. Steps outside a group's path stay available and
  are marked "Not on path".
- **Context bar.** Every workspace other than Today shows the active group, the step
  it belongs to, what completes it, a return to Today and the next step. Evidence
  opened from a workspace shows a "Back to" link to where it came from.
- **Day state.** One record per group holds confirmed steps, tool state and whether
  the day is closed, so tool state survives navigation and group switches. Closing the
  day lists what was handed off and can add the day's investments to the shared plan.
- **Data and evidence health.** `FEEDS` in `src/journey.js` lists what a live version
  would read (agent catalog, room telemetry, case knowledge base, service desk, run
  cost, outcome scores, public sources) and what the prototype uses in its place, with
  status, confidence, freshness, limitation and next step. Each tool repeats its own
  row. Room readiness includes a sample error state (Chicago 9A returns no data).

Nothing reads a BCG system. Tool behavior is scripted sample data and is labeled so.

## Joonta first-load intro

The accepted Higgsfield Joonta reveal plays once per browser profile before the fixture or opt-in Convex Auth view appears. It ends after one 4.24-second animation cycle, after a 5.5-second maximum, or when **Skip intro** is pressed. A short blur/fade handoff leads into the site. Reduced-motion visitors see the static lockup briefly and a direct handoff; a video failure also falls back to the lockup. After the intro, the existing Convex Auth loading animation remains available for genuine auth startup waits.

For visual QA, append `?meethubIntro=replay` to the URL to replay the intro without clearing browser storage. The normal route uses the versioned `meethub:first-load-intro:v1` localStorage key and skips the intro on later visits.

## First-run welcome and walkthrough preview

After the existing intro, a first-time fixture visitor on Today sees a short welcome inside the Joonta shell. It explains the meeting-to-next-meeting thread, lets the visitor choose one of the existing synthetic work patterns, and enters the sample day. **Explore the workflow** reveals five linked stages. **Skip welcome** and **Start with a sample day** both save only the versioned `joonta:welcome:v1` completion flag in localStorage. Deep links open directly; returning visitors can reopen welcome from the navigation drawer or with `?welcome=1`.

**Request a walkthrough** is reachable from welcome and the navigation drawer. The form borrows the review-only behavior of Trumpet Trainer's pilot-recruitment prototype: field validation, explicit future-contact consent, and an on-page summary. Its draft lives only in React component memory. There is no form action, endpoint, fetch, mail, database call, analytics event, or lead persistence. The review screen says nothing was sent. Closing, discarding, or refreshing clears the draft. A future lead integration needs a separately reviewed server endpoint, consent record, retention policy, abuse controls, and confirmation UX before enabling submission.

## Product roadmap (Research & frameworks)

Section 10 of the research packet, between Resolution strategy and Governance. The
route stays `#research`.

- **Data.** `src/researchRoadmap.js`: three horizons (Now, Next, Later), each ending
  at an existing decision gate (G1, G2, G3), and nine items. An item names the
  hypothesis or research finding it answers, its outcomes, the prototype surface that
  responds, the evidence needed and whether it is blocked on internal data. Outcome
  text, hypothesis text, tests and gate decisions are read from the existing data, so
  the roadmap adds no new claims.
- **Board.** One column per horizon with a sequence line, compact item cards (icon,
  id, title, trace line, status) and the exit gate. Filters: all, the hypothesis
  selected elsewhere on the page, blocked.
- **Inspector.** The selected item's trace chain (painpoint or finding, intended
  outcome, prototype response, evidence gate, status), each field with its provenance
  label, and actions.
- **Traceability.** Opening a prototype surface, the gates, open questions or a claim
  shows "Back to Research & frameworks" and returns to the same roadmap item. Jumping
  to another research section shows a "Back to roadmap" control.
- **Boundaries.** A proposed sequence with no delivery dates. Every response runs on a
  synthetic fixture; no item is marked validated.

Check: `node scripts/roadmap-walkthrough.cjs` (same setup as the hub walkthrough).

## Scan-first visual language

Priority, progress, friction, confidence, evidence health and next action read from
one vocabulary, defined in `src/ui.jsx`.

- **Status vocabulary (`SEM`).** Next, Open, Done, Waiting, Not on path, Priority,
  Ready to hand off, Sourced, Needs validation, Hypothesis, Estimate, Sample, Blocked.
  Each is an icon, a tone and a label. `Status` always shows the label next to the
  icon, so meaning never rests on color or on an icon alone.
- **Icons (`Icon`).** One hand-drawn stroke set, including a stage icon for each
  spine step. No icon library. Icons are `aria-hidden`; the text carries the meaning.
- **Tooltips (`Tip`, `Info`, `Sig`).** A real button with an `aria-label`. The popup
  opens on hover, keyboard focus and tap or click, closes on Escape, blur or scroll,
  and is positioned inside the viewport. Icon-only signals (`Sig`) are used only for
  provenance marks that are also spelled out in the Key and the claim ledger.
- **Confidence (`Conf`).** Three bars plus the word.
- **Minutes (`Mins`).** Before and after as one signal.
- **Disclosure (`More`, `<details>`).** Secondary explanation sits behind a labeled
  disclosure: how a tool works, why a wave position, a feed's limitation, a reason's
  supporting signals.
- **Key.** The top bar's Key lists every status with its meaning.

What stays visible: the decision question, recommendation, ask and next gate; the
objective and next action; every measure; every source link with its date and scope;
each blocked question and each feed's next step.

## Workspace framework

- **Persistent shell.** Left workflow navigation with stages (Decide, Understand, Act,
  Plan, Review), L1 items and L2 items under Tools and Evidence. On screens under
  900px the navigation becomes a drawer.
- **One active context.** The top bar holds the selected BCGer group and the shared
  investment plan. Every workspace reads the same two values.
- **One workspace surface per view.** Header (stage, title, actions), grouped metric
  strip, filter bar, then the working content at full width.
- **Evidence architecture.** `src/evidence.js` builds a claim ledger from `data.js`:
  each claim has an id, type, status, confidence, scope, date, source and the
  workspaces that use it. Claim ids are clickable anywhere they appear and open the
  ledger filtered to that claim.
- **States.** Lists that can grow are paginated; filters have an empty state with a
  clear action; anything that needs BCG internal data is marked Blocked.
- **Themes.** System, light and dark, switched from the navigation footer.

## Workspaces

| Stage | Workspace (hash) | What the user does | What changes |
|---|---|---|---|
| Today | Today (`#today`) | Picks a group, follows the next best action through the spine, closes out the day | Step states, minutes on today's path, hand-off list, plan |
| Decide | Decision brief (`#brief`) | Reads the decision question, recommendation, ask and next gate; opens the signals and implications behind each reason | Metric strip follows the plan; claim ids open the ledger |
| Understand | Workday friction (`#workday`) | Applies a move to each of six friction points; filters by area and state | Minutes lost per moment and for the day |
| Understand | Outcomes (`#outcomes`) | Filters 20 outcomes by area, step or group; selects one | Matrix, paginated ranking and detail |
| Act | Tools (`#finder`, `#rooms`, `#handoff`, `#support`) | Uses the tool finder, room readiness, case handoff and support in flow | Each tool's three measure tiles |
| Plan | Wave planner (`#waves`) | Picks a group, applies its recommended sequence | Needs met per outcome and group, wave status |
| Plan | Scorecard (`#scorecard`) | Loads or edits the plan | Experience, productivity, resilience and group lenses; cost to serve is blocked on run-cost data |
| Operations | Support operations (`#supportops`) | Picks a scenario, moves people between queues, chooses what to fix, fund or stop | Six service measures, load per queue, satisfaction by region. See [the brief](docs/support-operations-brief.md) |
| Review | Evidence (`#claims`, `#sources`, `#questions`, `#gates`) | Filters, searches and pages the claim ledger; reviews sources, blocked questions and decision gates | Ledger rows; links back to the workspaces that use a claim |

The investment plan is one shared state: a move applied in Workday or a tool shows up
in the wave planner, the scorecard and the brief.

## Areas covered

Digital Collaboration · Personal Productivity & devices · Workplace Technology & rooms ·
Meetings & Events · Service operations & resilience · Cost to serve & investment.
AI adoption is one lever inside Collaboration, not the thesis.

## Evidence rules

All content lives in [`src/data.js`](src/data.js); scoring lives in [`src/model.js`](src/model.js).

- `ROLE_SCOPE`, `MARKET_SIGNALS` — public claims only. Each carries a source, a date
  and a **scope** (this role, BCG firmwide, a statement by BCG's CIO, or BCG's
  cross-company survey, which is not BCG-specific). `ROLE_SCOPE` paraphrases the
  posting and quotes one short phrase.
- `CUSTOMER_PAINS` — **hypotheses**. No BCG employee was interviewed.
- `OUTCOMES[].imp / .sat` — **directional estimates**. Gap scores are always derived
  with the toolkit's `oppScore()`; none are stored.
- `WORKDAY`, `GROUPS`, `CAPABILITIES`, `TOOLS` — **sample data**. Agents, rooms, the
  case and the incident are invented.
- `CALC_DEFAULTS` — headcount is BCG's public figure; share of regular users and hours
  saved are from the cross-company survey; redirected share and working weeks are
  assumptions.

The UI labels each of these where it appears (sample, estimate and hypothesis tags on
metric groups, tools and tables), and the claim ledger gives every claim a type and
status. A persistent notice, the navigation footer and the page footer state that the
prototype is not affiliated with or endorsed by BCG.

Sources in the ledger are marked "Re-check pending" until each figure has been
verified against the live page (`checked` in `src/evidence.js`).

### Synthetic portrait assets

`public/assets/personas/` contains three locally bundled WebP portraits for the
fictional Amara Nwosu, Jordan Lee, and Sam Okafor personas. They were generated from
text-only prompts with OpenAI image generation on December 6, 2026; no reference
photos or private records were used. Each source PNG was resized to 320 × 320 and
encoded as WebP for the interface. The portraits do not depict BCG employees or
clients. The persistent notice labels them as synthetic persona imagery.

## Differences from the reference prototypes

- **Same structure, own tokens.** The shell, workspace surface and evidence review
  follow the reference prototypes. `src/styles.css` holds its own CSS tokens with
  light and dark themes, and the page uses no BCG branding.
- **Several files.** Shell in `DigitalWorkplacePrototype.jsx`, one file per view in
  `src/views/`, shared pieces in `ui.jsx`, the claim ledger in `evidence.js`.
- **No `CAPABILITY_MATRIX` or `BUILD_BUY`.** Rating BCG's current stack would need
  internal data an outside-in view does not have.
- **Additions to the data contract:** `AREAS`, `ROLE_SCOPE`, `WORKDAY`, `GROUPS`,
  `CAPABILITIES`, `TOOLS`, `DECISION`, `GATES`, and the journeys and data feeds in `journey.js`.
- **No chart or icon libraries.** Dependencies are React and React DOM only; the icon
  set is drawn in `src/ui.jsx`.

## Run

```bash
cd digital-workplace-intelligence
npm install
npm run dev      # http://localhost:5173
npm run build    # must pass before committing
```

Optional walkthrough check (needs Playwright with Chromium, which is not a dependency):

```bash
npm run build && npx vite preview --port 4174 &
node scripts/hub-walkthrough.cjs
```

## Deploy

Same pattern as `alts-intelligence`: its own Vercel project with Root Directory
`digital-workplace-intelligence` (Vite · `npm run build` · output `dist`).
`index.html` sets `noindex, nofollow`.

## Before sharing publicly

- Re-check each link and figure in `SOURCES` / `MARKET_SIGNALS` against the live page,
  then set `checked: true` for that source in `src/evidence.js`.
- Keep the "not affiliated with BCG" notice and every sample and estimate label.
