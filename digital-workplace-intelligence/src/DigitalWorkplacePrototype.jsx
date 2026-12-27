import React, { useEffect, useRef, useState } from "react";
import { AUTHOR, GROUPS, RELATIONSHIP_CONTEXT } from "./data.js";
import { VIEW_LABEL } from "./evidence.js";
import { EMPTY_DAY, dayStatus, stepForView, WHEN_TEXT } from "./journey.js";
import { Status, Arrow, Icon, Info, Mins, JoontaBrand, JOONTA_TAGLINE } from "./ui.jsx";
import Today from "./views/Today.jsx";
import Brief from "./views/Brief.jsx";
import Workday from "./views/Workday.jsx";
import Tools from "./views/Tools.jsx";
import Outcomes from "./views/Outcomes.jsx";
import Waves from "./views/Waves.jsx";
import Scorecard from "./views/Scorecard.jsx";
import CasePlan from "./views/CasePlan.jsx";
import Evidence from "./views/Evidence.jsx";
import Research from "./views/Research.jsx";
import SupportOps from "./views/SupportOps.jsx";
import ServiceLeadership from "./views/ServiceLeadership.jsx";
import { availableStaff } from "./supportOpsModel.js";
import { initialLeadershipState, SCENARIOS as LEADERSHIP_SCENARIOS } from "./serviceLeadershipModel.js";
import { hashForRoute, routeFromHash } from "./navigation.js";
import ShellProfile from "./ShellProfile.jsx";
import { profileGreeting } from "./profileName.js";
import WelcomeWorkspace from "./WelcomeWorkspace.jsx";
import { markWelcomeSeen, shouldShowWelcome } from "./welcomeGate.js";
import GuidedDemo from "./GuidedDemo.jsx";
import { DEMO_STAGES, demoRequested } from "./guidedDemo.js";
import WorkPatternHelp from "./WorkPatternHelp.jsx";

// Workflow navigation. L1 items sit under a stage; an L1 can carry L2 items.
const NAV = [
  { stage: "Today", items: [{ id: "today" }] },
  { stage: "Sample workflow", items: [{ id: "caseplan" }, { id: "rooms" }, { id: "handoff" }, { id: "interop" }] },
  { stage: "Operations", items: [{ id: "leadership" }, { id: "supportops" }] },
  { stage: "BCG case study", items: [
    { id: "brief" }, { id: "research" }, { id: "workday" }, { id: "outcomes" },
    { id: "finder" }, { id: "support" }, { id: "waves" }, { id: "scorecard" },
    { id: "claims", l1: "Evidence", children: ["claims", "sources", "questions", "gates"] },
  ] },
];
const CASE_STUDY_VIEWS = new Set(["brief", "research", "workday", "outcomes", "finder", "support", "waves", "scorecard", "claims", "sources", "questions", "gates"]);
const parent = (v) => (["finder", "rooms", "handoff", "support", "interop"].includes(v) ? "Tools" : ["claims", "sources", "questions", "gates"].includes(v) ? "Evidence" : null);
const currentRoute = () => ({ ...routeFromHash(typeof window !== "undefined" ? window.location.hash : ""), governanceOrigin: typeof window !== "undefined" ? window.history.state?.governanceOrigin : null });
const THEMES = [["system", "System"], ["light", "Light"], ["dark", "Dark"]];
const readTheme = () => { try { return window.localStorage.getItem("atv-theme") || "system"; } catch (e) { return "system"; } };
const welcomeStorage = () => { try { return window.localStorage; } catch { return null; } };

