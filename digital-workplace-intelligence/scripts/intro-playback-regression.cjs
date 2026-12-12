const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { chromium } = require('playwright');

const BASE = process.env.JOONTA_INTRO_QA_URL || 'http://127.0.0.1:4182/';
const OUT = process.env.JOONTA_INTRO_QA_OUT || path.join(os.tmpdir(), 'joonta-intro-qa');
fs.mkdirSync(OUT, { recursive: true });

async function main() {
  const browser = await chromium.launch({ headless: true });
  const errors = [];
  const writes = [];
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: OUT, size: { width: 1280, height: 720 } } });
  await context.addInitScript(() => {
    localStorage.setItem('atv-theme', 'light');
    window.__introEvents = [];
    document.addEventListener('playing', (event) => {
      if (event.target.classList?.contains('meethub-loading-video')) {
        const video = event.target;
        window.__introEvents.push({ name: 'playing', buffered: video.buffered.length ? video.buffered.end(video.buffered.length - 1) : 0, duration: video.duration });
      }
    }, true);
    document.addEventListener('ended', (event) => { if (event.target.classList?.contains('meethub-loading-video')) window.__introEvents.push({ name: 'ended' }); }, true);
    new MutationObserver(() => {
      if (document.querySelector('.guided-demo') && !window.__introEvents.some((event) => event.name === 'demo')) window.__introEvents.push({ name: 'demo' });
    }).observe(document, { childList: true, subtree: true });
  });
  const page = await context.newPage();
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => { if (request.method() !== 'GET') writes.push(`${request.method()} ${request.url()}`); });
  let delayed = 0;
  await page.route('**/loading-joonta-reveal-20261211.mp4', async (route) => {
    delayed += 1;
    await new Promise((resolve) => setTimeout(resolve, 2600));
    await route.continue();
  });
  await page.goto(`${BASE}?demo=1&meethubIntro=replay#today`);
  await page.getByRole('button', { name: 'Skip intro' }).waitFor();
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), 'Skip intro', 'intro skip has keyboard focus');
  const video = page.locator('.meethub-loading-video');
  await video.waitFor();
  const dimensions = await page.locator('.meethub-loading-media').evaluate((node) => { const box = node.getBoundingClientRect(); return { width: box.width, height: box.height, viewport: innerWidth, overflow: document.documentElement.scrollWidth > innerWidth }; });
  assert.ok(dimensions.width > 800, `intro too small at desktop: ${dimensions.width}px`);
  assert.ok(Math.abs(dimensions.width / dimensions.height - 16 / 9) < 0.03, 'source aspect ratio');
  assert.equal(dimensions.overflow, false);
  await page.screenshot({ path: path.join(OUT, 'desktop-intro-loading.png') });
  await page.waitForFunction(() => document.querySelector('.meethub-loading-video')?.currentTime > 0.3);
  await page.waitForTimeout(500);
  await page.evaluate(() => { window.location.hash = '#caseplan'; });
  assert.equal(new URL(page.url()).hash, '#caseplan', 'route changed while media was playing');
  assert.equal(await page.locator('.guided-demo').count(), 0, 'app remains blocked while video plays');
  assert.equal(await page.locator('.meethub-intro-page').count(), 1, 'route change does not unmount the overlay');
  assert.equal(await video.evaluate((node) => node.ended), false, 'media still playing');
  await page.screenshot({ path: path.join(OUT, 'desktop-intro-playing.png') });
  await page.evaluate(() => { window.location.hash = '#today'; });
  await page.locator('.guided-demo').waitFor({ timeout: 20000 });
  const events = await page.evaluate(() => window.__introEvents);
  assert.deepEqual(events.map((event) => event.name), ['playing', 'ended', 'demo'], 'media must finish before app mounts');
  assert.ok(events[0].buffered >= events[0].duration - 0.15, 'video was buffered before playback');
  assert.ok(delayed > 0, 'test delayed the MP4 request');
  await page.getByRole('heading', { name: 'Check the room before the case conversation.' }).waitFor();
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(OUT, 'desktop-demo-after-intro.png') });
  assert.deepEqual(errors, [], `console errors: ${errors.join(', ')}`);
  assert.deepEqual(writes, [], `write requests: ${writes.join(', ')}`);
  const videoArtifact = page.video();
  await context.close();
  const webm = await videoArtifact.path();
  const mp4 = path.join(OUT, 'joonta-intro-full-playback-review.mp4');
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', webm, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4]);
  const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=codec_name,width,height', '-of', 'json', mp4], { encoding: 'utf8' }));
  assert.equal(probe.streams[0].codec_name, 'h264');
  assert.ok(Number(probe.format.duration) > 7);
  fs.renameSync(webm, path.join(OUT, 'joonta-intro-full-playback-review.webm'));

  for (const [width, height, label] of [[768, 900, 'tablet'], [390, 844, 'mobile']]) {
    const responsive = await browser.newContext({ viewport: { width, height } });
    const tab = await responsive.newPage();
    await tab.goto(`${BASE}?demo=1&meethubIntro=replay#today`);
    await tab.locator('.meethub-loading-video').waitFor();
    const layout = await tab.locator('.meethub-loading-media').evaluate((node) => { const box = node.getBoundingClientRect(); const skip = document.querySelector('.meethub-intro-card button').getBoundingClientRect(); return { width: box.width, height: box.height, overflow: document.documentElement.scrollWidth > innerWidth, skipVisible: skip.top >= 0 && skip.bottom <= innerHeight }; });
    assert.ok(layout.width > width * 0.75, `${label} intro media too small`);
    assert.ok(Math.abs(layout.width / layout.height - 16 / 9) < 0.03);
    assert.equal(layout.overflow, false);
    assert.equal(layout.skipVisible, true, `${label} Skip intro clipped`);
    await tab.screenshot({ path: path.join(OUT, `${label}-intro.png`) });
    await responsive.close();
  }

  const dark = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await dark.addInitScript(() => localStorage.setItem('atv-theme', 'dark'));
  const darkTab = await dark.newPage();
  await darkTab.goto(`${BASE}?demo=1&meethubIntro=replay#today`);
  await darkTab.locator('.meethub-loading-video').waitFor();
  assert.equal(await darkTab.evaluate(() => document.documentElement.getAttribute('data-theme')), 'dark');
  assert.equal(await darkTab.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  await darkTab.screenshot({ path: path.join(OUT, 'mobile-dark-intro.png') });
  await dark.close();

  const fallback = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const failed = await fallback.newPage();
  await failed.route('**/loading-joonta-reveal-20261211.mp4', (route) => route.abort());
  await failed.goto(`${BASE}?demo=1&meethubIntro=replay#today`);
  await failed.waitForFunction(() => !document.querySelector('.meethub-loading-video') && !!document.querySelector('.meethub-loading-fallback'));
  await failed.screenshot({ path: path.join(OUT, 'mobile-media-error-fallback.png') });
  await failed.locator('.guided-demo').waitFor({ timeout: 15000 });
  await fallback.close();

  const reduced = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
  const still = await reduced.newPage();
  await still.goto(`${BASE}?demo=1&meethubIntro=replay#today`);
  assert.equal(await still.locator('.meethub-loading-video').count(), 0, 'reduced motion has a static fallback');
  await still.screenshot({ path: path.join(OUT, 'mobile-reduced-motion-fallback.png') });
  await still.locator('.guided-demo').waitFor({ timeout: 10000 });
  await reduced.close();

  const stalled = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const waiting = await stalled.newPage();
  await waiting.route('**/loading-joonta-reveal-20261211.mp4', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 16000));
    await route.continue().catch(() => {});
  });
  await waiting.goto(`${BASE}?demo=1&meethubIntro=replay#today`);
  await waiting.waitForFunction(() => !document.querySelector('.meethub-loading-video') && !!document.querySelector('.meethub-loading-fallback'), null, { timeout: 15000 });
  await waiting.screenshot({ path: path.join(OUT, 'mobile-stalled-media-fallback.png') });
  await waiting.locator('.guided-demo').waitFor({ timeout: 5000 });
  await stalled.close();
  await browser.close();
  console.log(JSON.stringify({ mediaEvents: events.map((event) => event.name), delayedRequests: delayed, duration: probe.format.duration, screenshots: 9, video: mp4, writes: writes.length, consoleErrors: errors.length }));
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
