import React, { useEffect, useId, useRef, useState } from 'react';
import { projectionSeries } from '../serviceLeadershipModel.js';

const number = (n) => Math.round(n).toLocaleString('en-US');
export default function ServiceLeadershipProjection({ result, scenarioName }) {
  const { series, maxHours, weeks } = projectionSeries(result);
  const [week, setWeek] = useState(weeks);
  const [width, setWidth] = useState(900);
  const plotRef = useRef(null);
  const id = useId();
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(260, entry.contentRect.width)));
    observer.observe(plotRef.current);
    return () => observer.disconnect();
  }, []);
  const left = 48, right = width - 16, top = 18, bottom = 234;
  const x = (index) => weeks === 1 ? (left + right) / 2 : left + index / (weeks - 1) * (right - left);
  const y = (value) => bottom - value / maxHours * (bottom - top);
  const ticks = Array.from({ length: weeks }, (_, i) => i).filter((i) => weeks <= 5 || width > 700 || i === 0 || i === weeks - 1 || i % 3 === 0);
  const point = week - 1;
  return <section className="card sl-projection" aria-labelledby={`${id}-heading`}>
    <div className="sec-head"><div><h2 id={`${id}-heading`}>The weeks ahead</h2><p className="sl-period">{scenarioName} · {result.horizon.name} · Synthetic projection</p></div><span className="sl-chart-direction">Lower demand and waiting work favor recovery. Read capacity against demand.</span></div>
    <ul className="sl-series-key" aria-label="Projection series">{series.map((s) => <li key={s.id} className={`sl-series-${s.id}`}><svg width="28" height="12" aria-hidden="true"><line x1="0" x2="28" y1="6" y2="6" /></svg><span>{s.name}<small>{s.unit}</small></span></li>)}</ul>
    <div ref={plotRef} className="sl-plot">
      <svg viewBox={`0 0 ${width} 280`} role="img" aria-labelledby={`${id}-title ${id}-description`}>
        <title id={`${id}-title`}>{scenarioName}, {result.horizon.name}: demand, capacity and waiting work by projected week</title>
        <desc id={`${id}-description`}>Synthetic weekly simulation, not historical telemetry. Horizontal axis: week 1 to {weeks}. Vertical axis: hours, zero to {number(maxHours)}. Demand is solid, capacity dashed, waiting work dotted. {weeks === 1 ? 'One week has individual points and no time trend.' : 'Use Inspect projected week below to read exact values, or open Weekly projection data.'}</desc>
        {Array.from({ length: 5 }, (_, i) => maxHours * i / 4).map((value) => <g key={value} className="sl-chart-axis"><line x1={left} x2={right} y1={y(value)} y2={y(value)} /><text x={left - 9} y={y(value) + 4} textAnchor="end">{number(value)}</text></g>)}
        <text className="sl-chart-axis-label" x="0" y="12">Hours</text>
        {ticks.map((i) => <text className="sl-chart-axis-label" key={i} x={x(i)} y={bottom + 20} textAnchor="middle">{i + 1}</text>)}
        <text className="sl-chart-axis-label" x={(left + right) / 2} y="275" textAnchor="middle">Projected week</text>
        <line className="sl-chart-cursor" x1={x(point)} x2={x(point)} y1={top} y2={bottom} />
        {series.map((s) => <g className={`sl-series-${s.id}`} key={s.id}>
          {weeks > 1 && <polyline className="sl-chart-line" points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(' ')} />}
          <circle className="sl-chart-point" cx={x(point)} cy={y(s.values[point])} r="4" />
        </g>)}
      </svg>
    </div>
    <div className="sl-chart-inspector"><label htmlFor={`${id}-week`}>Inspect projected week <b>{week}</b></label><input id={`${id}-week`} type="range" min="1" max={weeks} step="1" value={week} disabled={weeks === 1} onChange={(e) => setWeek(Number(e.target.value))} aria-valuetext={`Week ${week} of ${weeks}`} /></div>
    <dl className="sl-chart-readout" role="status" aria-live="polite" aria-atomic="true" aria-label={`Projected week ${week}`}>{series.map((s) => <div key={s.id}><dt>{s.name}</dt><dd className="num">{number(s.values[point])} <small>{s.unit}</small></dd></div>)}</dl>
    <details className="sl-chart-data"><summary>Weekly projection data</summary><table className="tbl"><caption className="sr">{scenarioName}, {result.horizon.name}, synthetic projection in hours</caption><thead><tr><th scope="col">Week</th>{series.map((s) => <th key={s.id} scope="col">{s.name}</th>)}</tr></thead><tbody>{result.weeks.map((w, i) => <tr key={w.week}><th scope="row">{w.week}</th>{series.map((s) => <td className="num" key={s.id}>{number(s.values[i])}</td>)}</tr>)}</tbody></table></details>
  </section>;
}