export default function DigitalWorkplacePrototype() {
  const [route, setRoute] = useState(currentRoute);
  const { view, section, governanceOrigin } = route;
  const [enabled, setEnabled] = useState(() => new Set()); // the plan: one shared set of investments
  const [group, setGroup] = useState("conveners");         // the active sample work pattern
  const [focus, setFocus] = useState(11);                  // selected outcome
  const [claimFilter, setClaimFilter] = useState(null);    // claim ids to show in the ledger, set by "see evidence" links
  const [days, setDays] = useState({});                    // one day record per group: confirmed steps, tool state, closed
  const [active, setActive] = useState(null);              // the spine step opened from the hub
  const [back, setBack] = useState(null);                  // the workspace an evidence link came from
  const [leadership, setLeadership] = useState(initialLeadershipState);
  const [supportOps, setSupportOps] = useState(() => ({ scenarioId: "release", staff: availableStaff("release"), actions: [] }));
  const [navOpen, setNavOpen] = useState(false);
  const [theme, setTheme] = useState(readTheme);
  const [profileName, setProfileName] = useState(RELATIONSHIP_CONTEXT.facilitator.name);
  const [localHour, setLocalHour] = useState(() => new Date().getHours());
  const [welcomeOpen, setWelcomeOpen] = useState(() => !demoRequested(window.location.search) && shouldShowWelcome({ storage: welcomeStorage(), search: window.location.search, hash: window.location.hash }));
  const [welcomePanel, setWelcomePanel] = useState("welcome");
  const [demoMode, setDemoMode] = useState(() => demoRequested(window.location.search) ? "demo" : null);
  const [demoIndex, setDemoIndex] = useState(0);
  const [demoSkipped, setDemoSkipped] = useState(false);
  const menuRef = useRef(null);
  const topMenuRef = useRef(null);
  const didOpenNav = useRef(false);
  const navRef = useRef(null);

  useEffect(() => {
    const onHash = () => setRoute(currentRoute());
    window.addEventListener("hashchange", onHash);
    window.addEventListener("popstate", onHash);
    return () => { window.removeEventListener("hashchange", onHash); window.removeEventListener("popstate", onHash); };
  }, []);
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "system") root.removeAttribute("data-theme"); else root.setAttribute("data-theme", theme);
    try { window.localStorage.setItem("atv-theme", theme); } catch (e) { /* storage can be blocked */ }
  }, [theme]);
  useEffect(() => {
    const timer = window.setInterval(() => setLocalHour(new Date().getHours()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!navOpen) return undefined;
    menuRef.current?.focus();
    const onKeyDown = (event) => {
      if (event.key === "Escape") { setNavOpen(false); return; }
      if (event.key !== "Tab") return;
      const drawerControls = [...navRef.current.querySelectorAll('button:not([disabled]):not(.menu), a[href], select')];
      const first = drawerControls[0];
      const last = drawerControls[drawerControls.length - 1];
      if (event.shiftKey && document.activeElement === menuRef.current) { event.preventDefault(); last.focus(); }
      else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); menuRef.current.focus(); }
      else if (!event.shiftKey && document.activeElement === menuRef.current) { event.preventDefault(); first.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); menuRef.current.focus(); }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [navOpen]);
  useEffect(() => {
    if (navOpen) didOpenNav.current = true;
    else if (didOpenNav.current) { topMenuRef.current?.focus(); didOpenNav.current = false; }
  }, [navOpen]);
  const closeNav = () => setNavOpen(false);
  const openWelcome = (panel = "welcome") => { didOpenNav.current = false; setDemoMode(null); setWelcomePanel(panel); setWelcomeOpen(true); closeNav(); window.scrollTo(0, 0); };
  const closeWelcome = () => { markWelcomeSeen(welcomeStorage()); setWelcomeOpen(false); };

  const go = (id, opts = {}) => {
    const next = routeFromHash("#" + id);
    setRoute(next); setNavOpen(false); setBack(opts.back || null);
    const hash = hashForRoute(next);
    try { if (window.location.hash !== hash) window.history.pushState(null, "", hash); } catch (e) { /* preview frames */ }
    window.scrollTo(0, 0);
  };
  const openSupportOps = () => {
    const scenarioId = LEADERSHIP_SCENARIOS.find((s) => s.id === leadership.scenarioId).supportScenario;
    setSupportOps((previous) => previous.scenarioId === scenarioId ? previous : { scenarioId, staff: availableStaff(scenarioId), actions: [] });
    go("supportops", { back: "leadership" });
  };
  const openDemo = () => { didOpenNav.current = false; closeWelcome(); setDemoIndex(0); setDemoSkipped(false); setDemoMode("demo"); closeNav(); window.scrollTo(0, 0); };
  const exitDemo = () => { setDemoMode(null); go("today"); };
  const openDemoWorkspace = () => { setDemoMode("workspace"); go(DEMO_STAGES[demoIndex].view); };
  useEffect(() => {
    if (demoMode !== "workspace") return undefined;
    const frame = window.requestAnimationFrame(() => {
      const target = document.querySelector(DEMO_STAGES[demoIndex].target);
      if (target) { target.tabIndex = -1; target.style.scrollMarginTop = window.innerWidth > 640 && window.innerWidth <= 850 ? "210px" : "140px"; target.scrollIntoView({ block: "start" }); target.focus({ preventScroll: true }); }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [demoMode, demoIndex, view]);
  const goResearchSection = (id, opts = {}) => {
    const origin = id === "governance" ? (opts.origin === "next" ? "next" : "risks") : null;
    const next = { view: "research", section: id, governanceOrigin: origin };
    setRoute(next);
    const hash = hashForRoute(next);
    try { if (window.location.hash !== hash || (origin && window.history.state?.governanceOrigin !== origin)) window.history.pushState({ researchSection: id, ...(origin ? { governanceOrigin: origin } : {}) }, "", hash); } catch (e) { /* preview frames */ }
  };
  const toggle = (id) => setEnabled((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const plan = { enabled, setEnabled, toggle };
  const day = days[group] || EMPTY_DAY;
  const patchDay = (fn) => setDays((prev) => ({ ...prev, [group]: fn(prev[group] || EMPTY_DAY) }));
  const status = dayStatus(group, day);
  const openStep = (step) => { setActive(step.id); go(step.view); };
  const confirmStep = (id) => patchDay((d) => (d.confirmed.includes(id) ? d : { ...d, confirmed: [...d.confirmed, id] }));
  const resetDay = () => { setDays((prev) => ({ ...prev, [group]: EMPTY_DAY })); setActive(null); };
  const seeEvidence = (ids) => { setClaimFilter(ids); go("claims", { back: view }); };
  const ctx = { plan, group, setGroup, go, focus, setFocus, claimFilter, setClaimFilter, seeEvidence, day, days, patchDay, status, active, openStep, confirmStep, resetDay, back };
  const step = view === "today" ? null : stepForView(status, view, active);
  const p = parent(view);

  return (
    <div className={"app" + (navOpen ? " nav-open" : "")}>
      <aside id="workspace-navigation" ref={navRef} className="side" aria-label="Workspace navigation" aria-hidden={!navOpen} inert={!navOpen ? true : undefined}>
        <div className="side-brand">
          {navOpen && <button ref={menuRef} className="menu" aria-label="Close navigation" aria-controls="workspace-navigation" aria-expanded="true" onClick={closeNav}>
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 3l12 12M15 3 3 15" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
          </button>}
          <div className="side-brand-identity"><JoontaBrand treatment="lockup" /><span className="joonta-tagline">{JOONTA_TAGLINE}</span></div>
        </div>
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
          <button className="side-support-link" onClick={() => openWelcome()}>Welcome & workflow</button>
          <button className="side-support-link" onClick={openDemo}>Take a guided demo</button>
          <button className="side-support-link" onClick={() => openWelcome("request")}>Request a walkthrough</button>
          <div className="seg" role="group" aria-label="Theme">
            {THEMES.map(([v, t]) => <button key={v} aria-pressed={theme === v} onClick={() => setTheme(v)}>{t}</button>)}
          </div>
          <p>{CASE_STUDY_VIEWS.has(view) ? "BCG case study. Not affiliated with or endorsed by BCG." : "Joonta is an AmaduTown product. Sample session; no customer systems connected."}</p>
        </div>
      </aside>
      <button className="scrim" aria-label="Close navigation" tabIndex={-1} onClick={closeNav} />

      <div className="main">
        <div className="top">
          {!navOpen && <button ref={topMenuRef} className="menu" aria-label="Open navigation" aria-controls="workspace-navigation" aria-expanded="false" onClick={() => setNavOpen(true)}>
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 4.5h14M2 9h14M2 13.5h14" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
          </button>}
          <div className="top-brand-identity">
            <JoontaBrand treatment="lockup" className="top-brand-lockup" />
            <JoontaBrand treatment="mark" className="top-brand-mark" />
            <span className="joonta-tagline">{JOONTA_TAGLINE}</span>
          </div>
          <div className="top-right">
            <div className="top-pattern">
              <label htmlFor="ctx-group">Work pattern</label>
              {/* Fixture context only; authenticated admin editing is a later role gate. */}
              <select id="ctx-group" value={group} aria-describedby="ctx-group-description" onChange={(e) => setGroup(e.target.value)}>
                {GROUPS.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
              <WorkPatternHelp />
            </div>
            {enabled.size > 0 && <button className="btn small top-reset-plan" onClick={() => setEnabled(new Set())}>Reset plan</button>}
            <ShellProfile name={profileName} headerLabel={profileGreeting(profileName, localHour)} setName={setProfileName} theme={theme} setTheme={setTheme} />
          </div>
          <span id="ctx-group-description" className="top-pattern-description">{status.group.optionDescription}</span>
        </div>
        <main className="content">
          {welcomeOpen && <WelcomeWorkspace group={group} setGroup={setGroup} initialPanel={welcomePanel} onSkip={closeWelcome} onEnter={() => { closeWelcome(); go("today"); }} onNavigate={(id) => { closeWelcome(); go(id); }} onDemo={openDemo} />}
          {!welcomeOpen && demoMode === "demo" && <GuidedDemo index={demoIndex} skipped={demoSkipped} onBack={() => setDemoIndex((index) => Math.max(0, index - 1))} onNext={() => setDemoIndex((index) => Math.min(DEMO_STAGES.length, index + 1))} onSkip={() => { setDemoSkipped(true); setDemoIndex(DEMO_STAGES.length); }} onExit={exitDemo} onOpenWorkspace={openDemoWorkspace} onEnter={exitDemo} onReplay={() => { setDemoSkipped(false); setDemoIndex(0); }} />}
          {!welcomeOpen && demoMode === "workspace" && <div className="demo-return" role="region" aria-label="Guided demo return"><span><Icon k={DEMO_STAGES[demoIndex].icon} size={16} /><b>Guided demo · {DEMO_STAGES[demoIndex].label}</b><small>{DEMO_STAGES[demoIndex].destination}</small></span><div><button className="btn small primary" onClick={() => { setDemoMode("demo"); window.scrollTo(0, 0); }}>Return to guided demo <Arrow /></button><button className="btn small" onClick={exitDemo}>Exit demo</button></div></div>}
          {!welcomeOpen && demoMode !== "demo" && view !== "today" && (
            <div className="daybar" role="region" aria-label="Day context">
              <div className="db-nav">
                <button className="btn small" onClick={() => go("today")}><span aria-hidden="true">←</span> Today</button>
                {back && back !== view && back !== "today" && <button className="btn small" onClick={() => go(back)}><span aria-hidden="true">←</span> Back to {VIEW_LABEL[back]}</button>}
              </div>
              {step ? (
                <div className="db-step">
                  <span className="db-n num"><Icon k={step.id} size={13} />{status.group.name} · Step {step.n} of 8 · {step.label}{step.on ? "" : " · Not on path"}</span>
                  <b>{step.done ? step.result : step.short} <Info label={`${step.label}: details`}>{step.task}. {step.friction ? `Friction: ${step.friction}. ` : ""}Completes when {WHEN_TEXT[step.when]}.</Info></b>
                </div>
              ) : (
                <div className="db-step"><span className="db-n num">{status.group.name} · {status.doneCount}/{status.pathCount} steps done</span><b>Shared workspace <Info label="Shared workspace">This workspace is shared by every group. Your day and plan are kept while you are here.</Info></b></div>
              )}
              <div className="db-act" aria-live="polite">
                {step && step.lost ? <Mins from={step.lost} to={step.after} done={step.done} /> : null}
                {step && <Status>{step.done ? "Done" : "In progress"}</Status>}
                {step && step.when === "confirm" && !step.done && <button className="btn small primary" onClick={() => { confirmStep(step.id); go("today"); }}>Confirm and return</button>}
                {step && step.done && status.next && status.next.id !== step.id && (
                  status.next.view === "today"
                    ? <button className="btn small primary" onClick={() => go("today")}>Next: {status.next.label} on Today <Arrow /></button>
                    : <button className="btn small primary" onClick={() => openStep(status.next)}>Next: {status.next.label} <Arrow /></button>
                )}
              </div>
            </div>
          )}
          {!welcomeOpen && demoMode !== "demo" && view === "today" && <Today ctx={ctx} />}
          {!welcomeOpen && demoMode !== "demo" && view === "brief" && <Brief ctx={ctx} />}
          {!welcomeOpen && demoMode !== "demo" && view === "workday" && <Workday ctx={ctx} />}
          {!welcomeOpen && demoMode !== "demo" && view === "research" && <Research ctx={ctx} routeSection={section} routeGovernanceOrigin={governanceOrigin} onSectionNavigate={goResearchSection} />}
          {!welcomeOpen && demoMode !== "demo" && p === "Tools" && <Tools ctx={ctx} tool={view} />}
          {!welcomeOpen && demoMode !== "demo" && view === "outcomes" && <Outcomes ctx={ctx} />}
          {!welcomeOpen && demoMode !== "demo" && view === "waves" && <Waves ctx={ctx} />}
          {!welcomeOpen && demoMode !== "demo" && view === "scorecard" && <Scorecard ctx={ctx} />}
          {!welcomeOpen && demoMode !== "demo" && view === "caseplan" && <CasePlan ctx={ctx} />}
          {!welcomeOpen && demoMode !== "demo" && view === "leadership" && <ServiceLeadership state={leadership} setState={setLeadership} onOpenSupport={openSupportOps} />}
          {!welcomeOpen && demoMode !== "demo" && view === "supportops" && <SupportOps state={supportOps} setState={setSupportOps} />}
          {!welcomeOpen && demoMode !== "demo" && p === "Evidence" && <Evidence ctx={ctx} tab={view} />}
        </main>
        <footer className="foot">{CASE_STUDY_VIEWS.has(view) ? AUTHOR.disclaimer : "Joonta is an AmaduTown product. This sample uses invented case records and synthetic portraits; no customer systems are connected."} Prepared by {AUTHOR.name}, {AUTHOR.date}.</footer>
      </div>
    </div>
  );
}
