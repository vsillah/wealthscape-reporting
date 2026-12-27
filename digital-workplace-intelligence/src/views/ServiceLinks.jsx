import React from 'react';
import { ASSUMPTIONS, LINKS, SERVICES, relationships } from '../serviceLeadershipModel.js';
import { Icon } from '../ui.jsx';
import { useWidth } from '../useWidth.js';

const LIMIT = ASSUMPTIONS.loadLimit;
const percent = (n) => `${Math.round(n * 100)}%`;
const NODE = 58;
// [as read by the service affected, as read by the one that affects it, what the line means]
const KINDS = {
  limits: ['Limits it', 'It limits', 'Limits'],
  feeds: ['Sends it work', 'It sends work to', 'Sends work'],
  helps: ['Makes it easier', 'It makes easier', 'Makes easier'],
};
const nameOf = (id) => SERVICES.find((s) => s.id === id).name;

// Work moves left to right on a wide page and top to bottom on a narrow one. What review learns comes back round the outside.
function layout(width) {
  if (width >= 460) {
    const gap = 36, w = (width - gap * 3) / 4, col = (i) => i * (w + gap);
    const at = { integrations: [col(0), 66], onboarding: [col(1), 66], desk: [col(2), 22], onsite: [col(2), 110], review: [col(3), 66] };
    const right = (id, dy = 0) => [at[id][0] + w, at[id][1] + NODE / 2 + dy], left = (id, dy = 0) => [at[id][0] - 5, at[id][1] + NODE / 2 + dy];
    const line = (a, b) => `M${a}L${b}`;
    const [rx, bx] = [col(3) + w / 2, col(1) + w / 2];
    return { height: 170, nodes: Object.fromEntries(Object.entries(at).map(([id, [x, y]]) => [id, [x, y, w]])), paths: {
      setup: line(right('integrations'), left('onboarding')),
      help: line(right('onboarding', -12), left('desk')),
      share: line([col(2), 110 + NODE / 2], [col(1) + w + 5, 66 + NODE / 2 + 12]),
      notes: line(right('desk'), left('review', -12)),
      rooms: line(right('onsite'), left('review', 12)),
      lessons: `M${rx},66V14Q${rx},6 ${rx - 8},6H${bx + 8}Q${bx},6 ${bx},14V61`,
    } };
  }
  const gutter = 26, gap = 30, full = width - gutter, half = (full - 14) / 2, y = (i) => i * (NODE + gap);
  const [l, r] = [half / 2, half * 1.5 + 14], edge = width - 6;
  return { height: y(3) + NODE, nodes: { integrations: [0, y(0), full], onboarding: [0, y(1), full], desk: [0, y(2), half], onsite: [half + 14, y(2), half], review: [0, y(3), full] }, paths: {
    setup: `M${full / 2},${y(0) + NODE}V${y(1) - 5}`,
    help: `M${l},${y(1) + NODE}V${y(2) - 5}`,
    share: `M${r},${y(2)}V${y(1) + NODE + 5}`,
    notes: `M${l},${y(2) + NODE}V${y(3) - 5}`,
    rooms: `M${r},${y(2) + NODE}V${y(3) - 5}`,
    lessons: `M${full},${y(3) + NODE / 2}H${edge - 8}Q${edge},${y(3) + NODE / 2} ${edge},${y(3) + NODE / 2 - 8}V${y(1) + NODE / 2 + 8}Q${edge},${y(1) + NODE / 2} ${edge - 8},${y(1) + NODE / 2}H${full + 5}`,
  } };
}

const Swatch = ({ kind }) => <svg width="26" height="8" aria-hidden="true"><line className={`sl-link ${kind}`} x1="1" x2="25" y1="4" y2="4" /></svg>;

function Side({ title, empty, links, word }) {
  return <section aria-label={title}><h3>{title}</h3>
    {links.length === 0 ? <p className="muted">{empty}</p> : <ul>{links.map((l) => <li key={l.id}>
      <p><span className="muted">{KINDS[l.kind][word]}{word === 0 ? ':' : ''}</span> <b>{nameOf(l.other)}</b></p>
      <p>{l.why}</p>
      <small className={`num${l.room < 0 ? ' sl-flag' : ''}`}>{l.room < 0 ? 'Over its limit now.' : l.room < 1 ? 'No room left before its limit.' : `Can take ${Math.floor(l.room)} h more a week before its limit.`}</small>
    </li>)}</ul>}
  </section>;
}

// Which services feed, limit or help one another. The map shows all five, and the text covers the chosen one.
export default function ServiceLinks({ result, serviceId, place, onOpen }) {
  const [ref, width] = useWidth(560);
  const { height, nodes, paths } = layout(width);
  const { reliesOn, affects } = relationships(result, serviceId);
  const loadOf = (id) => result.services.find((s) => s.id === id).load;
  const over = loadOf(serviceId) > LIMIT;
  const upstream = reliesOn.filter((l) => l.room < 0);
  const mine = (l) => l.from === serviceId || l.to === serviceId;
  const lead = over ? `${nameOf(serviceId)} is over its limit${place}, so watch what it affects.`
    : upstream.length ? `${upstream.map((l) => nameOf(l.other)).join(' and ')} is over its limit${place}, and that affects this service.`
      : `Nothing that affects ${nameOf(serviceId)} is over its limit${place}.`;

  return <section className="card sl-links" aria-labelledby="sl-links-heading">
    <h2 id="sl-links-heading">How the services connect</h2>
    <p className="muted">All five, in week {result.horizon.to}. Choose one to follow its links.</p>
    <div className="sl-net" ref={ref} style={{ height }} role="group" aria-label="Services and how they connect">
      <svg width={width} height={height} aria-hidden="true">
        <defs>{['', 'on'].map((on) => <marker key={on} id={`sl-tip${on}`} className={`sl-tip ${on}`} viewBox="0 0 8 8" refX="5" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0L8,4L0,8z" /></marker>)}</defs>
        {[...LINKS].sort((a, b) => mine(a) - mine(b)).map((l) => <path key={l.id} className={`sl-link ${l.kind}`} data-on={mine(l) || undefined} d={paths[l.id]} markerEnd={`url(#sl-tip${mine(l) ? 'on' : ''})`} />)}
      </svg>
      {['integrations', 'onboarding', 'desk', 'onsite', 'review'].map((id) => {
        const [left, top, w] = nodes[id], load = loadOf(id);
        return <button key={id} type="button" aria-pressed={id === serviceId} style={{ left, top, width: w, height: NODE }} onClick={() => onOpen(id)}>
          <span>{nameOf(id)}</span><small className={`num${load > LIMIT ? ' sl-flag' : ''}`}>{load > LIMIT && <Icon k="priority" size={11} />}{percent(load)}<span className="sr"> of capacity{load > LIMIT ? ', over the limit' : ''}</span></small>
        </button>;
      })}
    </div>
    <ul className="sl-key" aria-label="Link key">{Object.entries(KINDS).map(([kind, words]) => <li key={kind}><Swatch kind={kind} />{words[2]}</li>)}</ul>
    <p className="sl-lead"><b>{lead}</b></p>
    <div className="sl-sides">
      <Side title="What affects it" empty="Nothing else in this sample." links={reliesOn} word={0} />
      <Side title="What it affects" empty="Nothing else in this sample." links={affects} word={1} />
    </div>
    <p className="sl-caveat">These links are invented. They show what to watch and add no hours to the figures. Only borrowing a person moves hours between services.</p>
  </section>;
}
