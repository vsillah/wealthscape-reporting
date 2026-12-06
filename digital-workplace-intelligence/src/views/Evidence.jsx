import React, { useState } from "react";
import { AREAS, GATES, PLAN, SOURCES } from "../data.js";
import { CLAIMS, SOURCE_LIST, QUESTIONS, sourceRef, VIEW_LABEL } from "../evidence.js";
import { WsHead, MStrip, Filter, Status, Label, Arrow, AreaChip, usePage, Pager, Empty, Icon, Conf } from "../ui.jsx";

const TABS = ["claims", "sources", "questions", "gates"];
const TYPE_SEM = { Hypothesis: 1, Estimate: 1, Sample: 1, Assumption: 1 };
const STATUS_OPTS = [["all", "All"], ["Sourced", "Sourced"], ["Needs validation", "To validate"], ["Sample", "Sample"]];

function ClaimLedger({ ctx }) {
  const { claimFilter, setClaimFilter, go } = ctx;
  const [status, setStatus] = useState("all");
  const [area, setArea] = useState("all");
  const [q, setQ] = useState("");
  const rows = CLAIMS.filter((c) =>
    (!claimFilter || claimFilter.includes(c.id)) &&
    (status === "all" || c.status === status) &&
    (area === "all" || c.area === area) &&
    (!q || (c.id + " " + c.text + " " + c.type).toLowerCase().includes(q.toLowerCase())));
  const pg = usePage(rows, 6);
  const reset = (fn) => (v) => { fn(v); pg.setPage(0); };
  const clear = () => { setStatus("all"); setArea("all"); setQ(""); setClaimFilter(null); pg.setPage(0); };
  const filtered = status !== "all" || area !== "all" || q || claimFilter;

  return (
    <section className="card">
      <div className="fbar">
        <Filter label="Status" value={status} onChange={reset(setStatus)} options={STATUS_OPTS} />
        <div className="fgroup"><label className="fg-l" htmlFor="claim-area">Area</label>
          <select id="claim-area" value={area} onChange={(e) => reset(setArea)(e.target.value)}>
            <option value="all">All areas</option>{Object.entries(AREAS).map(([k, a]) => <option key={k} value={k}>{a.name}</option>)}
          </select></div>
        <div className="fgroup grow"><label className="fg-l" htmlFor="claim-q">Search</label>
          <input id="claim-q" className="input sm" value={q} onChange={(e) => reset(setQ)(e.target.value)} placeholder="Claim text or id" autoComplete="off" /></div>
        {filtered && <button className="link" onClick={clear}>Clear filters</button>}
      </div>
      {claimFilter && <p className="linked">Showing {claimFilter.length} claim{claimFilter.length === 1 ? "" : "s"} linked from another workspace. <button className="link" onClick={() => { setClaimFilter(null); pg.setPage(0); }}>Show all claims</button></p>}

      {rows.length === 0 ? <Empty title="No claims match these filters." onClear={clear}>Try a different status or area, or clear the search.</Empty> : (
        <ul className="ledger">
          {pg.rows.map((c) => {
            const s = c.source && sourceRef(c.source);
            return (
              <li key={c.id}>
                <div className="lg-id"><b className="num">{c.id}</b><AreaChip area={c.area} /></div>
                <div className="lg-main">
                  <p>{c.text}</p>
                  <div className="lg-meta">
                    <Status>{c.status}</Status>
                    {c.type in TYPE_SEM ? (c.type !== c.status && <Status>{c.type}</Status>) : <span className="tag">{c.type}</span>}
                    <Conf level={c.confidence} />
                    <span className="kv" title="Date"><Icon k="date" size={12} /><span className="sr">Date </span><em>{c.date}</em></span>
                    <span className="kv" title="Scope"><Icon k="scope" size={12} /><span className="sr">Scope </span><em>{c.scope}</em></span>
                    {s ? <a className="srclink" href={SOURCES[c.source].url} target="_blank" rel="noreferrer" title={SOURCES[c.source].label}>{s.ref} · {SOURCES[c.source].kind}</a> : <span className="kv"><em>No source: author’s {c.type.toLowerCase()}</em></span>}
                  </div>
                  <details><summary>Raise confidence · used in <b className="num">{c.usedIn.length}</b></summary>
                    <p className="pad">{c.lift}</p>
                    <div className="row pad">{c.usedIn.map((v) => <button key={v} className="btn small" onClick={() => go(v)}>{VIEW_LABEL[v]} <Arrow /></button>)}</div>
                  </details>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <Pager pg={pg} noun="claims" />
    </section>
  );
}

function Sources({ ctx }) {
  return (
    <section className="card">
      {SOURCE_LIST.some((x) => !x.checked) && <p className="blocked"><Status>Re-check pending</Status><span>{SOURCE_LIST.filter((x) => !x.checked).map((x) => x.ref).join(", ")} not yet confirmed against the live page. <b>Next:</b> confirm the wording before sharing.</span></p>}
      <ul className="ledger">
        {SOURCE_LIST.map((s) => (
          <li key={s.key}>
            <div className="lg-id"><b className="num">{s.ref}</b></div>
            <div className="lg-main">
              <p><a href={s.url} target="_blank" rel="noreferrer">{s.label}</a></p>
              <div className="lg-meta">
                <Status>{s.checked ? "Sourced" : "Re-check pending"}</Status><span className="tag">{s.tier}</span>
                <span className="kv" title="Date"><Icon k="date" size={12} /><span className="sr">Date </span><em>{s.date}</em></span>
                <span className="kv" title="Scope"><Icon k="scope" size={12} /><span className="sr">Scope </span><em>{s.scope}</em></span>
              </div>
              <div className="row pad"><button className="btn small" onClick={() => ctx.seeEvidence(s.claims)}>{s.claims.length} claims <Arrow /></button></div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Questions() {
  return (
    <section className="card">
      <p className="blocked"><Status>Blocked</Status><span>Needs BCG internal data. <b>Next:</b> each opens at its gate.</span></p>
      <div className="scroll">
        <table className="tbl stack">
          <thead><tr><th>Question</th><th>How it closes</th><th>Gate</th><th>Status</th></tr></thead>
          <tbody>{QUESTIONS.map((x) => (
            <tr key={x.id}><td><span className="num muted">{x.id}</span> {x.text}</td><td data-label="How it closes">{x.close}</td>
              <td data-label="Gate" className="num">{GATES.find((g) => g.id === x.gate).day}</td><td data-label="Status"><Status>{x.status}</Status></td></tr>
          ))}</tbody>
        </table>
      </div>
    </section>
  );
}

function Gates() {
  return (
    <>
      <div className="gates">
        {GATES.map((g, i) => (
          <article className="card gate" key={g.id}>
            <div className="row between"><b><Icon k="close" size={13} /> {g.day} · {g.phase}</b><Status>{g.status}</Status></div>
            <p><span className="cap-l">Decision</span>{g.decision}</p>
            <span className="cap-l">What must be true</span>
            <ul className="plain">{g.criteria.map((c) => <li key={c}>{c}</li>)}</ul>
            <details><summary>Work in this phase <b className="num">{PLAN[i].items.length}</b></summary><ul className="plain">{PLAN[i].items.map((t) => <li key={t}>{t}</li>)}</ul></details>
            <p className="muted">Delivers: {PLAN[i].deliverable}. Opens {QUESTIONS.filter((q) => q.gate === g.id).length} question{QUESTIONS.filter((q) => q.gate === g.id).length === 1 ? "" : "s"}.</p>
          </article>
        ))}
      </div>
      <div className="notes">
        <p><b>Dependency.</b> Devices, connectivity and meeting-room technology are new ground for me. The first month includes time learning that estate from the people who run it.</p>
        <p><b>What I bring.</b> An adoption playbook used on three engagements across two business units at a Fortune 100 firm, tools I have built myself, and 28 years of doing most of the jobs workplace technology is meant to serve.</p>
      </div>
    </>
  );
}

export default function Evidence({ ctx, tab }) {
  const count = (st) => CLAIMS.filter((c) => c.status === st).length;
  return (
    <div className="ws">
      <WsHead crumb="Review / Evidence" title={VIEW_LABEL[tab]} desc="Every claim, with status, confidence, scope, date and source.">
        <Label>Outside-in · no BCG internal data</Label>
      </WsHead>
      <MStrip groups={[
        { label: "Claims", items: [{ v: CLAIMS.length, k: "in the ledger" }, { v: count("Sourced"), k: "sourced", kind: "good" }, { v: count("Needs validation"), k: "to validate", kind: "warn" }, { v: count("Sample"), k: "sample" }] },
        { label: "Sources", items: [{ v: SOURCE_LIST.length, k: "public sources" }, { v: SOURCE_LIST.filter((s) => s.checked).length, k: "re-checked", kind: SOURCE_LIST.every((s) => s.checked) ? "good" : "warn" }] },
        { label: "Review", items: [{ v: QUESTIONS.length, k: "questions blocked", kind: "bad" }, { v: GATES.length, k: "gates not started" }] },
      ]} />
      <div className="wtabs" role="tablist" aria-label="Evidence views">
        {TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => ctx.go(t)}>{VIEW_LABEL[t]}</button>)}
      </div>
      {tab === "claims" && <ClaimLedger ctx={ctx} />}
      {tab === "sources" && <Sources ctx={ctx} />}
      {tab === "questions" && <Questions />}
      {tab === "gates" && <Gates />}
    </div>
  );
}
