import React, { useRef } from 'react';
import { ASSUMPTIONS, LAST_WEEK, LEVERS, REGIONS, byRegion, demandRange, initialLeadershipState, inputBasis, recommendations, simulate, suggestPlan } from '../serviceLeadershipModel.js';
import { Icon, Info, Label, WsHead } from '../ui.jsx';
import LeadershipControls from './LeadershipControls.jsx';
import ServiceLinks from './ServiceLinks.jsx';
import ServiceTrend from './ServiceTrend.jsx';
import './ServiceLeadership.css';

const hours = (n) => `${Math.round(n).toLocaleString('en-US')} h`;
const percent = (n) => `${Math.round(n * 100)}%`;
const money = (n) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const LIMIT = ASSUMPTIONS.loadLimit;
const SWING = ASSUMPTIONS.demandSwing;
const SCALE = 1.5; // load bars run from 0 to 150% of capacity
const SHORT = { hire: 'Hire', borrow: 'Borrow', train: 'Train', automate: 'Automate', product: 'Product' };
const PHRASE = { hire: 'hire three people', borrow: 'borrow one person from on-site support', train: 'train users in groups', automate: 'automate account setup', product: 'improve in-product setup' };

// Seven measures, grouped by the question each one helps answer.
const QUESTIONS = [
  ['Can supply meet demand?', [
    ['demand', 'Demand', hours, 'a week', 'Hours of work arriving each week, including rework. Averaged over the weeks shown.'],
    ['capacity', 'Available capacity', hours, 'a week', 'Hours people can spend on service work each week. Averaged over the weeks shown.'],
    ['utilization', 'Utilization', percent, 'of capacity', 'Demand divided by capacity across the services in view. A healthy total can hide one overloaded service.'],
    ['waiting', 'Waiting work', hours, 'at the end', 'Hours of work not yet done at the end of the last week shown.'],
  ]],
  ['Is the work good?', [
    ['rightFirstTime', 'Right first time', percent, 'of items', 'Items that need no rework. Each service’s rate is held steady in this sample, so check quality before trusting a supply gain.'],
    ['goodPerHour', 'Good work per hour', (n) => n.toFixed(2), 'items', 'Items finished without rework, divided by capacity hours. Rushing can’t raise it.'],
  ]],
  ['What does it cost?', [
    ['costPerUser', 'Cost per user', (n) => `$${n.toFixed(2)}`, 'a month', 'Pay, tools and changes for each user supported. One-off costs are spread up to the last week shown, so an early finish looks dearer.'],
  ]],
];

const joined = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);
const sentence = (text) => text.charAt(0).toUpperCase() + text.slice(1);
const same = (a, b) => a.length === b.length && a.every((id) => b.includes(id));

function standing(s) {
  if (s.load > LIMIT) return { flag: true, icon: 'priority', text: s.demand > s.capacity ? `${hours(s.demand - s.capacity)} a week short` : 'Over the limit' };
  if (s.worstQueue?.load > LIMIT) return { flag: true, icon: 'priority', text: `${s.worstQueue.name} queue at ${percent(s.worstQueue.load)}` };
  if (s.load * (1 + SWING) > LIMIT) return { icon: 'waiting', text: `Over if demand rises ${percent(SWING)}` };
  return { icon: 'done', text: 'Within its limit' };
}

function LoadBar({ load, was, name }) {
  const moved = was !== undefined && percent(was) !== percent(load);
  return <div className="sl-load">
    <div className="sl-bar" role="img" aria-label={`${name}: ${percent(load)} of capacity used${moved ? `, was ${percent(was)}` : ''}. Limit ${percent(LIMIT)}.`}>
      <i className={load > LIMIT ? 'over' : ''} style={{ width: `${Math.min(100, load / SCALE * 100)}%` }} />
      {moved && <u style={{ left: `${Math.min(100, was / SCALE * 100)}%` }} />}
      <span style={{ left: `${LIMIT / SCALE * 100}%` }} />
    </div>
    <b className="num">{percent(load)}</b>
  </div>;
}

