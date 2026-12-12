// The demo opens existing fixture workspaces; these selectors point to their
// rendered artifacts and keep the return control in the same case thread.
export const DEMO_STAGES = [
  { id: 'prepare', label: 'Prepare', icon: 'setup', view: 'rooms', target: '.room-grid', destination: 'Room readiness' },
  { id: 'meet', label: 'Meet', icon: 'transcript', view: 'caseplan', target: '.case-artifact', destination: 'Meeting artifact' },
  { id: 'report', label: 'Report', icon: 'handoff', view: 'caseplan', target: '.case-artifact-actions', destination: 'Decision brief input' },
  { id: 'next', label: 'Next', icon: 'next', view: 'caseplan', target: '.case-roadmap', destination: 'Case roadmap' },
];

export const demoRequested = (search) => new URLSearchParams(search).get('demo') === '1';
