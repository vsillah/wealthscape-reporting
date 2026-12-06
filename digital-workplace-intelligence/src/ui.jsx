import React from "react";
import { SOURCES, AREAS } from "./data.js";

export function Src({ id }) {
  const s = SOURCES[id];
  return <a href={s.url} target="_blank" rel="noreferrer">{s.label}</a>;
}
export const Label = ({ children = "Sample data", kind = "est" }) => <span className={"tag " + kind}>{children}</span>;
export const Arrow = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7h9M7.5 3.5 11 7l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
export const Check = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="m3 7.5 2.6 2.6L11 4.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
export const AreaChip = ({ area }) => <span className="area"><span className={"dot " + AREAS[area].tone} />{AREAS[area].short}</span>;
export const Id = ({ o }) => <span className={"id " + AREAS[o.area].tone}><i>{o.n}</i></span>;

// Status chip. Kind picks the color: good, warn, bad, info or neutral.
const STATUS_KIND = { Sourced: "good", "Needs validation": "warn", Sample: "info", Blocked: "bad", "Not started": "", High: "good", Medium: "warn", Low: "", None: "bad", "Re-check pending": "warn", Estimate: "warn", Hypothesis: "warn", Done: "good", Next: "info", Open: "", Closed: "good" };
export const Status = ({ children, kind }) => <span className={"st-chip " + (kind ?? STATUS_KIND[children] ?? "")}>{children}</span>;

// Workspace header: where you are, what this surface is for, and its labels or actions.
export function WsHead({ crumb, title, desc, children }) {
  return (
    <header className="ws-head">
      <div>
        <p className="crumb">{crumb}</p>
        <h1>{title}</h1>
        {desc && <p className="ws-desc">{desc}</p>}
      </div>
      {children && <div className="ws-actions">{children}</div>}
    </header>
  );
}

// Compact grouped metrics: [{ label, items: [{ v, k, kind, from }] }]
export function MStrip({ groups, live }) {
  return (
    <div className="mstrip" aria-live={live ? "polite" : undefined}>
      {groups.map((g) => (
        <div className="mgroup" key={g.label}>
          <div className="mg-l">{g.label}{g.tag && <Label>{g.tag}</Label>}</div>
          <div className="mg-items">
            {g.items.map((m) => (
              <div className={"metric " + (m.kind || "")} key={m.k}>
                <b className="num">{m.v}</b>
                <span>{m.k}{m.from != null && <em className="num"> · was {m.from}</em>}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// A filter group: caption plus chips.
export function Filter({ label, value, onChange, options }) {
  return (
    <div className="fgroup" role="group" aria-label={label}>
      <span className="fg-l">{label}</span>
      {options.map(([v, text, tone]) => (
        <button key={v} className="chip" aria-pressed={value === v} onClick={() => onChange(v)}>{tone && <span className={"dot " + tone} />}{text}</button>
      ))}
    </div>
  );
}

export function usePage(items, size) {
  const [page, setPage] = React.useState(0);
  const pages = Math.max(1, Math.ceil(items.length / size));
  const p = Math.min(page, pages - 1);
  return { rows: items.slice(p * size, p * size + size), page: p, pages, setPage, from: items.length ? p * size + 1 : 0, to: Math.min(items.length, p * size + size), total: items.length };
}
export function Pager({ pg, noun = "items" }) {
  if (pg.total === 0) return null;
  return (
    <div className="pager">
      <span className="num">{pg.from}–{pg.to} of {pg.total} {noun}</span>
      <div className="row">
        <button className="btn small" disabled={pg.page === 0} onClick={() => pg.setPage(pg.page - 1)}>Previous</button>
        <span className="num pg-n">Page {pg.page + 1} of {pg.pages}</span>
        <button className="btn small" disabled={pg.page >= pg.pages - 1} onClick={() => pg.setPage(pg.page + 1)}>Next</button>
      </div>
    </div>
  );
}
export const Empty = ({ title, children, onClear }) => (
  <div className="empty-state" role="status"><b>{title}</b><p>{children}</p>{onClear && <button className="btn small" onClick={onClear}>Clear filters</button>}</div>
);

export function Meter({ now, base, bar, served }) {
  return (
    <div className={"meter" + (served ? " served" : "")} role="img" aria-label={`${Math.round(now * 100)}% of needs met`}>
      <i style={{ width: Math.round(now * 100) + "%" }} />
      {base != null && <span className="base" style={{ left: Math.round(base * 100) + "%" }} />}
      {bar != null && <span className="goal" style={{ left: Math.round(bar * 100) + "%" }} />}
    </div>
  );
}
