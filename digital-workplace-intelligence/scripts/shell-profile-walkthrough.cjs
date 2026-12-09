// Run after `npm run build` and `npm run preview -- --port 4174 --strictPort`.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const BASE = process.env.BASE || 'http://localhost:4174';
const OUT = process.env.OUT || path.join(__dirname, '..', 'artifacts', 'shell-profile');
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScL/nwAAAABJRU5ErkJggg==', 'base64');

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const failures = [];
  let checks = 0;
  const check = (value, label) => { checks++; if (!value) failures.push(label); };
  try {
    for (const width of [1434, 1024, 390]) for (const theme of ['light', 'dark']) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, hasTouch: width === 390 });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(String(error)));
      page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
      await page.goto(`${BASE}/#today`);
      await page.evaluate(value => localStorage.setItem('atv-theme', value), theme);
      await page.reload();
      const menu = page.locator('.menu');
      const profile = page.getByRole('button', { name: 'Open profile' });
      await page.screenshot({ path: path.join(OUT, `${width}-${theme}-default.png`), fullPage: false });
      check(await menu.isVisible() && await menu.getAttribute('aria-label') === 'Open navigation' && await profile.isVisible(), `${width} ${theme} header controls`);
      check(await page.locator('.side').getAttribute('aria-hidden') === 'true', `${width} ${theme} hidden drawer default`);
      check(await page.locator('.calendar-date[aria-label^="Today,"]').isVisible(), `${width} ${theme} default route`);
      await page.keyboard.press('Tab');
      check(await menu.evaluate(el => el === document.activeElement && getComputedStyle(el).outlineStyle !== 'none'), `${width} ${theme} keyboard focus visible`);
      if (width === 390) await menu.tap(); else await menu.click();
      await page.waitForFunction(() => document.querySelector('.side').getBoundingClientRect().left >= -1);
      await page.screenshot({ path: path.join(OUT, `${width}-${theme}-drawer.png`), fullPage: false });
      check(await page.locator('.side').getAttribute('aria-hidden') === 'false' && await menu.getAttribute('aria-label') === 'Close navigation' && await menu.getAttribute('aria-expanded') === 'true' && await menu.evaluate(el => el === document.activeElement) && await page.locator('.side-close').count() === 0, `${width} ${theme} one control opens and receives focus`);
      await page.keyboard.press('Shift+Tab');
      check(await page.locator('.side .seg button').last().evaluate(el => el === document.activeElement), `${width} ${theme} drawer focus wraps backward`);
      await page.keyboard.press('Tab');
      check(await menu.evaluate(el => el === document.activeElement), `${width} ${theme} drawer focus wraps to menu`);
      await page.keyboard.press('Escape');
      check(await page.locator('.side').getAttribute('aria-hidden') === 'true' && await menu.getAttribute('aria-label') === 'Open navigation' && await menu.getAttribute('aria-expanded') === 'false' && await menu.evaluate(el => el === document.activeElement), `${width} ${theme} Escape restores menu focus`);
      await menu.click();
      await page.locator('.scrim').click({ position: { x: width - 4, y: 100 } });
      check(await page.locator('.side').getAttribute('aria-hidden') === 'true', `${width} ${theme} scrim closes drawer`);
      await menu.click();
      await menu.click();
      check(await page.locator('.side').getAttribute('aria-hidden') === 'true' && await menu.getAttribute('aria-label') === 'Open navigation' && await menu.getAttribute('aria-expanded') === 'false', `${width} ${theme} same control collapses drawer`);
      await page.waitForFunction(() => document.querySelector('.side').getBoundingClientRect().right <= 1);
      await profile.click();
      await page.screenshot({ path: path.join(OUT, `${width}-${theme}-profile.png`), fullPage: false });
      check(await page.getByRole('region', { name: 'Profile' }).isVisible() && await page.getByText('No authenticated account is connected').isVisible(), `${width} ${theme} sample auth status`);
      check(await page.getByRole('button', { name: 'Change profile photo' }).isVisible() && await page.getByRole('button', { name: 'Upload photo' }).count() === 0, `${width} ${theme} portrait is upload control`);
      await page.getByRole('button', { name: 'Account settings' }).click();
      check(await page.getByText('Sign-in and account changes are unavailable').isVisible(), `${width} ${theme} settings disclosure`);
      check(await page.locator('.profile-settings dd', { hasText: 'Not connected' }).isVisible(), `${width} ${theme} auth setting`);
      await page.evaluate(() => { window.__revokedProfileUrls = []; const original = URL.revokeObjectURL; URL.revokeObjectURL = url => { window.__revokedProfileUrls.push(url); original.call(URL, url); }; });
      const uploadRequests = [];
      page.on('request', request => { if (!['GET', 'HEAD'].includes(request.method()) && /^https?:/.test(request.url())) uploadRequests.push(`${request.method()} ${request.url()}`); });
      const choosePhoto = async (file) => { const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'Change profile photo' }).click()]); await chooser.setFiles(file); };
      await choosePhoto({ name: 'bad.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg/>') });
      check(await page.getByRole('alert').textContent() === 'Choose a JPG, PNG, or WebP image.', `${width} ${theme} upload type validation`);
      await choosePhoto({ name: 'large.png', mimeType: 'image/png', buffer: Buffer.alloc(5 * 1024 * 1024 + 1) });
      check(await page.getByRole('alert').textContent() === 'Choose an image smaller than 5 MB.', `${width} ${theme} upload size validation`);
      await choosePhoto({ name: 'photo.png', mimeType: 'image/png', buffer: PNG });
      const firstPreview = await page.locator('.profile-trigger img').getAttribute('src');
      check(firstPreview.startsWith('blob:') && await page.getByRole('alert').count() === 0, `${width} ${theme} local preview`);
      await choosePhoto({ name: 'replacement.png', mimeType: 'image/png', buffer: PNG });
      check(await page.evaluate(url => window.__revokedProfileUrls.includes(url), firstPreview), `${width} ${theme} replaced preview revoked`);
      check(uploadRequests.length === 0, `${width} ${theme} upload makes no network request`);
      await page.screenshot({ path: path.join(OUT, `${width}-${theme}.png`), fullPage: false });
      await page.keyboard.press('Escape');
      check(await profile.evaluate(el => el === document.activeElement) && await page.getByRole('region', { name: 'Profile' }).count() === 0, `${width} ${theme} profile Escape`);
      const geometry = await page.evaluate(() => ({ overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, top: document.querySelector('.top').getBoundingClientRect().bottom, notice: document.querySelector('.notice').getBoundingClientRect().top, profile: document.querySelector('.profile-trigger').getBoundingClientRect().right }));
      check(geometry.overflow <= 1 && geometry.notice >= geometry.top - 1 && geometry.profile <= width, `${width} ${theme} shell geometry ${JSON.stringify(geometry)}`);
      check(errors.length === 0, `${width} ${theme} console errors ${errors.join(' | ')}`);
      await context.close();
    }
  } finally { await browser.close(); }
  console.log(`${checks - failures.length}/${checks} shell checks passed; screenshots: ${OUT}`);
  if (failures.length) { console.error(failures.join('\n')); process.exitCode = 1; }
})().catch(error => { console.error(error); process.exitCode = 1; });
