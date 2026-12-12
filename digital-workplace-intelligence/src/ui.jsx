import React from "react";
import { SOURCES, AREAS } from "./data.js";

export function Src({ id }) {
  const s = SOURCES[id];
  return <a href={s.url} target="_blank" rel="noreferrer">{s.label}</a>;
}
export const Label = ({ children = "Sample data", kind = "est", sem }) => {
  const text = String(children);
  const k = sem || (/hypothes/i.test(text) ? "hypothesis" : /estimate|proposal|outside-in/i.test(text) ? "estimate" : /sample|illustrat/i.test(text) ? "sample" : null);
  return <span className={"tag " + kind}>{k && kind === "est" && <Icon k={k} size={12} />}{children}</span>;
};
export const Arrow = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7h9M7.5 3.5 11 7l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
export const Check = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="m3 7.5 2.6 2.6L11 4.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
export const AreaChip = ({ area }) => <span className="area"><span className={"dot " + AREAS[area].tone} />{AREAS[area].short}</span>;
export const Id = ({ o }) => <span className={"id " + AREAS[o.area].tone}><i>{o.n}</i></span>;

export function PersonPortrait({ name, src, size = "sm", decorative = false }) {
  const [failedSrc, setFailedSrc] = React.useState(null);
  const initials = name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase();
  const label = `Synthetic portrait of ${name}`;
  return (
    <span className={`person-portrait ${size}`}>
      {src && failedSrc !== src
        ? <img src={src} alt={decorative ? "" : label} width="40" height="40" decoding="async" onError={() => setFailedSrc(src)} />
        : <span role={decorative ? undefined : "img"} aria-label={decorative ? undefined : `${name}, portrait unavailable`} aria-hidden={decorative || undefined}>{initials}</span>}
    </span>
  );
}

// ─── Semantic icons ─────────────────────────────────────────────────────────────
// One restrained stroke set, drawn in a 24px box. No icon library.
const P = {
  priority: <><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /><path d="M12 9v4M12 17h.01" /></>,
  next: <><circle cx="12" cy="12" r="9.5" /><path d="M8 12h8M12.5 8.5 16 12l-3.5 3.5" /></>,
  open: <circle cx="12" cy="12" r="9" />,
  done: <><circle cx="12" cy="12" r="9.5" /><path d="m8 12.2 2.7 2.7 5.3-5.6" /></>,
  blocked: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>,
  waiting: <><circle cx="12" cy="12" r="9.5" /><path d="M12 7v5l3.2 2" /></>,
  off: <circle cx="12" cy="12" r="9" strokeDasharray="3 3.4" />,
  sample: <><path d="M10 2.5v6L4.6 18a2 2 0 0 0 1.7 3h11.4a2 2 0 0 0 1.7-3L14 8.5v-6" /><path d="M8.5 2.5h7M7.2 15h9.6" /></>,
  estimate: <path d="M4 9.5c2.5-3 5-3 8 0s5.5 3 8 0M4 16c2.5-3 5-3 8 0s5.5 3 8 0" />,
  hypothesis: <><circle cx="12" cy="12" r="9.5" /><path d="M9.3 9.2a2.9 2.9 0 0 1 5.6 1c0 1.9-2.9 2.4-2.9 4M12 17.3h.01" /></>,
  sourced: <><path d="M12 2.5 4.5 5.5v6c0 4.6 3.2 8.3 7.5 10 4.3-1.7 7.5-5.4 7.5-10v-6z" /><path d="m9 12 2.2 2.2 4-4.2" /></>,
  validate: <><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  handoff: <><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7" /><path d="M12 15V3M7.5 7.5 12 3l4.5 4.5" /></>,
  info: <><circle cx="12" cy="12" r="9.5" /><path d="M12 11v6M12 7.5h.01" /></>,
  date: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  scope: <><circle cx="12" cy="12" r="9.5" /><circle cx="12" cy="12" r="4.5" /><path d="M12 11.5v1" /></>,
  // Day spine stages
  plan: <path d="M10 6h10M10 12h10M10 18h10M3.5 6l1.3 1.3L7.5 4.6M3.5 12l1.3 1.3 2.7-2.7M3.5 18l1.3 1.3 2.7-2.7" />,
  find: <><circle cx="11" cy="11" r="7" /><path d="m20.5 20.5-4.4-4.4" /></>,
  setup: <><path d="M4 6h8M18 6h2M4 12h2M12 12h8M4 18h10M20 18h0" /><circle cx="15" cy="6" r="2.2" /><circle cx="9" cy="12" r="2.2" /><circle cx="17" cy="18" r="2.2" /></>,
  check: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4V2.8h6V4M9 13l2 2 4-4.2" /></>,
  do: <path d="M7 4.5v15l12-7.5z" />,
  track: <path d="M2.5 20.5h19M6 20V11M12 20V4M18 20v-6" />,
  fix: <path d="M14.7 6.3a4 4 0 0 0-5 5L3 18l3 3 6.7-6.7a4 4 0 0 0 5-5l-2.6 2.6-2.4-.6-.6-2.4z" />,
  close: <path d="M5 21V4h11l-2 4 2 4H5" />,
  screen: <><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M8 21h8M12 17v4" /></>,
  whiteboard: <><rect x="4" y="3" width="16" height="17" rx="1.5" /><path d="m7 14 3-3 2 2 4-5M7 17h10" /></>,
  seats: <><circle cx="8" cy="7" r="2.5" /><circle cx="16" cy="7" r="2.5" /><path d="M4.5 17.5v-2a3.5 3.5 0 0 1 7 0v2M12.5 17.5v-2a3.5 3.5 0 0 1 7 0v2" /></>,
  transcript: <><path d="M5 3h14v18H5z" /><path d="M8 7h8M8 11h8M8 15h5" /></>,
  facilitator: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
};
export const Icon = ({ k, size = 14 }) => (
  <svg className="ico" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{P[k]}</svg>
);

