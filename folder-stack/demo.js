import './index.js';
for (const element of document.querySelectorAll('afterlight-folder')) {
  const layer = element.shadowRoot.querySelector('link[rel=stylesheet]');
  if (layer) layer.href = new URL('./style.css?v=afterlight-release', import.meta.url).href;
}
const tiles=[
 {kind:'tile',label:'Color palette',symbol:'◉',color:'#272332',ink:'#ef7c93'},
 {kind:'tile',label:'Layouts',symbol:'▥',color:'#ffd157',ink:'#171633'},
 {kind:'tile',label:'Light studies',symbol:'✳',color:'#d58360',ink:'#fff5dc'},
 {kind:'tile',label:'Models',symbol:'⬡',color:'#555791',ink:'#e8e3ff'},
 {kind:'tile',label:'Image effects',symbol:'Fₓ',color:'#0a273d',ink:'#63c8fa'},
 {kind:'tile',label:'Vector tools',symbol:'✦',color:'#7a3824',ink:'#ffc07b'},
 {kind:'tile',label:'Task board',symbol:'▮▮',color:'#168bc9',ink:'#fff9eb'},
];
const chips=['Prototyping','Design','User research','Strategy','Testing','Systems','ASO'].map(label=>({label}));
for(const folder of document.querySelectorAll('afterlight-folder'))folder.items=folder.dataset.kind==='tiles'?tiles:chips;
const copy=document.querySelector('[data-copy-folder]');
copy?.addEventListener('click',async()=>{
  const status=document.querySelector('#folder-copy-status');
  const command='npm i '+new URL('../packages/afterlight-folder-stack-1.0.0.tgz',import.meta.url);
  try{await navigator.clipboard.writeText(command);status.textContent='Install command copied.';}
  catch{status.textContent=command;}
});
