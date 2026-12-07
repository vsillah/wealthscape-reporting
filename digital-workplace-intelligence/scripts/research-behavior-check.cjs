// Fixture and evidence-contract checks; no browser or network dependency.
const assert = require('node:assert/strict');

(async () => {
  const { GROUPS } = await import('../src/data.js');
  const { RESEARCH_PERSONAS } = await import('../src/researchFramework.js');
  const { BEHAVIOR_DIMENSIONS, BEHAVIOR_MODES, GROUP_BEHAVIOR_MODES, PERSONA_BEHAVIOR_MODES, PROFESSIONAL_SOURCES, RESEARCH_POPULATIONS, behaviorRelevance } = await import('../src/researchBehavior.js');
  const groupIds = ['conveners', 'caseteams', 'enablers', 'builders', 'leaders', 'teamleads'];
  assert.deepEqual(GROUPS.map((group) => group.id), groupIds);
  assert.deepEqual(Object.keys(RESEARCH_PERSONAS), groupIds);
  assert.deepEqual(Object.keys(GROUP_BEHAVIOR_MODES), groupIds);
  assert.deepEqual(GROUP_BEHAVIOR_MODES.caseteams, ['deliverers']);
  assert.deepEqual(GROUP_BEHAVIOR_MODES.leaders, ['stewards']);
  assert.deepEqual(GROUP_BEHAVIOR_MODES.teamleads, ['orchestrators']);
  assert.deepEqual(BEHAVIOR_MODES.map((mode) => mode.id), ['conveners', 'enablers', 'builders', 'deliverers', 'stewards', 'orchestrators']);
  assert.equal(BEHAVIOR_DIMENSIONS.length, 7);
  assert.equal(new Set(Object.values(RESEARCH_PERSONAS).map((persona) => persona.name)).size, groupIds.length);
  assert.equal(new Set(Object.values(RESEARCH_PERSONAS).map((persona) => persona.portrait)).size, groupIds.length);
  for (const mode of BEHAVIOR_MODES) for (const dimension of BEHAVIOR_DIMENSIONS) assert.ok(['core', 'adjacent', 'unmapped'].includes(behaviorRelevance(mode, dimension.id)));
  for (const persona of Object.values(RESEARCH_PERSONAS)) {
    assert.ok(persona.portrait.startsWith('/assets/personas/'));
    assert.ok(PERSONA_BEHAVIOR_MODES[persona.name].length);
    for (const modeId of PERSONA_BEHAVIOR_MODES[persona.name]) assert.ok(BEHAVIOR_MODES.some((mode) => mode.id === modeId));
  }
  assert.deepEqual(RESEARCH_POPULATIONS.map((item) => item.id), ['consultants', 'legal', 'executives', 'advisors']);
  assert.equal(PROFESSIONAL_SOURCES.length, 5);
  assert.equal(PROFESSIONAL_SOURCES.filter((item) => item.population === 'consultants').length, 0);
  assert.match(RESEARCH_POPULATIONS[0].status, /pending/i);
  for (const item of PROFESSIONAL_SOURCES) {
    for (const field of ['id', 'title', 'url', 'population', 'sample', 'period', 'metric', 'type', 'confidence', 'limitation', 'implication', 'unsupported']) assert.ok(item[field], `${item.id}: ${field}`);
    assert.ok(item.url.startsWith('https://'));
    assert.ok(RESEARCH_POPULATIONS.some((population) => population.id === item.population));
    assert.ok(!groupIds.includes(item.population), 'source population must not be a UI group');
    assert.match(item.metric, /not plotted|qualitative|no comparable/i);
  }
  console.log('PASS stable groups, personas, mode mappings, ordinal dimensions and five bounded public records');
})().catch((error) => { console.error(error); process.exitCode = 1; });
