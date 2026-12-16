import {clamp,spreadCount,spreadAt,pagelabel,turnFaces,stripPose,commitsDrag} from './engine.mjs';
const faces=18;
const layoutSheet=new URL('./style.css',import.meta.url);
const memo=new Map();
const allowed=new Set(['https:','http:','file:','blob:']);
function normalise(input) {
 if(!Array.isArray(input))throw new TypeError('pages must be an array');
 return input.slice(0,60).map((p,i)=>{
  const src=typeof p==='string'?p:p?.src;
  if(typeof src!=='string'||!src)throw new TypeError('each page needs an image URL');
  const url=new URL(src,document.baseURI);
  if(!allowed.has(url.protocol)&&!/^data:image\/(png|jpeg|webp|gif|avif);base64,/i.test(src))throw new TypeError('unsupported image type');
  return {src:url.href,alt:String(p?.alt??('Page '+(i+1)))};
 });
}
const icon=(prev=false)=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(prev?'M20 12H4m7-7-7 7 7 7':'M4 12h16m-7-7 7 7-7 7')+'"/></svg>';
const ui='<section class="stage" aria-label="Interactive book"><button class="hint" type="button" aria-label="Reading controls" aria-expanded="false"><span aria-hidden="true">i</span></button><div class="tip" hidden>Turn a page with the arrows, a page tap, a drag, or your keyboard.</div><div class="viewport"><div class="book" tabindex="0" aria-label="Book pages"><div class="paper left" role="img"></div><div class="paper right" role="img"></div><div class="foldshade" aria-hidden="true"></div><div class="fold" aria-hidden="true" hidden></div></div><div class="loading" hidden role="status"></div></div><nav class="controls" aria-label="Page navigation"><button class="arrow prev" type="button" aria-label="Previous page">'+icon(true)+'</button><output class="counter"></output><button class="arrow next" type="button" aria-label="Next page">'+icon()+'</button></nav><span class="sr live" aria-live="polite"></span></section>';
const Base=globalThis.HTMLElement??class {};
export class AfterlightBook extends Base {
 #pages=[]; #index=0; #revision=0; #api=null; #root=this.attachShadow({mode:'open'});
 static observedAttributes=['layout','autoplay'];
 attributeChangedCallback(){if(this.isConnected&&this.#api)this.#api.configure()}
 connectedCallback(){
  if(this.#api)return;
  const link=document.createElement('link');link.rel='stylesheet';link.href=layoutSheet.href;
  const template=document.createElement('template');template.innerHTML=ui;
  this.#root.replaceChildren(link,template.content.cloneNode(true));
  this.#api=this.#connect();if(this.#pages.length)this.#api.load();
 }
 disconnectedCallback(){this.#revision++;this.#api?.dispose();this.#api=null}
 get pages(){return this.#pages.map(x=>({...x}))}
 set pages(p){this.#pages=normalise(p);this.#index=0;this.#revision++;this.#api?.load()}
 get spread(){return this.#index}
 get page(){const p=spreadAt(this.#index,this.#pages.length,this.#api?.single());return (p.left??p.right??0)+1}
 next(){this.#api?.step(1)}
 previous(){this.#api?.step(-1)}
 replay(){this.#api?.replay()}
 setLoading(message=''){this.#api?.loading(message)}
 #connect(){
  const self=this, q=s=>self.#root.querySelector(s), stage=q('.stage'), viewport=q('.viewport'), book=q('.book'), left=q('.left'),right=q('.right'),
    fold=q('.fold'), under=q('.foldshade'),prev=q('.prev'),next=q('.next'),counter=q('.counter'),status=q('.live'),motion=matchMedia('(prefers-reduced-motion: reduce)');
  const ac=new AbortController(),listen=(el,k,fn,opt={})=>el.addEventListener(k,fn,{...opt,signal:ac.signal});
  const strips=Array.from({length:faces},()=>{const el=document.createElement('div');el.className='piece';const front=document.createElement('div'),back=document.createElement('div');front.className='skin';back.className='skin reverse';el.append(front,back);fold.append(el);return {el,front,back}});
  let width=200,single=false,holdGesture=null,turn=null,raf=0,timer=0,visible=false,engaged=false,ready=false,cycle=false,hovered=false;
  const lim=()=>spreadCount(self.#pages.length,single)-1;
  function setImage(el,index){
    const p=Number.isInteger(index)?self.#pages[index]:null;
    el.toggleAttribute('data-empty',!p);el.style.backgroundImage=p?'url('+JSON.stringify(p.src)+')':'none';
    if(p)el.setAttribute('aria-label',p.alt);else el.removeAttribute('aria-label');
  }
  function render(announce=false){
    const p=spreadAt(self.#index,self.#pages.length,single);
    setImage(left,p.left);setImage(right,p.right);book.toggleAttribute('data-open',p.left!=null&&p.right!=null);book.dataset.spread=String(self.#index);
    counter.value=pagelabel(p,self.#pages.length);prev.disabled=self.#index<=0||!ready;next.disabled=self.#index>=lim()||!ready;
    if(announce){status.textContent='Pages '+counter.value;self.dispatchEvent(new CustomEvent('bookchange',{detail:Object.freeze({spread:self.#index,page:self.page,range:counter.value}),bubbles:true,composed:true}))}
  }
  function size(){
    const old=spreadAt(self.#index,self.#pages.length,single);
    const config=self.getAttribute('layout');const wanted=config==='single'||(config!=='spread'&&viewport.clientWidth<540);
    if(wanted!==single){
     cancelAnimationFrame(raf);turn=null;fold.hidden=true;under.style.opacity=0;holdGesture=null;delete book.dataset.dragging;
     const representative=old.left??old.right??0;single=wanted;self.#index=clamp(single?representative:Math.ceil(representative/2),0,Math.max(0,lim()));
    }
    width=Math.max(100,Math.floor(Math.min(345,(viewport.clientWidth-28)/(single?1:2),(viewport.clientHeight-52)*.725)));
    book.style.setProperty('--page-width',width+'px');book.style.setProperty('--book-width',width*(single?1:2)+'px');book.style.setProperty('--book-height',Math.round(width/.725)+'px');
    book.toggleAttribute('data-single',single);if(!turn)render();
  }
  function cache(p){
    if(!p)return Promise.resolve();
    if(memo.has(p.src))return memo.get(p.src);
    const im=new Image();im.src=p.src;const t=im.decode().catch(()=>{});if(!p.src.startsWith('blob:')){if(memo.size>125)memo.delete(memo.keys().next().value);memo.set(p.src,t)}return t;
  }
  function load(){
    const rev=self.#revision;
    ready=false;clearTimeout(timer);cancelAnimationFrame(raf);turn=null;holdGesture=null;fold.hidden=true;under.style.opacity=0;delete book.dataset.dragging;size();render();
    // Decode the visible series before presenting the cover so curl surfaces never reveal unloaded textures.
    q('.loading').hidden=false;q('.loading').textContent=self.#pages.length?'Preparing the book…':'Add a PDF or a set of page images.';
    const starters=self.#pages.slice(0,4);Promise.all(starters.map(cache)).then(()=>{
     if(rev!==self.#revision||ac.signal.aborted)return;
     if(!self.#pages.length)return;
     ready=true;engaged=false;cycle=false;q('.loading').hidden=true;render();
     for(const p of self.#pages.slice(4))cache(p);
     reschedule(1550);
    });
  }
  function draw(progress){
    if(!turn)return;
    turn.p=clamp(progress,0,1);
    const w=width/faces, base=single?(turn.dir>0?0:width):width;
    const sol=stripPose(turn.p,width,turn.dir,faces);
    for(let i=0;i<faces;i++){
      const s=strips[i], now=sol[i];
      s.el.style.left=base-(turn.dir<0?w:0)+'px';s.el.style.width=(w+.64)+'px';
      s.el.style.transform='translate3d('+now.x+'px,0,'+now.z+'px) rotateY('+now.theta+'deg)';
      s.el.style.setProperty('--shade-l',String((now.shade+(sol[i-1]?.shade??now.shade))*.5));
      s.el.style.setProperty('--shade-r',String((now.shade+(sol[i+1]?.shade??now.shade))*.5));
    }
    under.style.left=base-(turn.dir<0?width:0)+'px';under.style.opacity=String(Math.sin(Math.PI*turn.p)*.86);
    book.dataset.turn=turn.p.toFixed(3);
  }
  function begin(dir){
    const goal=self.#index+dir;
    if(turn||!ready||goal<0||goal>lim())return false;
    turn={dir,target:goal,p:0};const pair=turnFaces(self.#index,goal,dir,self.#pages.length,single);
    setImage(left,pair.left);setImage(right,pair.right);
    const from=self.#pages[pair.front],back=self.#pages[pair.back];
    fold.hidden=false;
    for(let i=0;i<faces;i++){
      const s=strips[i];s.el.classList.toggle('backward',dir<0);
      for(const [node,photo,index] of [[s.front,from,dir>0?i:faces-i-1],[s.back,back,dir>0?faces-i-1:i]]){
        node.style.backgroundImage=photo?'url('+JSON.stringify(photo.src)+')':'none';
        node.style.backgroundSize=width+'px 100%';node.style.backgroundPosition=(-index*width/faces)+'px center';
      }
    }
    draw(0);return true;
  }
  function finish(commit,source,duration=760){
    if(!turn)return;
    const held=turn,start=held.p,end=commit?1:0, at=performance.now();
    const wrap=()=>{if(turn!==held)return;if(commit)self.#index=held.target;turn=null;fold.hidden=true;under.style.opacity=0;delete book.dataset.turn;render(source!=='auto');reschedule(1250)};
    if(motion.matches){wrap();return}
    const ms=Math.max(180,duration*Math.abs(end-start));
    const run=now=>{if(turn!==held)return;const t=clamp((now-at)/ms,0,1);draw(start+(end-start)*(1-Math.pow(1-t,3)));if(t<1)raf=requestAnimationFrame(run);else wrap()};
    raf=requestAnimationFrame(run);
  }
  function takeover(){engaged=true;clearTimeout(timer)}
  function step(dir,source='button'){
    if(source!=='auto')takeover();
    if(!begin(dir))return false;finish(true,source,790);return true;
  }
  function eligible(){return ready&&self.hasAttribute('autoplay')&&!engaged&&!hovered&&!motion.matches&&visible&&!document.hidden&&!turn&&lim()>0}
  function reschedule(delay=1000){
   clearTimeout(timer);
   if(!eligible())return;
   timer=setTimeout(()=>{
    if(!eligible())return;
    if(self.#index===0)cycle=false;
    if(self.#index===lim()&&!cycle){cycle=true;reschedule(2100);return;}
    step(cycle?-1:1,'auto');
   },delay);
  }
  listen(prev,'click',()=>step(-1));listen(next,'click',()=>step(1));
  listen(q('.hint'),'click',()=>{const tip=q('.tip');tip.hidden=!tip.hidden;q('.hint').setAttribute('aria-expanded',String(!tip.hidden))});
  listen(stage,'pointerenter',()=>{hovered=true;reschedule()});listen(stage,'pointerleave',()=>{hovered=false;reschedule()});
  listen(stage,'focusin',()=>takeover());
  listen(stage,'keydown',e=>{
   const k=e.key;if(k==='Escape'){q('.tip').hidden=true;q('.hint').setAttribute('aria-expanded','false');return}
   if(!['ArrowRight','ArrowLeft','PageDown','PageUp','Home','End'].includes(k))return;
   e.preventDefault();takeover();
   if(k==='Home'||k==='End'){if(!turn){self.#index=k==='Home'?0:lim();render(true)}return}
   step(k==='ArrowRight'||k==='PageDown'?1:-1,'keyboard');
  });
  listen(book,'pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||turn||!ready)return;
   const b=book.getBoundingClientRect();const pos=(e.clientX-b.left)/b.width;const dir=pos>=.5?1:-1;
   const p=spreadAt(self.#index,self.#pages.length,single);
   if(!single&&(dir>0?p.right:p.left)==null)return;
   if(self.#index+dir<0||self.#index+dir>lim())return;
   takeover();holdGesture={id:e.pointerId,x:e.clientX,y:e.clientY,dir,last:e.clientX,at:performance.now(),velocity:0,active:false};book.setPointerCapture(e.pointerId);
  });
  listen(book,'pointermove',e=>{
   const g=holdGesture;if(!g||g.id!==e.pointerId)return;
   const travelled=(g.x-e.clientX)*g.dir;
   if(!g.active){
    if(Math.abs(e.clientY-g.y)>11&&Math.abs(e.clientY-g.y)>Math.abs(travelled))return;
    if(travelled<6||!begin(g.dir))return;
    g.active=true;book.dataset.dragging='';
   }
   const now=performance.now(), dt=Math.max(1,now-g.at);
   g.velocity=((g.last-e.clientX)*g.dir)/dt;g.last=e.clientX;g.at=now;
   draw(travelled/(width*1.12));
  });
  function pointerEnd(e,cancel=false){
   const g=holdGesture;if(!g||g.id!==e.pointerId)return;holdGesture=null;delete book.dataset.dragging;
   if(g.active){const lag=performance.now()-g.at;finish(!cancel&&commitsDrag(turn?.p??0,lag<105?g.velocity:0),'pointer',660)}
   else if(!cancel&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<11)step(g.dir,'tap');
  }
  listen(book,'pointerup',e=>pointerEnd(e));listen(book,'pointercancel',e=>pointerEnd(e,true));listen(book,'lostpointercapture',e=>pointerEnd(e,true));
  listen(document,'visibilitychange',()=>reschedule());listen(motion,'change',()=>{if(motion.matches&&turn)finish(turn.p>.5,'user');reschedule()});
  const vi=new IntersectionObserver(es=>{visible=es[0]?.isIntersecting;reschedule(1550)},{threshold:.25});vi.observe(stage);
  const ro=new ResizeObserver(size);ro.observe(viewport);
  return {load,step,single:()=>single,loading(message){q('.loading').textContent=message;q('.loading').hidden=!message},
    configure(){size();engaged=false;reschedule()},
    replay(){if(turn)return;self.#index=0;engaged=false;cycle=false;render(true);reschedule(800)},
    dispose(){clearTimeout(timer);cancelAnimationFrame(raf);ac.abort();vi.disconnect();ro.disconnect();fold.hidden=true;}};
 }
}
if(globalThis.customElements&&!customElements.get('afterlight-book'))customElements.define('afterlight-book',AfterlightBook);
