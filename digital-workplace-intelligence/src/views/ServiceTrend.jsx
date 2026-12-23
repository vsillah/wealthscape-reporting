import React, { useLayoutEffect, useRef, useState } from 'react';

const hours = (n) => `${Math.round(n).toLocaleString('en-US')} h`;
const LEFT = 48, RIGHT = 10, TOP = 34, FLOW = 150, GAP = 30, WAIT = 96, AXIS = 24;
const HEIGHT = TOP + FLOW + GAP + WAIT + AXIS;

function niceMax(value) {
  const step = 10 ** Math.floor(Math.log10(Math.max(1, value)));
  return [1, 1.5, 2, 3, 4, 5, 6, 8, 10].map((n) => n * step).find((n) => n >= value);
}

function useWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(640);
  useLayoutEffect(() => {
    const measure = () => setWidth(Math.max(260, Math.floor(ref.current.clientWidth)));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

const Swatch = ({ kind }) => <svg className="sl-swatch" width="22" height="8" aria-hidden="true"><line x1="1" x2="21" y1="4" y2="4" className={`sl-line ${kind}`} /></svg>;

// One service over the chosen horizon. Two panels share the weeks, because hours a week and hours waiting are different measures.
export default function ServiceTrend({ name, before, after, changed, starts }) {
  const [ref, width] = useWidth();
  const [picked, setPicked] = useState(null);
  const count = after.length;
  const week = Math.min(picked ?? count, count);
  const now = after[week - 1], was = before[week - 1];
  const band = (width - LEFT - RIGHT) / count;
  const x = (w) => LEFT + band * (w - 0.5);
  const flowMax = niceMax(Math.max(...[...before, ...after].flatMap((d) => [d.demand, d.capacity])));
  const waitMax = niceMax(Math.max(...[...before, ...after].map((d) => d.waiting), 10));
  const waitTop = TOP + FLOW + GAP;
  const yFlow = (v) => TOP + FLOW - (v / flowMax) * FLOW;
  const yWait = (v) => waitTop + WAIT - (v / waitMax) * WAIT;
  const path = (rows, key, y) => rows.map((d, i) => `${i ? 'L' : 'M'}${x(i + 1)},${y(d[key])}`).join('');
  const series = (rows, key, y, kind) => (count === 1
    ? <circle key={kind + key} className={`sl-dot ${kind}`} cx={x(1)} cy={y(rows[0][key])} r="5" />
    : <path key={kind + key} className={`sl-line ${kind}`} d={path(rows, key, y)} />);
  // Each strip ends where the two lines cross, so the shading never spills past the shortfall.
  const gap = after.slice(1).map((d, i) => {
    const a = after[i], g0 = a.demand - a.capacity, g1 = d.demand - d.capacity;
    if (g0 <= 0 && g1 <= 0) return null;
    const t = g0 * g1 < 0 ? g0 / (g0 - g1) : null;
    const mid = t === null ? null : [x(i + 1) + band * t, yFlow(a.demand + (d.demand - a.demand) * t)];
    const left = [[x(i + 1), yFlow(a.demand)], [x(i + 1), yFlow(a.capacity)]], right = [[x(i + 2), yFlow(d.demand)], [x(i + 2), yFlow(d.capacity)]];
    const points = mid ? (g0 > 0 ? [left[0], mid, left[1]] : [right[0], mid, right[1]]) : [left[0], right[0], right[1], left[1]];
    return <polygon key={i} className="sl-gap" points={points.map((p) => p.join(',')).join(' ')} />;
  });
  const point = (event) => {
    const box = event.currentTarget.getBoundingClientRect();
    setPicked(Math.max(1, Math.min(count, Math.ceil((event.clientX - box.left - LEFT) / band))));
  };
  const every = band < 26 && count > 6 ? 2 : 1;
  const reading = `Week ${week}: ${hours(now.demand)} of demand, ${hours(now.capacity)} of capacity, ${hours(now.waiting)} waiting${changed ? `. Without changes, ${hours(was.waiting)} waiting` : ''}`;

  return <figure className="sl-trend" ref={ref}>
    <figcaption>
      <h3>{count === 1 ? 'This week' : `The next ${count} weeks`}</h3>
      <dl className="num">
        <div className="sl-at"><dt className="sr">Week shown</dt><dd>Week {week}</dd></div>
        <div><dt><Swatch kind="demand" />Demand</dt><dd>{hours(now.demand)}</dd></div>
        <div><dt><Swatch kind="capacity" />Capacity</dt><dd>{hours(now.capacity)}</dd></div>
        <div><dt><Swatch kind="waiting" />Waiting</dt><dd>{hours(now.waiting)}</dd></div>
        {changed && <div><dt><Swatch kind="was" />Without changes</dt><dd>{hours(was.waiting)} waiting</dd></div>}
      </dl>
    </figcaption>
    <svg width={width} height={HEIGHT} role="img" aria-label={`${name}, sample projection. ${reading}.`} onPointerMove={point} onPointerDown={point} onPointerLeave={(e) => { if (e.pointerType === 'mouse') setPicked(null); }}>
      {[0, flowMax / 2, flowMax].map((v) => <g key={v}><line className="sl-grid" x1={LEFT} x2={width - RIGHT} y1={yFlow(v)} y2={yFlow(v)} /><text className="sl-tick end" x={LEFT - 8} y={yFlow(v) + 4}>{v.toLocaleString('en-US')}</text></g>)}
      {[0, waitMax].map((v) => <g key={v}><line className="sl-grid" x1={LEFT} x2={width - RIGHT} y1={yWait(v)} y2={yWait(v)} /><text className="sl-tick end" x={LEFT - 8} y={yWait(v) + 4}>{v.toLocaleString('en-US')}</text></g>)}
      <text className="sl-panel end" x={width - RIGHT} y={waitTop - 8}>Hours waiting at week end</text>
      {gap}
      <line className="sl-cross" x1={x(week)} x2={x(week)} y1={TOP} y2={waitTop + WAIT} />
      {starts.map((s, i) => <g key={s.id}>
        <line className="sl-start" x1={x(s.week)} x2={x(s.week)} y1={i % 2 ? 28 : 15} y2={TOP + FLOW} />
        <text className="sl-start-name" x={x(s.week) + 4} y={i % 2 ? 29 : 14}>{s.name}</text>
      </g>)}
      {changed && <>{before.some((d, i) => d.capacity !== after[i].capacity) && series(before, 'capacity', yFlow, 'was')}{before.some((d, i) => d.demand !== after[i].demand) && series(before, 'demand', yFlow, 'was')}{series(before, 'waiting', yWait, 'was')}</>}
      {series(after, 'capacity', yFlow, 'capacity')}
      {series(after, 'demand', yFlow, 'demand')}
      {series(after, 'waiting', yWait, 'waiting')}
      {count > 1 && <><circle className="sl-dot demand" cx={x(week)} cy={yFlow(now.demand)} r="4.5" /><circle className="sl-dot capacity" cx={x(week)} cy={yFlow(now.capacity)} r="4.5" /><circle className="sl-dot waiting" cx={x(week)} cy={yWait(now.waiting)} r="4.5" /></>}
      {after.map((_, i) => (i % every === 0 || i === count - 1) && <text key={i} className={`sl-tick mid${i + 1 === week ? ' on' : ''}`} x={x(i + 1)} y={HEIGHT - 6}>{i + 1}</text>)}
      <text className="sl-tick" x="0" y={HEIGHT - 6}>Week</text>
      <text className="sl-panel end" x={width - RIGHT} y={TOP + FLOW - 7}>Hours a week</text>
    </svg>
    {count > 1 && <label className="sl-scrub" style={{ paddingLeft: LEFT + band / 2 - 8, paddingRight: RIGHT + band / 2 - 8 }}><span>Read a week</span>
      <input type="range" min="1" max={count} value={week} aria-valuetext={reading} onChange={(e) => setPicked(Number(e.target.value))} />
    </label>}
    <details className="sl-numbers"><summary>Show the numbers</summary>
      <div className="scroll"><table className="tbl num">
        <caption className="sr">{name}: sample hours by week</caption>
        <thead><tr><th scope="col">Week</th><th scope="col">Demand</th><th scope="col">Capacity</th><th scope="col">Waiting</th>{changed && <th scope="col">Waiting without changes</th>}</tr></thead>
        <tbody>{after.map((d, i) => <tr key={i}><th scope="row">{i + 1}</th><td>{hours(d.demand)}</td><td>{hours(d.capacity)}</td><td>{hours(d.waiting)}</td>{changed && <td>{hours(before[i].waiting)}</td>}</tr>)}</tbody>
      </table></div>
    </details>
  </figure>;
}
