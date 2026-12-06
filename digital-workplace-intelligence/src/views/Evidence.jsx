import React, { useState } from "react";
import { AREAS, GATES, PLAN, SOURCES } from "../data.js";
import { CLAIMS, SOURCE_LIST, QUESTIONS, sourceRef, VIEW_LABEL } from "../evidence.js";
import { WsHead, MStrip, Filter, Status, Label, Arrow, AreaChip, usePage, Pager, Empty } from "../ui.jsx";

const TABS = ["claims", "sources", "questions", "gates"];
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
                    <span className="tag">{c.type}</span><Status>{c.status}</Status>
                    <span className="kv">Confidence <Status>{c.confidence}</Status></span>
                    <span className="kv">Scope <em>{c.scope}</em></span>
                    <span className="kv">Date <em>{c.date}</em></span>
                    {s ? <a className="srclink" href={SOURCES[c.source].url} target="_blank" rel="noreferrer">{s.ref} · {SOURCES[c.source].label}</a> : <span className="kv">Source <em>None. Author’s {c.type.toLowerCase()}.</em></span>}
                  </div>
                  <details><summary>How to raise confidence, and where it is used</summary>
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
      <p className="blocked"><Status>Re-check pending</Status> Figures were read through a summarizing fetch. Each source needs a second check against the live page before this is shared.</p>
      <ul className="ledger">
        {SOURCE_LIST.map((s) => (
          <li key={s.key}>
            <div className="lg-id"><b className="num">{s.ref}</b></div>
            <div className="lg-main">
              <p><a href={s.url} target="_blank" rel="noreferrer">{s.label}</a></p>
              <div className="lg-meta">
                <span className="tag">{s.kind}</span><span className="kv">Tier <em>{s.tier}</em></span>
                <span className="kv">Date <em>{s.date}</em></span><span className="kv">Scope <em>{s.scope}</em></span>
                <Status>{s.checked ? "Sourced" : "Re-check pending"}</Status>
              </div>
              <div className="row pad"><button className="btn small" onClick={() => ctx.seeEvidence(s.claims)}>{s.claims.length} claims rest on this source <Arrow /></button></div>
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
      <p className="blocked"><Status>Blocked</Status> These cannot be answered from outside BCG. Each one opens at the gate shown.</p>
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
            <div className="row between"><b>{g.day} · {g.phase}</b><Status>{g.status}</Status></div>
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
      <WsHead crumb="Review / Evidence" title={VIEW_LABEL[tab]} desc="Every claim in this prototype with its type, status, confidence, scope, date and source.">
        <Label>Outside-in · no BCG internal data</Label>
      </WsHead>
      <MStrip groups={[
        { label: "Claims", items: [{ v: CLAIMS.length, k: "in the ledger" }, { v: count("Sourced"), k: "sourced", kind: "good" }, { v: count("Needs validation"), k: "to validate", kind: "warn" }, { v: count("Sample"), k: "sample" }] },
        { label: "Sources", items: [{ v: SOURCE_LIST.length, k: "public sources" }, { v: SOURCE_LIST.filter((s) => s.checked).length, k: "re-checked", kind: "warn" }] },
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
