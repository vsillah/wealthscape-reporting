// Invented fixtures only. Run against a separately started local Vite server.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const BASE = process.env.JOONTA_LEADERSHIP_URL || 'http://127.0.0.1:43880/';
const OUT = process.env.JOONTA_LEADERSHIP_QA_OUT || '/tmp/service-leadership-qa';
fs.mkdirSync(OUT, { recursive: true });

async function walk(browser, width, theme) {
  const tag = `${width}-${theme}`;
  const context = await browser.newContext({ viewport: { width, height: 1000 }, colorScheme: theme, reducedMotion: 'reduce', hasTouch: width < 640 });
  await context.addInitScript((value) => {
    localStorage.setItem('meethub:first-load-intro:v1', 'seen');
    localStorage.setItem('joonta:welcome:v1', 'done');
    localStorage.setItem('atv-theme', value);
  }, theme);
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  page.on('request', (r) => { if (!['GET', 'HEAD'].includes(r.method())) problems.push(`write: ${r.url()}`); });
  const button = (name) => page.getByRole('button', { name, exact: true });
  const radio = (name) => page.getByRole('radio', { name, exact: true });
  const press = async (locator, key = 'Enter') => { await locator.focus(); await page.keyboard.press(key); };
  const text = (selector) => page.locator(selector).innerText();
  const measure = (key) => text(`[data-measure="${key}"] dd`);
  const overflow = async (label) => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${tag} ${label}: sideways overflow`);
  const inView = (selector) => page.locator(selector).evaluate((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight; });

  // The answer, seven measures and five services.
  await page.goto(`${BASE}#leadership`);
  await page.getByRole('heading', { name: 'Service leadership', exact: true }).waitFor();
  await page.evaluate(() => document.fonts.ready);
  assert.match(await text('.sl-verdict'), /Onboarding and training can’t keep up.*87 h.*91%.*1,135 h/s);
  assert.equal(await page.locator('[data-measure]').count(), 7);
  assert.equal(await page.locator('.sl-services tbody tr').count(), 5);
  assert.match(await text('#sl-service-desk'), /133%.*83%/s);
  assert.equal(await page.getByText('Sample data', { exact: true }).count(), 1);
  if (width === 1440) assert.ok(await inView('#sl-detail-heading'), 'service list and detail start on the first screen');
  await overflow('start');
  await page.screenshot({ path: path.join(OUT, `${tag}-start.png`), fullPage: true });

  // The plan changes the answer, the measures, the table and the chart together.
  await press(button('Try this plan'));
  assert.match(await text('.sl-verdict'), /clears the waiting work in week 11.*\$39,000.*\$1,500/s);
  assert.match(await measure('waiting'), /^0 h.*was 1,135 h/s);
  assert.match(await text('#sl-service-onsite'), /Was 76%/);
  assert.equal(await page.getByRole('checkbox', { checked: true }).count(), 3);
  assert.equal(await page.locator('.sl-start-name').count(), 3);
  await overflow('plan');
  await page.screenshot({ path: path.join(OUT, `${tag}-plan.png`), fullPage: true });

  // Reading the chart from the keyboard, and as a table.
  const slider = page.getByRole('slider', { name: 'Read a week' });
  await press(slider, 'Home');
  assert.match(await slider.getAttribute('aria-valuetext'), /^Week 1:/);
  await page.keyboard.press('ArrowRight');
  assert.match(await text('.sl-trend figcaption'), /Week 2/);
  await press(page.getByText('Show the numbers', { exact: true }));
  assert.equal(await page.locator('.sl-numbers tbody tr').count(), 13);
  await overflow('numbers');

  // Every service opens where the reader can see it, and the plan survives.
  for (const id of ['review', 'integrations', 'onsite', 'desk', 'onboarding']) {
    const name = await text(`#sl-service-${id} .sl-pick`);
    await press(page.locator(`#sl-service-${id} .sl-pick`));
    await page.waitForFunction((n) => document.querySelector('#sl-detail-heading').textContent === n, name);
    await page.waitForTimeout(60);
    assert.ok(await inView('#sl-detail-heading') || width > 1100, `${tag}: ${name} opens in view`);
    if (id === 'onsite') assert.match(await text('.sl-none'), /takes one person from here.*76% to 84%/s);
    await overflow(name);
    if (width <= 1100) { await press(button('Back to services')); await page.waitForTimeout(60); assert.ok(await inView('#sl-services-heading'), `${tag}: back to services`); }
  }

  // Each change toggles, and each horizon and scenario gives its own answer.
  for (const box of await page.getByRole('checkbox').all()) { const was = await box.isChecked(); await press(box, 'Space'); assert.equal(await box.isChecked(), !was); await press(box, 'Space'); }
  await press(button('Clear changes'));
  await press(radio('4 weeks'), 'Space');
  assert.match(await text('.sl-next'), /Borrow one person from on-site support and train users in groups.*238 h/s);
  await press(radio('This week'), 'Space');
  assert.equal(await page.locator('.sl-trend .sl-line.demand').count(), 1, 'one week shows points, with the legend stroke only');
  await overflow('this week');
  await press(radio('Normal quarter'), 'Space');
  assert.match(await text('.sl-verdict'), /Supply covers demand in every service.*Hold/s);
  await press(radio('New release'), 'Space');
  await press(radio('Quarter'), 'Space');

  // One calendar icon marks the time control. It is decoration, so the group keeps its plain name.
  assert.equal(await page.locator('.sl-seg .ico').count(), 1);
  assert.equal(await page.getByRole('group', { name: 'Looking ahead', exact: true }).locator('legend .ico[aria-hidden="true"]').count(), 1);

  // Any weeks in the quarter can be chosen. The range carries work in, and picking a later start pushes the end.
  await press(radio('Choose weeks'), 'Space');
  assert.match(await text('.sl-verdict'), /1,135 h/, 'switching to a range changes nothing until weeks are picked');
  const [first, last] = await page.locator('.sl-range select').all();
  await first.selectOption('5'); await last.selectOption('9');
  assert.match(await text('.sl-verdict'), /786 h of work is waiting by the end of week 9.*Over the full quarter the suggestion changes.*week 11/s);
  assert.match(await text('.sl-trend figcaption'), /Weeks 5 to 9.*Week 9/s);
  await overflow('range');
  await page.screenshot({ path: path.join(OUT, `${tag}-range.png`), fullPage: true });
  await first.selectOption('11');
  assert.equal(await last.inputValue(), '11');
  assert.match(await text('.sl-trend figcaption'), /Week 11/);
  await press(radio('Quarter'), 'Space');
  assert.equal(await text('.sl-range'), 'Weeks 1 to 13');

  // The links between services: one map, and the chosen service in words.
  assert.match(await text('.sl-links'), /Onboarding and training is over its limit.*What affects it.*Integrations.*What it affects.*Support desk.*43 h more/s);
  assert.equal(await page.locator('.sl-net .sl-link[data-on]').count(), 4);
  await press(page.locator('.sl-net button').filter({ hasText: 'Support desk' }));
  assert.equal(await text('#sl-detail-heading'), 'Support desk');
  assert.match(await text('.sl-lead'), /Onboarding and training is over its limit, and that affects this service/);
  await press(page.locator('.sl-net button').filter({ hasText: 'Onboarding' }));

  // Regions work from the map, the sea around it and the keyboard.
  const map = page.locator('.sl-map svg'), box = await map.boundingBox(), area = page.getByRole('combobox', { name: 'Service area' });
  assert.equal(await page.locator('.sl-scope-note').count(), 0, 'nothing to reset yet');
  for (const [name, x, y] of [['Americas', .18, .3], ['EMEA', .5, .5], ['APAC', .72, .7]]) { await map.click({ position: { x: box.width * x, y: box.height * y } }); assert.ok(await radio(name).isChecked(), `${name} from the map`); }
  await radio('APAC').focus(); await page.keyboard.press('ArrowUp');
  assert.ok(await radio('EMEA').isChecked());
  await press(button('Show everything'));
  assert.ok(await radio('All regions').isChecked());

  // Filters narrow every number, keep the plan, and leave the suggestion alone.
  await press(button('Try this plan'));
  assert.match(await text('.sl-verdict'), /week 11.*APAC would still have 123 h waiting/s);
  await press(button('Show only APAC'));
  assert.ok(await radio('APAC').isChecked());
  assert.equal(await page.locator('.sl-map path[data-on]').count(), 1);
  assert.match(await text('.sl-scope-note'), /All services in APAC.*still covers every service and region/);
  assert.match(await text('.sl-verdict'), /leaves 123 h waiting in APAC.*Clears in week 11 when regions share work/s);
  assert.match(await text('.sl-detail'), /2 people in APAC/);
  await overflow('region');
  await page.screenshot({ path: path.join(OUT, `${tag}-region.png`), fullPage: true });
  await area.selectOption('Platform');
  assert.match(await text('.sl-scope-note'), /Platform services in APAC/);
  assert.equal(await page.locator('.sl-net button').count(), 5, 'the link map keeps all five services');
  assert.equal(await page.locator('.sl-services tbody tr').count(), 1);
  assert.match(await text('.sl-verdict'), /Integrations can keep up in APAC.*outside this view/s);
  await overflow('area');
  await press(button('See onboarding changes'));
  assert.equal(await text('#sl-detail-heading'), 'Onboarding and training');
  await press(button('Show everything'));
  assert.equal(await page.locator('.sl-services tbody tr').count(), 5);

  // Confidence and sources are stated, and nothing claims to be measured.
  assert.match(await text('.sl-source'), /None is measured/);
  assert.match(await text('.sl-trust'), /This could change.*71% and 87%.*210 h/s);
  await press(page.getByText('Where these numbers come from', { exact: true }));
  assert.equal(await page.locator('.sl-inputs tbody tr').count(), 4);
  await overflow('sources');
  await press(button('Clear changes'));
  assert.match(await text('.sl-trust'), /The answer holds.*116% and 142%/s);

  // Drill down to Support operations and return with everything kept.
  await press(button('Try this plan'));
  await press(radio('EMEA'), 'Space');
  await press(page.locator('#sl-service-desk .sl-pick'));
  assert.equal(await page.locator('.sl-queues li').count(), 5);
  await overflow('desk');
  await press(button('Open Support operations'));
  assert.equal(new URL(page.url()).hash, '#supportops');
  assert.equal(await button('New release').getAttribute('aria-pressed'), 'true');
  await press(button('Take one person off Notes and transcripts'));
  const desk = await text('.so-queues');
  await press(page.getByRole('button', { name: 'Back to Service leadership' }));
  assert.equal(await text('#sl-detail-heading'), 'Support desk');
  assert.ok(await radio('EMEA').isChecked());
  assert.match(await measure('waiting'), /^0 h/);
  await press(button('Open Support operations'));
  assert.equal(await text('.so-queues'), desk);
  await press(page.getByRole('button', { name: 'Back to Service leadership' }));
  await press(button('Start over'));
  assert.match(await text('.sl-verdict'), /1,135 h/);

  // The meeting-to-report workflow is still where it was.
  await press(page.locator('.daybar').getByRole('button', { name: 'Today', exact: true }));
  await page.getByRole('heading', { name: /Conveners: today/ }).waitFor();
  await press(button('Open Report: Sample report handoff'));
  assert.equal(await page.evaluate(() => document.activeElement.id), 'report-handoff');
  assert.deepEqual(problems, [], tag);
  await context.close();
  return tag;
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const runs = [1440, 1000, 390].flatMap((w) => ['light', 'dark'].map((t) => walk(browser, w, t)));
    for (const run of await Promise.allSettled(runs)) {
      if (run.status === 'fulfilled') console.log(`ok ${run.value}`);
      else { console.error(run.reason); process.exitCode = 1; }
    }
  } finally { await browser.close(); }
})();
