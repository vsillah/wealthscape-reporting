import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ASSUMPTIONS, COMBINED_PLAN, HORIZONS, SCENARIOS, initialLeadershipState, leadershipContext, recommendations, simulate } from '../serviceLeadershipModel.js';
import { Filter, Icon, Label, WsHead } from '../ui.jsx';
import './ServiceLeadership.css';
import ServiceLeadershipProjection from './ServiceLeadershipProjection.jsx';

const hours = (n) => `${Math.round(n).toLocaleString('en-US')} h`;
const percent = (n) => `${Math.round(n * 100)}%`;
const money = (n) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const GROUPS = ['People', 'Tools and automation', 'Training', 'Product changes'];
const MEASURES = [
  ['demand', 'Demand', hours, 'per week, including rework'],
  ['capacity', 'Available capacity', hours, 'per week'],
  ['utilization', 'Utilization', percent, '90% planning limit'],
  ['rightFirstTime', 'Right first time', percent, 'finished without rework'],
  ['goodPerHour', 'Good work per hour', (n) => n.toFixed(2), 'items without rework / capacity hours'],
  ['waiting', 'Waiting work', hours, 'at the end of the horizon'],
  ['costPerUser', 'Cost per user', (n) => `$${n.toFixed(2)}`, 'monthly equivalent over this horizon'],
];

function LoadBar({ load, name }) {
  return <div className="sl-load" role="img" aria-label={`${name}: ${percent(load)} load; planning limit 90%`}>
    <div><i style={{ width: `${Math.min(100, load / 1.5 * 100)}%` }} /><span /></div><b className="num">{percent(load)}</b>
  </div>;
}

function Signal({ value }) {
  const label = value.tone === 'good' ? 'Good' : value.tone === 'warn' ? 'Watch' : 'Needs attention';
  return <span className={`sl-signal ${value.tone}`} role="img" aria-label={`${label}: ${value.basis}`} title={`${label}: ${value.basis}`}><Icon k={value.tone === 'good' ? 'done' : value.tone === 'warn' ? 'waiting' : 'priority'} size={16} /></span>;
}
function Trend({ value, metric }) {
  const ratio = ['utilization', 'rightFirstTime', 'load'].includes(metric);
  const magnitude = Math.abs(value.delta);
  const amount = ratio ? `${(magnitude * 100).toFixed(1)} pp` : metric === 'goodPerHour' ? magnitude.toFixed(magnitude > 0 && magnitude < .01 ? 3 : 2) : metric === 'costPerUser' ? `$${magnitude.toFixed(2)}` : hours(magnitude);
  const delta = value.direction === 'Single week' ? 'no interval' : `${value.delta > 0 ? '+' : value.delta < 0 ? '−' : ''}${amount}`;
  return <span className="sl-trend" role="img" aria-label={`${value.direction}: ${delta}`} title={`${value.direction}: ${delta}`}><span aria-hidden="true">{value.direction === 'Single week' ? '—' : value.delta > 0 ? '↗' : value.delta < 0 ? '↘' : '→'} {delta}</span></span>;
}

