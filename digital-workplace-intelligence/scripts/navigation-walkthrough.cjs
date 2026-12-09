// Run after `npm run build` and `npm run preview -- --port 4174 --strictPort`.
// Playwright is supplied by the local QA environment, as with the other walkthroughs.
const { chromium } = require('playwright');

const BASE = process.env.BASE || 'http://localhost:4174';
const SECTIONS = [
  'summary', 'market', 'competitors', 'capabilities', 'pains', 'journey',
  'outcomes', 'recommendations', 'resolution', 'roadmap', 'governance',
  'marketcontext', 'sources',
];
const ROUTES = [
  'today', 'brief', 'research', 'workday', 'outcomes', 'finder', 'rooms',
  'handoff', 'support', 'interop', 'caseplan', 'waves', 'scorecard', 'claims',
  'sources', 'questions', 'gates',
];
const ALIASES = { hub: 'today', tools: 'finder', evidence: 'claims', plan: 'gates' };
const LABELS = { today: 'Today', finder: 'Tool finder', claims: 'Claim ledger', gates: 'Decision gates' };

(async () => {
  const browser = await chromium.launch();
  const failures = [];
  let checks = 0;
  const check = (condition, label) => { checks++; if (!condition) failures.push(label); };
  try {
    for (const width of [1280, 390]) {
      const context = await browser.newContext({ viewport: { width, height: 900 } });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(String(error)));
      page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
      const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

      for (const route of ROUTES) {
        await page.goto(`${BASE}/#${route}`);
        const currentLabel = (await page.locator(`.side-nav [aria-current="page"]`).last().textContent()).trim();
        check(route === 'today' ? await page.locator('.hub .ws-head .calendar-date[aria-label^="Today,"]').isVisible() && currentLabel === 'Today' : (await page.locator('.ws-head h1').first().textContent()).trim() === currentLabel, `${width} primary route ${route}`);
        check((await overflow()) <= 1, `${width} overflow on ${route}`);
      }
      for (const [alias, expected] of Object.entries(ALIASES)) {
        await page.goto(`${BASE}/#${alias}`);
        check((expected === 'today' ? await page.locator('.hub .ws-head .calendar-date[aria-label^="Today,"]').isVisible() : (await page.locator('.ws-head h1').first().textContent()).trim() === LABELS[expected]) &&
          (await page.locator('.side-nav button[aria-current="page"]').last().textContent()).trim() === LABELS[expected], `${width} alias ${alias} renders ${expected}`);
      }
      await page.goto(`${BASE}/#research`);
      check(await page.locator('.ws-head h1').textContent() === 'Research & frameworks', `${width} legacy #research`);
      for (const [index, section] of SECTIONS.entries()) {
        await page.goto(`${BASE}/#research/${section}`);
        const targetId = `research-${section === 'resolution' ? 'trace' : section}`;
        const target = page.locator(`#${targetId}`);
        await target.waitFor();
        await page.waitForFunction(expected => document.querySelector('.research-navigation select')?.value === String(expected), index);
        await page.waitForFunction(id => { const r = document.getElementById(id)?.getBoundingClientRect(); return r && r.top >= -1 && r.top < innerHeight; }, targetId);
        check(await page.locator('.research-navigation select').inputValue() === String(index), `${width} deep link ${section}`);
        check((await overflow()) <= 1, `${width} overflow on research/${section}`);
        await page.reload();
        await page.waitForFunction(id => { const r = document.getElementById(id)?.getBoundingClientRect(); return r && r.top >= -1 && r.top < innerHeight; }, targetId);
        check(await page.locator('.research-navigation select').inputValue() === String(index), `${width} reload ${section}`);
      }
      await page.goto(`${BASE}/#research/competitors`);
      await page.locator('.research-competitor-handoffs button', { hasText: 'Today / tool connections' }).click();
      check(page.url().endsWith('#today') && await page.locator('section[aria-label="Tool connections"]').count() === 1, `${width} Today tool connections handoff`);
      await page.goBack();
      check(page.url().endsWith('#research/competitors') && await page.locator('.research-navigation select').inputValue() === '2', `${width} browser Back restores section`);
      await page.goForward();
      check(page.url().endsWith('#today'), `${width} browser Forward restores top-level route`);
      await page.goto(`${BASE}/#research`);
      await page.locator('.research-navigation select').selectOption('1');
      check(page.url().endsWith('#research/market'), `${width} section control updates URL`);
      await page.goBack();
      check(page.url().endsWith('#research') && await page.locator('.research-navigation select').inputValue() === '0', `${width} browser Back restores legacy research route`);
      check(errors.length === 0, `${width} console/page errors: ${errors.join(' | ')}`);
      await context.close();
    }
  } finally { await browser.close(); }
  console.log(`${checks - failures.length}/${checks} navigation checks passed`);
  if (failures.length) { console.error(failures.join('\n')); process.exitCode = 1; }
})().catch(error => { console.error(error); process.exitCode = 1; });
