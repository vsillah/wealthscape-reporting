// Run after `npm run build` and `npm run preview -- --port 4175 --strictPort`.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const BASE = process.env.BASE || 'http://127.0.0.1:4175';
const OUT = process.env.OUT;

(async () => {
  if (OUT) fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  try {
    for (const width of [1434, 390]) for (const theme of ['light', 'dark']) {
      const context = await browser.newContext({ viewport: { width, height: 620 } });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(String(error)));
      page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
      await page.goto(`${BASE}/?meethubIntro=replay#today`);
      await page.getByRole('button', { name: 'Skip intro' }).click();
      await page.locator('.app').waitFor();
      await page.evaluate(value => localStorage.setItem('atv-theme', value), theme);
      await page.reload();
      await page.getByRole('button', { name: 'Skip intro' }).click();

      const opener = page.locator('.top .menu');
      await opener.click();
      const side = page.locator('.side');
      const close = page.locator('.side-brand .menu');
      await close.waitFor();
      await page.waitForFunction(() => document.querySelector('.side').getBoundingClientRect().left >= -1);
      if (OUT) await page.screenshot({ path: path.join(OUT, `${width}-${theme}-open.png`) });
      const before = await page.evaluate(() => {
        const side = document.querySelector('.side');
        const brand = document.querySelector('.side-brand');
        const close = brand.querySelector('.menu');
        return { brandTop: brand.getBoundingClientRect().top, closeTop: close.getBoundingClientRect().top,
          closePosition: getComputedStyle(close).position, scrollHeight: side.scrollHeight, clientHeight: side.clientHeight };
      });
      if (before.scrollHeight <= before.clientHeight) throw Error(`${width} ${theme}: drawer cannot scroll`);
      await page.evaluate(() => { document.querySelector('.side').scrollTop = 150; });
      const after = await page.evaluate(() => {
        const side = document.querySelector('.side');
        const brand = document.querySelector('.side-brand');
        const close = brand.querySelector('.menu');
        return { scrollTop: side.scrollTop, brandTop: brand.getBoundingClientRect().top,
          closeTop: close.getBoundingClientRect().top, overflow: document.documentElement.scrollWidth > innerWidth };
      });
      if (OUT) await page.screenshot({ path: path.join(OUT, `${width}-${theme}-scrolled.png`) });
      if (before.closePosition === 'fixed' || after.scrollTop < 100 ||
        Math.abs((after.brandTop - before.brandTop) + after.scrollTop) > 2 ||
        Math.abs((after.closeTop - before.closeTop) + after.scrollTop) > 2 || after.overflow)
        throw Error(`${width} ${theme}: close control detached from scrolling header ${JSON.stringify({ before, after })}`);

      await page.locator('.scrim').click({ position: { x: width - 4, y: 200 } });
      if (await side.getAttribute('aria-hidden') !== 'true' || !(await opener.evaluate(el => el === document.activeElement)))
        throw Error(`${width} ${theme}: overlay dismissal or focus restoration failed`);
      await opener.click();
      await close.click();
      if (await side.getAttribute('aria-hidden') !== 'true' || !(await opener.evaluate(el => el === document.activeElement)))
        throw Error(`${width} ${theme}: close/reopen control failed`);
      await opener.click();
      await page.keyboard.press('Shift+Tab');
      if (!(await side.locator('.seg button').last().evaluate(el => el === document.activeElement)))
        throw Error(`${width} ${theme}: backward focus trap failed`);
      await page.keyboard.press('Tab');
      if (!(await close.evaluate(el => el === document.activeElement))) throw Error(`${width} ${theme}: focus did not return to close control`);
      await page.keyboard.press('Escape');
      if (!(await opener.evaluate(el => el === document.activeElement))) throw Error(`${width} ${theme}: Escape focus restoration failed`);
      await opener.click();
      await page.evaluate(() => { document.querySelector('.side').scrollTop = 150; });
      await side.getByRole('button', { name: 'Decision brief' }).click();
      if (await side.getAttribute('aria-hidden') !== 'true' || !(await page.getByRole('heading', { name: 'Decision brief' }).isVisible()))
        throw Error(`${width} ${theme}: drawer navigation failed after scrolling`);
      if (errors.length) throw Error(`${width} ${theme}: console errors ${errors.join('; ')}`);
      console.log(`${width} ${theme}: drawer scroll, close, overlay, and focus passed`);
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