export function CalendarDate({ date = new Date() }) {
  const year = new Intl.DateTimeFormat(undefined, { year: "numeric" }).format(date);
  const month = new Intl.DateTimeFormat(undefined, { month: "short" }).format(date);
  const day = new Intl.DateTimeFormat(undefined, { day: "2-digit" }).format(date);
  const label = new Intl.DateTimeFormat(undefined, { dateStyle: "full" }).format(date);
  return (
    <span className="calendar-date" role="img" aria-label={`Today, ${label}`} title={`Today, ${label}`}>
      <span className="calendar-date-year">{year}</span>
      <span className="calendar-date-month">{month}</span>
      <span className="calendar-date-day">{day}</span>
    </span>
  );
}

export function BrandMark({ src, label, fallback, tone, size = 30, className = "" }) {
  const [failed, setFailed] = React.useState(false);
  const hasImage = Boolean(src) && !failed;
  const classes = `provider-mark ${tone || ""}${hasImage ? " brand-icon" : " fallback"}${className ? ` ${className}` : ""}`;
  return hasImage
    ? <img className={classes} src={src} width={size} height={size} alt="" title={label} onError={() => setFailed(true)} />
    : <span className={classes} role="img" aria-label={label} title={label}>{fallback || label?.charAt(0) || "?"}</span>;
}

export const ProviderMark = ({ mark, tone, label, brandIcon, size = 30 }) => (
  <BrandMark src={brandIcon} label={label} fallback={mark} tone={tone} size={size} />
);

const MEETHUB_BRAND_ASSETS = {
  mark: { light: "/brand/meethub/mark-light.svg", dark: "/brand/meethub/mark-dark.svg" },
  wordmark: { light: "/brand/meethub/wordmark-light.svg", dark: "/brand/meethub/wordmark-dark.svg" },
};

export const JOONTA_TAGLINE = "Your workday. Connected.";

// Keep both theme assets in the DOM so CSS can follow an explicit theme or the
// user's system preference without re-rendering the shell.
export function JoontaBrand({ treatment = "wordmark", className = "" }) {
  if (treatment === "lockup") {
    return (
      <span className={`meethub-brand meethub-brand-lockup${className ? ` ${className}` : ""}`} role="img" aria-label="Joonta">
        {["light", "dark"].map((theme) => (
          <span key={theme} className={`meethub-lockup-layer meethub-lockup-${theme}`}>
            <img src={MEETHUB_BRAND_ASSETS.mark[theme]} alt="" aria-hidden="true" />
            <img src={MEETHUB_BRAND_ASSETS.wordmark[theme]} alt="" aria-hidden="true" />
          </span>
        ))}
      </span>
    );
  }
  const assets = MEETHUB_BRAND_ASSETS[treatment] || MEETHUB_BRAND_ASSETS.wordmark;
  return (
    <span className={`meethub-brand meethub-brand-${treatment}${className ? ` ${className}` : ""}`} role="img" aria-label="Joonta">
      <img className="meethub-brand-light" src={assets.light} alt="" aria-hidden="true" />
      <img className="meethub-brand-dark" src={assets.dark} alt="" aria-hidden="true" />
    </span>
  );
}

