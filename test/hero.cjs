const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert=require('node:assert/strict');
const base=(process.env.AFTERLIGHT_BASE || 'http://127.0.0.1:8080').replace(/\/$/,'');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.AFTERLIGHT_CHROMIUM,args:['--no-sandbox']});
 try {
  const page=await browser.newPage({viewport:{width:1280,height:850}});
  const failures=[];
  page.on('pageerror',error=>failures.push(error.message));
  await page.goto(base+'/hover-hero/full.html');
  const hero=page.locator('afterlight-hero');
  const state=()=>hero.evaluate(h=>h.activeIndex);
  await page.waitForFunction(()=>document.querySelector('afterlight-hero')?.projects?.length===4);
  assert.equal(await state(),-1);
  assert.equal(await hero.evaluate(h=>Promise.all([...h.shadowRoot.querySelectorAll('img')].map(i=>i.decode())).then(()=>true)),true);
  const titles=page.getByRole('navigation',{name:'Select a project'}).getByRole('button');
  for (let n=0;n<4;n++) {await titles.nth(n).hover(); assert.equal(await state(),n);}
  await page.mouse.move(900,90);
  assert.equal(await state(),-1);
  await titles.first().focus();
  await titles.first().press('End');
  assert.equal(await state(),3);
  await titles.last().press('Escape');
  assert.equal(await state(),-1);
  await page.goto(base+'/index.html');
  await hero.scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>document.querySelector('afterlight-hero').activeIndex>=0,{},{timeout:5000});
  await titles.nth(2).hover();
  assert.equal(await state(),2);
  const mobile=await browser.newPage({viewport:{width:390,height:780},isMobile:true,hasTouch:true});
  await mobile.goto(base+'/hover-hero/full.html');
  const swipe=mobile.getByLabel('Swipe or scroll through selected projects');
  await swipe.evaluate(s=>s.scrollTop=s.clientHeight*2);
  await mobile.waitForFunction(()=>document.querySelector('afterlight-hero').activeIndex===1);
  assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth),390);
  const reduced=await browser.newPage({reducedMotion:'reduce',viewport:{width:1280,height:850}});
  await reduced.goto(base+'/index.html');
  const reducedHero=reduced.locator('afterlight-hero');
  await reducedHero.scrollIntoViewIfNeeded();
  assert.equal(await reducedHero.evaluate(h=>getComputedStyle(h.shadowRoot.querySelector('.layer')).transitionDuration),'0s');
  assert.deepEqual(failures,[]);
  console.log('Hover Hero: opening, four pointer states, reset, keyboard, mobile snap, autoplay, artwork and reduced motion verified.');
 } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
