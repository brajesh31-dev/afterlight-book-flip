/** Bring a real gallery card into a stable, visible viewport after late layout. */
module.exports=async function centerGallery(page,selector,shadowSelector){
  await page.bringToFront();
  await page.mouse.move(1,1);
  await page.waitForFunction(({selector,shadowSelector})=>{
    const root=document.querySelector(selector);
    const inside=shadowSelector&&root?.shadowRoot?.querySelector(shadowSelector);
    return root?.getBoundingClientRect().height>25&&(!shadowSelector||inside&&getComputedStyle(inside).position!=='static');
  },{selector,shadowSelector});
  await page.evaluate(async selector=>{
    await document.fonts.ready;
    document.documentElement.style.overflowAnchor='none';
    const item=document.querySelector(selector);
    item.scrollIntoView({block:'center',behavior:'instant'});
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    item.scrollIntoView({block:'center',behavior:'instant'});
  },selector);
  await page.waitForFunction(selector=>{
    const r=document.querySelector(selector).getBoundingClientRect();
    const intersection=Math.min(innerHeight,r.bottom)-Math.max(0,r.top);
    return document.visibilityState==='visible'&&intersection/r.height>.55;
  },selector,{timeout:8000});
};
