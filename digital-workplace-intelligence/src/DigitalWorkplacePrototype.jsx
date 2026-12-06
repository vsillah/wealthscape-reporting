import React, { useEffect, useState } from "react";
import { AUTHOR, GROUPS, CAPABILITIES } from "./data.js";
import { VIEW_LABEL } from "./evidence.js";
import Brief from "./views/Brief.jsx";
import Workday from "./views/Workday.jsx";
import Tools from "./views/Tools.jsx";
import Outcomes from "./views/Outcomes.jsx";
import Waves from "./views/Waves.jsx";
import Scorecard from "./views/Scorecard.jsx";
import Evidence from "./views/Evidence.jsx";

// Workflow navigation. L1 items sit under a stage; an L1 can carry L2 items.
const NAV = [
  { stage: "Decide", items: [{ id: "brief" }] },
  { stage: "Understand", items: [{ id: "workday" }, { id: "outcomes" }] },
  { stage: "Act", items: [{ id: "finder", l1: "Tools", children: ["finder", "rooms", "handoff", "support"] }] },
  { stage: "Plan", items: [{ id: "waves" }, { id: "scorecard" }] },
  { stage: "Review", items: [{ id: "claims", l1: "Evidence", children: ["claims", "sources", "questions", "gates"] }] },
];
const ALL = Object.keys(VIEW_LABEL);
const ALIAS = { tools: "finder", evidence: "claims", plan: "gates" };
const parent = (v) => (["finder", "rooms", "handoff", "support"].includes(v) ? "Tools" : ["claims", "sources", "questions", "gates"].includes(v) ? "Evidence" : null);
const viewFromHash = () => {
  let h = (typeof window !== "undefined" ? window.location.hash : "").replace("#", "");
  h = ALIAS[h] || h;
  return ALL.includes(h) ? h : "brief";
};
const THEMES = [["system", "System"], ["light", "Light"], ["dark", "Dark"]];
const readTheme = () => { try { return window.localStorage.getItem("atv-theme") || "system"; } catch (e) { return "system"; } };

export default function DigitalWorkplacePrototype() {
  const [view, setView] = useState(viewFromHash);
  const [enabled, setEnabled] = useState(() => new Set()); // the plan: one shared set of investments
  const [group, setGroup] = useState("conveners");         // the active context: one BCGer group
  const [focus, setFocus] = useState(11);                  // selected outcome
  const [claimFilter, setClaimFilter] = useState(null);    // claim ids to show in the ledger, set by "see evidence" links
  const [navOpen, setNavOpen] = useState(false);
  const [theme, setTheme] = useState(readTheme);

  useEffect(() => {
    const onHash = () => setView(viewFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "system") root.removeAttribute("data-theme"); else root.setAttribute("data-theme", theme);
    try { window.localStorage.setItem("atv-theme", theme); } catch (e) { /* storage can be blocked */ }
  }, [theme]);

  const go = (id) => {
    const v = ALIAS[id] || id;
    setView(v); setNavOpen(false);
    try { window.history.replaceState(null, "", "#" + v); } catch (e) { /* preview frames */ }
    window.scrollTo(0, 0);
  };
  const toggle = (id) => setEnabled((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const plan = { enabled, setEnabled, toggle };
  const ctx = { plan, group, setGroup, go, focus, setFocus, claimFilter, setClaimFilter };
  const seeEvidence = (ids) => { setClaimFilter(ids); go("claims"); };
  ctx.seeEvidence = seeEvidence;
  const p = parent(view);

  return (
    <div className={"app" + (navOpen ? " nav-open" : "")}>
      <aside className="side" aria-label="Workspace navigation">
        <div className="side-brand"><b>Adoption to Value</b><span>Digital Workplace prototype</span></div>
        <nav className="side-nav">
          {NAV.map((s) => (
            <div className="side-stage" key={s.stage}>
              <div className="side-stage-l">{s.stage}</div>
              {s.items.map((it) => {
                const kids = it.children;
                const active = kids ? kids.includes(view) : view === it.id;
                return (
                  <div key={it.id}>
                    <button className="l1" aria-current={active && !kids ? "page" : undefined} data-active={active || undefined} onClick={() => go(it.id)}>
                      <span>{it.l1 || VIEW_LABEL[it.id]}</span>
                      {it.id === "waves" && enabled.size > 0 && <span className="count num">{enabled.size}</span>}
                    </button>
                    {kids && <div className="l2s">{kids.map((k) => <button key={k} className="l2" aria-current={view === k ? "page" : undefined} onClick={() => go(k)}>{VIEW_LABEL[k]}</button>)}</div>}
                  </div>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="side-foot">
          <div className="seg" role="group" aria-label="Theme">
            {THEMES.map(([v, t]) => <button key={v} aria-pressed={theme === v} onClick={() => setTheme(v)}>{t}</button>)}
          </div>
          <p>Sample session. Not affiliated with or endorsed by BCG.</p>
        </div>
      </aside>
      <button className="scrim" aria-label="Close navigation" onClick={() => setNavOpen(false)} />

      <div className="main">
        <div className="top">
          <button className="menu" aria-label="Open navigation" aria-expanded={navOpen} onClick={() => setNavOpen(true)}>
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 4.5h14M2 9h14M2 13.5h14" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
          </button>
          <div className="top-where"><span>Digital Workplace{p ? " / " + p : ""}</span><b>{VIEW_LABEL[view]}</b></div>
          <div className="top-ctx">
            <label htmlFor="ctx-group">Group</label>
            <select id="ctx-group" value={group} onChange={(e) => setGroup(e.target.value)}>
              {GROUPS.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
            <span className="planchip num" title="Investments in the plan">Plan {enabled.size}/{CAPABILITIES.length}</span>
            <button className="btn small" disabled={enabled.size === 0} onClick={() => setEnabled(new Set())}>Reset</button>
          </div>
        </div>
        <div className="notice"><b>Outside-in prototype by {AUTHOR.name}.</b> Public sources, marked estimates and sample data only. Not affiliated with or endorsed by BCG.</div>

        <main className="content">
          {view === "brief" && <Brief ctx={ctx} />}
          {view === "workday" && <Workday ctx={ctx} />}
          {p === "Tools" && <Tools ctx={ctx} tool={view} />}
          {view === "outcomes" && <Outcomes ctx={ctx} />}
          {view === "waves" && <Waves ctx={ctx} />}
          {view === "scorecard" && <Scorecard ctx={ctx} />}
          {p === "Evidence" && <Evidence ctx={ctx} tab={view} />}
        </main>
        <footer className="foot">{AUTHOR.disclaimer} Prepared by {AUTHOR.name}, {AUTHOR.date}.</footer>
      </div>
    </div>
  );
}
