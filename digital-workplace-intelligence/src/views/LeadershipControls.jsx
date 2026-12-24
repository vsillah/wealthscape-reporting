import React from 'react';
import { AREAS, HORIZONS, LAST_WEEK, REGIONS, SCENARIOS } from '../serviceLeadershipModel.js';
import { Icon } from '../ui.jsx';
import { REGION_SHAPES } from '../regionShapes.js';

const WEEKS = Array.from({ length: LAST_WEEK }, (_, i) => i + 1);
// Clicks in the sea count for the nearest region, because the smaller islands are hard to hit.
const SEA = [['amer', 0, 78], ['emea', 78, 44], ['apac', 122, 78]];

function Segments({ label, icon, name, value, onChange, options, children }) {
  return <fieldset className="sl-seg"><legend className="sl-ctl-label">{icon && <Icon k={icon} size={15} />}{label}</legend>
    <div>{options.map(([id, text]) => <label key={id}><input type="radio" name={`sl-${name}`} checked={value === id} onChange={() => onChange(id)} /><span>{text}</span></label>)}</div>
    {children}
  </fieldset>;
}

// The radio buttons carry the meaning. The map is a second way to press them, so screen readers skip it.
function RegionPicker({ value, onChange }) {
  return <fieldset className="sl-map"><legend className="sl-ctl-label">Region</legend><div>
    <svg viewBox="0 0 200 96" aria-hidden="true">
      {SEA.map(([id, x, width]) => <rect key={id} x={x} y="0" width={width} height="96" onClick={() => onChange(id)} />)}
      {REGIONS.map((r) => <path key={r.id} d={REGION_SHAPES[r.id]} data-on={value === r.id || undefined} data-all={value === 'all' || undefined} onClick={() => onChange(r.id)} />)}
    </svg>
    <div>{[{ id: 'all', name: 'All regions' }, ...REGIONS].map((r) => <label key={r.id}><input type="radio" name="sl-region" checked={value === r.id} onChange={() => onChange(r.id)} />{r.name}</label>)}</div>
  </div></fieldset>;
}

export default function LeadershipControls({ state, horizon, patch }) {
  const { scenarioId, horizonId, areaId, regionId } = state;
  const region = REGIONS.find((r) => r.id === regionId);
  const { from, to } = horizon;
  // Choosing weeks starts from the range already on screen, so nothing jumps.
  const pickHorizon = (id) => patch(id === 'custom' ? { horizonId: id, range: { from, to } } : { horizonId: id });
  return <div className="sl-controls" role="group" aria-label="What the whole page shows">
    <Segments label="What’s happening" name="scenario" value={scenarioId} onChange={(id) => patch({ scenarioId: id })} options={SCENARIOS.map((s) => [s.id, s.name])} />
    <Segments label="Looking ahead" icon="date" name="horizon" value={horizonId} onChange={pickHorizon} options={[...HORIZONS.map((h) => [h.id, h.name]), ['custom', 'Choose weeks']]}>
      {horizonId === 'custom' ? <div className="sl-range" role="group" aria-label="Weeks to show">
        <label>From <select value={from} onChange={(e) => { const next = Number(e.target.value); patch({ range: { from: next, to: Math.max(next, to) } }); }}>{WEEKS.map((w) => <option key={w} value={w}>week {w}</option>)}</select></label>
        <label>to <select value={to} onChange={(e) => patch({ range: { from, to: Number(e.target.value) } })}>{WEEKS.filter((w) => w >= from).map((w) => <option key={w} value={w}>week {w}</option>)}</select></label>
      </div> : <p className="sl-range">{to === 1 ? 'Week 1 only' : `Weeks ${from} to ${to}`}</p>}
    </Segments>
    <div className="sl-scope">
      <label><span className="sl-ctl-label">Service area</span>
        <select data-on={areaId !== 'all' || undefined} value={areaId} onChange={(e) => patch({ areaId: e.target.value })}>
          <option value="all">All services</option>{AREAS.map((a) => <option key={a} value={a}>{a} services</option>)}
        </select>
      </label>
      <RegionPicker value={regionId} onChange={(id) => patch({ regionId: id })} />
    </div>
    {(areaId !== 'all' || region) && <p className="sl-scope-note"><span><b>{areaId === 'all' ? 'All' : areaId} services in {region ? region.name : 'all regions'}.</b> The suggested plan still covers every service and region.</span>
      <button type="button" className="link" onClick={() => patch({ areaId: 'all', regionId: 'all' })}>Show everything</button></p>}
  </div>;
}
