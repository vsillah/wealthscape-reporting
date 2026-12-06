# Adoption to Value — Digital Workplace prototype

An outside-in prototype of BCG's Digital Workplace as one portfolio: a BCGer's
workday, four working tools, an outcome ranking, a wave planner and a portfolio
scorecard. Prepared by Vambah Sillah as a job-application exhibit for the Global IT
Executive Director, Digital Workplace Solutions role.

It reuses the **method and data contract** of this repo's `value-stack-discovery`
toolkit. It contains **no Fidelity or Wealthscape content**: every claim, outcome,
group, investment and tool record is new.

## Views

| View (hash) | What the user does | What changes |
|---|---|---|
| Workday (`#workday`) | Applies a move to each of six friction points in one day | The moment's text, minutes lost, and the day total |
| Tools (`#tools`) | Uses four tools: tool finder with reuse-before-build, room readiness, case handoff, support in flow | Each tool's measure tiles |
| Outcomes (`#outcomes`) | Filters 20 outcomes by area or step, selects one | Matrix, ranked list and detail |
| Wave planner (`#waves`) | Picks a group, applies its recommended investment sequence | Needs met per outcome, per group, and wave status |
| Scorecard (`#scorecard`) | Loads or edits the plan | Experience, productivity, resilience and cost-to-serve lenses, and the by-area table |
| Evidence & plan (`#evidence`) | Reads sources, hypotheses, unknowns and the 90-day plan | — |

The investment plan is one shared state: a move applied in Workday or a tool shows up
in the wave planner and the scorecard.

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

The UI labels each of these where it appears ("Illustrative day · sample minutes",
"Sample data", "Sample catalog", "Sample rooms", "Sample case", "Sample incident",
"Scores are directional estimates", "Sample groups and investments", "Sample model",
"Hypotheses", "Illustration"). A persistent notice and the footer state that the page
is not affiliated with or endorsed by BCG.

## Differences from the reference prototypes

- **Own visual system.** `src/styles.css` holds CSS tokens with light and dark themes.
  The reference `T` token object is not used, and the page uses no BCG branding.
- **Several files.** Shell in `DigitalWorkplacePrototype.jsx`, one file per view in
  `src/views/`, shared pieces in `ui.jsx`.
- **No `CAPABILITY_MATRIX` or `BUILD_BUY`.** Rating BCG's current stack would need
  internal data an outside-in view does not have.
- **Additions to the data contract:** `AREAS`, `ROLE_SCOPE`, `WORKDAY`, `GROUPS`,
  `CAPABILITIES`, `TOOLS`.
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

- Re-check each link and figure in `SOURCES` / `MARKET_SIGNALS` against the live page.
- Keep the "not affiliated with BCG" notice and every sample and estimate label.
