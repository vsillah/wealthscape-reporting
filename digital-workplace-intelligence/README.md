# Adoption to Value — Digital Workplace point of view

An outside-in point of view on BCG's Digital Workplace, with a working
outcome-to-wave planner. Prepared by Vambah Sillah as a job-application exhibit for
the Global IT Executive Director, Digital Workplace Solutions role.

It reuses the **method and data contract** of this repo's `value-stack-discovery`
toolkit. It contains **no Fidelity or Wealthscape content**: every claim, outcome,
group and investment is new.

## Views

| View | What it shows |
|------|---------------|
| Brief | Answer-first recommendation, three reasons, six sourced public signals, hypotheses and unknowns |
| Outcomes | 16 outcomes across the role's four portfolios, importance vs satisfaction matrix, ranked gap list, eight-step week |
| Wave planner | Four sample groups ranked by needs met; toggle 12 sample investments to see which group reaches the 80% bar |
| Scorecard | Five value measures, plus a redirected-time illustration built from public inputs |
| First 90 days | Listen, measure, sequence |

Views route on the hash (`#brief`, `#outcomes`, `#waves`, `#scorecard`, `#plan`).

## Evidence rules

All content lives in [`src/data.js`](src/data.js).

- `MARKET_SIGNALS` — public claims only. Each row carries a source, a date and a
  **scope** (BCG firmwide, a statement by BCG's CIO, or BCG's cross-company survey,
  which is not BCG-specific). Sources are listed in `SOURCES`.
- `CUSTOMER_PAINS` — **hypotheses**. No BCG employee was interviewed.
- `OUTCOMES[].imp / .sat` — **directional estimates**, not survey results. Gap scores
  are always derived with the toolkit's `oppScore()`; none are stored.
- `GROUPS`, `CAPABILITIES` — **sample data** that show how the planner works.
- `CALC_DEFAULTS` — headcount is BCG's public figure; share of regular users and
  hours saved are from the cross-company survey; redirected share and working weeks
  are assumptions.

The UI labels each of these on the page ("Directional estimate", "Hypotheses",
"Sample groups and investments", "Illustration"), and a persistent notice states that
the page is not affiliated with or endorsed by BCG.

## Differences from the reference prototypes

- **Own visual system.** Styles are in `src/styles.css` as CSS tokens with light and
  dark themes. The reference `T` token object (Fidelity green) is not used, and the
  page uses no BCG branding.
- **No `CAPABILITY_MATRIX` or `BUILD_BUY`.** Rating BCG's current stack would need
  internal data an outside-in view does not have.
- **Two additions to the data contract:** `GROUPS` and `CAPABILITIES`, which drive the
  wave planner.
- **No chart or icon libraries.** The matrix is hand-drawn SVG, so dependencies are
  React and React DOM only.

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
- Keep the "not affiliated with BCG" notice and the estimate labels in place.