// Waiting work by week, on one scale for every service so the rows can be compared.
function Spark({ values, max }) {
  if (values.length === 1 || values.every((v) => v < 0.5)) return null;
  const x = (i) => 2 + i / (values.length - 1) * 66, y = (v) => 24 - v / max * 20;
  return <svg className="sl-spark" width="72" height="28" aria-hidden="true">
    <line className="sl-grid" x1="0" x2="72" y1="24" y2="24" />
    <path className="sl-line waiting" d={values.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join('')} />
    <circle className="sl-dot waiting" cx={x(values.length - 1)} cy={y(values.at(-1))} r="4" />
  </svg>;
}

function Timing({ lever, weeks }) {
  const full = lever.firstWeek + lever.rampWeeks - 1;
  const late = lever.firstWeek > weeks;
  const at = (week) => `${Math.min(100, (week - 1) / weeks * 100)}%`;
  return <div className="sl-timing">
    <div aria-hidden="true">{!late && <><i className="ramp" style={{ left: at(lever.firstWeek), right: `${Math.max(0, 100 - full / weeks * 100)}%` }} />{full < weeks && <i style={{ left: at(full + 1), right: 0 }} />}</>}</div>
    <small>{late ? `Starts in week ${lever.firstWeek}, after this view ends` : lever.rampWeeks === 1 ? `Full effect from week ${lever.firstWeek}` : `Starts week ${lever.firstWeek}, full effect week ${full}`}</small>
  </div>;
}

