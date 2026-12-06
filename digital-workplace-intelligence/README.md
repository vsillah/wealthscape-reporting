# Adoption to Value — Digital Workplace prototype

An outside-in working prototype for BCG's Digital Workplace portfolio: a decision
brief, a BCGer's workday, four working tools, an outcome ranking, a wave planner, a
portfolio scorecard and an evidence review workspace. Prepared by Vambah Sillah as a
job-application exhibit for the Global IT Executive Director, Digital Workplace
Solutions role.

It reuses the **method, data contract and workspace framework** of this repo's
`value-stack-discovery` toolkit and reference prototypes. It carries **no content
from the other prototypes in this repo**: every claim, outcome, group, investment and
tool record is new.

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
| Decide | Decision brief (`#brief`) | Reads the decision question, recommendation, ask and next gate; opens the signals and implications behind each reason | Metric strip follows the plan; claim ids open the ledger |
| Understand | Workday friction (`#workday`) | Applies a move to each of six friction points; filters by area and state | Minutes lost per moment and for the day |
| Understand | Outcomes (`#outcomes`) | Filters 20 outcomes by area, step or group; selects one | Matrix, paginated ranking and detail |
| Act | Tools (`#finder`, `#rooms`, `#handoff`, `#support`) | Uses the tool finder, room readiness, case handoff and support in flow | Each tool's three measure tiles |
| Plan | Wave planner (`#waves`) | Picks a group, applies its recommended sequence | Needs met per outcome and group, wave status |
| Plan | Scorecard (`#scorecard`) | Loads or edits the plan | Experience, productivity, resilience and group lenses; cost to serve is blocked on run-cost data |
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

## Differences from the reference prototypes

- **Same structure, own tokens.** The shell, workspace surface and evidence review
  follow the reference prototypes. `src/styles.css` holds its own CSS tokens with
  light and dark themes, and the page uses no BCG branding.
- **Several files.** Shell in `DigitalWorkplacePrototype.jsx`, one file per view in
  `src/views/`, shared pieces in `ui.jsx`, the claim ledger in `evidence.js`.
- **No `CAPABILITY_MATRIX` or `BUILD_BUY`.** Rating BCG's current stack would need
  internal data an outside-in view does not have.
- **Additions to the data contract:** `AREAS`, `ROLE_SCOPE`, `WORKDAY`, `GROUPS`,
  `CAPABILITIES`, `TOOLS`, `DECISION`, `GATES`.
- **No chart or icon libraries.** Dependencies are React and React DOM only.

## Run

```bash
cd digital-workplace-intelligence
npm install
npm run dev      # http://localhost:5173
npm run build    # must pass before committing
```

## Deploy

Same pattern as `alts-intelligence`: its own Vercel project with Root Directory
`digital-workplace-intelligence` (Vite · `npm run build` · output `dist`).
`index.html` sets `noindex, nofollow`.

## Before sharing publicly

- Re-check each link and figure in `SOURCES` / `MARKET_SIGNALS` against the live page,
  then set `checked: true` for that source in `src/evidence.js`.
- Keep the "not affiliated with BCG" notice and every sample and estimate label.
