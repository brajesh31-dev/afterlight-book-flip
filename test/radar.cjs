const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert=require('node:assert/strict');
const base=(process.env.AFTERLIGHT_BASE || 'http://127.0.0.1:8080').replace(/\/$/,'');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.AFTERLIGHT_CHROMIUM,args:['--no-sandbox']});
 try {
  const page=await browser.newPage({viewport:{width:1280,height:850}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/radar-ping/full.html');
  const ping=page.locator('radar-pulse-ping');
  const dot=ping.getByRole('button',{name:'Replay radar pulse'});
  await page.waitForFunction(()=>document.querySelector('radar-pulse-ping')?.running);
  const measure=()=>ping.evaluate(p=>{const el=p.shadowRoot; const dot=el.querySelector('.core');return {
   core:getComputedStyle(dot).backgroundColor,
   halo:getComputedStyle(el.querySelector('.near')).backgroundColor,
   animations:el.querySelector('button').getAnimations({subtree:true}).map(a=>a.effect.getTiming().duration),
  };});
  assert.deepEqual(await measure(),{core:'rgb(0, 153, 255)',halo:'rgb(40, 166, 250)',animations:[1600,1600]});
  await page.getByRole('button',{name:'Pause loop'}).click();
  assert.equal(await ping.evaluate(p=>p.running),false);
  assert.deepEqual((await measure()).animations,[]);
  await page.getByRole('combobox').selectOption('930');
  await ping.evaluate(p=>p.addEventListener('radarping',e=>p.dataset.received=e.detail.duration,{once:true}));
  await dot.press('Enter');
  assert.equal(await ping.getAttribute('data-received'),'930');
  assert.deepEqual((await measure()).animations,[930,930]);
  await page.getByRole('button',{name:'Play loop'}).click();
  assert.equal(await ping.evaluate(p=>p.running),true);
  const gallery=await browser.newPage({viewport:{width:1280,height:850}});
  await gallery.goto(base+'/index.html#radar-ping');
  await gallery.waitForFunction(()=>document.querySelector('radar-pulse-ping')?.getBoundingClientRect().height>25);
  await gallery.locator('radar-pulse-ping').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
  await gallery.waitForFunction(()=>document.querySelector('radar-pulse-ping').running);
  assert.equal(await gallery.locator('.radar-stage').evaluate(x=>getComputedStyle(x).backgroundColor),'rgb(0, 0, 0)');
  await gallery.evaluate(()=>window.scrollTo(0,0));
  await gallery.waitForFunction(()=>!document.querySelector('radar-pulse-ping').running);
  const reduced=await browser.newPage({reducedMotion:'reduce',viewport:{width:390,height:750},isMobile:true,hasTouch:true});
  await reduced.goto(base+'/radar-ping/full.html');
  const compact=reduced.locator('radar-pulse-ping');
  await compact.getByRole('button').tap();
  assert.equal(await compact.evaluate(p=>p.running),false);
  assert.equal(await compact.evaluate(p=>p.shadowRoot.querySelector('button').getAnimations({subtree:true}).length),0);
  assert.equal(await reduced.evaluate(()=>document.documentElement.scrollWidth),390);
  await page.goto(base+'/peelable-card/full.html');
  assert.match(await page.locator('afterlight-peel').first().evaluate(p=>p.shadowRoot.querySelector('link').href), /style\.css\?v=1\.0\.1$/);
  assert.equal(await page.locator('.peel-stage').evaluate(p=>getComputedStyle(p).borderRadius),'22px');
  assert.deepEqual(errors,[]);
  console.log('Radar Ping: two timed halos, keyboard replay, pause, speed, offscreen and reduced motion verified. Latest Peel CSS loads.');
 } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
