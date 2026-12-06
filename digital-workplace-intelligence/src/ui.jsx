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

// A measure tile: label, value, and the before/after it moved from.
export function Tile({ label, value, from, good, note }) {
  return (
    <div className={"tile" + (good ? " good" : "")}>
      <div className="tl">{label}</div>
      <div className="tv num">{value}</div>
      {from && <div className="tf num">{from}</div>}
      {note && <div className="tf">{note}</div>}
    </div>
  );
}

export function Meter({ now, base, bar, served }) {
  return (
    <div className={"meter" + (served ? " served" : "")} role="img" aria-label={`${Math.round(now * 100)}% of needs met`}>
      <i style={{ width: Math.round(now * 100) + "%" }} />
      {base != null && <span className="base" style={{ left: Math.round(base * 100) + "%" }} />}
      {bar != null && <span className="goal" style={{ left: Math.round(bar * 100) + "%" }} />}
    </div>
  );
}
