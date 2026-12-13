# Joonta copy and provenance boundary

This inventory is a documentation checkpoint for the independent Joonta product. It identifies existing BCG-specific material that belongs in a separately labeled work-sample or evidence surface. It does not change the deployed interface or claim that the current UI has completed the separation.

| Current location | BCG-specific content | Appropriate destination or treatment |
| --- | --- | --- |
| `README.md` | Original job-application framing, BCGer workday, BCG portfolio goals, and BCG evidence rules. | Retain as a historical implementation and work-sample record, labeled as such; link readers to the product charter for the current direction. |
| `index.html` description | Calls Joonta an outside-in Digital Workplace prototype with BCGer-facing tools and a BCG disclaimer. | Replace only in a later UI/metadata release with a customer-neutral Joonta description. Preserve the BCG disclaimer where the BCG case study is shown. |
| `src/data.js`, `src/journey.js`, `src/evidence.js`, `src/researchFramework.js`, `src/researchRoadmap.js` | BCG job posting, public BCG figures, BCG-specific estimates, group labels, claims, questions, and day gates. | Keep source names, dates, scopes, and uncertainty inside a distinct BCG case-study/evidence dataset. Do not convert BCG figures or hypotheses into Joonta market proof. |
| `src/views/Brief.jsx`, `Outcomes.jsx`, `Scorecard.jsx`, `Research.jsx`, `Evidence.jsx`, and `Tools.jsx` | BCGer language, BCG portfolio decisions, outside-in research, and internal-data blockers. | Route or label these as the BCG work sample in a later product change. Write primary product guidance around a customer's own case and meeting workflow. |
| `src/DigitalWorkplacePrototype.jsx` and `src/ui.jsx` | Shared shell disclaimer and status definitions that refer to BCG. | Keep clear sample and provenance labeling. Scope BCG affiliation and BCG access notices to the case-study context when the UI is separated. |

The Project Meridian case, persona portraits, meeting media, room state, invitations, and provider outputs are synthetic fixtures. They may demonstrate Joonta's workflow only while clearly marked as examples. Public BCG sources may support the historical work sample with their original scope; they are not customer interviews, live telemetry, provider access, or evidence of product demand.

Before a later UI copy pass, inventory each primary route, decide whether it is product or case study, and review every claim at that boundary. Keep the existing production behavior and disclaimers until the replacement has been reviewed and validated.
