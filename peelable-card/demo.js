import './index.js';
const copy=document.querySelector('[data-copy-peel]');
copy?.addEventListener('click',async()=>{
  const status=document.querySelector('#peel-copy-status');
  const command='npm i '+new URL('../packages/afterlight-peelable-card-1.0.0.tgz',import.meta.url);
  try{await navigator.clipboard.writeText(command);status.textContent='Install command copied.';}
  catch{status.textContent=command;}
});
