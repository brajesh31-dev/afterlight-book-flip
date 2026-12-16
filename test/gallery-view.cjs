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

/** Use the shipped component on its dedicated page without deep-gallery reflow. */
module.exports.armAutoplay=async function armAutoplay(page,selector,options={}){
  await page.bringToFront();
  await page.locator(selector).first().waitFor();
  await page.mouse.move(1,1);
  await page.evaluate(({selector,options})=>{
    const old=document.querySelector(selector);
    const node=old.cloneNode(true);
    node.removeAttribute('storage-key');
    node.setAttribute('autoplay','');
    if(options.loop)node.setAttribute('loop','');
    if('items' in old)node.items=old.items;
    if('slides' in old)node.slides=old.slides;
    if('projects' in old){node.opening=old.opening;node.projects=old.projects;}
    old.replaceWith(node);
  },{selector,options});
};
