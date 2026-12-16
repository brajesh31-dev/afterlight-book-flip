import {WIDTH,HEIGHT,paint,sanitize,svg} from './ink.js';
const MOTION=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
const ICONS={pen:'M4 20l4-.8L20 7l-3-3L5 16z M14 7l3 3',eraser:'M4 15l9-9 6 6-8 8H8z M8 12l6 6 M11 20h10',line:'M5 19l14-14 M5 19h.01 M19 5h.01',rectangle:'M4 6h16v12H4z',circle:'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0z',grid:'M5 5h14v14H5z M5 12h14 M12 5v14',export:'M12 4v11 M8 12l4 4 4-4 M5 16v4h14v-4',undo:'M7 6l-4 4 4 4 M3 10h10a5 5 0 0 1 0 10',redo:'M17 6l4 4-4 4 M21 10H11a5 5 0 0 0 0 10',trash:'M6 7h12 M9 7V4h6v3 M7 7l1 13h8l1-13 M10 10v6 M14 10v6'};
const tags=['Pen','Eraser','Line','Rectangle','Circle'];
const NS='http://www.w3.org/2000/svg';
function icon(name){
  const s=document.createElementNS(NS,'svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');
  const p=document.createElementNS(NS,'path');p.setAttribute('d',ICONS[name]);s.append(p);return s;
}
const ink=(color,points,width=4)=>({tool:'pen',color,points,width});
const demoStrokes=[
  ink('#5b5a57',[[100,445],[100,285],[158,208],[240,285],[240,445],[100,445],[100,285],[240,285]]),
  ink('#5b5a57',[[153,445],[153,355],[198,355],[198,445]]),
  {tool:'rectangle',color:'#141414',width:4,points:[[275,110],[437,212]]},
  ink('#da3030',[[483,295],[504,275],[529,270],[554,272],[562,290],[538,312],[512,328],[490,310],[483,295]],6),
  ink('#da3030',[[570,320],[594,282],[618,313],[640,285],[667,315],[687,280],[710,312]],5),
  {tool:'circle',color:'#d9ac0f',width:4,points:[[830,174],[871,174]]},
  ...[[830,95,830,124],[830,225,830,254],[751,174,780,174],[880,174,908,174],[775,116,794,138],[867,139,889,119],[775,237,794,212],[868,212,887,232]].map(([x,y,u,v])=>ink('#d9ac0f',[[x,y],[u,v]],3)),
];

