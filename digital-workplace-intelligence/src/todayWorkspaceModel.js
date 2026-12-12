// Only operational fixture state crosses into Today. Research estimates and
// investment planning remain available on their own routes.
const step = ({ id, label, view, when, short, on, done, result, state }) =>
  ({ id, label, view, when, short, on, done, result, state });

export function todayWorkspaceState(status, day) {
  const steps = status.steps.map(step);
  const byId = (item) => item && steps.find((s) => s.id === item.id);
  return {
    group: status.group,
    focus: status.group.id === "leaders" ? "Review this week’s commitments and record the next decision." : status.objective,
    steps,
    next: byId(status.next),
    open: status.open.map(byId),
    handoffs: status.ready.map(({ id, label, text }) => ({ id, label, text })),
    doneCount: status.doneCount,
    pathCount: status.pathCount,
    closed: status.closed,
    started: status.doneCount > 0 || Object.keys(day.tools).length > 0,
  };
}
