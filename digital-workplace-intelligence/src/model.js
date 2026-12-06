// Scoring and planning logic shared by every view. All inputs are sample data.
import { OUTCOMES, CAPABILITIES, GROUPS, SERVED_BAR, EFFORT_UNITS, WORKDAY } from "./data.js";

// Canonical gap score from the toolkit. Never store a precomputed score.
export const oppScore = (o) => o.imp + Math.max(o.imp - o.sat, 0);
export const byN = (n) => OUTCOMES.find((o) => o.n === n);
export const cap = (id) => CAPABILITIES.find((c) => c.id === id);
export const NONE = new Set();

// Satisfaction on an outcome once the enabled investments are in place.
export const satNow = (o, enabled) => {
  let s = o.sat;
  CAPABILITIES.forEach((c) => { if (enabled.has(c.id) && c.lifts[o.n]) s += c.lifts[o.n]; });
  return Math.min(s, o.imp);
};
export const ratio = (o, enabled) => satNow(o, enabled) / o.imp;
export const metOver = (outcomes, enabled) => outcomes.reduce((a, o) => a + ratio(o, enabled), 0) / outcomes.length;
export const needsMet = (g, enabled) => metOver(g.outcomes.map(byN), enabled);

// Groups in wave order: the one closest to fully served today goes first.
export const waveOrder = () => GROUPS.map((g) => ({ ...g, base: needsMet(g, NONE) })).sort((a, b) => b.base - a.base);

// Recommended sequence for one group: repeatedly take the investment that adds the
// most needs-met per unit of effort, until the group clears the bar.
export function sequenceFor(g, enabled) {
  const on = new Set(enabled);
  const steps = [];
  let now = needsMet(g, on);
  while (now < SERVED_BAR) {
    let best = null;
    CAPABILITIES.forEach((c) => {
      if (on.has(c.id)) return;
      const gain = needsMet(g, new Set([...on, c.id])) - now;
      if (gain <= 0.0001) return;
      const value = gain / EFFORT_UNITS[c.effort];
      if (!best || value > best.value) best = { c, gain, value };
    });
    if (!best) break;
    on.add(best.c.id);
    now += best.gain;
    steps.push({ c: best.c, gain: best.gain, after: now, lifts: g.outcomes.filter((n) => best.c.lifts[n]) });
  }
  return steps;
}

export const effortUnits = (enabled) => CAPABILITIES.reduce((a, c) => a + (enabled.has(c.id) ? EFFORT_UNITS[c.effort] : 0), 0);
export const totalEffort = CAPABILITIES.reduce((a, c) => a + EFFORT_UNITS[c.effort], 0);
export const minutesLost = (enabled) => WORKDAY.reduce((a, m) => a + (enabled.has(m.cap) ? m.lostAfter : m.lostToday), 0);

export const pct = (n) => Math.round(n * 100) + "%";
export const fmt1 = (n) => n.toFixed(1);
