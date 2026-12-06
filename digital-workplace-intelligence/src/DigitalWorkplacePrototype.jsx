import React, { useEffect, useMemo, useState } from "react";
import {
  AUTHOR, SOURCES, MARKET_SIGNALS, ROLE_ASK, CUSTOMER_PAINS, PORTFOLIOS, JOB_MAP, OUTCOMES,
  oppScore, GROUPS, CAPABILITIES, SERVED_BAR, RECOMMENDATIONS, PLAN, UNKNOWNS, SCORECARD, CALC_DEFAULTS,
} from "./data.js";

// ─── Shell ──────────────────────────────────────────────────────────────────────
const VIEWS = [
  { id: "brief", label: "Brief" },
  { id: "outcomes", label: "Outcomes" },
  { id: "waves", label: "Wave planner" },
  { id: "scorecard", label: "Scorecard" },
  { id: "plan", label: "First 90 days" },
];
const viewFromHash = () => {
  const h = (typeof window !== "undefined" ? window.location.hash : "").replace("#", "");
  return VIEWS.some((v) => v.id === h) ? h : "brief";
};

const fmt1 = (n) => n.toFixed(1);
const pct = (n) => Math.round(n * 100) + "%";
const byN = (n) => OUTCOMES.find((o) => o.n === n);
const tone = (o) => PORTFOLIOS[o.portfolio].tone;

function Src({ id }) {
  const s = SOURCES[id];
  return <a href={s.url} target="_blank" rel="noreferrer">{s.label}</a>;
}
const Est = ({ children = "Directional estimate" }) => <span className="tag est">{children}</span>;
const Arrow = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7h9M7.5 3.5 11 7l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

