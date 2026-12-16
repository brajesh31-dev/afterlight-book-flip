import './index.js';
for (const element of document.querySelectorAll('afterlight-scrollstack')) {
  const layer = element.shadowRoot.querySelector('link[rel=stylesheet]');
  if (layer) layer.href = new URL('./style.css?v=afterlight-release', import.meta.url).href;
}
const images=[
 ['summit','Moonlit peaks beneath a dark blue night sky'],
 ['portrait','Studio portrait against a warm orange backdrop'],
 ['stride','Runner on a pink track in morning light'],
 ['shore','White surf washing against a rocky coast'],
 ['ride','Cyclists in the high desert with a yellow road marker'],
 ['form','Terracotta facade and cobalt window in bright sun'],
 ['crossing','Wet Tokyo street after dusk'],
 ['fern','Soft light falling on ferns in a dark green forest'],
 ['dunes','A lone hiker on wind-sculpted dunes at dusk'],
].map(([image,alt])=>({image:new URL('./art/'+image+'.webp',import.meta.url).href,alt}));
for(const stage of document.querySelectorAll('[data-stack-demo]')){
  const gallery=stage.querySelector('afterlight-scrollstack');
  gallery.slides=images;
  stage.querySelector('[data-stack-previous]')?.addEventListener('click',()=>gallery.previous());
  stage.querySelector('[data-stack-next]')?.addEventListener('click',()=>gallery.next());
}
const copy=document.querySelector('[data-copy-scrollstack]');
copy?.addEventListener('click',async()=>{
  const status=document.querySelector('#scrollstack-copy-status');
  const command='npm i '+new URL('../packages/afterlight-scroll-stack-1.0.0.tgz',import.meta.url);
  try{await navigator.clipboard.writeText(command);status.textContent='Install command copied.';}
  catch{status.textContent=command;}
});