const el=(t,c,text)=>{const x=document.createElement(t);if(c)x.className=c;if(text)x.textContent=text;return x;};
const cap=(n,max)=>Math.max(0,Math.min(max,n));
export class AfterlightDrawing extends (globalThis.HTMLElement??class{}) {
  #canvas; #ctx; #pad; #cursor; #tools; #toolButton; #status; #undoButton; #redoButton; #grid;
  #resize; #io; #abort; #scene=[]; #past=[]; #future=[]; #stroke; #pointer=null; #keyPoint=[500,300];
  #tool='pen'; #color='#151515'; #width=4; #visible=false; #demo=[]; #manual=false; #timer; #raf=0;
  get strokeCount(){return this.#scene.length;}
  constructor(){super();this.attachShadow({mode:'open'});}
  connectedCallback(){
    this.#abort=new AbortController();
    const listen=(o,event,fn)=>o.addEventListener(event,fn,{signal:this.#abort.signal});
    const css=el('link');css.rel='stylesheet';css.href=new URL('./style.css',import.meta.url).href;
    this.#pad=el('section','pad');this.#pad.setAttribute('aria-label','Drawing workspace');
    this.#pad.classList.toggle('no-grid',this.getAttribute('grid')==='false');
    const placement=this.getAttribute('toolbar')||'bottom';
    if(['top','bottom','left','right'].includes(placement))this.#pad.dataset.toolbar=placement;
    if(this.getAttribute('grid-size'))this.#pad.style.setProperty('--grid-step',Math.min(100,Math.max(10,Number(this.getAttribute('grid-size'))||15))+'px');
    this.#canvas=el('canvas','surface');this.#canvas.tabIndex=0;this.#canvas.setAttribute('aria-label','Drawing canvas');
    this.#canvas.setAttribute('aria-description','Draw with pointer, or use arrow keys and Space to start and finish. Escape cancels.');
    this.#ctx=this.#canvas.getContext('2d');
    this.#cursor=el('span','key-cursor');this.#cursor.setAttribute('aria-hidden','true');
    const bar=el('div','bar');bar.setAttribute('role','group');bar.setAttribute('aria-label','Drawing tools');
    const buttons=(label,name,handle)=>{
      const b=el('button','tool');b.type='button';b.title=label;b.setAttribute('aria-label',label);b.append(icon(name));if(handle)listen(b,'click',()=>{this.#take();handle();});return b;
    };
    const menu=(label,name)=>{
      const d=el('details','popover'), header=el('summary','tool');
      header.setAttribute('aria-label',label);header.title=label;header.append(icon(name));
      const panel=el('div','panel');d.append(header,panel);return {d,header,panel};
    };
    const pick=menu('Choose drawing tool','pen');this.#toolButton=pick.header;
    this.#tools=tags.map((name,i)=>{
      const b=buttons(name,name.toLowerCase(),()=>{this.#choose(name.toLowerCase());pick.d.open=false;this.#canvas.focus({preventScroll:true});});
      b.append(document.createTextNode(name));pick.panel.append(b);return b;
    });
    const color=el('input','color');color.type='color';color.value=this.#color;color.setAttribute('aria-label','Color');color.title='Color';
    listen(color,'input',()=>{this.#take();this.#color=color.value;});
    const width=menu('Stroke width','circle');const range=el('input');range.type='range';range.min=1;range.max=50;range.value=4;range.setAttribute('aria-label','Stroke width');
    const size=el('output','','4 px');width.panel.append(range,size);
    listen(range,'input',()=>{this.#take();this.#width=Number(range.value);size.textContent=range.value+' px';});
    this.#grid=buttons('Toggle grid','grid',()=>{this.#pad.classList.toggle('no-grid');this.#grid.setAttribute('aria-pressed',String(!this.#pad.classList.contains('no-grid')));});
    this.#grid.setAttribute('aria-pressed',String(!this.#pad.classList.contains('no-grid')));
    const download=menu('Export drawing','export');
    const transparency=el('label','choice');const box=el('input');box.type='checkbox';transparency.append(box,document.createTextNode('Transparent'));download.panel.append(transparency);
    for(const type of ['PNG','SVG']){
      const b=el('button','export-option','Download '+type);b.type='button';
      listen(b,'click',()=>{download.d.open=false;this.download(type.toLowerCase(),box.checked);});download.panel.append(b);
    }
    this.#undoButton=buttons('Undo','undo',()=>this.undo());this.#redoButton=buttons('Redo','redo',()=>this.redo());
    const clear=buttons('Clear canvas','trash',()=>this.clear());
    bar.append(pick.d,color,width.d,this.#grid,download.d,this.#undoButton,this.#redoButton,clear);
    listen(bar,'pointerdown',()=>this.#take());
    listen(bar,'focusin',()=>this.#take());
    this.#status=el('span','status');this.#status.role='status';
    this.#pad.append(this.#canvas,this.#cursor,bar,this.#status);this.shadowRoot.replaceChildren(css,this.#pad);
    const coords=e=>{const r=this.#canvas.getBoundingClientRect();return [cap((e.clientX-r.x)*WIDTH/r.width,WIDTH),cap((e.clientY-r.y)*HEIGHT/r.height,HEIGHT)];};
    listen(this.#canvas,'pointerdown',e=>{
      if(e.button!==0||this.#pointer!==null)return;
      e.preventDefault();this.#take();if(this.#stroke)this.#cancel();
      this.#pointer=e.pointerId;this.#canvas.setPointerCapture(e.pointerId);this.#start(coords(e));
    });
    listen(this.#canvas,'pointermove',e=>{if(this.#pointer===e.pointerId)this.#move(coords(e));});
    listen(this.#canvas,'pointerup',e=>{if(this.#pointer===e.pointerId){this.#move(coords(e));this.#commit();}});
    for(const type of ['pointercancel','lostpointercapture'])listen(this.#canvas,type,()=>{if(this.#pointer!==null)this.#cancel();});
    listen(this.#pad,'keydown',e=>{
      if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){
        e.preventDefault();if(e.shiftKey||e.key.toLowerCase()==='y')this.redo();else this.undo();return;
      }
      if(e.target!==this.#canvas)return;
      if(e.key==='Escape'){this.#cancel();return;}
      if(e.key===' '){e.preventDefault();this.#take();if(this.#stroke)this.#commit();else this.#start(this.#keyPoint);return;}
      const delta={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
      if(delta){e.preventDefault();this.#take();const step=e.shiftKey?24:8;
        this.#keyPoint=[cap(this.#keyPoint[0]+delta[0]*step,WIDTH),cap(this.#keyPoint[1]+delta[1]*step,HEIGHT)];
        if(this.#stroke)this.#move(this.#keyPoint);else this.#render();}
    });
    if(this.getAttribute('storage-key'))try{this.#scene=sanitize(JSON.parse(localStorage.getItem(this.#key())||'[]'));}catch{}
    this.#choose(this.#tool);this.#buttons();
    this.#resize=new ResizeObserver(()=>this.#render());this.#resize.observe(this.#canvas);
    this.#io=new IntersectionObserver(([entry])=>{
      this.#visible=entry.isIntersecting;
      if(this.#visible)this.#queue();else this.#stopDemo();
    },{threshold:.4});this.#io.observe(this);
    MOTION?.addEventListener('change',()=>{this.#stopDemo();if(!this.#manual&&MOTION.matches){this.#demo=demoStrokes;this.#render();}else this.#queue();},{signal:this.#abort.signal});
    if(this.hasAttribute('autoplay')&&MOTION?.matches&&!this.#manual)this.#demo=demoStrokes;
    this.#render();
  }
  disconnectedCallback(){this.#abort?.abort();this.#io?.disconnect();this.#resize?.disconnect();this.#stopDemo();this.#pointer=null;this.#stroke=undefined;}
  #key(){return 'afterlight-ink:'+this.getAttribute('storage-key');}
  #choose(next){this.#tool=next;this.#toolButton.replaceChildren(icon(next));this.#tools.forEach(b=>b.setAttribute('aria-pressed',String(b.title.toLowerCase()===next)));}
  #start(point){this.#stroke={tool:this.#tool,color:this.#color,width:this.#tool==='eraser'?Math.max(12,this.#width*2):this.#width,points:[point]};this.#render();}
  #move(point){if(!this.#stroke)return;const p=this.#stroke.points;if(p.length<1000)p.push(point);else p[p.length-1]=point;this.#render();}
  #commit(){
    if(!this.#stroke)return;const [stroke]=sanitize([this.#stroke]);
    this.#pointer=null;this.#stroke=undefined;
    if(stroke&&this.#scene.length<300)this.#change([...this.#scene,stroke],'stroke');
    else this.#render();
  }
  #cancel(){this.#pointer=null;this.#stroke=undefined;this.#render();}
  #change(scene,kind){this.#past.push(this.#scene);if(this.#past.length>20)this.#past.shift();this.#future=[];this.#scene=scene;this.#save(kind);}
  undo(){this.#take();if(this.#past.length){this.#future.push(this.#scene);this.#scene=this.#past.pop();this.#save('undo');}}
  redo(){this.#take();if(this.#future.length){this.#past.push(this.#scene);this.#scene=this.#future.pop();this.#save('redo');}}
  clear(){this.#take();if(this.#scene.length)this.#change([],'clear');}
  #save(kind){
    this.#render();this.#buttons();
    if(this.getAttribute('storage-key'))try{localStorage.setItem(this.#key(),JSON.stringify(this.#scene));}catch{}
    this.#status.textContent={undo:'Undone.',redo:'Redone.',clear:'Drawing cleared.'}[kind]||'';
    this.dispatchEvent(new CustomEvent('drawingchange',{bubbles:true,composed:true,detail:{count:this.strokeCount,kind}}));
  }
  #buttons(){this.#undoButton.disabled=!this.#past.length;this.#redoButton.disabled=!this.#future.length;}
  #render(){
    if(!this.#ctx)return;
    this.#cursor.style.left=100*this.#keyPoint[0]/WIDTH+"%";this.#cursor.style.top=100*this.#keyPoint[1]/HEIGHT+"%";
    const r=this.#canvas.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1);
    const w=Math.max(1,Math.round(r.width*d)),h=Math.max(1,Math.round(r.height*d));
    if(this.#canvas.width!==w||this.#canvas.height!==h){this.#canvas.width=w;this.#canvas.height=h;}
    this.#ctx.setTransform(w/WIDTH,0,0,h/HEIGHT,0,0);
    paint(this.#ctx,[...this.#demo,...this.#scene,...(this.#stroke?[this.#stroke]:[])]);
  }
  #take(){if(this.#manual)return;this.#manual=true;this.#stopDemo();if(this.#demo.length){this.#demo=[];this.#render();}}
  #stopDemo(){clearTimeout(this.#timer);cancelAnimationFrame(this.#raf);this.#timer=undefined;this.#raf=0;}
  #queue(){
    if(!this.hasAttribute('autoplay')||!this.#visible||this.#manual||MOTION?.matches||this.#timer||this.#raf||this.#scene.length)return;
    this.#timer=setTimeout(()=>{
      this.#timer=undefined;
      const begun=performance.now();
      const loop=now=>{
        const tick=Math.max(0,now-begun)/245;
        const i=Math.floor(tick);
        if(i>=demoStrokes.length){this.#demo=demoStrokes;this.#render();this.#raf=0;this.#timer=setTimeout(()=>{this.#timer=undefined;this.#demo=[];this.#render();this.#queue();},2200);return;}
        const s=demoStrokes[i],v=tick-i;
        const p=s.points.at(-2)??s.points[0],q=s.points.at(-1);
        const idx=Math.min(s.points.length-2,Math.floor(v*(s.points.length-1)));
        const f=v*(s.points.length-1)-idx;
        const a=s.points[idx]??p,b=s.points[idx+1]??q;
        this.#demo=[...demoStrokes.slice(0,i),{...s,points:[...s.points.slice(0,idx+1),[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]]}];
        this.#render();this.#raf=requestAnimationFrame(loop);
      };
      this.#raf=requestAnimationFrame(loop);
    },750);
  }
  download(type='png',transparent=false){
    const link=el('a');link.download='afterlight-drawing.'+(type==='svg'?'svg':'png');
    const save=blob=>{
      if(!blob)return;const url=URL.createObjectURL(blob);link.href=url;link.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
    };
    if(type==='svg'){save(new Blob([svg(this.#scene,transparent)],{type:'image/svg+xml'}));return;}
    const c=el('canvas');c.width=WIDTH;c.height=HEIGHT;const ctx=c.getContext('2d');
    paint(ctx,this.#scene);
    if(!transparent){ctx.globalCompositeOperation='destination-over';ctx.fillStyle='#f4f4f3';ctx.fillRect(0,0,WIDTH,HEIGHT);}
    c.toBlob(save,'image/png');
  }
}
if(globalThis.customElements&&!customElements.get('afterlight-drawing'))customElements.define('afterlight-drawing',AfterlightDrawing);