export default function DigitalWorkplacePrototype() {
  const [view, setView] = useState(viewFromHash);
  const [focus, setFocus] = useState(5); // selected outcome, shared across views
  const [enabled, setEnabled] = useState(() => new Set());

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

  return (
    <>
      <header className="bar">
        <div className="wrap bar-in">
          <div className="brand"><b>Adoption to Value</b><span>Digital Workplace point of view</span></div>
          <nav className="tabs" aria-label="Views">
            {VIEWS.map((v) => (
              <button key={v.id} className="tab" aria-current={view === v.id ? "page" : undefined} onClick={() => go(v.id)}>{v.label}</button>
            ))}
          </nav>
        </div>
      </header>
      <div className="notice"><div className="wrap"><b>Outside-in view by {AUTHOR.name}.</b> Public sources and marked estimates only. Not affiliated with or endorsed by BCG.</div></div>

      <main className="wrap">
        {view === "brief" && <Brief go={go} />}
        {view === "outcomes" && <Outcomes focus={focus} setFocus={setFocus} go={go} />}
        {view === "waves" && <Waves enabled={enabled} setEnabled={setEnabled} />}
        {view === "scorecard" && <Scorecard />}
        {view === "plan" && <Plan />}
      </main>

      <footer>
        <div className="wrap">
          <div>
            <h3>About this page</h3>
            <p>{AUTHOR.disclaimer}</p>
            <p>Prepared by {AUTHOR.name}, {AUTHOR.date}. Outcome scores, groups and investments are sample data that show the method. A survey of BCGers would replace them.</p>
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

// ─── Brief ──────────────────────────────────────────────────────────────────────
function Brief({ go }) {
  return (
    <div className="view">
      <section className="hero">
        <div className="head">
          <p className="eyebrow">Recommendation</p>
          <h1>Usage is won. Measure outcomes next, and sequence adoption in waves.</h1>
          <p className="lede">BCG has put AI in nearly every employee’s hands. The Digital Workplace can now earn its next step change by scoring itself on what BCGers are trying to get done, and by bringing one group at a time to full adoption.</p>
          <div className="row" style={{ marginTop: 22 }}>
            <button className="btn primary" onClick={() => go("waves")}>Open the wave planner <Arrow /></button>
            <button className="btn" onClick={() => go("outcomes")}>See the outcomes</button>
          </div>
        </div>
        <blockquote className="ask" style={{ margin: 0 }}>
          <q>{ROLE_ASK.quote}</q>
          <cite>The role’s first responsibility, from the <Src id="posting" /></cite>
        </blockquote>
      </section>

      <section className="reasons" aria-label="Three reasons">
        <div className="reason"><div className="n">1</div><h3>Adoption no longer separates good from great</h3><p>More than 90% of BCGers use AI, and people have built about 45,000 custom GPTs. Counting users says little about which tools change the work.</p></div>
        <div className="reason"><div className="n">2</div><h3>The constraint is how people work</h3><p>BCG’s CIO puts 70% of a transformation in adoption and ways of working. The place to start is the BCGer’s week, across devices, rooms, meetings and AI tools.</p></div>
        <div className="reason"><div className="n">3</div><h3>Waves focus spend and improve the economics</h3><p>Serving the group closest to fully met first produces a complete win, real feedback and a clear case for the next investment.</p></div>
      </section>

      <section>
        <div className="head">
          <p className="eyebrow">Public evidence</p>
          <h2>BCG’s own account points from adoption toward value</h2>
          <p className="sub">Each figure is quoted from a public source. Two come from BCG’s cross-company survey and describe employers in general.</p>
        </div>
        <div className="signals" style={{ marginTop: 20 }}>
          {MARKET_SIGNALS.map((s) => (
            <article className="signal" key={s.tag}>
              <div className="k">{s.tag}</div>
              <div><span className="stat num">{s.stat}</span> <span className="unit">{s.unit}</span></div>
              <p>{s.body}</p>
              <div className="meta"><Src id={s.source} />, {SOURCES[s.source].date}<br />Scope: {s.scope}</div>
            </article>
          ))}
        </div>
      </section>

      <section className="two">
        <div>
          <div className="row"><h3>Friction worth testing</h3><Est>Hypotheses</Est></div>
          <p className="cap" style={{ marginTop: 6 }}>No BCG employee was interviewed. Each line names how I would test it.</p>
          <ul className="list">{CUSTOMER_PAINS.map((p) => <li key={p.pain}><span>{p.pain}</span><span>{p.test}</span></li>)}</ul>
        </div>
        <div>
          <h3>What this view cannot know from outside</h3>
          <p className="cap" style={{ marginTop: 6 }}>The first 60 days exist to close these gaps.</p>
          <ul className="list">{UNKNOWNS.map((u) => <li key={u.gap}><span>{u.gap}</span><span>{u.close}</span></li>)}</ul>
        </div>
      </section>

      <section>
        <div className="head"><p className="eyebrow">Three moves</p><h2>Each move has a working exhibit behind it</h2></div>
        <div className="recs" style={{ marginTop: 20 }}>
          {RECOMMENDATIONS.map((r) => (
            <article className="rec" key={r.n}>
              <h3>{r.title}</h3>
              <p>{r.body}</p>
              <div><button className="btn small" onClick={() => go(r.view)}>Open exhibit <Arrow /></button></div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

// ─── Outcomes ───────────────────────────────────────────────────────────────────
function Outcomes({ focus, setFocus, go }) {
  const [portfolio, setPortfolio] = useState("all");
  const [step, setStep] = useState(0);
  const ranked = useMemo(() => [...OUTCOMES].sort((a, b) => oppScore(b) - oppScore(a)), []);
  const match = (o) => (portfolio === "all" || o.portfolio === portfolio) && (!step || o.step === step);
  const shown = ranked.filter(match);
  const sel = byN(focus);
  const groups = GROUPS.filter((g) => g.outcomes.includes(sel.n));
  const caps = CAPABILITIES.filter((c) => c.lifts[sel.n]);

  // Matrix geometry: importance 7.5–10 on x, satisfaction 2–7.5 on y.
  const W = 520, H = 372, L = 46, R = 14, T = 14, B = 40;
  const x = (v) => L + ((v - 7.5) / 2.5) * (W - L - R);
  const y = (v) => H - B - ((v - 2) / 5.5) * (H - T - B);

  return (
    <div className="view">
      <section className="head">
        <p className="eyebrow">What BCGers are trying to get done</p>
        <h2>The widest gaps sit in turning saved time into value and proving which tools pay off</h2>
        <p className="sub">Sixteen outcomes across the role’s four portfolios, each scored on how much it matters and how well it is served today. Outcomes that matter a lot and are served poorly rank first.</p>
        <div className="row" style={{ marginTop: 14 }}><Est>Scores are directional estimates</Est><span className="cap" style={{ margin: 0 }}>A survey of BCGers would replace every score on this page.</span></div>
      </section>

      <section>
        <div className="filters" role="group" aria-label="Filter by portfolio">
          <button className="chip" aria-pressed={portfolio === "all"} onClick={() => setPortfolio("all")}>All portfolios</button>
          {Object.entries(PORTFOLIOS).map(([k, p]) => (
            <button key={k} className="chip" aria-pressed={portfolio === k} onClick={() => setPortfolio(k)}><span className={"dot " + p.tone} />{p.name}</button>
          ))}
        </div>
        <div className="exhibit" style={{ marginTop: 16 }}>
          <div className="panel">
            <h3>Importance against satisfaction</h3>
            <p className="cap">Select a point. The shaded zone holds the most underserved outcomes.</p>
            <svg className="matrix" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Scatter of outcomes by importance and satisfaction">
              <polygon className="zone" points={`${x(8)},${y(2)} ${x(10)},${y(6)} ${x(10)},${y(2)}`} />
              {[8, 8.5, 9, 9.5, 10].map((v) => <g key={"x" + v}><line className="grid" x1={x(v)} x2={x(v)} y1={T} y2={H - B} /><text className="axis" x={x(v)} y={H - B + 16} textAnchor="middle">{fmt1(v)}</text></g>)}
              {[2, 3, 4, 5, 6, 7].map((v) => <g key={"y" + v}><line className="grid" x1={L} x2={W - R} y1={y(v)} y2={y(v)} /><text className="axis" x={L - 8} y={y(v) + 4} textAnchor="end">{v}</text></g>)}
              <text className="axis" x={(L + W - R) / 2} y={H - 6} textAnchor="middle">Importance to the employee →</text>
              <text className="axis" x={12} y={(T + H - B) / 2} textAnchor="middle" transform={`rotate(-90 12 ${(T + H - B) / 2})`}>Satisfaction today →</text>
              <text className="zone-l" x={x(10) - 8} y={y(5.1)} textAnchor="end">Most underserved</text>
              {OUTCOMES.map((o) => (
                <g key={o.n} className={"pt " + tone(o) + (match(o) ? "" : " dim") + (o.n === focus ? " on" : "")}
                   transform={`translate(${x(o.imp)} ${y(o.sat)})`} tabIndex={0} role="button" aria-label={`Outcome ${o.n}: ${o.text}`}
                   onClick={() => setFocus(o.n)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setFocus(o.n); } }}>
                  <circle r={o.n === focus ? 12 : 10} /><text>{o.n}</text>
                </g>
              ))}
            </svg>
            <div className="detail">
              <div className="pick"><span className="rank"><span className={"id " + tone(sel)}><i>{sel.n}</i></span></span><b>{sel.text}</b></div>
              <dl>
                <dt>Portfolio</dt><dd>{PORTFOLIOS[sel.portfolio].name}</dd>
                <dt>Step of the week</dt><dd>{JOB_MAP[sel.step - 1].step}: {JOB_MAP[sel.step - 1].goal.toLowerCase()}</dd>
                <dt>Matters most to</dt><dd>{groups.map((g) => g.name).join(", ") || "All groups"}</dd>
                <dt>Would lift it</dt><dd>{caps.map((c) => c.name).join(", ")}</dd>
              </dl>
              <div><button className="btn small" onClick={() => go("waves")}>Plan it in a wave <Arrow /></button></div>
            </div>
          </div>
          <div className="panel">
            <h3>Ranked by size of gap</h3>
            <p className="cap">Gap score = importance + (importance − satisfaction). {shown.length} of {OUTCOMES.length} shown.</p>
            <div className="scroll">
              <table className="rank">
                <thead><tr><th></th><th>Outcome</th><th className="r">Imp.</th><th className="r">Sat.</th><th className="r">Gap</th></tr></thead>
                <tbody>
                  {shown.map((o) => (
                    <tr key={o.n} className={o.n === focus ? "on" : ""} onClick={() => setFocus(o.n)}>
                      <td><span className={"id " + tone(o)}><i>{o.n}</i></span></td>
                      <td>{o.text}</td>
                      <td className="r num">{fmt1(o.imp)}</td>
                      <td className="r num">{fmt1(o.sat)}</td>
                      <td className="r num"><span className="bar-s" style={{ width: (oppScore(o) - 10) * 7 }} /><b>{fmt1(oppScore(o))}</b></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="head"><h2>The outcomes follow a BCGer’s week from planning to close-out</h2><p className="sub">Select a step to see the outcomes that belong to it.</p></div>
        <div className="steps" style={{ marginTop: 18 }}>
          {JOB_MAP.map((s) => {
            const n = OUTCOMES.filter((o) => o.step === s.n).length;
            return (
              <button key={s.n} className="step" aria-pressed={step === s.n} onClick={() => setStep(step === s.n ? 0 : s.n)}>
                <span className="sn num">Step {s.n}</span><b>{s.step}</b><small>{s.goal}</small><em>{n} outcome{n === 1 ? "" : "s"}</em>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

// ─── Wave planner ───────────────────────────────────────────────────────────────
const satNow = (o, enabled) => {
  let s = o.sat;
  CAPABILITIES.forEach((c) => { if (enabled.has(c.id) && c.lifts[o.n]) s += c.lifts[o.n]; });
  return Math.min(s, o.imp);
};
const needsMet = (g, enabled) => g.outcomes.reduce((a, n) => { const o = byN(n); return a + satNow(o, enabled) / o.imp; }, 0) / g.outcomes.length;
const NONE = new Set();

function Waves({ enabled, setEnabled }) {
  const toggle = (id) => setEnabled((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const order = useMemo(() => GROUPS.map((g) => ({ ...g, base: needsMet(g, NONE) })).sort((a, b) => b.base - a.base), []);
  const rows = order.map((g) => {
    const now = needsMet(g, enabled);
    const gaps = g.outcomes.map(byN).filter((o) => satNow(o, enabled) / o.imp < SERVED_BAR)
      .map((o) => ({ o, next: CAPABILITIES.find((c) => c.lifts[o.n] && !enabled.has(c.id)) }));
    return { ...g, now, gaps, served: now >= SERVED_BAR };
  });
  const servedCount = rows.filter((r) => r.served).length;
  const first = rows[0];
  const forWave = (g) => { const ids = new Set(); g.outcomes.forEach((n) => CAPABILITIES.forEach((c) => { if (c.lifts[n]) ids.add(c.id); })); return ids; };

  return (
    <div className="view">
      <section className="head">
        <p className="eyebrow">Sequencing</p>
        <h2>{first.name} are closest to fully served, so they go first</h2>
        <p className="sub">Each group is ranked by how much of what it needs is already met. Switch investments on to see which group reaches the {pct(SERVED_BAR)} bar, and what each wave still needs before the next one starts.</p>
        <div className="row" style={{ marginTop: 14 }}><Est>Sample groups and investments</Est><span className="cap" style={{ margin: 0 }}>Real groups come from the survey, formed by shared needs.</span></div>
      </section>

      <section className="planner">
        <div className="panel">
          <div className="row" style={{ justifyContent: "space-between" }}><h3>Investments</h3><span className="cap num" style={{ margin: 0 }}>{enabled.size} of {CAPABILITIES.length} on</span></div>
          <div className="row" style={{ margin: "10px 0 6px" }}>
            <button className="btn small" onClick={() => setEnabled(forWave(first))}>Complete wave 1</button>
            <button className="btn small" onClick={() => setEnabled(new Set(CAPABILITIES.map((c) => c.id)))}>All</button>
            <button className="btn small" onClick={() => setEnabled(new Set())}>Reset</button>
          </div>
          <div className="inv">
            {CAPABILITIES.map((c) => (
              <label key={c.id} htmlFor={"cap-" + c.id}>
                <input id={"cap-" + c.id} type="checkbox" checked={enabled.has(c.id)} onChange={() => toggle(c.id)} />
                <span>
                  <span className="nm">{c.name}<span className="eff" title="Relative effort">{c.effort}</span></span>
                  <span className="ds" style={{ display: "block" }}><span className={"dot " + PORTFOLIOS[c.portfolio].tone} style={{ display: "inline-block", marginRight: 6 }} />{PORTFOLIOS[c.portfolio].short} · {c.body}</span>
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="waves">
          <div className="summary" aria-live="polite">
            {enabled.size === 0
              ? <>With today’s tools, <b>no group</b> reaches the {pct(SERVED_BAR)} bar. Switch on investments to plan wave 1.</>
              : <>With {enabled.size} investment{enabled.size === 1 ? "" : "s"} on, <b>{servedCount} of {rows.length} groups</b> reach the {pct(SERVED_BAR)} bar.</>}
          </div>
          {rows.map((r, i) => (
            <article key={r.id} className={"wave" + (r.served ? " served" : "")}>
              <div className="wn">Wave<b className="num">{i + 1}</b></div>
              <div>
                <h3>{r.name}{r.served && <span className="tag src">Fully served</span>}</h3>
                <p className="who">{r.who}</p>
                <div className="meter" role="img" aria-label={`${pct(r.now)} of needs met, up from ${pct(r.base)}`}>
                  <i style={{ width: pct(r.now) }} />
                  <span className="base" style={{ left: pct(r.base) }} />
                  <span className="goal" style={{ left: pct(SERVED_BAR) }} />
                </div>
                <div className="mrow"><span><b className="num">{pct(r.now)}</b> of needs met</span><span className="num">Today {pct(r.base)} · Bar {pct(SERVED_BAR)}</span></div>
                {r.gaps.length === 0
                  ? <p className="ok">Every outcome this group cares about is above the bar. This wave can close.</p>
                  : (
                    <ul className="gaps">
                      {r.gaps.map(({ o, next }) => (
                        <li key={o.n}>
                          <span className="rank"><span className={"id " + tone(o)}><i>{o.n}</i></span></span>
                          <span>{o.text}</span>
                          <span className="next">{next ? <button className="btn small" onClick={() => toggle(next.id)}>Add {next.name}</button> : "Needs a new investment"}</span>
                        </li>
                      ))}
                    </ul>
                  )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

// ─── Scorecard ──────────────────────────────────────────────────────────────────
function Scorecard() {
  const [v, setV] = useState(CALC_DEFAULTS);
  const set = (k) => (e) => setV({ ...v, [k]: Number(e.target.value) });
  const people = v.employees * (v.regularShare / 100);
  const hours = people * v.hoursPerWeek * v.weeks * (v.redirected / 100);
  const plus10 = people * v.hoursPerWeek * v.weeks * 0.1;
  const big = (n) => n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : Math.round(n / 1000) + "K";

  return (
    <div className="view">
      <section className="head">
        <p className="eyebrow">Measurement</p>
        <h2>Five measures put evidence of value next to adoption counts</h2>
        <p className="sub">BCG’s own research tells leaders to measure value, not adoption. These measures do that for the Digital Workplace. Baselines are set in the first 60 days, so none are shown here.</p>
      </section>
      <section className="scroll">
        <table className="tbl stack">
          <thead><tr><th>Measure</th><th>What it tells leadership</th><th>How it is collected</th><th>Cadence</th></tr></thead>
          <tbody>{SCORECARD.map((m) => <tr key={m.measure}><td>{m.measure}</td><td data-label="What it tells leadership">{m.tells}</td><td data-label="How it is collected">{m.how}</td><td data-label="Cadence">{m.cadence}</td></tr>)}</tbody>
        </table>
      </section>
      <section>
        <div className="head"><h2>Guidance on saved time is the largest lever in the public numbers</h2>
          <p className="sub">An illustration built from public figures. The headcount is BCG’s. The share of regular users and the hours saved come from BCG’s cross-company survey. The redirected share is an assumption to test.</p></div>
        <div className="panel calc" style={{ marginTop: 18, padding: 24 }}>
          <div>
            <div className="field"><label htmlFor="f-emp">Employees <output className="num">{v.employees.toLocaleString("en-US")}</output></label>
              <input id="f-emp" type="range" min="10000" max="40000" step="1000" value={v.employees} onChange={set("employees")} /><small>BCG reports 33,000-plus employees. <Src id="clientZero" /></small></div>
            <div className="field"><label htmlFor="f-reg">Regular users saving time <output className="num">{v.regularShare}%</output></label>
              <input id="f-reg" type="range" min="10" max="90" step="1" value={v.regularShare} onChange={set("regularShare")} /><small>42% report about eight hours saved a week. <Src id="aiAtWork" />, cross-company</small></div>
            <div className="field"><label htmlFor="f-hrs">Hours saved per week <output className="num">{v.hoursPerWeek}</output></label>
              <input id="f-hrs" type="range" min="1" max="12" step="1" value={v.hoursPerWeek} onChange={set("hoursPerWeek")} /></div>
            <div className="field" style={{ marginBottom: 0 }}><label htmlFor="f-red">Saved time reaching client value <output className="num">{v.redirected}%</output></label>
              <input id="f-red" type="range" min="0" max="100" step="5" value={v.redirected} onChange={set("redirected")} /><small>Assumption. {v.weeks} working weeks a year, also assumed.</small></div>
          </div>
          <div className="result" aria-live="polite">
            <Est>Illustration</Est>
            <div className="big num" style={{ marginTop: 10 }}>{big(hours)}</div>
            <p>hours a year reaching client value under these inputs.</p>
            <p>Each 10 points of saved time redirected adds about <b className="num">{big(plus10)}</b> hours a year.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

// ─── First 90 days ──────────────────────────────────────────────────────────────
function Plan() {
  return (
    <div className="view">
      <section className="head">
        <p className="eyebrow">How I would start</p>
        <h2>The first 90 days listen, measure and sequence before any new spend</h2>
        <p className="sub">The plan replaces every estimate on this site with BCG’s own evidence, then brings a funded wave plan to the leadership team.</p>
      </section>
      <section className="phases">
        {PLAN.map((p) => (
          <div className="phase" key={p.phase}>
            <span className="d">{p.days}</span>
            <h3>{p.phase}</h3>
            <ul>{p.items.map((i) => <li key={i}>{i}</li>)}</ul>
            <div className="out">Delivers<b>{p.deliverable}</b></div>
          </div>
        ))}
      </section>
      <section className="two">
        <div>
          <h3>Where I would lean on the team</h3>
          <p className="sub">Devices, connectivity and meeting-room technology are new ground for me. The people who run that estate know it best, and my first month includes time learning it from them.</p>
        </div>
        <div>
          <h3>What I bring</h3>
          <p className="sub">An adoption playbook I have used on three engagements across two business units at a Fortune 100 firm, AI tools I have built myself, and 28 years of doing most of the jobs workplace technology is meant to serve.</p>
        </div>
      </section>
    </div>
  );
}
