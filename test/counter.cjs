const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert=require('node:assert/strict');
const centerGallery=require('./gallery-view.cjs');
const base=(process.env.AFTERLIGHT_BASE || 'http://127.0.0.1:8080').replace(/\/$/,'');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.AFTERLIGHT_CHROMIUM,args:['--no-sandbox']});
 try {
  const page=await browser.newPage({viewport:{width:1280,height:850}});
  await page.goto(base+'/counter/full.html');
  const count=page.locator('afterlight-counter');
  const wait=(v)=>page.waitForFunction(x=>document.querySelector('afterlight-counter').value===x,v);
  await wait(100);
  assert.equal(await count.locator('span').textContent(),'100');
  await page.getByLabel('From').fill('80');
  await page.getByLabel('To',{exact:true}).fill('-20');
  await page.getByLabel('Easing').selectOption('linear');
  await page.getByRole('button',{name:'Run counter'}).click();
  await page.waitForFunction(()=>{const v=document.querySelector('afterlight-counter').value;return v<80&&v>-20;});
  await wait(-20);
  assert.equal(await page.getByRole('status').textContent(),'Reached -20.');
  await count.evaluate(el=>{el.setAttribute('to','1975.25');el.setAttribute('decimals','2');el.setAttribute('locale','de-DE');el.setAttribute('animate','false');el.run();});
  assert.equal(await count.locator('span').textContent(),'1.975,25');
  const gallery=await browser.newPage({viewport:{width:1280,height:850}});
  await gallery.goto(base+'/index.html#counter');
  const demo=gallery.locator('#counter afterlight-counter');
  await centerGallery(gallery,'#counter afterlight-counter');
  await gallery.waitForFunction(()=>document.querySelector('#counter afterlight-counter').value===100);
  await gallery.waitForFunction(()=>document.querySelector('#counter afterlight-counter').value<75);
  await gallery.getByRole('button',{name:'Replay',exact:true}).click();
  assert.equal(await demo.getAttribute('loop'),null);
  const mobile=await browser.newPage({viewport:{width:390,height:750},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  await mobile.goto(base+'/counter/full.html');
  await mobile.waitForFunction(()=>document.querySelector('afterlight-counter').value===100);
  assert.equal(await mobile.locator('afterlight-counter').evaluate(el=>el.running),false);
  assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth),390);
  console.log('Counter: autoplay and repeat, configurable descending range, locale decimals, manual replay, mobile and reduced motion verified.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
