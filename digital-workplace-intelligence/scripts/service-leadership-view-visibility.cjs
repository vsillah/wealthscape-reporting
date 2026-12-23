const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const BASE=process.env.JOONTA_LEADERSHIP_URL||'http://127.0.0.1:43873/';
const OUT=process.env.JOONTA_LEADERSHIP_QA_OUT||'/tmp/service-leadership-view-visibility';
fs.mkdirSync(OUT,{recursive:true});
(async()=>{const browser=await chromium.launch();const checks=[],errors=[],writes=[];
try{for(const width of [1440,1000,390])for(const theme of ['light','dark']){
  const tag=`${width}-${theme}`;
  const context=await browser.newContext({viewport:{width,height:900},colorScheme:theme,reducedMotion:'reduce'});
  await context.addInitScript(theme=>{localStorage.setItem('meethub:first-load-intro:v1','seen');localStorage.setItem('joonta:welcome:v1','done');localStorage.setItem('atv-theme',theme)},theme);
  const page=await context.newPage();page.on('pageerror',e=>errors.push(`${tag}: ${e.message}`));page.on('console',m=>{if(m.type()==='error')errors.push(`${tag}: ${m.text()}`)});page.on('request',r=>{if(!['GET','HEAD'].includes(r.method()))writes.push(r.url())});
  await page.goto(`${BASE}#leadership`);await page.getByRole('heading',{name:'Service leadership',exact:true}).waitFor();
  for(const [index,name] of ['onboarding and training','report review','integrations','on-site room support','support desk'].entries()){
    const button=page.getByRole('button',{name:`View ${name}`,exact:true});
    if(index%2){await button.focus();await page.keyboard.press('Enter')}else await button.click();
    const heading=page.locator('.sl-detail h2');
    assert.equal((await heading.innerText()).toLowerCase(),name);
    assert.ok(await heading.evaluate(e=>document.activeElement===e),`${tag} ${name}: heading receives focus`);
    assert.match(await page.locator('.sl-detail-status').innerText(),/Details updated:/);
    const detail=await page.locator('.sl-detail').boundingBox(),table=await page.locator('.sl-services').boundingBox();
    assert.ok(detail.y>=70&&detail.y+detail.height<=900,`${tag} ${name}: detail visible without manual scrolling`);
    if(width>=1200)assert.ok(detail.x>=table.x+table.width,`${tag}: adjacent detail`);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${tag}: no horizontal overflow`);
    await page.screenshot({path:path.join(OUT,`${tag}-${index}-selected.png`)});
    if(width<1200){await page.getByRole('button',{name:'Back to service table',exact:true}).click();assert.ok(await button.evaluate(e=>document.activeElement===e),`${tag}: focus returns to selected row`)}
  }
  await page.waitForFunction(()=>!document.querySelector('.sl-detail').hasAttribute('data-updated'),null,{timeout:6000});
  await page.getByRole('button',{name:'View support desk',exact:true}).click();
  assert.match(await page.locator('.sl-detail-status').innerText(),/Details updated:/);
  await page.getByRole('button',{name:'Open matching support scenario',exact:true}).click();
  assert.equal(new URL(page.url()).hash,'#supportops');await page.getByRole('button',{name:/Back to Service leadership/}).click();
  assert.equal(await page.locator('.sl-detail h2').innerText(),'Support desk');
  await page.getByRole('button',{name:'Test borrow, train and automate',exact:true}).click();
  assert.match(await page.locator('.sl-plan-answer').innerText(),/0 h.*week 11/);
  await page.getByRole('button',{name:'4 weeks',exact:true}).click();assert.match(await page.locator('.sl-next').innerText(),/borrow one person/);
  await page.getByRole('button',{name:'Normal quarter',exact:true}).click();assert.match(await page.locator('.sl-answer').innerText(),/Every service is within/);
  await page.getByRole('button',{name:'Start over',exact:true}).click();assert.match(await page.locator('.sl-answer').innerText(),/1,135 h/);
  const contextSnapshot=async()=>page.evaluate(()=>({metrics:[...document.querySelectorAll('.sl-measures .card')].map(e=>({signal:e.querySelector('.sl-signal')?.getAttribute('aria-label'),trend:e.querySelector('.sl-trend')?.getAttribute('aria-label')})),rows:[...document.querySelectorAll('.sl-services tbody tr')].map(e=>({id:e.id,signals:e.querySelectorAll('.sl-signal').length,trend:e.querySelector('.sl-trend')?.getAttribute('aria-label')}))}));
  await page.getByText('Planning signals and projected trends',{exact:true}).click();
  assert.match(await page.locator('.sl-context').innerText(),/not historical telemetry/);
  for(const scenario of ['Normal quarter','New release'])for(const horizon of ['4 weeks','Quarter']){
    await page.getByRole('button',{name:scenario,exact:true}).click();await page.getByRole('button',{name:horizon,exact:true}).click();
    const snapshot=await contextSnapshot();assert.equal(snapshot.metrics.length,7);assert.equal(snapshot.rows.length,5);
    assert.ok(snapshot.metrics.every(m=>m.signal&&m.trend));assert.ok(snapshot.rows.every(r=>r.signals===3&&r.trend));
  }
  await page.getByRole('button',{name:'Test borrow, train and automate',exact:true}).click();
  assert.match(await page.locator('#sl-service-onboarding .sl-trend').getAttribute('aria-label'),/Improving/);
  for(const [label,selector] of [['metrics','.sl-measures'],['onboarding','#sl-service-onboarding']]){
    await page.locator(selector).evaluate(e=>scrollTo({top:e.getBoundingClientRect().top+scrollY-135,behavior:'instant'}));
    await page.screenshot({path:path.join(OUT,`${tag}-${label}-projected.png`)});
  }
  assert.match(await page.locator('.sl-measures .card').nth(5).locator('.sl-signal').getAttribute('aria-label'),/^Good:/);
  assert.match(await page.locator('.sl-measures .card').nth(5).locator('.sl-trend').getAttribute('aria-label'),/Improving/);
  assert.match(await page.locator('.sl-measures .card').nth(4).locator('.sl-trend').innerText(),/0\.005/);
  await page.getByRole('button',{name:'4 weeks',exact:true}).click();
  assert.match(await page.locator('.sl-measures .card').nth(5).locator('.sl-signal').getAttribute('aria-label'),/^Needs attention:/);
  await page.getByRole('button',{name:'This week',exact:true}).click();
  assert.ok((await contextSnapshot()).metrics.every(m=>m.trend.includes('Single week')));
  assert.doesNotMatch(await page.locator('.sl-measures').innerText(),/(^|\n)(Good|Watch|Needs attention|Reference met)(\n|$)/g);
  assert.doesNotMatch(await page.locator('.sl-services').innerText(),/(^|\n)(Good|Watch|Needs attention|Reference met)(\n|$)/g);
  assert.equal(await page.locator('.sl-signal-key > span').count(),3);
  assert.ok(await page.locator('.sl-context').evaluate(key=>key===key.parentElement.lastElementChild&&(document.querySelector('.sl-projection').compareDocumentPosition(key)&Node.DOCUMENT_POSITION_FOLLOWING)!==0));
  assert.ok((await page.locator('.sl-measures .sl-signal, .sl-services .sl-signal').allInnerTexts()).every(text=>!text.trim()));
  await page.getByRole('button',{name:'Clear selected changes',exact:true}).click();
  for(const scenario of ['Normal quarter','New release'])for(const [horizon,points] of [['This week',1],['4 weeks',4],['Quarter',13]]){
    await page.getByRole('button',{name:scenario,exact:true}).click();await page.getByRole('button',{name:horizon,exact:true}).click();
    const chart=page.locator('.sl-projection');assert.match(await chart.innerText(),/Synthetic projection/);
    assert.match(await chart.locator('.sl-plot svg').getAttribute('aria-labelledby'),/description/);
    assert.equal(await chart.locator('.sl-chart-line').count(),points===1?0:3);
    const range=page.getByRole('slider',{name:/Inspect projected week/});
    assert.equal(await range.inputValue(),String(points));
    const waitingValue=Number((await chart.locator('.sl-chart-readout dd').nth(2).innerText()).match(/^[\d,]+/)[0].replaceAll(',',''));
    assert.equal(waitingValue,scenario==='Normal quarter'?0:points===1?87:points===4?349:1135);
    if(points>1){await range.focus();await page.keyboard.press('Home');assert.equal(await range.inputValue(),'1');await page.keyboard.press('ArrowRight');assert.equal(await range.inputValue(),'2');await page.keyboard.press('End');assert.equal(await range.inputValue(),String(points))}else assert.equal(await range.isDisabled(),true);
    await chart.getByText('Weekly projection data',{exact:true}).focus();await page.keyboard.press('Enter');assert.equal(await chart.locator('tbody tr').count(),points);
    assert.ok(await chart.locator('tbody tr').first().innerText());await chart.getByText('Weekly projection data',{exact:true}).click();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  await page.getByRole('button',{name:'Test borrow, train and automate',exact:true}).click();
  assert.match(await page.locator('.sl-chart-readout dd').nth(2).innerText(),/^0\s/);
  for(const [label,selector] of [['chart','.sl-projection'],['icons','.sl-measures'],['key','.sl-context']]){
    await page.locator(selector).evaluate(e=>scrollTo({top:e.getBoundingClientRect().top+scrollY-135,behavior:'instant'}));
    await page.screenshot({path:path.join(OUT,`${tag}-${label}.png`)});
  }
  await page.getByRole('button',{name:'Start over',exact:true}).click();
  await page.getByRole('button',{name:'View integrations',exact:true}).focus();await page.keyboard.press('Enter');
  assert.equal(await page.locator('.sl-detail h2').innerText(),'Integrations');
  assert.ok(await page.locator('.sl-detail h2').evaluate(e=>document.activeElement===e));
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.screenshot({path:path.join(OUT,`${tag}-context.png`)});
  checks.push(`${tag}: all five View buttons, focus/reveal, visible update cue, repeat selection, timeout, reduced motion, no overflow, support return, simulation and scenario/horizon/reset and icon key/projection chart passed`);
  await context.close();
}assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);fs.writeFileSync(path.join(OUT,'checks.json'),JSON.stringify({base:BASE,checks,errors,writes},null,2));console.log(checks.join('\n'))}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
