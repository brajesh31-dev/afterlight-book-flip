import './index.js';
for(const demo of document.querySelectorAll('[data-counter-demo]')){
  const digit=demo.querySelector('afterlight-counter');
  const form=demo.querySelector('form');
  const status=demo.querySelector('[data-counter-status]');
  form?.addEventListener('submit',event=>{
    event.preventDefault();
    digit.removeAttribute('loop');
    for(const [key,value] of new FormData(form))digit.setAttribute(key,value);
    if(status)status.textContent='';
    digit.run();
  });
  demo.querySelector('[data-replay-count]')?.addEventListener('click',()=>{
    digit.removeAttribute('loop');digit.run();
  });
  digit.addEventListener('countend',event=>{
    if(status&&!digit.hasAttribute('loop'))status.textContent='Reached '+event.detail.value+'.';
  });
}
const copy=document.querySelector('[data-copy-counter]');
copy?.addEventListener('click',async()=>{
  const status=document.querySelector('#counter-copy-status');
  const command='npm i '+new URL('../packages/afterlight-counter-1.0.0.tgz',import.meta.url);
  try{await navigator.clipboard.writeText(command);status.textContent='Install command copied.';}
  catch{status.textContent=command;}
});
