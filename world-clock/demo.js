import './index.js';

for(const demo of document.querySelectorAll('[data-clock-demo]')){
  const clocks=[...demo.querySelectorAll('afterlight-clock')];
  const controls=[...demo.querySelectorAll('[data-clock-zone]')];
  const zones=typeof Intl.supportedValuesOf==='function'?Intl.supportedValuesOf('timeZone'):[];
  for(const [i,sel] of controls.entries()){
    const listed=new Set([...sel.options].map(o=>o.value));
    const extra=document.createElement('optgroup');extra.label='All browser time zones';
    for(const name of zones){
      if(!listed.has(name))extra.append(new Option(name.replaceAll('_',' '),name));
    }
    if(extra.children.length)sel.append(extra);
    sel.addEventListener('change',()=>{
      clocks[i].setAttribute('zone',sel.value);
      clocks[i].setAttribute('label',sel.selectedOptions[0].textContent);
    });
  }
  demo.querySelector('[data-clock-format]')?.addEventListener('change',event=>{
    for(const clock of clocks)clock.setAttribute('hour-format',event.target.value);
  });
  demo.querySelector('[data-clock-seconds]')?.addEventListener('change',event=>{
    for(const clock of clocks)clock.setAttribute('seconds',String(event.target.checked));
  });
}
const copy=document.querySelector('[data-copy-clock]');
copy?.addEventListener('click',async()=>{
  const status=document.querySelector('#clock-copy-status');
  const command='npm i '+new URL('../packages/afterlight-world-clock-1.0.0.tgz',import.meta.url);
  try{await navigator.clipboard.writeText(command);status.textContent='Install command copied.';}
  catch{status.textContent=command;}
});
