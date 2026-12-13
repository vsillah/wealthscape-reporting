const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { chromium } = require('playwright');

const BASE = process.env.JOONTA_TODAY_URL || 'http://127.0.0.1:43861/';
const OUT = process.env.JOONTA_TODAY_QA_OUT || '/tmp/joonta-today-qa';
fs.mkdirSync(OUT, { recursive: true });

async function run() {
  const browser = await chromium.launch({ headless: true });
  const errors = [];
  const writes = [];
  const watch = (page) => {
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('request', (request) => { if (request.method() !== 'GET') writes.push(`${request.method()} ${request.url()}`); });
  };
  const init = (theme) => `
    localStorage.setItem('meethub:first-load-intro:v1', 'seen');
    localStorage.setItem('joonta:welcome:v1', 'done');
    localStorage.setItem('atv-theme', ${JSON.stringify(theme)});
  `;
  const noOverflow = async (page, label) => assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true,
    `${label}: horizontal overflow`,
  );
  const today = async (page) => {
    await page.getByRole('heading', { name: /Conveners: today/ }).waitFor();
    assert.match(await page.locator('.cockpit').textContent(), /Today’s focus.*Next action.*Day progress.*Ready to hand off/s);
    assert.equal(await page.locator('.hub .fseq, .hub .wavebox, .hub .integrations, .hub .feeds').count(), 0);
    assert.doesNotMatch(await page.locator('.hub').textContent(), /Active friction|Wave implication|Data and evidence health|Needs met|sample minutes returned|Outcome scores|Load-balancing opportunities/i);
    assert.match(await page.locator('footer').textContent(), /Joonta is an AmaduTown product.*synthetic portraits/i);
  };

  for (const [width, height, theme] of [[1280, 800, 'light'], [768, 900, 'light'], [390, 844, 'light'], [390, 844, 'dark']]) {
    const tag = `${width}-${theme}`;
    const context = await browser.newContext({ viewport: { width, height }, colorScheme: theme });
    await context.addInitScript(init(theme));
    const page = await context.newPage();
    watch(page);
    await page.goto(`${BASE}#today`);
    await today(page);
    await noOverflow(page, `${tag} initial Today`);
    await page.getByRole('button', { name: 'Open Report: Sample report handoff' }).click();
    assert.equal(new URL(page.url()).hash, '#today');
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'report-handoff');
    await page.screenshot({ path: path.join(OUT, `${tag}-today.png`), fullPage: true });

    await page.locator('.ck-next .btn').click();
    assert.equal(new URL(page.url()).hash, '#workday');
    await page.getByRole('button', { name: 'Confirm and return' }).click();
    await today(page);
    assert.match(await page.locator('.ck-next').textContent(), /Set up: Check Boston 12A/);
    assert.match(await page.locator('[aria-label="Day spine"] .sec-head').textContent(), /1\/6 done/);
    assert.equal(await page.locator('.sp.done').count(), 1);
    await noOverflow(page, `${tag} progressed Today`);
    await page.screenshot({ path: path.join(OUT, `${tag}-progress.png`), fullPage: true });

    await page.getByRole('button', { name: 'Check readiness' }).click();
    assert.equal(new URL(page.url()).hash, '#rooms');
    await page.locator('.daybar').getByRole('button', { name: 'Today' }).click();
    await page.getByRole('button', { name: 'Review report handoff' }).click();
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'report-handoff');
    assert.match(await page.locator('#report-handoff').textContent(), /No report was generated, approved, or sent/);
    await page.getByRole('button', { name: 'Open transcript' }).click();
    assert.equal(new URL(page.url()).hash, '#handoff');
    await page.locator('.daybar').getByRole('button', { name: 'Today' }).click();
    await page.getByRole('button', { name: 'Open case plan' }).click();
    assert.equal(new URL(page.url()).hash, '#caseplan');
    await page.locator('.daybar').getByRole('button', { name: 'Today' }).click();
    assert.equal(await page.locator('#closeout .btn.primary').isDisabled(), true);
    assert.match(await page.locator('#closeout .blocked').textContent(), /Next:/);
    await page.locator('.ck').getByRole('button', { name: 'View handoffs' }).click();
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'closeout');
    await page.locator('.sp.next .tip-b').focus();
    await page.locator('[role="tooltip"]').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('[role="tooltip"]').waitFor({ state: 'hidden' });

    await page.locator('#ctx-group').selectOption('teamleads');
    assert.match(await page.locator('.today-case').textContent(), /Project Meridian.*Client options review.*Open case plan/s);
    assert.doesNotMatch(await page.locator('.today-case').textContent(), /conversion|load threshold|investment|scorecard/i);
    await noOverflow(page, `${tag} team check-in`);
    await page.evaluate(() => scrollTo(0, 0));
    await page.screenshot({ path: path.join(OUT, `${tag}-team.png`), fullPage: true });
    await page.locator('.today-case .btn').click();
    assert.equal(new URL(page.url()).hash, '#caseplan');
    await page.locator('.daybar').getByRole('button', { name: 'Today' }).click();
    assert.match(await page.locator('.today-case').textContent(), /Team check-in/);
    await context.close();
  }

  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: OUT, size: { width: 1280, height: 720 } } });
  await context.addInitScript(init('light'));
  const page = await context.newPage();
  watch(page);
  await page.goto(`${BASE}#today`);
  await today(page);
  await page.waitForTimeout(2300);
  await page.locator('[aria-label="Day spine"]').scrollIntoViewIfNeeded();
  await page.waitForTimeout(2200);
  await page.locator('.relationship').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  await page.getByRole('button', { name: 'Check readiness' }).click();
  await page.waitForTimeout(2200);
  await page.locator('.daybar').getByRole('button', { name: 'Today' }).click();
  await page.locator('.ck-next .btn').click();
  await page.waitForTimeout(1500);
  await page.getByRole('button', { name: 'Confirm and return' }).click();
  await page.waitForTimeout(1600);
  await page.locator('#ctx-group').selectOption('teamleads');
  await page.locator('.today-case').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1700);
  await page.locator('.today-case .btn').click();
  await page.waitForTimeout(1600);
  await page.locator('.daybar').getByRole('button', { name: 'Today' }).click();
  await page.waitForTimeout(1200);
  const recording = page.video();
  await context.close();
  const webm = await recording.path();
  const mp4 = path.join(OUT, 'joonta-today-product-review.mp4');
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', webm, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4]);
  const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=codec_name,width,height', '-of', 'json', mp4], { encoding: 'utf8' }));
  assert.equal(probe.streams[0].codec_name, 'h264');
  assert.ok(Number(probe.format.duration) > 15);
  assert.deepEqual(errors, [], `console errors: ${errors.join(', ')}`);
  assert.deepEqual(writes, [], `write requests: ${writes.join(', ')}`);
  await browser.close();
  console.log(JSON.stringify({ screenshots: 12, video: mp4, duration: probe.format.duration, overflow: false, consoleErrors: errors.length, writeRequests: writes.length }));
}

run().catch((error) => { console.error(error); process.exitCode = 1; });
