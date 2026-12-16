const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert=require('node:assert/strict');
const centerGallery=require('./gallery-view.cjs');
const base=(process.env.AFTERLIGHT_BASE || 'http://127.0.0.1:8080').replace(/\/$/,'');
(async()=>{
 const {sanitize,svg}=await import('../drawing-canvas/ink.js');
 const probe={tool:'pen',color:'bogus',width:900,points:[[10,20],[20,40]]};
 assert.equal(sanitize([probe])[0].width,50);
 assert.match(svg([probe,{...probe,tool:'eraser'}],true),/<mask id="erase-1"/);
 assert.doesNotMatch(svg([probe]),/bogus/);
 const browser=await chromium.launch({executablePath:process.env.AFTERLIGHT_CHROMIUM,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:880},acceptDownloads:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/drawing-canvas/full.html');
  const board=page.locator('afterlight-drawing');
  const canvas=board.getByLabel('Drawing canvas',{exact:true});
  await canvas.waitFor();
  const count=()=>board.evaluate(el=>el.strokeCount);
  assert.equal(await count(),0);
  const b=await canvas.boundingBox();
  const stroke=async(x,y,u,v)=>{
    await page.mouse.move(b.x+b.width*x,b.y+b.height*y);await page.mouse.down();
    await page.mouse.move(b.x+b.width*u,b.y+b.height*v,{steps:8});await page.mouse.up();
  };
  await stroke(.18,.26,.42,.41);assert.equal(await count(),1);
  await board.getByRole('button',{name:'Undo'}).click();assert.equal(await count(),0);
  await board.getByRole('button',{name:'Redo'}).click();assert.equal(await count(),1);
  await board.getByLabel('Choose drawing tool').click();
  await board.getByRole('button',{name:'Rectangle'}).click();
  await stroke(.30,.23,.59,.47);assert.equal(await count(),2);
  await canvas.press('Space');await canvas.press('ArrowUp');await canvas.press('ArrowRight');await canvas.press('Space');
  assert.equal(await count(),3);
  await board.getByRole('button',{name:'Toggle grid'}).click();
  assert.equal(await board.getByRole('button',{name:'Toggle grid'}).getAttribute('aria-pressed'),'false');
  for(const type of ['PNG','SVG']){
    await board.getByLabel('Export drawing').click();
    const d=page.waitForEvent('download');await board.getByRole('button',{name:'Download '+type}).click();
    const saved=await d;assert.equal(saved.suggestedFilename(),'afterlight-drawing.'+type.toLowerCase());
    const path=await saved.path();const data=require('node:fs').readFileSync(path);assert.ok(data.length>80);
    if(type==='PNG')assert.equal(data.subarray(1,4).toString(),'PNG');
    else assert.match(data.toString(),/<svg /);
  }
  await page.reload();await canvas.waitFor();assert.equal(await count(),3);
  await board.getByRole('button',{name:'Clear canvas'}).click();assert.equal(await count(),0);
  await board.getByRole('button',{name:'Undo'}).click();assert.equal(await count(),3);
  const home=await browser.newPage({viewport:{width:1280,height:880}});
  await home.goto(base+'/index.html#drawing-canvas');
  const auto=home.locator('#drawing-canvas afterlight-drawing');
  await home.waitForFunction(()=>{const pad=document.querySelector('#drawing-canvas afterlight-drawing')?.shadowRoot?.querySelector('.pad');return pad && getComputedStyle(pad).position==='relative';});
  await centerGallery(home,'#drawing-canvas afterlight-drawing','.pad');
  await home.waitForFunction(()=>{const canvas=document.querySelector('#drawing-canvas afterlight-drawing')?.shadowRoot?.querySelector('canvas');return canvas && canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data.some((v,i)=>i%4===3 && v>0);});
  assert.equal(await auto.evaluate(x=>x.strokeCount),0);
  const mobile=await browser.newPage({viewport:{width:390,height:750},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  await mobile.goto(base+'/drawing-canvas/full.html');
  const touch=mobile.locator('afterlight-drawing');await touch.getByLabel('Drawing canvas').tap({position:{x:60,y:110}});
  assert.equal(await touch.evaluate(el=>el.strokeCount),1);
  assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth),390);
  assert.deepEqual(errors,[]);
  console.log('Drawing Canvas: pointer, touch, keyboard, shape and grid controls, undo/redo, storage, autoplay, PNG and SVG verified.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
