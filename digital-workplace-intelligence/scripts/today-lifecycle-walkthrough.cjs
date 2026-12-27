const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { chromium } = require('playwright');

const BASE = process.env.JOONTA_TODAY_URL || 'http://127.0.0.1:4175/';
const OUT = process.env.JOONTA_TODAY_QA_OUT || '/tmp/joonta-today-lifecycle-qa';
const STAGES = [
  ['Prepare', 'rooms', 'Room check pending', 'Check the room, people, and agenda'],
  ['Meet', 'handoff', 'Transcript available', 'Keep the conversation and its source record'],
  ['Report', 'today', '2 decisions captured', 'Review decisions and owners before they become'],
  ['Next', 'caseplan', 'Thursday · 13:00', 'Carry the approved commitments into the next'],
];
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
  const checkToday = async (page, tag, expectCollapsed = true) => {
    await page.getByRole('heading', { name: /Conveners: today/ }).waitFor();
    const flow = page.getByRole('region', { name: 'Project Meridian workflow' });
    assert.equal(await flow.locator('.today-lifecycle-panel').count(), 4, `${tag}: four visual panels`);
    await page.waitForFunction(() => [...document.querySelectorAll('.today-lifecycle-panel img')].length === 7 && [...document.querySelectorAll('.today-lifecycle-panel img')].every((image) => image.complete && image.naturalWidth > 0));
    assert.deepEqual(await flow.locator('.today-lifecycle-panel-surface > img').evaluateAll((images) => images.map((image) => new URL(image.currentSrc).pathname)), ['/assets/kickoff/room-readiness.webp', '/assets/kickoff/notes-invite-brief.webp', '/assets/kickoff/attendee-invite.webp'], `${tag}: other three panel assets stay unchanged`);
    assert.deepEqual(await flow.locator('.today-meet-mode').allTextContents(), ['Virtual', 'In person'], `${tag}: distinct meeting modes are labeled`);
    assert.deepEqual(await flow.locator('.today-meet-mode img').evaluateAll((images) => images.map((image) => new URL(image.currentSrc).pathname)), ['/assets/kickoff/video-option.webp', '/assets/personas/amara-nwosu.webp', '/assets/personas/jordan-lee.webp', '/assets/meeting/project-meridian-in-room.webp'], `${tag}: approved synthetic video, portrait, and room assets`);
    assert.deepEqual(await flow.locator('.today-lifecycle-label strong').allTextContents(), STAGES.map(([label]) => label), `${tag}: each image maps to one lifecycle control`);
    assert.equal(await flow.locator('.today-lifecycle-views').count(), 0, `${tag}: no duplicated controls below the images`);
    assert.equal(await flow.locator('.today-lifecycle-visual button').count(), 4, `${tag}: all controls are on the images`);
    assert.ok(await flow.locator('.today-meet-mode.is-in-person > img').evaluate((image) => getComputedStyle(image).objectFit === 'contain'), `${tag}: complete meeting-room image fits its view`);
    assert.ok(await flow.locator('.today-meet-tiles img').evaluateAll((images) => images.every((image) => getComputedStyle(image).objectFit === 'contain')), `${tag}: video-call tiles are fully visible`);
    assert.equal(await flow.locator('.today-lifecycle-visual').evaluate((node) => getComputedStyle(node, '::after').content), 'none', `${tag}: no line overlays the images`);
    if (page.viewportSize().width > 640) assert.equal(await flow.locator('.today-lifecycle-edge').count(), 4, `${tag}: three shared panel boundaries plus the Next outer edge`);
    assert.deepEqual(await flow.locator('.today-lifecycle-label strong').allTextContents(), STAGES.map(([label]) => label));
    for (const [label, , detail, context] of STAGES) {
      const button = flow.getByRole('button', { name: new RegExp(`Open ${label}:`) });
      assert.match(await button.textContent(), new RegExp(detail));
      assert.match(await flow.locator(`[data-lifecycle-step="${label.toLowerCase()}"] .today-lifecycle-context`).textContent(), new RegExp(context));
      if (expectCollapsed) assert.equal(await button.getAttribute('aria-expanded'), 'false', `${tag}: ${label} starts collapsed`);
    }
    assert.equal(await flow.locator('button:visible').count(), 4, `${tag}: all four case views are visible together`);
    for (const [label] of STAGES) {
      const panel = flow.locator(`[data-lifecycle-step="${label.toLowerCase()}"]`);
      await panel.getByRole('button', { name: new RegExp(`Open ${label}:`) }).hover();
      await page.waitForTimeout(420);
      assert.equal(await flow.locator('.today-lifecycle-panel.is-active').count(), 1, `${tag}: one active panel after hovering ${label}`);
      assert.equal(await panel.getAttribute('class').then((value) => value.includes('is-active')), true, `${tag}: ${label} expands on hover`);
      assert.equal(await panel.locator('.today-lifecycle-context').evaluate((node) => getComputedStyle(node).display), 'block', `${tag}: ${label} context is visible`);
      assert.equal(await flow.locator('.today-lifecycle-panel.is-dimmed').count(), 3, `${tag}: other panels collapse after hovering ${label}`);
      const pseudoBorders = await flow.locator('.today-lifecycle-panel').evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node, '::before').content));
      assert.deepEqual(pseudoBorders, STAGES.map(() => 'none'), `${tag}: no pseudo-border can linger between panels`);
      assert.equal(await flow.locator('.today-meet-mode.is-in-person').evaluate((node) => getComputedStyle(node).borderTopWidth), '0px', `${tag}: meeting mode split has no sticky horizontal border`);
      if (page.viewportSize().width <= 640) {
        assert.match(await panel.evaluate((node) => getComputedStyle(node).filter), /drop-shadow/, tag + ': ' + label + ' keeps its mobile silhouette outline while expanded');
      } else {
        const activeEdge = label === 'Prepare' ? page.locator('.today-lifecycle-edge-meet') : page.locator('.today-lifecycle-edge-' + label.toLowerCase());
        assert.equal(await activeEdge.evaluate((node) => getComputedStyle(node).display), 'block', tag + ': ' + label + ' keeps its active boundary visible while expanded');
        assert.equal(await activeEdge.evaluate((node) => getComputedStyle(node).opacity), '1', tag + ': ' + label + ' has the active edge emphasis');
        assert.match(await activeEdge.evaluate((node) => getComputedStyle(node).clipPath), /polygon/, tag + ': ' + label + ' keeps a diagonal active boundary');
        if (label === 'Next') {
          assert.equal(await page.locator('.today-lifecycle-edge-next-outer').evaluate((node) => getComputedStyle(node).clipPath), 'none', tag + ': Next outer edge stays vertical');
          assert.equal(await page.locator('.today-lifecycle-edge-next-outer').evaluate((node) => getComputedStyle(node).opacity), '1', tag + ': Next outer edge follows the expanded panel');
        }
      }
      const sizes = await flow.locator('.today-lifecycle-panel').evaluateAll((nodes) => nodes.map((node) => { const rect = node.getBoundingClientRect(); return { width: rect.width, height: rect.height }; }));
      const activeIndex = STAGES.findIndex(([name]) => name === label);
      const expandedDimension = page.viewportSize().width <= 640 ? 'height' : 'width';
      assert.ok(sizes[activeIndex][expandedDimension] > Math.max(...sizes.filter((_, index) => index !== activeIndex).map((size) => size[expandedDimension])), `${tag}: ${label} receives the extra space`);
      const angles = await flow.locator('.today-lifecycle-panel').evaluateAll((nodes) => nodes.map((node) => {
        const target = node.querySelector('.today-lifecycle-panel-surface');
        const style = getComputedStyle(node);
        const clip = style.clipPath === 'none' ? getComputedStyle(target).clipPath : style.clipPath;
        const slants = [...clip.matchAll(/([0-9.]+)px/g)].map((match) => Number(match[1]));
        const slant = slants.length ? Math.max(...slants) : 0;
        // Phone panels stack, so their slant runs across the width instead of the height.
        const rect = target.getBoundingClientRect();
        return Math.atan2(slant, window.innerWidth <= 640 ? rect.width : rect.height) * 180 / Math.PI;
      }));
      assert.ok(Math.max(...angles) - Math.min(...angles) < .08, `${tag}: ${label} keeps one fixed diagonal angle across all panels`);
      const activeGeometry = await flow.locator('.today-lifecycle-panel').evaluateAll((nodes) => nodes.map((node) => { const rect = node.getBoundingClientRect(); return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom }; }));
      assert.ok(activeGeometry.every((panel, index) => index === 0 || (activeGeometry[index - 1].right > panel.left && activeGeometry[index - 1].bottom > panel.top)), `${tag}: ${label} preserves panel overlap`);
      const covered = await flow.locator('.today-lifecycle-panel').evaluateAll((nodes) => nodes.flatMap((node) => ['.today-lifecycle-icon', '.today-lifecycle-label strong', '.today-lifecycle-label small'].filter((selector) => {
        const range = document.createRange();
        range.selectNodeContents(node.querySelector(selector));
        const rect = range.getBoundingClientRect();
        const y = (rect.top + rect.bottom) / 2;
        return y > 0 && y < window.innerHeight && [rect.left + 1, rect.right - 1].some((x) => document.elementFromPoint(x, y)?.closest('.today-lifecycle-panel') !== node);
      }).map((selector) => `${node.dataset.lifecycleStep} ${selector}`)));
      assert.deepEqual(covered, [], `${tag}: opening ${label} leaves every icon and label uncovered`);
      if (page.viewportSize().width > 640) {
        const slant = await flow.locator('.today-lifecycle-panel').last().evaluate((node) => Math.max(...[...getComputedStyle(node).clipPath.matchAll(/([0-9.]+)px/g)].map((match) => Number(match[1]))));
        const seams = activeGeometry.slice(1).map((panel, index) => slant - (activeGeometry[index].right - panel.left));
        assert.ok(seams.every((seam) => Math.abs(seam) < 1), `${tag}: ${label} keeps panel edges flush, got ${seams.join(', ')}`);
      } else {
        const slant = await flow.locator('.today-lifecycle-visual').evaluate((node) => parseFloat(getComputedStyle(node).getPropertyValue('--panel-slant')));
        const gaps = activeGeometry.slice(1).map((panel, index) => slant - (activeGeometry[index].bottom - panel.top));
        assert.ok(gaps.every((gap) => gap >= 0 && gap <= 3), `${tag}: ${label} leaves only a thin line between panels, got ${gaps.join(', ')}`);
      }
    }
    const geometry = await page.evaluate(() => {
      const box = (selector) => { const { top, bottom } = document.querySelector(selector).getBoundingClientRect(); return { top, bottom }; };
      const views = [...document.querySelectorAll('.today-lifecycle-panel button')].map((node) => { const { left, right, top, bottom } = node.getBoundingClientRect(); return { left, right, top, bottom }; });
      const panels = [...document.querySelectorAll('.today-lifecycle-panel')].map((node) => { const { left, right, top, bottom } = node.getBoundingClientRect(); return { left, right, top, bottom }; });
      const visual = document.querySelector('.today-lifecycle-visual').getBoundingClientRect();
      return { cockpit: box('.cockpit'), flow: box('.today-lifecycle'), spine: box('[aria-label="Day spine"]'), views, panels, visual: { left: visual.left, right: visual.right, top: visual.top, bottom: visual.bottom }, overflow: document.documentElement.scrollWidth - innerWidth };
    });
    assert.ok(geometry.flow.top >= geometry.cockpit.bottom && geometry.spine.top >= geometry.flow.bottom, `${tag}: workflow stays after operational summary and before day spine`);
    assert.ok(geometry.overflow <= 1, `${tag}: no horizontal overflow`);
    assert.ok(geometry.views.every((view) => view.left >= 0 && view.right <= page.viewportSize().width), `${tag}: all views fit the viewport`);
    assert.ok(geometry.views.every((view, index) => Math.abs(view.left - geometry.panels[index].left) <= 1 && Math.abs(view.right - geometry.panels[index].right) <= 1), `${tag}: each image contains its matching control`);
    assert.ok(geometry.panels.every((panel) => panel.left >= geometry.visual.left - 1 && panel.right <= geometry.visual.right + 1 && panel.top >= geometry.visual.top - 1 && panel.bottom <= geometry.visual.bottom + 1), `${tag}: image panels fit composition`);
    assert.ok(geometry.panels.every((panel, index) => index === 0 || (geometry.panels[index - 1].right > panel.left && geometry.panels[index - 1].bottom > panel.top)), `${tag}: successive panels overlap the previous image`);
    return flow;
  };

  for (const [width, height, theme] of [[1280, 800, 'light'], [768, 900, 'light'], [390, 844, 'light'], [1280, 800, 'dark'], [768, 900, 'dark'], [390, 844, 'dark']]) {
    const tag = `${width}-${theme}`;
    const context = await browser.newContext({ viewport: { width, height }, colorScheme: theme });
    await context.addInitScript(init(theme));
    const page = await context.newPage();
    watch(page);
    await page.goto(`${BASE}#today`);
    const flow = await checkToday(page, tag);
    await flow.scrollIntoViewIfNeeded();
    const visibleStatuses = await page.evaluate(() => [...document.querySelectorAll('.today-lifecycle-panel')].map((panel) => {
      const status = panel.querySelector('.today-lifecycle-label small');
      const range = document.createRange();
      range.selectNodeContents(status);
      return [...range.getClientRects()].every((rect) => [rect.left + 2, rect.right - 2].every((x) => document.elementFromPoint(x, rect.top + rect.height / 2)?.closest('.today-lifecycle-panel') === panel));
    }));
    assert.deepEqual(visibleStatuses, [true, true, true, true], `${tag}: image overlays do not cover stage status text`);
    await page.screenshot({ path: path.join(OUT, `${tag}-today.png`) });
    for (const [label, route] of STAGES) {
      await flow.getByRole('button', { name: new RegExp(`Open ${label}:`) }).click();
      assert.equal(new URL(page.url()).hash, `#${route}`, `${tag}: ${label} destination`);
      if (route !== 'today') await page.locator('.daybar').getByRole('button', { name: 'Today' }).click();
      await checkToday(page, `${tag} after ${label}`, route !== 'today');
    }
    await page.locator('.today-lifecycle button').first().focus();
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement?.closest('.today-lifecycle') !== null && document.activeElement.matches(':focus-visible') && getComputedStyle(document.activeElement).outlineStyle !== 'none'), true, `${tag}: visible keyboard focus after Tab`);
    await context.close();
  }

  const reduced = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  await reduced.addInitScript(init('light'));
  const reducedPage = await reduced.newPage();
  watch(reducedPage);
  await reducedPage.goto(`${BASE}#today`);
  await checkToday(reducedPage, 'reduced motion');
  assert.equal(await reducedPage.locator('.today-lifecycle-panel-surface').first().evaluate((node) => getComputedStyle(node, '::after').animationName), 'none', 'reduced motion uses a static image overlay');
  await reducedPage.locator('.today-lifecycle').scrollIntoViewIfNeeded();
  await reducedPage.screenshot({ path: path.join(OUT, '390-reduced-motion.png') });
  await reduced.close();

  const hidden = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await hidden.addInitScript(init('light'));
  const hiddenPage = await hidden.newPage();
  watch(hiddenPage);
  await hiddenPage.goto(`${BASE}#today`);
  await hiddenPage.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); });
  assert.equal(await hiddenPage.locator('.today-lifecycle').evaluate((node) => getComputedStyle(node.querySelector('.today-lifecycle-panel-surface'), '::after').animationPlayState), 'paused', 'image overlay pauses when tab is hidden');
  await hiddenPage.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' }); document.dispatchEvent(new Event('visibilitychange')); });
  assert.equal(await hiddenPage.locator('.today-lifecycle').evaluate((node) => getComputedStyle(node.querySelector('.today-lifecycle-panel-surface'), '::after').animationPlayState), 'running', 'image overlay resumes when tab is visible');
  await hidden.close();

  const videoContext = await browser.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: OUT, size: { width: 1280, height: 720 } } });
  await videoContext.addInitScript(init('light'));
  const videoPage = await videoContext.newPage();
  watch(videoPage);
  await videoPage.goto(`${BASE}#today`);
  const flow = await checkToday(videoPage, 'video');
  await flow.scrollIntoViewIfNeeded();
  await videoPage.waitForTimeout(2300);
  for (const [label, route] of STAGES) {
    await flow.getByRole('button', { name: new RegExp(`Open ${label}:`) }).click();
    assert.equal(new URL(videoPage.url()).hash, `#${route}`);
    await videoPage.waitForTimeout(950);
    if (route !== 'today') await videoPage.locator('.daybar').getByRole('button', { name: 'Today' }).click();
    await flow.scrollIntoViewIfNeeded();
    await videoPage.waitForTimeout(500);
  }
  const recording = videoPage.video();
  await videoContext.close();
  const mp4 = path.join(OUT, 'joonta-today-lifecycle-review.mp4');
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', await recording.path(), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4]);
  const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=codec_name,width,height', '-of', 'json', mp4], { encoding: 'utf8' }));
  assert.equal(probe.streams[0].codec_name, 'h264');
  assert.ok(Number(probe.format.duration) > 8);
  assert.deepEqual(errors, [], `console errors: ${errors.join(' | ')}`);
  assert.deepEqual(writes, [], `write requests: ${writes.join(' | ')}`);
  await browser.close();
  console.log(JSON.stringify({ screenshots: 7, video: mp4, duration: probe.format.duration, consoleErrors: errors.length, writeRequests: writes.length, overflow: false }));
}

run().catch((error) => { console.error(error); process.exitCode = 1; });
