import React, { useEffect, useState } from "react";
import { AUTHOR, SOURCES } from "./data.js";
import { Src } from "./ui.jsx";
import Workday from "./views/Workday.jsx";
import Tools from "./views/Tools.jsx";
import Outcomes from "./views/Outcomes.jsx";
import Waves from "./views/Waves.jsx";
import Scorecard from "./views/Scorecard.jsx";
import Evidence from "./views/Evidence.jsx";

const VIEWS = [
  { id: "workday", label: "Workday" },
  { id: "tools", label: "Tools" },
  { id: "outcomes", label: "Outcomes" },
  { id: "waves", label: "Wave planner" },
  { id: "scorecard", label: "Scorecard" },
  { id: "evidence", label: "Evidence & plan" },
];
const ALIAS = { brief: "workday", plan: "evidence" };
const viewFromHash = () => {
  let h = (typeof window !== "undefined" ? window.location.hash : "").replace("#", "");
  h = ALIAS[h] || h;
  return VIEWS.some((v) => v.id === h) ? h : "workday";
};

export default function DigitalWorkplacePrototype() {
  const [view, setView] = useState(viewFromHash);
  const [enabled, setEnabled] = useState(() => new Set()); // investments in the plan, shared by every view
  const [focus, setFocus] = useState(11);                  // selected outcome
  const [group, setGroup] = useState("conveners");         // selected group in the wave planner
  const [tool, setTool] = useState("finder");              // selected tool

  useEffect(() => {
    const onHash = () => setView(viewFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const go = (id) => {
    setView(id);
    try { window.history.replaceState(null, "", "#" + id); } catch (e) { /* preview frames */ }
    window.scrollTo(0, 0);
  };
  const toggle = (id) => setEnabled((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const plan = { enabled, setEnabled, toggle };

  return (
    <>
      <header className="bar">
        <div className="wrap bar-in">
          <div className="brand"><b>Adoption to Value</b><span>Digital Workplace prototype</span></div>
          <nav className="tabs" aria-label="Views">
            {VIEWS.map((v) => (
              <button key={v.id} className="tab" aria-current={view === v.id ? "page" : undefined} onClick={() => go(v.id)}>
                {v.label}{v.id === "waves" && enabled.size > 0 && <span className="count num">{enabled.size}</span>}
              </button>
            ))}
          </nav>
        </div>
      </header>
      <div className="notice"><div className="wrap"><b>Outside-in prototype by {AUTHOR.name}.</b> Public sources, marked estimates and sample data only. Not affiliated with or endorsed by BCG.</div></div>

      <main className="wrap">
        {view === "workday" && <Workday plan={plan} go={go} setTool={setTool} />}
        {view === "tools" && <Tools plan={plan} tool={tool} setTool={setTool} go={go} />}
        {view === "outcomes" && <Outcomes focus={focus} setFocus={setFocus} go={go} setGroup={setGroup} />}
        {view === "waves" && <Waves plan={plan} group={group} setGroup={setGroup} />}
        {view === "scorecard" && <Scorecard plan={plan} go={go} />}
        {view === "evidence" && <Evidence />}
      </main>

      <footer>
        <div className="wrap">
          <div>
            <h3>About this prototype</h3>
            <p>{AUTHOR.disclaimer}</p>
            <p>Prepared by {AUTHOR.name}, {AUTHOR.date}. Agents, rooms, the case, the incident, outcome scores, groups and investments are sample data that show the method. BCG’s own evidence would replace them.</p>
          </div>
          <div>
            <h3>Sources</h3>
            <ul>{Object.keys(SOURCES).map((k) => <li key={k}><Src id={k} /> · {SOURCES[k].kind}, {SOURCES[k].date}</li>)}</ul>
          </div>
        </div>
      </footer>
    </>
  );
}