export default function ServiceLeadership({ state, setState, onOpenSupport }) {
  const { scenarioId, horizonId, selected, serviceId } = state;
  const detailRef = useRef(null);
  const tableRef = useRef(null);
  const [viewRequest, setViewRequest] = useState(0);
  const [detailUpdated, setDetailUpdated] = useState(false);
  const viewService = (id) => {
    setState((previous) => ({ ...previous, serviceId: id }));
    setViewRequest((request) => request + 1);
  };
  useLayoutEffect(() => {
    if (!viewRequest) return;
    const detail = detailRef.current;
    detail.querySelector('h2').focus({ preventScroll: true });
    detail.scrollIntoView({ block: window.matchMedia('(min-width: 1200px)').matches ? 'nearest' : 'start', behavior: 'instant' });
    setDetailUpdated(true);
  }, [viewRequest]);
  useEffect(() => {
    if (!viewRequest) return;
    const timeout = window.setTimeout(() => setDetailUpdated(false), 4000);
    return () => window.clearTimeout(timeout);
  }, [viewRequest]);
  const returnToServices = () => {
    const button = tableRef.current.querySelector(`[data-service-view="${serviceId}"]`);
    button.focus({ preventScroll: true });
    button.scrollIntoView({ block: 'center', behavior: 'instant' });
  };
  const patch = (values) => setState((previous) => ({ ...previous, ...values }));
  const before = simulate({ scenarioId, horizonId });
  const after = simulate(state);
  const context = leadershipContext(state);
  const ranked = recommendations(state);
  const best = ranked[0];
  const constraint = [...before.services].sort((a, b) => (b.demand - b.capacity) - (a.demand - a.capacity))[0];
  const constrained = constraint.load > ASSUMPTIONS.loadLimit;
  const row = after.services.find((s) => s.id === serviceId);
  const toggle = (id) => setState((previous) => ({ ...previous, selected: previous.selected.includes(id) ? previous.selected.filter((x) => x !== id) : [...previous.selected, id] }));
  const changed = selected.length > 0;
  const isPlan = COMBINED_PLAN.length === selected.length && COMBINED_PLAN.every((id) => selected.includes(id));
  const maxWaiting = Math.max(1, ...before.weeks.map((w) => w.waiting), ...after.weeks.map((w) => w.waiting));

  return <div className="ws sl">
    <WsHead crumb="Operations" title="Service leadership" desc="Compare service demand and capacity, find the constraint, and test a supply change.">
      <Label>Sample data</Label>
      <button className="btn small" onClick={() => setState(initialLeadershipState())} disabled={JSON.stringify(state) === JSON.stringify(initialLeadershipState())}>Start over</button>
    </WsHead>
    <div className="sl-controls">
      <div className="sl-horizon"><span>Horizon</span><div className="seg" role="group" aria-label="Horizon">{HORIZONS.map((h) => <button key={h.id} aria-pressed={horizonId === h.id} onClick={() => patch({ horizonId: h.id })}>{h.name}</button>)}</div></div>
      <Filter label="Scenario" value={scenarioId} onChange={(id) => patch({ scenarioId: id })} options={SCENARIOS.map((s) => [s.id, s.name])} />
    </div>
    <section className="card sl-answer" aria-label="Capacity answer">
      <div role="status" aria-live="polite" aria-atomic="true">
        <h2><Icon k={constrained ? 'priority' : 'done'} size={16} /> Demand and supply</h2>
        <p>{constrained ? <>Supply covers demand overall ({percent(before.kpi.utilization)} load), but <b>{constraint.name.toLowerCase()}</b> is {constraint.demand > constraint.capacity ? `short by ${hours(constraint.demand - constraint.capacity)} a week` : 'above the 90% planning limit'}; by week {before.horizon.weeks}, that is <b>{hours(before.kpi.waiting)} of waiting work</b>.</> : <>Every service is within the 90% planning limit ({percent(before.kpi.utilization)} overall load), with no waiting work by week {before.horizon.weeks}.</>}</p>
        {changed && <p className="sl-plan-answer">Selected changes: {hours(after.kpi.waiting)} waiting at week {after.horizon.weeks}; {after.clearWeek === 0 ? 'no waiting work builds up' : after.clearWeek ? `cleared in week ${after.clearWeek}` : 'waiting work remains at the end of this horizon'}.</p>}
      </div>
      <div className="sl-next">
        <b>{constrained ? `First to consider: ${best.name.toLowerCase()}` : 'Hold capacity; review the release scenario'}</b>
        <span>{constrained ? `${hours(best.removed)} less waiting work by week ${before.horizon.weeks}. ${money(best.oneOff)} one-off; ${money(best.monthly)} monthly at full effect.` : 'No supply change is needed for the normal quarter.'}</span>
        {constrained && <button className="btn small primary" onClick={() => patch({ selected: [best.id], serviceId: 'onboarding' })} disabled={selected.length === 1 && selected[0] === best.id}>Test this change</button>}
      </div>
    </section>
    <p className="sl-period">{context.period} · synthetic projection</p>
    <section className="sl-measures" aria-label="Seven service measures">{MEASURES.map(([key, name, show, unit]) => <div className="card" key={key}>
      <h2>{name}<Signal value={context.signals[key]} /></h2><strong className="num">{show(after.kpi[key])}</strong><small>{unit}</small><Trend value={context.trends[key]} metric={key} />{changed && <small>Before: {show(before.kpi[key])}</small>}
    </div>)}</section>
    <ServiceLeadershipProjection key={`${scenarioId}-${horizonId}`} result={after} scenarioName={SCENARIOS.find((s) => s.id === scenarioId).name} />
    <div className="sl-service-workspace">
    <section ref={tableRef} className="card" aria-labelledby="sl-services-heading">
      <div className="sec-head"><h2 id="sl-services-heading">Service demand and capacity</h2><span className="muted">{changed ? 'Selected plan, final week' : 'Before changes'} · weekly hours · 90% limit</span></div>
      <p className="sl-period">{context.period} · synthetic projection</p>
      <table className="tbl stack sl-services">
        <thead><tr><th scope="col">Service</th><th scope="col">Demand / capacity</th><th scope="col">Load</th><th scope="col">Right first time</th><th scope="col">What needs attention</th><th scope="col">Projected load trend</th><th scope="col">Details</th></tr></thead>
        <tbody>{[...after.services].sort((a, b) => (b.demand - b.capacity) - (a.demand - a.capacity)).map((s) => <tr key={s.id} id={`sl-service-${s.id}`} data-selected={s.id === serviceId || undefined}>
          <td><b>{s.name}</b><small>Baseline {s.people} people · {s.area}</small></td>
          <td data-label="Demand / capacity" className="num"><span className="sl-cellvalue">{hours(s.demand)} / {hours(s.capacity)}<Signal value={context.rows[s.id].load} /></span></td>
          <td data-label="Load"><span className="sl-cellvalue"><LoadBar load={s.load} name={s.name} /><Signal value={context.rows[s.id].load} /></span></td>
          <td data-label="Right first time" className="num"><span className="sl-cellvalue">{percent(s.rightFirstTime)}<Signal value={context.rows[s.id].quality} /></span></td>
          <td data-label="Attention">{s.id === 'desk' && s.worstQueue.load > .9 ? <span className="sl-flag"><Icon k="priority" size={13} />{s.worstQueue.name}: {percent(s.worstQueue.load)} load</span> : s.load > .9 ? <span className="sl-flag"><Icon k="priority" size={13} />Not enough trained people</span> : <><span aria-hidden="true">—</span><span className="sr">No additional constraint flagged</span></>}</td>
          <td data-label="Load trend"><Trend value={context.rows[s.id].trend} metric="load" /></td>
          <td><button className="btn small" aria-label={`View ${s.name.toLowerCase()}`} aria-pressed={serviceId === s.id} aria-controls="sl-selected-service" data-service-view={s.id} onClick={() => viewService(s.id)}>View</button>{s.id === 'desk' && <button className="btn small" onClick={onOpenSupport}>Open Support operations</button>}</td>
        </tr>)}</tbody>
      </table>
    </section>
    <section ref={detailRef} id="sl-selected-service" className="card sl-detail" aria-label="Selected service" data-updated={detailUpdated || undefined}>
      <p className="sl-detail-status" role="status" aria-live="polite" aria-atomic="true">{detailUpdated ? <><Icon k="done" size={14} />Details updated: {row.name}</> : 'Selected service'}</p>
      <h2 tabIndex={-1}>{row.name}</h2><p>{row.owner} · {hours(row.demand)} weekly demand against {hours(row.capacity)} capacity · {percent(row.rightFirstTime)} right first time.</p>
      {row.id === 'onboarding' ? <p>Test the five supply changes below. Their effect starts in different weeks.</p> : row.id === 'desk' ? <><p>Queue-level staffing and fixes are in Support operations. The table above uses the matching scenario before any desk changes.</p><button className="btn small" onClick={onOpenSupport}>Open matching support scenario</button></> : <><p>This service has no queue-level workspace yet. Supply-change comparisons in this slice cover onboarding and training.</p><button className="btn small" onClick={() => viewService('onboarding')}>View onboarding changes</button></>}
      <button className="btn small sl-detail-return" onClick={returnToServices}>Back to service table</button>
    </section>
    </div>
    <section className="card" aria-labelledby="sl-changes-heading">
      <div className="sec-head"><h2 id="sl-changes-heading">What to change: onboarding and training</h2><button className="btn small primary" disabled={isPlan} onClick={() => patch({ selected: [...COMBINED_PLAN], serviceId: 'onboarding' })}>{isPlan ? 'Combined plan selected' : 'Test borrow, train and automate'}</button></div>
      <p className="muted">Ranked by waiting work removed by week {before.horizon.weeks}. Each estimate tests one change alone; combined demand cuts multiply.</p>
      <div className="sl-lever-groups">{GROUPS.map((group) => <section key={group} aria-label={group}><h3>{group}</h3>{ranked.filter((l) => l.type === group).map((lever) => <div className="sl-lever" key={lever.id}>
        <label><input type="checkbox" checked={selected.includes(lever.id)} onChange={() => toggle(lever.id)} /><b>{ranked.indexOf(lever) + 1}. {lever.name}</b></label>
        <p><b>{hours(lever.removed)} less waiting work</b> by week {before.horizon.weeks}</p>
        <dl><dt>Cost</dt><dd>{money(lever.oneOff)} one-off; {money(lever.monthly)} monthly</dd><dt>Timing</dt><dd>Starts week {lever.firstWeek}; full effect week {lever.firstWeek + lever.rampWeeks - 1}</dd><dt>Owner</dt><dd>{lever.owner}</dd><dt>Depends on</dt><dd>{lever.dependency}</dd></dl>
        <details><summary>Sample evidence and assumptions</summary><p>{lever.evidence} See <a href="#sl-service-onboarding" onClick={(e) => { e.preventDefault(); document.getElementById('sl-service-onboarding').scrollIntoView({ block: 'center' }); }}>onboarding inputs</a> and the <a href="#sl-assumptions" onClick={(e) => { e.preventDefault(); const element = document.getElementById('sl-assumptions'); element.open = true; element.scrollIntoView({ block: 'center' }); }}>sample assumptions</a>.</p></details>
      </div>)}</section>)}</div>
    </section>
    <section className="card" aria-labelledby="sl-simulation-heading">
      <div className="sec-head"><h2 id="sl-simulation-heading">Before and after: waiting work</h2><button className="btn small" disabled={!changed} onClick={() => patch({ selected: [] })}>Clear selected changes</button></div>
      <p role="status" aria-atomic="true">{selected.length} changes selected · {hours(before.kpi.waiting)} before → {hours(after.kpi.waiting)} after at week {after.horizon.weeks}. {after.clearWeek === 0 ? 'No waiting work builds up.' : after.clearWeek ? `Waiting work clears in week ${after.clearWeek}.` : 'Waiting work has not cleared within this horizon.'}</p>
      <p>{money(after.cost.oneOff)} one-off; {money(after.cost.monthlyAdded)} average extra monthly cost over this horizon. Onboarding ends at <b>{percent(after.services.find((s) => s.id === 'onboarding').load)}</b> load; on-site support at <b>{percent(after.services.find((s) => s.id === 'onsite').load)}</b>.</p>
      {after.warnings.length > 0 && <p className="sl-flag" role="alert"><Icon k="priority" size={15} />{after.warnings.join(' ')}</p>}
      <table className="tbl sl-waiting"><caption className="sr">Portfolio waiting work by week, in hours</caption><thead><tr><th scope="col">Week</th><th scope="col">Before</th><th scope="col">After</th></tr></thead><tbody>{before.weeks.map((w, i) => <tr key={w.week}><th scope="row">{w.week}</th>{[w, after.weeks[i]].map((value, j) => <td key={j}><div className="sl-wait-bar"><span aria-hidden="true" style={{ width: `${value.waiting / maxWaiting * 100}%` }} /><b className="num">{hours(value.waiting)}</b></div></td>)}</tr>)}</tbody></table>
    </section>
    <details className="card fold" id="sl-assumptions"><summary>How the sample works</summary><ul>
      <li>All figures are invented. No data is saved; refreshing clears these selections.</li>
      <li>Each person has {ASSUMPTIONS.hoursPerPerson} service hours per week, with {ASSUMPTIONS.paidHours} paid hours at {money(ASSUMPTIONS.hourlyPay)} per hour. The portfolio supports {ASSUMPTIONS.users.toLocaleString('en-US')} users.</li>
      <li>Weekly demand includes rework. Waiting work starts at zero and carries forward as max(0, prior waiting + demand − capacity). Scenario demand stays constant.</li>
      <li>Changes build evenly from their first week. Borrowing removes 30 hours from on-site support and adds 24 hours to onboarding. Training, automation and product demand cuts multiply.</li>
      <li>Support desk numbers come from the Support operations model before staffing or action changes. A healthy total can hide its overloaded notes queue.</li>
      <li>Demand and capacity measures average the selected horizon. Service rows show the final projected week when changes are selected; otherwise they show the baseline. The graph uses those same weekly projections.</li>
      <li>Quality stays fixed in this sample. Good work excludes reopened items and is limited by capacity. Treat supply improvements as assumptions to check alongside quality.</li>
      <li>Cost per user is a monthly equivalent: pay, tools and monthly change costs, plus one-off costs spread across the horizon. Selected one-off costs are committed immediately; monthly change costs start when the change begins to help.</li>
    </ul></details>
    <section className="card sl-context" aria-label="Planning signal key">
      <div className="sl-signal-key"><b>Planning key</b><span><Signal value={{ tone: 'good', basis: 'Within the planning limit or meets the sample reference' }} />Good</span><span><Signal value={{ tone: 'warn', basis: 'Above the planning limit or worse than the sample reference' }} />Watch</span><span><Signal value={{ tone: 'bad', basis: 'Demand exceeds capacity or waiting work remains' }} />Needs attention</span></div>
      <details><summary>Planning signals and projected trends</summary><p>Coverage: Good at or below 90% load; Watch above 90% through 100%; Needs attention above capacity. Waiting work needs attention if any remains at the horizon end. Quality, good work per hour and cost compare with the same scenario before changes, with no approved business target.</p><p>All figures and projections are synthetic, not historical telemetry. Arrow deltas compare projected week 1 with the final week; one week has no interval. Read efficiency and cost with quality. A good total can hide a bad service or queue. pp means percentage points.</p></details>
    </section>
  </div>;
}
