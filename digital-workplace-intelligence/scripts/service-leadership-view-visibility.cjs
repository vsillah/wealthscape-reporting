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
  checks.push(`${tag}: all five View buttons, focus/reveal, visible update cue, repeat selection, timeout, reduced motion, no overflow, support return, simulation and scenario/horizon/reset passed`);
  await context.close();
}assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);fs.writeFileSync(path.join(OUT,'checks.json'),JSON.stringify({base:BASE,checks,errors,writes},null,2));console.log(checks.join('\n'))}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