// The status vocabulary. Every status in the app is one of these: an icon, a tone
// (color) and a label, so meaning never rests on color or on the icon alone.
export const SEM = {
  priority:   { tone: "warn", label: "Priority", tip: "The item that most needs attention for this group today." },
  next:       { tone: "info", label: "Next", tip: "The recommended next step." },
  open:       { tone: "",     label: "Open", tip: "On today’s path and not started." },
  done:       { tone: "good", label: "Done", tip: "Completed. Its result is carried to the hub." },
  waiting:    { tone: "warn", label: "Waiting", tip: "Cannot start until earlier steps finish." },
  off:        { tone: "",     label: "Not on path", tip: "Not part of this group’s day. Still available." },
  blocked:    { tone: "bad",  label: "Blocked", tip: "Needs BCG internal data or access. Each one has a next step." },
  sample:     { tone: "info", label: "Sample", tip: "Invented for this prototype. Not BCG data and not a live system." },
  estimate:   { tone: "warn", label: "Estimate", tip: "The author’s directional estimate. Not measured." },
  hypothesis: { tone: "warn", label: "Hypothesis", tip: "Untested. No BCG employee was interviewed." },
  sourced:    { tone: "good", label: "Sourced", tip: "Public source with a link, a date and a stated scope." },
  validate:   { tone: "warn", label: "Needs validation", tip: "Not yet confirmed. The claim ledger says how to confirm it." },
  handoff:    { tone: "good", label: "Ready to hand off", tip: "A finished result that can be passed on at close-out." },
};
const BY_LABEL = {
  Sourced: "sourced", "Needs validation": "validate", "To validate": "validate", "Re-check pending": "validate", Sample: "sample", Estimate: "estimate", Assumption: "estimate",
  Hypothesis: "hypothesis", Blocked: "blocked", "Not started": "open", Done: "done", Closed: "done", "In plan": "done", Next: "next", "In progress": "next",
  Open: "open", "Not in plan": "open", Waiting: "waiting", "Not on path": "off", Ready: "handoff", Priority: "priority",
};
const TONE = { good: "good", warn: "warn", bad: "bad", info: "info" };

// Confidence as three bars plus the word.
const LEVEL = { High: 3, Medium: 2, Low: 1, None: 0 };
export const Conf = ({ level }) => (
  <span className={"conf l" + LEVEL[level]} title={`Confidence: ${level}`}>
    <span className="bars" aria-hidden="true"><i /><i /><i /></span><span className="sr">Confidence </span>{level}
  </span>
);

// Status chip: icon + label. `sem` names the vocabulary entry when the label is free text.
export function Status({ children, kind, sem }) {
  if (typeof children === "string" && children in LEVEL) return <Conf level={children} />;
  const key = sem || BY_LABEL[children];
  const tone = kind ?? (key ? SEM[key].tone : "");
  return <span className={"st-chip " + (TONE[tone] || "")}>{key && <Icon k={key} size={12} />}{children}</span>;
}