export default function ServiceLeadership({ state, setState, onOpenSupport }) {
  const { scenarioId, horizonId, range: chosen, selected, areaId, regionId } = state;
  const detail = useRef(null);
  const list = useRef(null);
  const patch = (values) => setState((previous) => ({ ...previous, ...values }));
  const when = { scenarioId, horizonId, range: chosen };
  const view = { ...when, areaId, regionId };
  const before = simulate(view);
  const after = simulate(state);
  // The plan is one decision for every service and region, so the view never changes it.
  const plan = suggestPlan(state);
  // A short range can favor a plan the whole quarter wouldn’t, so the page says when the two differ.
  const quarterPlan = suggestPlan({ scenarioId });
  const wholeBefore = simulate(when);
  const ranked = recommendations(state);
  const { from, to } = before.horizon;
  const changed = selected.length > 0;
  const isPlan = same(selected, plan.selected);
  const order = [...before.services].sort((a, b) => (b.demand - b.capacity) - (a.demand - a.capacity));
  const constraint = order[0];
  const constrained = constraint.load > LIMIT;
  const anyConstrained = wholeBefore.services.some((s) => s.load > LIMIT);
  const inScope = (id) => before.services.some((s) => s.id === id);
  const serviceId = inScope(state.serviceId) ? state.serviceId : constraint.id;
  const region = REGIONS.find((x) => x.id === regionId);
  const place = region ? ` in ${region.name}` : '';
  const only = order.length === 1;
  const find = (result, id) => result.services.find((s) => s.id === id);
  const row = find(after, serviceId);
  const rowBefore = find(before, serviceId);
  const overall = percent(before.kpi.utilization);
  const monthly = LEVERS.filter((l) => selected.includes(l.id)).reduce((n, l) => n + l.monthly, 0);
  const oneOff = LEVERS.filter((l) => selected.includes(l.id)).reduce((n, l) => n + l.oneOff, 0);
  const cost = [oneOff > 0 && `${money(oneOff)} one-off`, monthly > 0 && `${money(monthly)} a month once running`].filter(Boolean);
  const regions = region ? [] : byRegion({ ...when, selected, serviceId });
  // With regions pooled, a plan can clear the total and still leave one region behind.
  const stuck = region || !changed || after.kpi.waiting >= 0.5 || !inScope('onboarding') ? null
    : byRegion({ ...when, selected, serviceId: 'onboarding' }).filter((x) => x.waiting >= 0.5).sort((a, b) => b.waiting - a.waiting)[0];
  const range = demandRange({ ...view, selected, serviceId });
  const steady = range.holds && !(row.waiting < 0.5 && range.high.waiting >= 0.5);
  const split = byRegion({ ...when, serviceId }).map((x, _, all) => `${x.name} ${percent(x.demand / all.reduce((n, y) => n + y.demand, 0))}`).join(', ');
  const sparkMax = Math.max(1, ...before.weeks.concat(after.weeks).flatMap((w) => w.services.map((s) => s.waiting)));
  const donor = LEVERS.find((l) => l.donor === serviceId && selected.includes(l.id));
  const starts = LEVERS.filter((l) => selected.includes(l.id) && l.firstWeek >= from && l.firstWeek <= to && (serviceId === 'onboarding' || l.donor === serviceId))
    .sort((a, b) => a.firstWeek - b.firstWeek).map((l) => ({ id: l.id, week: l.firstWeek, name: SHORT[l.id] }));
  const toggle = (id) => setState((previous) => ({ ...previous, selected: previous.selected.includes(id) ? previous.selected.filter((x) => x !== id) : [...previous.selected, id] }));
  // When the two panes stack, move to the service that was just opened. Side by side, it is already in view.
  const reveal = (ref) => requestAnimationFrame(() => {
    if (!window.matchMedia('(max-width: 1100px)').matches) return;
    ref.current?.focus({ preventScroll: true });
    ref.current?.scrollIntoView({ block: 'start' });
  });
  // The link map shows every service, so opening one outside the chosen area widens the view.
  const open = (id) => { patch({ serviceId: id, ...(inScope(id) ? {} : { areaId: 'all' }) }); reveal(detail); };

  const headline = !constrained ? (only ? `${constraint.name} can keep up${place}.` : `Supply covers demand in every service${place}.`)
    : !changed ? `${constraint.name} can’t keep up${place}.`
      : after.kpi.waiting < 0.5 ? (after.clearWeek ? `This plan clears the waiting work${place} in week ${after.clearWeek}.` : `This plan stops waiting work building up${place}.`)
        : `This plan leaves ${hours(after.kpi.waiting)} waiting${place} in week ${to}.`;
  const together = only ? '' : ` The ${order.length} services run at ${overall} of capacity together${before.kpi.utilization <= 1 ? ', which hides it' : ''}.`;

  return <div className="ws sl">
    <WsHead crumb="Operations" title="Service leadership" desc="See whether supply meets demand, find the service that can’t keep up, and test what would fix it.">
      <Label>Sample data</Label>
      <button className="btn small" onClick={() => setState(initialLeadershipState())} disabled={JSON.stringify(state) === JSON.stringify(initialLeadershipState())}>Start over</button>
    </WsHead>

    <LeadershipControls state={state} horizon={before.horizon} patch={patch} />

    <section className="card sl-answer" aria-label="The answer">
      <div className="sl-verdict">
        <div role="status" aria-atomic="true">
          <h2><Icon k={constrained && after.kpi.waiting >= 0.5 ? 'priority' : 'done'} size={20} />{headline}</h2>
          {!constrained ? <p>{only ? `It runs at ${overall} of capacity, under the ${percent(LIMIT)} limit.` : `The ${order.length} services run at ${overall} of capacity together, and none is over ${percent(LIMIT)}.`}</p>
            : !changed ? <p>It is short by {hours(constraint.demand - constraint.capacity)} a week.{together} With no change, <b>{hours(before.kpi.waiting)} of work</b> is waiting by the end of week {to}.</p>
              : <p>With no change, {hours(before.kpi.waiting)} would be waiting. The {region ? 'whole plan' : 'plan'} costs {cost.length ? joined(cost) : 'nothing extra'}.</p>}
          {stuck && <p className="sl-flag"><Icon k="priority" size={15} />{stuck.name} would still have {hours(stuck.waiting)} waiting if regions can’t share work.</p>}
          {after.warnings.length > 0 && <p className="sl-flag"><Icon k="priority" size={15} />{after.warnings.join(' ')}</p>}
        </div>
        <div className="sl-next">
          <h3>{anyConstrained ? 'Suggested plan' : 'Suggested call'}</h3>
          {anyConstrained ? <>
            <p>{sentence(joined(plan.selected.map((id) => PHRASE[id])))}.</p>
            <p className="muted">{plan.clearWeek ? `Clears in week ${plan.clearWeek}` : `Leaves ${hours(plan.waiting)} waiting in week ${to}, the least of any plan`}{region ? ' when regions share work' : ''}.{!same(plan.selected, quarterPlan.selected) && ` Over the full quarter the suggestion changes: ${joined(quarterPlan.selected.map((id) => PHRASE[id]))}${quarterPlan.clearWeek ? `, which clears in week ${quarterPlan.clearWeek}` : ''}.`}{!inScope('onboarding') && ' It is for onboarding, which is outside this view.'}</p>
            <div className="row">
              <button className="btn small primary" disabled={isPlan} onClick={() => patch({ selected: [...plan.selected], serviceId: 'onboarding' })}>{isPlan ? 'Plan applied' : 'Try this plan'}</button>
              {changed && <button className="btn small" onClick={() => patch({ selected: [] })}>Clear changes</button>}
            </div>
          </> : <><p>Hold. No supply change is needed.</p>{changed && <button className="btn small" onClick={() => patch({ selected: [] })}>Clear changes</button>}</>}
        </div>
      </div>
      <div className="sl-questions">{QUESTIONS.map(([question, measures]) => <section key={question} aria-label={question} style={{ '--n': measures.length }}>
        <h3>{question}</h3>
        <dl>{measures.map(([key, name, show, unit, tip]) => {
          const moved = changed && show(before.kpi[key]) !== show(after.kpi[key]);
          return <div key={key} data-measure={key}><dt>{name}<Info label={name}>{tip}</Info></dt><dd><b className="num">{show(after.kpi[key])}</b> <span>{unit}</span>{changed && <small className="num">{moved ? `was ${show(before.kpi[key])}` : 'no change'}</small>}</dd></div>;
        })}</dl>
      </section>)}</div>
      <p className="sl-source"><Icon k="sample" size={13} />All seven are modeled from invented inputs. None is measured. Choose a service to see where its numbers come from.</p>
    </section>

    <div className="sl-work">
      <div className="sl-side">
      <section className="card sl-list" aria-labelledby="sl-services-heading">
        <h2 id="sl-services-heading" ref={list} tabIndex={-1}>Services</h2>
        <p className="muted">{changed ? `Week ${to} with your changes.` : 'Biggest shortfall first.'} Choose one to see more.</p>
        <table className="tbl sl-services">
          <thead><tr><th scope="col">Service</th><th scope="col">Load</th><th scope="col">Waiting</th><th scope="col">Right first time</th></tr></thead>
          <tbody>{order.map(({ id }) => {
            const s = find(after, id), state = standing(s);
            return <tr key={id} id={`sl-service-${id}`} data-selected={id === serviceId || undefined}>
              <td>
                <button type="button" className="sl-pick" aria-pressed={id === serviceId} onClick={() => open(id)}>{s.name}</button>
                <small className={state.flag ? 'sl-flag' : ''}><Icon k={state.icon} size={12} />{state.text}</small>
              </td>
              <td><LoadBar load={s.load} was={changed ? find(before, id).load : undefined} name={s.name} /><small className="num">{changed && percent(find(before, id).load) !== percent(s.load) && `Was ${percent(find(before, id).load)}. `}{hours(s.demand)} of work, {hours(s.capacity)} of capacity</small></td>
              <td className="num"><b>{hours(s.waiting)}</b><Spark max={sparkMax} values={after.weeks.map((w) => w.services.find((x) => x.id === id).waiting)} /></td>
              <td className="num">{percent(s.rightFirstTime)}</td>
            </tr>;
          })}</tbody>
        </table>
        <ul className="sl-key" aria-label="Planning key">
          <li><span className="sl-key-limit" aria-hidden="true" />{percent(LIMIT)} planning limit</li>
          {changed && <li><span className="sl-key-was" aria-hidden="true" />Before your changes</li>}
          <li><Icon k="priority" size={12} />Over the limit</li>
          <li><Icon k="waiting" size={12} />Over if demand rises {percent(SWING)}</li>
          <li><Icon k="done" size={12} />Within it</li>
          {to > from && <li><svg width="22" height="8" aria-hidden="true"><line x1="1" x2="21" y1="6" y2="2" className="sl-line waiting" /></svg>Hours waiting, week {from} to {to}</li>}
        </ul>
      </section>
      <ServiceLinks result={areaId === 'all' ? after : simulate({ ...state, areaId: 'all' })} serviceId={serviceId} place={place} onOpen={open} />
      </div>

      <section className="card sl-detail" aria-labelledby="sl-detail-heading">
        <button type="button" className="btn small sl-back" onClick={() => reveal(list)}>Back to services</button>
        <div className="sec-head">
          <div><h2 id="sl-detail-heading" ref={detail} tabIndex={-1}>{row.name}</h2><p className="muted">{row.people} people{place}. {row.owner}.</p></div>
          {row.id === 'desk' && <button className="btn small primary" onClick={onOpenSupport}>Open Support operations</button>}
        </div>
        <ServiceTrend key={`${serviceId}-${from}-${to}`} from={from} name={`${row.name}${place}`} changed={changed && (serviceId === 'onboarding' || Boolean(donor))} starts={starts}
          before={before.weeks.map((w) => w.services.find((s) => s.id === serviceId))} after={after.weeks.map((w) => w.services.find((s) => s.id === serviceId))} />

        {row.id === 'onboarding' ? <section className="sl-changes" aria-labelledby="sl-changes-heading">
          <h3 id="sl-changes-heading">What would fix it</h3>
          <p className="muted">Tick a change to add it to your plan. Hours show what each one removes on its own{place} by week {to}. Costs are for the whole change.</p>
          <ul>{ranked.map((lever) => <li key={lever.id} data-on={selected.includes(lever.id) || undefined}>
            <label><input type="checkbox" checked={selected.includes(lever.id)} onChange={() => toggle(lever.id)} /><span><b>{lever.name}</b><small>{lever.type}</small></span></label>
            <Timing lever={lever} weeks={to} />
            <div className="sl-effect num"><b>{lever.removed >= 0.5 ? `−${hours(lever.removed)}` : 'No effect yet'}</b><small>{lever.removed >= 0.5 ? 'waiting' : 'in this view'}</small></div>
            <div className="sl-cost num"><b>{lever.oneOff ? money(lever.oneOff) : 'No added cost'}</b>{lever.monthly > 0 && <small>plus {money(lever.monthly)} a month</small>}</div>
            <details><summary>Owner, dependency and evidence</summary><p><b>Owner:</b> {lever.owner}. <b>Depends on:</b> {lever.dependency}. <b>Evidence:</b> {lever.evidence}</p></details>
          </li>)}</ul>
        </section>
          : row.id === 'desk' ? <section className="sl-queues" aria-labelledby="sl-queues-heading">
            <h3 id="sl-queues-heading">Inside the desk</h3>
            <p className="muted">The total can hide one slow queue. Move people between queues in Support operations, which opens in the same scenario.{region && ' Queues cover all regions.'}</p>
            <ul>{[...row.queues].sort((a, b) => b.load - a.load).map((q) => <li key={q.id}><span>{q.name}</span><LoadBar load={q.load} name={q.name} /></li>)}</ul>
          </section>
            : <div className="sl-none">
              {donor && <p><b>Your plan takes one person from here.</b> Load goes from {percent(rowBefore.load)} to {percent(row.load)}.</p>}
              <p>{anyConstrained ? 'This sample has no supply changes for this service. The shortfall is in onboarding and training.' : 'This sample has no supply changes for this service, and it is within its limit.'}</p>
              {anyConstrained && <button className="btn small" onClick={() => open('onboarding')}>See onboarding changes</button>}
            </div>}

        {regions.length > 0 && <section className="sl-regions" aria-labelledby="sl-regions-heading">
          <h3 id="sl-regions-heading">By region, standing alone</h3>
          <p className="muted">The figures above let regions share work. These show each region with only its own people{changed ? ', with your changes' : ''}, in week {to}.</p>
          <ul>{regions.map((x) => <li key={x.id}>
            <button type="button" className="link" aria-label={`Show only ${x.name}`} onClick={() => patch({ regionId: x.id })}>{x.name}</button>
            <LoadBar load={x.load} name={x.name} /><span className="num">{hours(x.waiting)} waiting</span>
          </li>)}</ul>
        </section>}

        <section className="sl-trust" aria-labelledby="sl-trust-heading">
          <h3 id="sl-trust-heading">How sure is this?</h3>
          <p><b>{steady ? 'The answer holds.' : 'This could change.'}</b> If demand is {percent(SWING)} lower or higher, load ends between {percent(range.low.load)} and {percent(range.high.load)}{range.holds ? `, ${range.low.load > LIMIT ? 'over' : 'within'} the ${percent(LIMIT)} limit either way` : `, on both sides of the ${percent(LIMIT)} limit`}.{range.high.waiting >= 0.5 && ` Waiting work ends between ${hours(range.low.waiting)} and ${hours(range.high.waiting)}.`}</p>
          <details><summary>Where these numbers come from</summary>
            <table className="tbl stack sl-inputs">
              <thead><tr><th scope="col">Input</th><th scope="col">Sample value</th><th scope="col">Comes from</th><th scope="col">A pilot would measure</th></tr></thead>
              <tbody>{inputBasis(rowBefore).map((x) => <tr key={x.id}><td>{x.name}</td><td data-label="Sample value" className="num">{x.id === 'quality' ? percent(x.value) : x.id === 'region' ? split : `${hours(x.value)} a week`}</td><td data-label="Comes from">{x.basis}</td><td data-label="A pilot would measure">{x.pilot}</td></tr>)}</tbody>
            </table>
          </details>
        </section>
      </section>
    </div>

    <details className="card fold" id="sl-assumptions"><summary>How the sample works</summary><ul>
      <li>Every figure is invented. Nothing is saved or sent, and a refresh clears your choices.</li>
      <li>Each person has {ASSUMPTIONS.hoursPerPerson} service hours in a {ASSUMPTIONS.paidHours}-hour paid week, at {money(ASSUMPTIONS.hourlyPay)} an hour. The services support {ASSUMPTIONS.users.toLocaleString('en-US')} users.</li>
      <li>Waiting work starts at zero. Each week adds demand and takes away capacity. Demand in a scenario stays the same every week, so the weeks ahead are a projection with no history behind it.</li>
      <li>You can choose any weeks from 1 to {LAST_WEEK}, because each scenario describes one quarter. A range that starts later still counts the work left waiting from earlier weeks. Changes always start from week 1, so the suggested plan depends only on the last week.</li>
      <li>A change does nothing before its first week, then builds evenly. Training, automation and product cuts multiply. Borrowing takes 30 hours from on-site support and adds 24 here.</li>
      <li>The suggested plan checks every mix of the five changes. It picks the least waiting work, then the lowest cost, and skips any plan that puts another service over {percent(LIMIT)}.</li>
      <li>Filters change what you see. The suggested plan always covers every service and region.</li>
      <li>With all regions in view, a region with spare time helps one that is short. With one region in view, it has only its own people. Added or borrowed people are spread across regions in line with the team.</li>
      <li>The links between services are judgments made for the sample. A shortfall in one service does not add work to another here, so read them as what to watch.</li>
      <li>The map groups countries for the sample only. It is drawn from Natural Earth public-domain data.</li>
      <li>Support desk figures come from the Support operations sample, before any moves you make there.</li>
      <li>One-off costs count in full at once. Monthly costs start when the change starts to help.</li>
    </ul></details>
  </div>;
}
