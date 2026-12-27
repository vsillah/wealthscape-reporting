import React, { useEffect, useRef, useState } from 'react';
import { HORIZONS, LAST_WEEK } from '../serviceLeadershipModel.js';

// The 13 weeks of a planning quarter, laid out as months of 4, 4 and 5 weeks. They are week numbers, not dates.
const MONTHS = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12, 13]];
const weeksText = (from, to) => (from === to ? `Week ${from}` : `Weeks ${from} to ${to}`);

// Where an arrow key goes from a week, or null when the key isn’t a move.
function moveFrom(week, key, whole) {
  const row = MONTHS.findIndex((m) => m.includes(week)), column = MONTHS[row].indexOf(week);
  const inRow = (r) => (MONTHS[r] ? MONTHS[r][Math.min(column, MONTHS[r].length - 1)] : week);
  switch (key) {
    case 'ArrowLeft': return Math.max(1, week - 1);
    case 'ArrowRight': return Math.min(LAST_WEEK, week + 1);
    case 'ArrowUp': return inRow(row - 1);
    case 'ArrowDown': return inRow(row + 1);
    case 'Home': return whole ? 1 : MONTHS[row][0];
    case 'End': return whole ? LAST_WEEK : MONTHS[row].at(-1);
    default: return null;
  }
}

function WeekGrid({ from, to, onChange }) {
  const grid = useRef(null);
  const [first, setFirst] = useState(null); // the first week picked, while the last one is still open
  const [at, setAt] = useState(from); // the week under the keyboard or the pointer
  useEffect(() => { grid.current.querySelector('[tabindex="0"]').focus(); }, []);

  const shown = first === null ? [from, to] : [Math.min(first, at), Math.max(first, at)];
  const pick = (week) => {
    if (first === null) { setFirst(week); setAt(week); } else onChange(Math.min(first, week), Math.max(first, week));
  };
  const onKeyDown = (e, week) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(week); return; }
    const next = moveFrom(week, e.key, e.ctrlKey || e.metaKey);
    if (next === null) return;
    e.preventDefault();
    grid.current.querySelector(`[data-week="${next}"]`).focus();
  };
  return <div className="sl-cal-weeks">
    {/* The dialog reads this line when it opens. After that, only the next step is announced. */}
    <p id="sl-cal-help">{first === null && <><span className="sl-sr">{weeksText(from, to)} selected. </span>Pick the first week.</>}
      <span role="status">{first !== null && `From week ${first}. Now pick the last week.`}</span></p>
    <table ref={grid} role="grid" aria-label="Weeks in the quarter" aria-multiselectable="true"><tbody>
      {MONTHS.map((weeks, i) => <tr key={weeks[0]}>
        <th scope="row">Month {i + 1}</th>
        {weeks.map((week) => {
          const on = week >= shown[0] && week <= shown[1];
          return <td key={week} role="gridcell" data-week={week} aria-selected={on} tabIndex={week === at ? 0 : -1}
            data-end={week === shown[0] || week === shown[1] || undefined}
            onClick={() => pick(week)} onFocus={() => setAt(week)} onPointerEnter={() => first !== null && setAt(week)} onKeyDown={(e) => onKeyDown(e, week)}>
            <span><span><span className="sl-sr">Week </span>{week}</span><i aria-hidden="true" /></span>
          </td>;
        })}
      </tr>)}
    </tbody></table>
  </div>;
}

export default function WeekPicker({ horizonId, from, to, onChange }) {
  const [open, setOpen] = useState(false);
  const root = useRef(null), trigger = useRef(null);
  const preset = HORIZONS.find((h) => h.id === horizonId);

  // A click or a Tab to anywhere else closes it. Waiting for the click keeps the page still until it lands.
  useEffect(() => {
    if (!open) return undefined;
    const onClick = (e) => { if (!root.current.contains(e.target)) setOpen(false); };
    const onKeyUp = (e) => { if (e.key === 'Tab' && !root.current.contains(document.activeElement)) setOpen(false); };
    document.addEventListener('click', onClick);
    document.addEventListener('keyup', onKeyUp);
    return () => { document.removeEventListener('click', onClick); document.removeEventListener('keyup', onKeyUp); };
  }, [open]);

  const close = () => { setOpen(false); trigger.current.focus(); };
  const choose = (change) => { onChange(change); close(); };
  const chooseWeeks = (first, last) => {
    const same = first === 1 && HORIZONS.find((h) => h.weeks === last);
    choose(same ? { horizonId: same.id } : { horizonId: 'custom', range: { from: first, to: last } });
  };

  return <div className="sl-cal" ref={root} onKeyDown={(e) => { if (open && e.key === 'Escape') { e.stopPropagation(); close(); } }}>
    <span className="sl-ctl-label" aria-hidden="true">Looking ahead</span>
    <button type="button" ref={trigger} className="sl-cal-open" aria-haspopup="dialog" aria-expanded={open} aria-controls={open ? 'sl-cal-panel' : undefined} onClick={() => setOpen(!open)}>
      <span className="sl-cal-page" aria-hidden="true">{MONTHS.map((weeks) => <span key={weeks[0]}>{weeks.map((w) => <i key={w} data-on={(w >= from && w <= to) || undefined} />)}</span>)}</span>
      <span><span className="sl-sr">Looking ahead </span><b>{weeksText(from, to)}</b> <small>{preset ? preset.name : 'Chosen weeks'}</small></span>
    </button>
    {open && <div className="sl-cal-panel" id="sl-cal-panel" role="dialog" aria-label="Choose the weeks to show" aria-describedby="sl-cal-help">
      <div className="sl-cal-presets" role="group" aria-label="Quick choices">
        {HORIZONS.map((h) => <button key={h.id} type="button" aria-pressed={h.id === horizonId} onClick={() => choose({ horizonId: h.id })}><b>{h.name}</b> <small>{weeksText(1, h.weeks)}</small></button>)}
      </div>
      <WeekGrid from={from} to={to} onChange={chooseWeeks} />
    </div>}
  </div>;
}
