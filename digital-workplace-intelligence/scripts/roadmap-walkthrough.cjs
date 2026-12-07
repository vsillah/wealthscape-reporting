// Checks for the Product roadmap section of Research & frameworks. Needs Playwright
// with Chromium available to Node (not a dependency of this app). From this folder:
//   npm run build && npx vite preview --port 4174 --strictPort &
//   node scripts/roadmap-walkthrough.cjs
// Screenshots go to ./walkthrough-shots (git-ignored) or $SHOTS.
const { chromium } = require('playwright');
const OUT = process.env.SHOTS || require('path').join(__dirname, '..', 'walkthrough-shots');
require('fs').mkdirSync(OUT, { recursive: true });
const URL = (process.env.BASE || 'http://localhost:4174') + '/#research';
(async () => { const b = await chromium.launch(); const errs = []; const out = []; let fails = 0;
  const ok = (cond, msg) => { out.push((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) fails++; };
  for (const [w, scheme] of [[1280,'light'],[1280,'dark'],[390,'light'],[390,'dark']]) {
    const tag = w + scheme[0];
    const ctx = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: scheme, hasTouch: w < 900 }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(tag + ' ' + String(e))); p.on('console', m => { if (m.type()==='error' && !/Failed to load resource|fonts/.test(m.text())) errs.push(tag + ' ' + m.text()); });
    const ovf = async (n) => { const r = await p.evaluate(() => { const d = document.documentElement; const bad = [...document.querySelectorAll('#research-roadmap *')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > d.clientWidth + 1; }).map(e => e.className || e.tagName).slice(0,3); return { page: d.scrollWidth - d.clientWidth, bad }; }); ok(r.page <= 0 && !r.bad.length, `${tag} no horizontal overflow: ${n} ${r.page > 0 || r.bad.length ? JSON.stringify(r) : ''}`); };
    const inView = () => p.evaluate(() => { const r = document.getElementById('research-roadmap').getBoundingClientRect(); return r.top < innerHeight * 0.6 && r.bottom > 100; });
    const sel = () => p.$eval('.research-roadmap-item[aria-pressed="true"] small', e => e.textContent);
    const shot = (n, full) => full ? p.locator('#research-roadmap').screenshot({ path: `${OUT}/${tag}-roadmap-${n}.png` }) : p.screenshot({ path: `${OUT}/${tag}-roadmap-${n}.png` });
    await p.goto(URL); await p.waitForTimeout(500);
    ok(/#research$/.test(p.url()) && (await p.textContent('.ws-head h1')).trim() === 'Research & frameworks', `${tag} research route unchanged`);
    // navigation
    const opts = await p.$$eval('.research-navigation select option', e => e.map(x => x.textContent));
    const idx = opts.findIndex(t => /Product roadmap/.test(t));
    ok(opts.length === 13 && idx === 9 && /Resolution strategy/.test(opts[8]) && /Governance/.test(opts[10]), `${tag} Product roadmap is section 10 of 13, between Resolution strategy and Governance`);
    await p.selectOption('.research-navigation select', String(idx)); await p.waitForTimeout(250);
    ok(await inView(), `${tag} section select jumps to the roadmap`);
    ok(/10 \/ 13/.test(await p.textContent('.research-paging')), `${tag} paging shows 10 / 13`);
    await p.click('.research-paging button:has-text("Previous")'); await p.waitForTimeout(200); ok(/9 \/ 13/.test(await p.textContent('.research-paging')), `${tag} Previous goes to Resolution strategy`);
    await p.click('.research-paging button:has-text("Next")'); await p.waitForTimeout(200); ok(/10 \/ 13/.test(await p.textContent('.research-paging')) && await inView(), `${tag} Next returns to the roadmap`);
    ok(/#research\/roadmap$/.test(p.url()), `${tag} paging selects a shareable roadmap route`);
    // structure
    const cols = await p.$$eval('.research-horizon', e => e.map(x => x.querySelector('h3').textContent + ':' + x.querySelectorAll('.research-roadmap-item').length + ':' + x.querySelector('.research-gate b').textContent));
    ok(cols.join('|') === 'Now:3:Day 30 · Listen|Next:3:Day 60 · Measure|Later:3:Day 90 · Sequence', `${tag} three horizons, three items each, each ending at its gate (${cols.join(' | ')})`);
    ok((await p.$$eval('.research-roadmap-item', e => e.every(x => x.getAttribute('aria-label') && x.querySelector('.st-chip').textContent.trim().length > 0))), `${tag} every item has an accessible name and a labeled status`);
    const roadmapHead = '#research-roadmap .research-section-head';
    await p.click(`${roadmapHead} button[aria-label="Product roadmap: research details"]`);
    ok(/Proposed sequence/.test(await p.textContent(roadmapHead)) && /no delivery dates are committed/i.test(await p.textContent(`${roadmapHead} [role="tooltip"]`)), `${tag} marked as a proposed sequence with no committed dates`);
    await p.click(`${roadmapHead} button[aria-label="Product roadmap: research details"]`);
    await ovf('board'); await shot('1-board', true);
    // each item exposes outcome, finding, response, gate, status
    let complete = true; const routes = [];
    for (const it of await p.$$('.research-roadmap-item')) { await it.click(); await p.waitForTimeout(40);
      const dts = await p.$$eval('.research-roadmap-detail dt', e => e.map(x => x.textContent)); const dds = await p.$$eval('.research-roadmap-detail dd', e => e.map(x => x.textContent.trim().length));
      const chain = await p.$$eval('.research-roadmap-chain > *', e => e.length);
      if (!(dts.length === 5 && /Intended outcome/.test(dts[0]) && /Linked/.test(dts[1]) && /Prototype response/.test(dts[2]) && /Evidence needed/.test(dts[3]) && /Status/.test(dts[4]) && dds.every(n => n > 10) && chain === 5)) complete = false;
      if (!/Synthetic fixture/.test(await p.textContent('.research-roadmap-detail'))) complete = false;
      routes.push(await p.textContent('.research-roadmap-detail .btn.primary')); }
    ok(complete, `${tag} all 9 items expose intended outcome, linked painpoint or finding, prototype response, evidence gate and status, with the synthetic-fixture boundary`);
    ok(new Set(routes).size === 9, `${tag} each item opens a different prototype surface`);
    // blocked items
    await p.click('.research-switch[aria-label="Roadmap filter"] button:has-text("Blocked")'); await p.waitForTimeout(80);
    const blockedItems = await p.$$eval('.research-roadmap-item', e => e.map(x => x.querySelector('small').textContent));
    ok(blockedItems.join(',') === 'P6,P7', `${tag} Blocked filter renders only the two internal-data items (${blockedItems.join(',')})`);
    await p.click('.research-roadmap-item >> nth=0'); ok(/internal/i.test(await p.textContent('.research-roadmap-detail dd:last-of-type')) && !!(await p.$('.research-roadmap-detail .btn:has-text("Open questions")')), `${tag} a blocked item states the internal evidence needed and links to open questions`);
    await p.click('.research-switch[aria-label="Roadmap filter"] button:has-text("All")');
    // roadmap -> prototype -> back
    await p.click('.research-roadmap-item:has-text("Room readiness")'); await p.waitForTimeout(60);
    await p.click('.research-roadmap-detail .btn.primary'); await p.waitForTimeout(300);
    ok((await p.textContent('.ws-head h1')).trim() === 'Room readiness' && /Back to Research/.test(await p.textContent('.daybar')), `${tag} roadmap item opens its prototype surface with a return path`);
    await p.click('.daybar >> text=Back to Research'); await p.waitForTimeout(500);
    ok(await inView() && (await sel()) === 'P2' && /#research\/roadmap$/.test(p.url()), `${tag} returns to the roadmap with the same item selected`);
    if (w === 1280) await shot('2-returned-P2', false);
    // roadmap -> gate -> back
    await p.click('.research-roadmap-detail .btn:has-text("Decision gates")'); await p.waitForTimeout(300);
    ok((await p.textContent('.ws-head h1')).trim() === 'Decision gates', `${tag} item opens the decision gates`);
    await p.click('.daybar >> text=Back to Research'); await p.waitForTimeout(500); ok(await inView() && (await sel()) === 'P2', `${tag} back from the gates to the same item`);
    // roadmap -> claim ledger -> back
    await p.click('.research-roadmap-detail .btn:has-text("Claim")'); await p.waitForTimeout(300);
    ok((await p.textContent('.ws-head h1')).trim() === 'Claim ledger' && (await p.$$eval('.ledger > li', e => e.length)) === 1, `${tag} item opens its one hypothesis claim in the ledger`);
    await p.click('.daybar >> text=Back to Research'); await p.waitForTimeout(500); ok(await inView() && (await sel()) === 'P2', `${tag} back from the ledger to the same item`);
    // roadmap -> research section (painpoint) -> back, inside the page
    await p.click('.research-roadmap-chain button >> nth=0'); await p.waitForTimeout(300);
    ok((await p.$eval('.research-pain[aria-pressed="true"] .research-number', e => e.textContent)) === 'H3' && /4 \/ 13|5 \/ 13/.test(await p.textContent('.research-paging')), `${tag} painpoint link selects H3 in Customer context`);
    const ret = w < 736 ? '.research-return-float' : '.research-navigation .research-return';
    ok(await p.isVisible(ret), `${tag} a Back to roadmap control is visible after the jump`);
    if (w === 390 && scheme === 'light') await shot('3-return-control', false);
    await p.click(ret); await p.waitForTimeout(300); ok(await inView() && (await sel()) === 'P2' && !(await p.$(ret)), `${tag} Back to roadmap returns to the item and clears itself`);
    // linked-hypothesis filter follows the page's selected pain
    await p.click('.research-switch[aria-label="Roadmap filter"] button:has-text("H3 only")'); await p.waitForTimeout(80);
    ok((await p.$$eval('.research-roadmap-item', e => e.map(x => x.querySelector('small').textContent).join())) === 'P2', `${tag} hypothesis filter renders the item that answers H3`);
    await p.click('.research-switch[aria-label="Roadmap filter"] button:has-text("All")');
    // keyboard
    if (w === 1280) { await p.focus('.research-roadmap-item >> nth=4'); await p.keyboard.press('Enter'); await p.waitForTimeout(60);
      const o = await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle + ' ' + getComputedStyle(document.activeElement).outlineWidth);
      ok((await sel()) === 'P5' && /solid 2px/.test(o), `${tag} keyboard selects an item with a visible focus ring (${o})`); }
    await ovf('detail'); await shot('4-detail', true);
    // existing research content still present
    const keep = await p.evaluate(() => ({ plots: document.querySelectorAll('.research-plot').length, bubbles: document.querySelectorAll('.research-bubble').length, persona: !!document.querySelector('.research-persona'), quotes: document.querySelectorAll('.research-persona-quotes blockquote').length, comp: document.querySelectorAll('.research-evidence-cards article').length, chain: document.querySelectorAll('.research-chain:not(.research-roadmap-chain)').length, links: document.querySelectorAll('#research-sources a[href^="http"]').length, sections: document.querySelectorAll('.research-section').length }));
    ok(keep.plots === 2 && keep.bubbles >= 6 && keep.persona && keep.quotes >= 2 && keep.comp >= 3 && keep.chain >= 2 && keep.links >= 4 && keep.sections === 13, `${tag} bubble maps, persona and quotes, competitor cards, journey trace and source links are intact (${JSON.stringify(keep)})`);
    // theme
    if (w === 390) { await p.click('.menu'); await p.waitForTimeout(250); const other = scheme === 'light' ? 'Dark' : 'Light'; await p.click(`.seg button:text-is("${other}")`); ok((await p.evaluate(() => document.documentElement.getAttribute('data-theme'))) === other.toLowerCase(), `${tag} theme toggle to ${other}`); await p.click('.seg button:text-is("System")'); }
    await ctx.close(); }
  console.log(out.join('\n')); console.log('console errors:', JSON.stringify(errs)); console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails || errs.length ? 1 : 0); })();
