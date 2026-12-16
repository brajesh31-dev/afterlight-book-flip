import './index.js?v=1.0.1';
// Keep the public preview's module and stylesheet on the same revision.
for (const plate of document.querySelectorAll('afterlight-peel')) {
  const style = plate.shadowRoot.querySelector('link[rel=stylesheet]');
  if (style) style.href = new URL('./style.css?v=1.0.1', import.meta.url).href;
}
const copy=document.querySelector('[data-copy-peel]');
copy?.addEventListener('click',async()=>{
  const status=document.querySelector('#peel-copy-status');
  const command='npm i '+new URL('../packages/afterlight-peelable-card-1.0.1.tgz',import.meta.url);
  try{await navigator.clipboard.writeText(command);status.textContent='Install command copied.';}
  catch{status.textContent=command;}
});