// Tooltip that works on hover, keyboard focus and touch or click. The trigger is a
// real button with an accessible name; the popup is positioned inside the viewport.
//
// Three independent reasons to be open, so input types cannot cancel each other:
//   hover — a mouse pointer is over the trigger (pointer events with pointerType
//           "mouse" only; a tap also fires compatibility mouseenter/mouseleave,
//           which must not open and then immediately close the popup)
//   focus — focus arrived without a pointer press (keyboard or script)
//   pin   — the trigger was tapped or clicked; the next tap or click unpins
// Escape and blur clear all three.
export function Tip({ label, tip, children, className = "" }) {
  const [why, setWhy] = React.useState({ hover: false, focus: false, pin: false });
  const [pos, setPos] = React.useState(null);
  const ref = React.useRef(null);
  const pressed = React.useRef(false);
  const id = React.useId();
  const open = why.hover || why.focus || why.pin;
  const set = (patch) => setWhy((w) => ({ ...w, ...patch }));
  const closeAll = () => setWhy({ hover: false, focus: false, pin: false });

  const place = () => {
    if (!ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const w = Math.min(280, window.innerWidth - 16);
    const left = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, window.innerWidth - w - 8));
    const up = r.bottom + 150 > window.innerHeight && r.top > 160;
    setPos(up ? { left, width: w, bottom: window.innerHeight - r.top + 6 } : { left, width: w, top: r.bottom + 6 });
  };
  // Keep the popup attached to its trigger while open; scrolling does not dismiss it.
  React.useEffect(() => {
    if (!open) { setPos(null); return undefined; }
    place();
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => { window.removeEventListener("scroll", place, true); window.removeEventListener("resize", place); };
  }, [open]);

  return (
    <span className="tip">
      <button ref={ref} type="button" className={"tip-b " + className} aria-label={label} aria-describedby={open && pos ? id : undefined} aria-expanded={open}
        onPointerEnter={(e) => { if (e.pointerType === "mouse") set({ hover: true }); }}
        onPointerLeave={(e) => { if (e.pointerType === "mouse") set({ hover: false }); }}
        onPointerDown={() => { pressed.current = true; }}
        onFocus={() => { if (!pressed.current) set({ focus: true }); }}
        onBlur={() => { pressed.current = false; closeAll(); }}
        onClick={(e) => { e.stopPropagation(); pressed.current = false; setWhy((w) => ({ ...w, pin: !w.pin })); }}
        onKeyDown={(e) => { if (e.key === "Escape") closeAll(); }}>{children}</button>
      {open && pos && <span role="tooltip" id={id} className="tip-pop" style={pos}><b>{label}</b>{tip}</span>}
    </span>
  );
}

// Icon-only status with its meaning in a tooltip.
export const Sig = ({ k, tip }) => (
  <Tip label={SEM[k].label} tip={tip || SEM[k].tip} className={"sig " + (TONE[SEM[k].tone] || "")}><Icon k={k} size={13} /></Tip>
);
// "More about this" button: an info icon with a tooltip.
export const Info = ({ label = "Details", children }) => <Tip label={label} tip={children} className="info"><Icon k="info" size={14} /></Tip>;

// Minutes before and after, as one compact signal.
export const Mins = ({ from, to, done }) => (
  <span className={"mins num" + (done ? " done" : "")} title={done ? `Now ${to} min, was ${from} min (sample)` : `${from} min today, ${to} min after (sample)`}>
    <Icon k="waiting" size={12} />{done ? <><b>{to}</b><s>{from}</s></> : <><b>{from}</b><span aria-hidden="true">→</span>{to}</>} min<span className="sr"> (sample minutes)</span>
  </span>
);

// Small disclosure for secondary explanation.
export const More = ({ summary = "Details", children, open }) => <details className="more" open={open}><summary>{summary}</summary><div className="more-b">{children}</div></details>;

// The key to the icon system.
export function Legend() {
  const rows = [["State", ["next", "open", "done", "waiting", "off", "priority", "handoff"]], ["Evidence", ["sourced", "validate", "hypothesis", "estimate", "sample", "blocked"]]];
  return (
    <details className="legend">
      <summary><Icon k="info" size={14} /> Key</summary>
      <div className="legend-b" role="group" aria-label="Icon key">
        {rows.map(([h, keys]) => (
          <div key={h}><span className="cap-l">{h}</span>
            <ul>{keys.map((k) => <li key={k}><span className={"st-chip " + (TONE[SEM[k].tone] || "")}><Icon k={k} size={12} />{SEM[k].label}</span><span>{SEM[k].tip}</span></li>)}</ul></div>
        ))}
        <div><span className="cap-l">Confidence</span><p className="conf-row"><Conf level="High" /><Conf level="Medium" /><Conf level="Low" /><Conf level="None" /><span>How far a figure can be trusted.</span></p></div>
      </div>
    </details>
  );
}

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

const MICON = { Plan: "plan", Adoption: "done", Workday: "waiting", Evidence: "sourced", Friction: "priority", Moves: "next", "Largest open friction": "priority", Claims: "sourced", Sources: "find", Review: "blocked", Ranking: "track", Outcomes: "scope", Gaps: "priority", Waves: "track", Group: "scope", "Widest gap": "priority", Selected: "scope" };
// Compact grouped metrics: [{ label, items: [{ v, k, kind, from }] }]
export function MStrip({ groups, live }) {
  return (
    <div className="mstrip" aria-live={live ? "polite" : undefined}>
      {groups.map((g) => (
        <div className="mgroup" key={g.label}>
          <div className="mg-l">{(g.icon || MICON[g.label]) && <Icon k={g.icon || MICON[g.label]} size={13} />}{g.label}{g.tag && <Sig k={g.tag.toLowerCase()} />}</div>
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
