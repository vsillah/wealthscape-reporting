import React from "react";
import { ROLE_SCOPE, AREAS, MARKET_SIGNALS, SOURCES, CUSTOMER_PAINS, UNKNOWNS, PLAN } from "../data.js";
import { Label, Src } from "../ui.jsx";

export default function Evidence() {
  return (
    <div className="view">
      <section>
        <div className="head">
          <p className="eyebrow">What the role covers</p>
          <h2>The posting describes one portfolio with six kinds of responsibility</h2>
          <p className="sub">Paraphrased from the <Src id="posting" />, {SOURCES.posting.date}. Scope: this role. The first four are its named portfolios; the last two run across them.</p>
        </div>
        <div className="scope" style={{ marginTop: 20 }}>
          {ROLE_SCOPE.items.map((i) => (
            <div key={i.area} className="scell"><div className="k"><span className={"dot " + AREAS[i.area].tone} /> {AREAS[i.area].name}</div><p>{i.body}</p></div>
          ))}
        </div>
        <blockquote className="ask" style={{ margin: "22px 0 0" }}>
          <q>{ROLE_SCOPE.quote}</q>
          <cite>{ROLE_SCOPE.quoteContext}. <Src id="posting" /></cite>
        </blockquote>
      </section>

      <section>
        <div className="head">
          <p className="eyebrow">One lever: AI at work</p>
          <h2>BCG’s public numbers on AI point from usage toward value</h2>
          <p className="sub">Each figure comes from a public source. Two come from BCG’s cross-company survey and describe employers in general. This prototype uses no public figures for devices, rooms or support, so those parts run on sample data.</p>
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
          <div className="row"><h3>Friction worth testing</h3><Label>Hypotheses</Label></div>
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
        <div className="head">
          <p className="eyebrow">How I would start</p>
          <h2>The first 90 days listen, measure and sequence before any new spend</h2>
          <p className="sub">The plan replaces every estimate and sample value in this prototype with BCG’s own evidence, then brings a funded wave plan to the leadership team.</p>
        </div>
        <div className="phases" style={{ marginTop: 22 }}>
          {PLAN.map((p) => (
            <div className="phase" key={p.phase}>
              <span className="d">{p.days}</span>
              <h3>{p.phase}</h3>
              <ul>{p.items.map((i) => <li key={i}>{i}</li>)}</ul>
              <div className="out">Delivers<b>{p.deliverable}</b></div>
            </div>
          ))}
        </div>
      </section>

      <section className="two">
        <div>
          <h3>Where I would lean on the team</h3>
          <p className="sub">Devices, connectivity and meeting-room technology are new ground for me. The people who run that estate know it best, and my first month includes time learning it from them.</p>
        </div>
        <div>
          <h3>What I bring</h3>
          <p className="sub">An adoption playbook I have used on three engagements across two business units at a Fortune 100 firm, tools I have built myself, and 28 years of doing most of the jobs workplace technology is meant to serve.</p>
        </div>
      </section>
    </div>
  );
}
