import './index.js';
const copy=document.querySelector('[data-copy-drawing]');
copy?.addEventListener('click',async()=>{
  const status=document.querySelector('#drawing-copy-status');
  const command='npm i '+new URL('../packages/afterlight-drawing-canvas-1.0.0.tgz',import.meta.url);
  try{await navigator.clipboard.writeText(command);status.textContent='Install command copied.';}
  catch{status.textContent=command;}
});
