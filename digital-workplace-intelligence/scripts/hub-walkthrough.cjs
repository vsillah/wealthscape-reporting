// Walkthrough and checks for the day hub. Needs Playwright with Chromium available to Node
// (it is not a dependency of this app). From digital-workplace-intelligence:
//   npm run build && npx vite preview --port 4174 &
//   node scripts/hub-walkthrough.cjs
// Screenshots go to ./walkthrough-shots (git-ignored) or $SHOTS.
const { chromium } = require('playwright');
const OUT = process.env.SHOTS || require('path').join(__dirname, '..', 'walkthrough-shots');
const BASE = process.env.BASE_URL || 'http://localhost:4174';
require('fs').mkdirSync(OUT, { recursive: true });
(async () => { const b = await chromium.launch(); const errs = []; const out = []; let fails = 0;
  const ok = (cond, msg) => { out.push((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) fails++; };
  for (const [w, scheme] of [[1280,'light'],[1280,'dark'],[390,'light'],[390,'dark']]) {
    const tag = w + scheme[0];
    const p = await b.newPage({ viewport: { width: w, height: 900 }, colorScheme: scheme, hasTouch: w < 900 });
    p.on('pageerror', e => errs.push(tag + ' ' + String(e))); p.on('console', m => { if (m.type()==='error' && !/Failed to load resource|fonts/.test(m.text())) errs.push(tag + ' ' + m.text()); });
    const shot = async (n) => { await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(80); return p.screenshot({ path: `${OUT}/${tag}-${n}.png`, fullPage: true }); };
    const ovf = async (n) => { const r = await p.evaluate(() => { const d = document.documentElement; const bad = [...document.querySelectorAll('.main *')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > d.clientWidth + 1 && !e.closest('.scroll') && !e.closest('details:not([open])'); }).map(e => e.className || e.tagName).slice(0,3); return { page: d.scrollWidth - d.clientWidth, bad }; }); ok(r.page <= 0 && !r.bad.length, `${tag} no overflow: ${n} ${r.page > 0 || r.bad.length ? JSON.stringify(r) : ''}`); };
    const nba = () => p.textContent('.ck-next .ck-lead');
    const bar = () => p.textContent('.daybar');
    const chips = () => p.textContent('.top-ctx');
    const spine = () => p.$$eval('.sp', e => e.map(x => x.querySelector('b').textContent + ':' + x.querySelector('.st-chip').textContent).join(' | '));

    await p.goto(BASE + '/'); await p.waitForTimeout(400);
    ok((await p.$$eval('.integration', e => e.length)) === 4 && /Zoom/.test(await p.textContent('.integrations')), tag + ' hub shows the tool connection map');
    ok(/Project Meridian/.test(await p.textContent('.relationship')) && /Illustrative relationship/.test(await p.textContent('.relationship')), tag + ' hub shows relationship context with fixture provenance');
    ok(/Transcript available/.test(await p.textContent('.meeting-dossier')) && /Amara Nwosu/.test(await p.textContent('.relationship')), tag + ' hub shows transcript and facilitator context');
    ok(/Google Calendar/.test(await p.textContent('.integration:has-text("Calendars")')) && /Outlook/.test(await p.textContent('.integration:has-text("Calendars")')), tag + ' hub names multiple calendar providers');
    await p.click('.relationship >> text=Check readiness'); await p.waitForTimeout(120);
    ok((await p.textContent('.ws-head h1')) === 'Room readiness' && /Today/.test(await bar()), tag + ' relationship context opens the next-meeting readiness destination');
    await p.click('.daybar >> text=Today'); await p.waitForTimeout(120);
    await p.click('.relationship >> text=Open decision brief'); await p.waitForTimeout(120);
    ok((await p.textContent('.ws-head h1')) === 'Decision brief' && /Today/.test(await bar()), tag + ' relationship context opens the report handoff destination');
    await p.click('.daybar >> text=Today'); await p.waitForTimeout(120);
    await p.click('.transcript-preview .link'); await p.waitForTimeout(120);
    ok((await p.textContent('.ws-head h1')) === 'Case handoff' && /Today/.test(await bar()), tag + ' transcript preview opens the handoff workspace');
    await p.click('.daybar >> text=Today'); await p.waitForTimeout(120);
    ok((await p.$$eval('.integration[open]', e => e.length)) === 0, tag + ' tool connections start collapsed');
    await p.click('.integration:has-text("Zoom") summary'); await p.waitForTimeout(80);
    ok(/Collects/.test(await p.textContent('.integration:has-text("Zoom")')) && /Appears in/.test(await p.textContent('.integration:has-text("Zoom")')), tag + ' Zoom expands to show collected data and destination');
    ok(/Illustrative flow/.test(await p.textContent('.integration:has-text("Zoom")')) && /meeting permission/.test(await p.textContent('.integration:has-text("Zoom")')), tag + ' Zoom shows fixture status and access boundary');
    await p.click('.integration:has-text("Zoom") .link'); await p.waitForTimeout(120);
    ok((await p.textContent('.ws-head h1')) === 'Decision brief' && /Today/.test(await bar()), tag + ' integration destination opens with a return path');
    await p.click('.daybar >> text=Today'); await p.waitForTimeout(120);
    ok((await p.textContent('.ws-head h1')).trim() === 'Conveners: today', `${tag} hub is the first screen`);
    ok(/Not affiliated/.test(await p.textContent('.notice')), `${tag} no-affiliation notice`);
    ok(!(await p.$('button:has-text("Reset plan")')), `${tag} empty plan has no reset control`);
    const nba0 = await nba(); out.push(`${tag} conveners next: ${nba0}`); out.push(`${tag} conveners spine: ${await spine()}`);
    ok(/Waiting/.test(await p.textContent('#closeout')) && /Next:/.test(await p.textContent('#closeout .blocked')), `${tag} close-out is blocked with a stated next step while steps are open`);
    ok(await p.$eval('#closeout .btn.primary', e => e.disabled), `${tag} close-out button disabled until the path is done`);
    await ovf('hub'); await shot('1-hub-start');

    // The header selector changes priorities and next action, and keeps each group's day.
    const seen = {};
    const groupValues = { Deliverers: 'caseteams', Enablers: 'enablers', Builders: 'builders', Stewards: 'leaders' };
    for (const g of ['Deliverers', 'Enablers', 'Builders', 'Stewards']) {
      await p.selectOption('#ctx-group', groupValues[g]); await p.waitForTimeout(100);
      seen[g] = { obj: await p.textContent('.ck .ck-lead'), sp: await spine(), fr: await p.$$eval('.fseq li .fs-step', e => e.map(x => x.textContent).join('>')), wave: await p.textContent('.wavebox') };
      out.push(`${tag} ${g}: path ${seen[g].fr} | wave ${seen[g].wave}`);
    }
    const uniq = (k) => new Set(Object.values(seen).map(v => v[k])).size;
    ok(uniq('obj') === 4 && uniq('sp') === 4 && uniq('fr') === 4, `${tag} each group has its own objective, spine states and friction sequence`);
    await p.selectOption('#ctx-group', 'teamleads'); await p.waitForTimeout(120);
    ok((await p.textContent('.ws-head h1')).trim() === 'Orchestrators: today' && !!(await p.$('.lead-planning')), `${tag} Orchestrators is a discoverable persona with a distinct planning surface`);
    ok(/Client delivery/.test(await p.textContent('.lead-planning')) && /conversion/.test(await p.textContent('.lead-planning')) && /on-time handoffs/.test(await p.textContent('.lead-planning')), `${tag} Orchestrators shows capacity mix, case flow and team-level success signals`);
    ok(/sample/i.test(await p.textContent('.lead-planning')) && /not a sales forecast/i.test(await p.textContent('.lead-planning')), `${tag} Orchestrators labels synthetic planning boundaries`);
    await p.click('.lead-intro .btn'); await p.waitForTimeout(120);
    ok((await p.textContent('.ws-head h1')) === 'Case plan' && !!(await p.$('.case-calendar')) && !!(await p.$('.case-roadmap')), `${tag} Orchestrators opens the case plan with calendar and roadmap surfaces`);
    ok(/Jordan Lee/.test(await p.textContent('.case-member-detail')) && /3 meetings in view/.test(await p.textContent('.case-calendar')), `${tag} case plan starts with a focused associate load and calendar`);
    await p.click('.case-member:has-text("Sam Okafor")'); await p.waitForTimeout(80);
    ok(/Sam Okafor/.test(await p.textContent('.case-member-detail')) && /1 meetings in view/.test(await p.textContent('.case-calendar')), `${tag} case calendar follows the selected associate`);
    await p.click('.case-milestone:has-text("Make the client decision") .case-milestone-head'); await p.waitForTimeout(80);
    ok(/Meetings to achieve this milestone/.test(await p.textContent('.case-milestone:has-text("Make the client decision")')) && /Client options review/.test(await p.textContent('.case-milestone:has-text("Make the client decision")')), `${tag} roadmap milestone drills into its required meeting`);
    await p.click('.case-milestone:has-text("Make the client decision") .case-meeting-detail .link'); await p.waitForTimeout(100);
    ok((await p.$$('.case-meeting.selected')).length === 1 && /Client options review/.test(await p.textContent('.case-selected-note')), `${tag} milestone meeting can be located on the calendar`);
    await p.click('.daybar >> text=Today'); await p.waitForTimeout(120);
    ok((await p.textContent('.ws-head h1')).trim() === 'Orchestrators: today', `${tag} case plan returns to the Orchestrators hub`);
    await p.click('.lead-action:first-of-type .link'); await p.waitForTimeout(120);
    ok((await p.textContent('.ws-head h1')) === 'Wave planner' && /Today/.test(await bar()), `${tag} Orchestrators load-balancing action opens the existing wave planner`);
    await p.click('.daybar >> text=Today'); await p.waitForTimeout(120);
    await p.selectOption('#ctx-group', 'leaders'); await p.waitForTimeout(120);
    await p.click('.spine .sp.next .btn'); await p.waitForTimeout(200);
    ok((await p.textContent('.ws-head h1')) === 'Wave planner', `${tag} leaders: Plan opens the wave planner (${await p.textContent('.ws-head h1')})`);
    await p.click('.daybar >> text=Today'); await p.waitForTimeout(150);
    if (w === 1280) await shot('2-hub-leaders');
    await p.selectOption('#ctx-group', 'conveners'); await p.waitForTimeout(150);
    ok((await nba()) === nba0, `${tag} back on conveners, next action restored`);

    // 1 Plan -> Workday, confirm, return
    await p.click('.ck-next .btn'); await p.waitForTimeout(200);
    ok((await p.textContent('.ws-head h1')) === 'Workday friction' && /Step 1 of 8/.test(await bar()), `${tag} Plan opens Workday with the step in the context bar`);
    await ovf('workday+bar'); if (w === 1280) await shot('3-workday-context');
    await p.click('text=Confirm and return'); await p.waitForTimeout(200);
    const daySpineProgress = await p.textContent('[aria-label="Day spine"] .sec-head');
    const planCapabilityProgress = `${await p.textContent('.wavebox')} ${await p.textContent('.capline')}`;
    ok(/Set up/.test(await nba()) && /1\/6 done/.test(daySpineProgress) && /To the bar/.test(planCapabilityProgress), `${tag} returned to hub with day-spine progress (${daySpineProgress.trim()}) and plan/capability progress (${planCapabilityProgress.replace(/\s+/g, ' ').trim()})`);
    // 3 Set up -> Room readiness
    await p.click('.ck-next .btn'); await p.waitForTimeout(200);
    ok((await p.$eval('.room-card[aria-pressed="true"]', e => e.textContent)).startsWith('Boston 12A'), `${tag} room preset carried into the tool`);
    ok((await p.$$eval('.room-card img', e => e.length === 4 && e.every(x => x.complete && x.naturalWidth > 0))) && /Digital whiteboard/.test(await p.textContent('.room-detail')), `${tag} rooms show image-backed setup cards and selected equipment metadata`);
    ok(/Sample/.test(await p.textContent('.tool .feed summary')) && !!(await p.$('.tool .feed .fd-next')), `${tag} tool shows its data status, confidence and next step`);
    // error state first, then recover to the group's room
    await p.click('.room-card:has-text("Chicago 9A")'); await p.click('text=Run readiness check'); await p.waitForTimeout(2200);
    ok(!!(await p.$('.callout.bad')), `${tag} error state shown when a check returns no data`); if (w === 1280 && scheme === 'light') await shot('6-rooms-error');
    await p.click('text=Pick Boston 12A instead');
    await p.click('text=Run readiness check'); await p.waitForTimeout(150);
    ok(/Checking Boston 12A/.test(await p.textContent('.stage')), `${tag} loading state while the check runs`);
    await p.waitForTimeout(2200);
    ok(/Step 3 of 8/.test(await bar()) && /Done/.test(await p.textContent('.db-act')), `${tag} Set up completes when the check finishes`);
    await shot('4-rooms-setup-done');
    await p.click('.db-act >> text=/Next: Check/'); await p.waitForTimeout(200);
    ok(/Step 4 of 8/.test(await bar()) && !!(await p.$('.callout.warn')), `${tag} Check keeps the room and the fault (state preserved)`);
    // leave and come back: state survives navigation
    await p.click('.daybar >> text=Today'); await p.waitForTimeout(150); await p.click('.sp.next .btn'); await p.waitForTimeout(200);
    ok(!!(await p.$('.callout.warn')), `${tag} tool state survives a round trip to the hub`);
    await p.click('text=Move session to Boston 12C'); await p.waitForTimeout(150);
    ok(/Session moved to Boston 12C/.test(await bar()), `${tag} Check done: ${(await p.textContent('.db-step b')).slice(0,60)}`);
    // 5 Do -> Case handoff
    await p.click('.db-act >> text=/Next: Do/'); await p.waitForTimeout(200);
    ok((await p.$eval('.stage .chip[aria-pressed="true"]', e => e.textContent)) === 'Project leader', `${tag} handoff role preset for conveners`);
    await p.click('text=Generate my briefing'); for (const c of await p.$$('.todo input')) await c.check(); await p.waitForTimeout(150);
    ok(/Done/.test(await p.textContent('.db-act')), `${tag} Do completes when first tasks are confirmed`);
    // evidence round trip from a tool
    await p.click('.invest >> text=Evidence'); await p.waitForTimeout(200);
    ok(/Back to Case handoff/.test(await bar()), `${tag} evidence shows a return path to the tool`);
    await p.click('text=Back to Case handoff'); await p.waitForTimeout(200);
    ok((await p.textContent('.ws-head h1')) === 'Case handoff' && (await p.$$eval('.todo input:checked', e => e.length)) === 3, `${tag} returned from evidence with handoff state intact`);
    // 7 Fix -> Support
    await p.click('.db-act >> text=/Next: Fix/'); await p.waitForTimeout(200);
    await p.click('.chip[data-today]'); await p.waitForTimeout(1500);
    ok(/Handed off with context/.test(await bar()), `${tag} Fix done for the group's issue`);
    await ovf('support'); if (w === 390) await shot('5-support-mobile');
    // back to hub
    await p.click('.daybar >> text=Today'); await p.waitForTimeout(200);
    out.push(`${tag} hub after three tools: ${await spine()}`);
    ok(/Close out/.test(await nba()), `${tag} next best action is Close out`);
    ok(Number(await p.textContent('.ck:nth-child(4) .ck-big')) >= 3, `${tag} ready to hand off lists tool results`);
    out.push(`${tag} friction: ${(await p.textContent('.ck:nth-child(3)')).replace(/\s+/g,' ')}`);
    await shot('7-hub-progress');
    await p.click('#closeout >> text=Close out the day'); await p.waitForTimeout(150);
    ok(/Day closed/.test(await p.textContent('#closeout')), `${tag} day closed: ${(await p.textContent('#closeout .status')).trim()}`);
    const plan0 = `${await p.textContent('.wavebox')} ${await p.textContent('.capline')}`; await p.click('#closeout >> text=/Add today/'); await p.waitForTimeout(150);
    const plan1 = `${await p.textContent('.wavebox')} ${await p.textContent('.capline')}`;
    ok(plan1 !== plan0 && /In plan/.test(plan1) && !!(await p.$('button:has-text("Reset plan")')), `${tag} close-out carries investments into the plan surface: ${plan0.replace(/\s+/g, ' ').trim()} -> ${plan1.replace(/\s+/g, ' ').trim()}`);
    await ovf('hub-closed'); await shot('8-hub-closed');
    // data health rows all have status and next step
    const feeds = await p.$$eval('.feeds .feed', r => r.map(x => !!x.querySelector('summary .st-chip') && !!x.querySelector('summary .conf') && x.querySelector('.fd-next').textContent.trim().length > 0 && x.querySelectorAll('.feed-b p').length === 4));
    ok(feeds.length === 8 && feeds.every(Boolean), `${tag} every data feed has a status, confidence, visible next step, and limitation, freshness and use in its details`);
    await p.click('.feeds .feed:nth-child(1) summary'); await p.click('.feeds .feed:nth-child(1) .feed-b .btn'); await p.waitForTimeout(150); ok((await p.textContent('.ws-head h1')) === 'Sources' && (await p.$$eval('.ledger a[href^="http"]', e => e.length)) === 4, `${tag} sources reachable from the hub with 4 public links`);
    await ovf('sources');
    // other workspaces still reachable and carry the return bar
    for (const v of ['brief','outcomes','scorecard','claims','questions','gates','waves']) { await p.goto(BASE + '/#' + v); await p.waitForTimeout(120); if (!(await p.$('.daybar'))) ok(false, `${tag} ${v} has return bar`); await ovf(v); }
    // keyboard
    await p.goto(BASE + '/'); await p.waitForTimeout(300);
    // icon system and tooltips
    const a11y = await p.evaluate(() => ({ unlabeled: [...document.querySelectorAll('.tip-b')].filter(e => !e.getAttribute('aria-label')).length, tips: document.querySelectorAll('.tip-b').length, loud: [...document.querySelectorAll('svg.ico')].filter(e => e.getAttribute('aria-hidden') !== 'true').length, bare: [...document.querySelectorAll('.st-chip')].filter(e => !e.textContent.trim()).length }));
    ok(a11y.tips > 10 && a11y.unlabeled === 0 && a11y.loud === 0 && a11y.bare === 0, `${tag} ${a11y.tips} tooltip triggers all have an aria-label; icons are hidden from assistive tech; no status is icon-only`);
    const tipSel = '.sp.next .tip-b';
    if (w >= 900) {
      await p.hover(tipSel); await p.waitForTimeout(80); ok(/Completes when/.test(await p.textContent('[role=tooltip]')), `${tag} tooltip opens on hover`);
      await p.mouse.move(0, 0); await p.waitForTimeout(80); ok(!(await p.$('[role=tooltip]')), `${tag} tooltip closes when the pointer leaves`);
      await p.focus(tipSel); await p.waitForTimeout(80); ok(!!(await p.$('[role=tooltip]')) && !!(await p.getAttribute(tipSel, 'aria-describedby')), `${tag} tooltip opens on keyboard focus and is linked with aria-describedby`);
      await p.keyboard.press('Escape'); await p.waitForTimeout(60); ok(!(await p.$('[role=tooltip]')), `${tag} Escape closes the tooltip`);
      await p.evaluate(() => document.activeElement.blur());
    } else {
      await p.tap(tipSel); await p.waitForTimeout(450); const box = await p.$eval('[role=tooltip]', e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; }).catch(() => false);
      ok(box, `${tag} tooltip opens on tap, stays open and fits the viewport`);
      await p.tap(tipSel); await p.waitForTimeout(100); ok(!(await p.$('[role=tooltip]')), `${tag} second tap closes the tooltip`);
    }
    await p.click('.legend summary'); await p.waitForTimeout(80); ok((await p.$$eval('.legend-b li', e => e.length)) === 13 && (await p.$$eval('.legend-b .conf', e => e.length)) === 4, `${tag} icon key lists every status`); await ovf('legend'); if (w === 1280 && scheme === 'light') await shot('10-legend'); await p.click('.legend summary');
    out.push(`${tag} hub words on first screen: ${await p.evaluate(() => document.querySelector('main').innerText.trim().split(/\s+/).length)}`);
    if (w === 1280) {
      let reached = false; for (let i = 0; i < 60 && !reached; i++) { await p.keyboard.press('Tab'); reached = await p.evaluate(() => document.activeElement.matches('.ck-next .btn.primary')); }
      const outline = await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle + ' ' + getComputedStyle(document.activeElement).outlineWidth);
      ok(reached && /solid 2px/.test(outline), `${tag} keyboard reaches the next-action button with a visible focus ring (${outline})`);
      await p.keyboard.press('Enter'); await p.waitForTimeout(200); ok((await p.textContent('.ws-head h1')) === 'Workday friction', `${tag} Enter opens the step`);
    } else {
      await p.click('.menu'); await p.waitForTimeout(250); const other = scheme === 'light' ? 'Dark' : 'Light'; await p.click(`.seg button:text-is("${other}")`);
      ok((await p.evaluate(() => document.documentElement.getAttribute('data-theme'))) === other.toLowerCase(), `${tag} theme toggle to ${other}`);
      await shot('9-drawer'); await p.click('.seg button:text-is("System")'); ok((await p.evaluate(() => document.documentElement.getAttribute('data-theme'))) === null, `${tag} back to System`);
    }
    await p.close(); }
  // Touch-only tooltip check in a fresh context: the tap is the first input, so no
  // earlier mouse position can mask the compatibility mouse events a tap fires.
  for (const scheme of ['light', 'dark']) for (const rate of [1, 6]) {
    const tag = `390${scheme[0]} touch-only cpu x${rate}`;
    const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, colorScheme: scheme, hasTouch: true }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(tag + ' ' + String(e)));
    const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate });
    await p.goto(BASE + '/'); await p.waitForTimeout(500);
    const sel = '.sp.next .tip-b'; const state = async () => p.$eval('[role=tooltip]', e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.width > 100; }).catch(() => null);
    await p.tap(sel); await p.waitForTimeout(600); ok((await state()) === true && (await p.getAttribute(sel, 'aria-expanded')) === 'true', `${tag} first tap opens the tooltip, it stays open and fits the viewport`);
    if (rate === 1) await p.screenshot({ path: `${OUT}/390${scheme[0]}-11-tooltip-tap.png` });
    await p.tap(sel); await p.waitForTimeout(300); ok((await state()) === null, `${tag} second tap closes it`);
    await p.tap(sel); await p.waitForTimeout(300); ok((await state()) === true, `${tag} third tap reopens it`);
    await p.tap('.cockpit .ck-lead'); await p.waitForTimeout(300); ok((await state()) === null, `${tag} tapping elsewhere closes it`);
    await p.tap('.ck .tip-b.sig'); await p.waitForTimeout(300); ok((await state()) === true, `${tag} icon-only status opens on tap`);
    await ctx.close(); }
  console.log(out.join('\n')); console.log('console errors:', JSON.stringify(errs)); console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails || errs.length ? 1 : 0); })();
