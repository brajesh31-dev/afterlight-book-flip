import './index.js';
for(const container of document.querySelectorAll('[data-radar-demo]')){
  const ping=container.querySelector('radar-pulse-ping');
  const toggle=container.querySelector('[data-radar-toggle]');
  const rate=container.querySelector('[data-radar-rate]');
  let playing=ping.hasAttribute('autoplay');
  toggle?.addEventListener('click',()=>{
    playing=!playing;
    if(playing)ping.play();
    else ping.pause();
    toggle.textContent=playing?'Pause loop':'Play loop';
    toggle.setAttribute('aria-pressed',String(playing));
  });
  rate?.addEventListener('change',()=>ping.setAttribute('duration',rate.value));
}
const copy=document.querySelector('[data-copy-radar]');
copy?.addEventListener('click',async()=>{
  const status=document.querySelector('#radar-copy-status');
  const command='npm i '+new URL('../packages/afterlight-radar-ping-1.0.0.tgz',import.meta.url);
  try{await navigator.clipboard.writeText(command);status.textContent='Install command copied.';}
  catch{status.textContent=command;}
});
