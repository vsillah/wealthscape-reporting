const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { chromium } = require('playwright');

const BASE = process.env.JOONTA_QA_URL || 'http://127.0.0.1:4178/';
const OUT = process.env.JOONTA_QA_OUT || path.join(os.tmpdir(), 'joonta-welcome-qa');
const WORK_PATTERNS = [
  ['conveners', 'Conveners'],
  ['caseteams', 'Deliverers'],
  ['enablers', 'Enablers'],
  ['builders', 'Builders'],
  ['leaders', 'Stewards'],
  ['teamleads', 'Orchestrators'],
];
fs.mkdirSync(OUT, { recursive: true });

async function run() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await context.addInitScript(() => localStorage.setItem('atv-theme', 'light'));
  const page = await context.newPage();
  const writeRequests = [];
  const consoleErrors = [];
  page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  page.on('pageerror', (error) => consoleErrors.push(error.message));
  page.on('request', (request) => {
    if (request.method() !== 'GET') writeRequests.push(`${request.method()} ${request.url()}`);
  });
  const shot = async (name) => page.screenshot({ path: path.join(OUT, name), fullPage: true });
  const noOverflow = async () => assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'horizontal overflow');
  const checkPatterns = async (selector, placeholder = false) => {
    const options = await page.locator(`${selector} option`).evaluateAll((nodes) => nodes.map((node) => [node.value, node.textContent.trim()]));
    assert.deepEqual(placeholder ? options.slice(1) : options, WORK_PATTERNS, `${selector} labels and IDs`);
  };

  await page.goto(`${BASE}#today`);
  await page.getByRole('button', { name: 'Skip intro' }).click();
  await page.getByRole('heading', { name: 'Keep the work around a meeting together.' }).waitFor();
  await page.locator('.welcome-brand-subtitle').waitFor();
  assert.equal(await page.locator('.welcome-brand-subtitle').textContent(), 'Your workday. Connected.');
  assert.equal(await page.locator('.top-brand-identity .joonta-tagline').textContent(), 'Your workday. Connected.');
  await checkPatterns('#welcome-group');
  assert.equal(await page.locator('#welcome-group-description').textContent(), 'prepare and close meetings');
  const compare = page.locator('.welcome-steps').getByRole('button', { name: 'Compare work patterns' });
  await compare.focus();
  await page.getByRole('tooltip').waitFor();
  assert.equal(await page.getByRole('tooltip').locator('li').count(), 6, 'all six meanings available on keyboard focus');
  await compare.press('Escape');
  await page.getByRole('tooltip').waitFor({ state: 'hidden' });
  assert.equal(await page.getByRole('tooltip').count(), 0, 'Escape closes comparison');
  await page.locator('#welcome-title').focus();
  assert.deepEqual(await page.locator('.welcome-step-n').allTextContents(), ['01', '02', '03']);
  assert.equal(await page.locator('.welcome-step-icon svg[aria-hidden="true"]').count(), 3, 'decorative step icons');
  assert.equal(await page.getByText('This is a synthetic workspace. No organization data is connected.').count(), 0, 'inline hero note removed');
  assert.match(await page.locator('footer').textContent(), /public sources and clearly marked estimates and sample data, with no access to BCG internal data/);
  await page.waitForTimeout(1200);
  await noOverflow();
  await shot('desktop-welcome.png');
  await page.waitForTimeout(1800);
  await page.keyboard.press('Tab');
  assert.match(await page.evaluate(() => document.activeElement.textContent), /Start with a sample day/);
  await page.getByRole('button', { name: 'Explore the workflow' }).click();
  await page.getByRole('region', { name: 'Meeting lifecycle' }).scrollIntoViewIfNeeded();
  await shot('desktop-lifecycle.png');
  await page.waitForTimeout(1600);
  await page.getByRole('button', { name: /01 Prepare One case thread/ }).click();
  assert.equal(new URL(page.url()).hash, '#caseplan', 'lifecycle route');
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.getByRole('button', { name: 'Welcome & workflow' }).click();
  await page.getByRole('heading', { name: 'Keep the work around a meeting together.' }).waitFor();
  await page.locator('#welcome-group').selectOption('caseteams');
  assert.equal(await page.locator('#welcome-group-description').textContent(), 'turn evidence into outputs');
  await page.getByRole('button', { name: 'Start with a sample day' }).click();
  await page.getByRole('heading', { name: /Deliverers: today/ }).waitFor();
  await checkPatterns('#ctx-group');
  assert.equal(await page.locator('#ctx-group').inputValue(), 'caseteams', 'welcome choice carries into shell');
  assert.equal(await page.locator('#ctx-group-description').textContent(), 'turn evidence into outputs');
  await page.waitForTimeout(400);
  await shot('desktop-sample-day.png');
  await page.waitForTimeout(1200);

  await page.reload();
  assert.equal(await page.getByRole('heading', { name: 'Keep the work around a meeting together.' }).count(), 0, 'returning visitor should enter Today');
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.getByRole('button', { name: 'Request a walkthrough' }).click();
  await page.getByRole('heading', { name: 'Bring your workday into view.' }).waitFor();
  await checkPatterns('#walk-context', true);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'request-title', 'focus moves to the request heading');
  await shot('desktop-request.png');
  await page.waitForTimeout(1600);
  await page.getByRole('button', { name: 'Preview request — nothing sent' }).click();
  await page.getByRole('alert').getByText('Enter a valid work email to preview the request.').waitFor();
  assert.equal(await page.evaluate(() => document.activeElement.id), 'walk-email');
  await shot('desktop-validation.png');
  await page.waitForTimeout(1200);
  await page.getByRole('textbox', { name: 'Work email' }).fill('joonta.qa@example.test');
  await page.getByRole('combobox', { name: 'Work context' }).selectOption('conveners');
  assert.equal(await page.locator('#walk-context-description').textContent(), 'prepare and close meetings');
  await page.getByRole('textbox', { name: 'Primary use case' }).fill('Carry a sample case decision into the next meeting plan.');
  await page.getByRole('combobox', { name: 'Interest and readiness' }).selectOption('exploring');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Preview request — nothing sent' }).click();
  await page.getByRole('heading', { name: 'Preview request — nothing sent' }).waitFor();
  await shot('desktop-review-only.png');
  await page.waitForTimeout(2200);
  assert.equal(writeRequests.length, 0, `Unexpected write request: ${writeRequests.join(', ')}`);
  await page.getByRole('button', { name: 'Explore the sample day' }).click();
  await page.getByRole('heading', { name: /: today/ }).waitFor();

  await page.goto(`${BASE}?welcome=1#today`);
  await page.getByRole('heading', { name: 'Keep the work around a meeting together.' }).waitFor();
  await page.getByRole('button', { name: 'Skip welcome' }).click();
  await page.goto(`${BASE}?return=1#today`);
  assert.equal(await page.getByRole('heading', { name: 'Keep the work around a meeting together.' }).count(), 0, 'skip should persist');

  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto(`${BASE}?welcome=1#today`);
  await noOverflow();
  await shot('tablet-welcome.png');
  await page.waitForTimeout(1000);
  await page.setViewportSize({ width: 390, height: 844 });
  await noOverflow();
  assert.equal(await page.locator('.top-brand-identity .joonta-tagline').textContent(), 'Your workday. Connected.');
  await page.locator('#welcome-group').focus();
  assert.equal(await page.evaluate(() => document.activeElement.id), 'welcome-group', 'mobile work-pattern focus');
  await shot('mobile-welcome.png');
  await page.waitForTimeout(1200);
  await page.getByRole('button', { name: 'Explore the workflow' }).click();
  await noOverflow();
  await shot('mobile-lifecycle.png');
  await page.waitForTimeout(1200);
  await page.getByRole('button', { name: 'Request a walkthrough' }).click();
  await noOverflow();
  await shot('mobile-request.png');
  await page.waitForTimeout(1600);
  assert.deepEqual(consoleErrors, [], `Console errors: ${consoleErrors.join(', ')}`);

  await context.close();
  const videoContext = await browser.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: OUT, size: { width: 1280, height: 720 } } });
  await videoContext.addInitScript(() => localStorage.setItem('atv-theme', 'light'));
  const walkthrough = await videoContext.newPage();
  walkthrough.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  walkthrough.on('pageerror', (error) => consoleErrors.push(error.message));
  walkthrough.on('request', (request) => { if (request.method() !== 'GET') writeRequests.push(`${request.method()} ${request.url()}`); });
  await walkthrough.goto(`${BASE}?welcome=1#today`);
  await walkthrough.getByRole('button', { name: 'Skip intro' }).click();
  await walkthrough.getByRole('heading', { name: 'Keep the work around a meeting together.' }).waitFor();
  await walkthrough.waitForTimeout(1800);
  await walkthrough.getByRole('button', { name: 'Explore the workflow' }).click();
  await walkthrough.getByRole('region', { name: 'Meeting lifecycle' }).scrollIntoViewIfNeeded();
  await walkthrough.waitForTimeout(1500);
  await walkthrough.getByRole('button', { name: /01 Prepare One case thread/ }).click();
  assert.equal(new URL(walkthrough.url()).hash, '#caseplan', 'recorded lifecycle route');
  await walkthrough.waitForTimeout(900);
  await walkthrough.getByRole('button', { name: 'Open navigation' }).click();
  await walkthrough.getByRole('button', { name: 'Welcome & workflow' }).click();
  await walkthrough.locator('#welcome-group').selectOption('caseteams');
  await walkthrough.getByRole('button', { name: 'Start with a sample day' }).click();
  await walkthrough.getByRole('heading', { name: /Deliverers: today/ }).waitFor();
  await walkthrough.waitForTimeout(1400);
  await walkthrough.getByRole('button', { name: 'Open navigation' }).click();
  await walkthrough.getByRole('button', { name: 'Request a walkthrough' }).click();
  await walkthrough.getByRole('heading', { name: 'Bring your workday into view.' }).waitFor();
  await walkthrough.waitForTimeout(1000);
  await walkthrough.getByRole('button', { name: 'Preview request — nothing sent' }).click();
  await walkthrough.getByRole('alert').waitFor();
  await walkthrough.waitForTimeout(900);
  await walkthrough.getByRole('textbox', { name: 'Work email' }).fill('joonta.qa@example.test');
  await walkthrough.getByRole('combobox', { name: 'Work context' }).selectOption('conveners');
  await walkthrough.getByRole('textbox', { name: 'Primary use case' }).fill('Carry a sample case decision into the next meeting plan.');
  await walkthrough.getByRole('combobox', { name: 'Interest and readiness' }).selectOption('exploring');
  await walkthrough.getByRole('checkbox').check();
  await walkthrough.getByRole('button', { name: 'Preview request — nothing sent' }).click();
  await walkthrough.getByRole('heading', { name: 'Preview request — nothing sent' }).waitFor();
  await walkthrough.waitForTimeout(1800);
  assert.deepEqual(consoleErrors, [], `Console errors: ${consoleErrors.join(', ')}`);
  assert.equal(writeRequests.length, 0, `Unexpected write request: ${writeRequests.join(', ')}`);
  const video = walkthrough.video();
  await videoContext.close();
  const webm = await video.path();
  const mp4 = path.join(OUT, 'joonta-welcome-review.mp4');
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', webm, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4]);
  const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=codec_name,width,height', '-of', 'json', mp4], { encoding: 'utf8' }));
  assert.equal(probe.streams[0].codec_name, 'h264');
  assert.ok(Number(probe.format.duration) > 5);
  fs.renameSync(webm, path.join(OUT, 'joonta-welcome-review.webm'));
  await browser.close();
  console.log(JSON.stringify({ screenshots: 10, video: mp4, duration: probe.format.duration, writeRequests: writeRequests.length, overflow: false }));
}

run().catch((error) => { console.error(error); process.exitCode = 1; });
