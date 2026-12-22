// Synthetic fixtures only. Run against a separately started local Vite server.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const BASE = process.env.JOONTA_LEADERSHIP_URL || 'http://127.0.0.1:43871/';
const OUT = process.env.JOONTA_LEADERSHIP_QA_OUT || '/tmp/service-leadership-qa';
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await chromium.launch({ headless: true });
  const errors = [], writes = [], checks = [];
  try {
    for (const width of [1440, 1000, 390]) for (const theme of ['light', 'dark']) {
      const tag = `${width}-${theme}`;
      const context = await browser.newContext({ viewport: { width, height: 1000 }, colorScheme: theme });
      await context.addInitScript((theme) => {
        localStorage.setItem('meethub:first-load-intro:v1', 'seen');
        localStorage.setItem('joonta:welcome:v1', 'done');
        localStorage.setItem('atv-theme', theme);
      }, theme);
      const page = await context.newPage();
      page.on('pageerror', (error) => errors.push(`${tag}: ${error.message}`));
      page.on('request', (request) => { if (!['GET', 'HEAD'].includes(request.method())) writes.push(request.url()); });
      const overflow = async (label) => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${tag} ${label}: horizontal overflow`);
      const keyboard = async (locator, key = 'Enter') => { await locator.focus(); await page.keyboard.press(key); };
      await page.goto(`${BASE}#leadership`);
      await page.getByRole('heading', { name: 'Service leadership', exact: true }).waitFor();
      await page.evaluate(() => document.fonts.ready);
      assert.match(await page.locator('.sl-answer').innerText(), /91%.*87 h.*1,135 h/s);
      assert.match(await page.locator('.sl-next').innerText(), /automate account setup/);
      assert.equal(await page.locator('.sl-measures > div').count(), 7);
      assert.equal(await page.locator('.sl-services tbody tr').count(), 5);
      assert.match(await page.locator('#sl-service-desk').innerText(), /83%.*133%/s);
      assert.equal(await page.locator('.sl-answer [role="status"]').getAttribute('aria-live'), 'polite');
      if (width === 1440) {
        const rect = await page.locator('.sl-next').boundingBox();
        assert.ok(rect.y + rect.height < 1000, 'constraint and first change visible without scrolling');
      }
      await overflow('baseline');
      await page.screenshot({ path: path.join(OUT, `${tag}-baseline.png`), fullPage: true });
      await page.screenshot({ path: path.join(OUT, `${tag}-first-screen.png`) });
      await page.locator('.sl-services').screenshot({ path: path.join(OUT, `${tag}-service-table.png`) });
      await keyboard(page.getByRole('button', { name: 'Test this change', exact: true }));
      assert.match(await page.locator('.sl-plan-answer').innerText(), /457 h/);
      await keyboard(page.getByRole('button', { name: '4 weeks', exact: true }));
      assert.match(await page.locator('.sl-next').innerText(), /borrow one person/);
      await keyboard(page.getByRole('button', { name: 'This week', exact: true }));
      assert.match(await page.locator('.sl-answer').innerText(), /week 1/);
      await keyboard(page.getByRole('button', { name: 'Normal quarter', exact: true }));
      assert.match(await page.locator('.sl-answer').innerText(), /Every service is within/);
      await keyboard(page.getByRole('button', { name: 'New release', exact: true }));
      await keyboard(page.getByRole('button', { name: 'Quarter', exact: true }));
      await keyboard(page.getByRole('button', { name: 'Test borrow, train and automate', exact: true }));
      assert.match(await page.locator('.sl-plan-answer').innerText(), /0 h.*week 11/);
      assert.equal(await page.getByRole('checkbox', { checked: true }).count(), 3);
      await overflow('combined plan');
      await page.locator('#sl-simulation-heading').scrollIntoViewIfNeeded();
      await page.screenshot({ path: path.join(OUT, `${tag}-combined-plan.png`) });
      for (const service of ['support desk', 'on-site room support', 'onboarding and training', 'integrations', 'report review']) {
        await keyboard(page.getByRole('button', { name: `View ${service}`, exact: true }));
        await overflow(service);
      }
      await keyboard(page.getByRole('button', { name: 'View onboarding changes', exact: true }));
      for (const box of await page.getByRole('checkbox').all()) { const was = await box.isChecked(); await keyboard(box, 'Space'); assert.equal(await box.isChecked(), !was); await keyboard(box, 'Space'); }
      const evidence = page.getByText('Sample evidence and assumptions', { exact: true }).first();
      await keyboard(evidence);
      await keyboard(page.getByRole('link', { name: 'onboarding inputs', exact: true }).first());
      assert.equal(new URL(page.url()).hash, '#leadership');
      await keyboard(page.getByRole('link', { name: 'sample assumptions', exact: true }).first());
      assert.equal(await page.locator('#sl-assumptions').getAttribute('open'), '');
      await keyboard(page.locator('#sl-assumptions summary'));
      await keyboard(page.getByRole('button', { name: 'Open Support operations', exact: true }));
      assert.equal(new URL(page.url()).hash, '#supportops');
      assert.equal(await page.getByRole('button', { name: 'New release', exact: true }).getAttribute('aria-pressed'), 'true');
      await overflow('support operations');
      await keyboard(page.getByRole('button', { name: 'Take one person off Notes and transcripts', exact: true }));
      await keyboard(page.getByRole('checkbox', { name: /Publish a fix guide/i }), 'Space');
      const deskBeforeReturn = await page.locator('.so-queues').innerText();
      await keyboard(page.getByRole('button', { name: 'Back to Service leadership', exact: false }));
      assert.equal(await page.getByRole('button', { name: 'Quarter', exact: true }).getAttribute('aria-pressed'), 'true');
      assert.equal(await page.getByRole('checkbox', { checked: true }).count(), 3);
      await keyboard(page.getByRole('button', { name: 'Open Support operations', exact: true }));
      assert.equal(await page.locator('.so-queues').innerText(), deskBeforeReturn);
      assert.equal(await page.getByRole('checkbox', { name: /Publish a fix guide/i }).isChecked(), true);
      await keyboard(page.getByRole('button', { name: 'Back to Service leadership', exact: false }));
      await keyboard(page.getByRole('button', { name: 'Normal quarter', exact: true }));
      await keyboard(page.getByRole('button', { name: 'Open Support operations', exact: true }));
      assert.equal(await page.getByRole('button', { name: 'Normal week', exact: true }).getAttribute('aria-pressed'), 'true');
      await keyboard(page.getByRole('button', { name: 'Back to Service leadership', exact: false }));
      await keyboard(page.getByRole('button', { name: 'Clear selected changes', exact: true }));
      assert.equal(await page.getByRole('checkbox', { checked: true }).count(), 0);
      await keyboard(page.getByRole('button', { name: 'Start over', exact: true }));
      assert.match(await page.locator('.sl-answer').innerText(), /1,135 h/);
      await keyboard(page.getByRole('button', { name: 'Open navigation', exact: true }));
      await keyboard(page.getByRole('button', { name: 'Service leadership', exact: true }));
      assert.equal(new URL(page.url()).hash, '#leadership');
      await keyboard(page.locator('.daybar').getByRole('button', { name: 'Today', exact: true }));
      await page.getByRole('heading', { name: /Conveners: today/ }).waitFor();
      await keyboard(page.getByRole('button', { name: 'Open Report: Sample report handoff', exact: true }));
      assert.equal(await page.evaluate(() => document.activeElement.id), 'report-handoff');
      await overflow('Today');
      checks.push(`${tag}: baseline, scenarios, horizons, all changes, combined plan, details, evidence, support round trip, reset, navigation, Today, keyboard, no overflow`);
      await context.close();
    }
    assert.deepEqual(errors, []);
    assert.deepEqual(writes, []);
    fs.writeFileSync(path.join(OUT, 'checks.json'), JSON.stringify({ base: BASE, checks, errors, writes }, null, 2));
    console.log(checks.join('\n'));
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
