const media=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
const create=(t,c,text)=>{const el=document.createElement(t);if(c)el.className=c;if(text)el.textContent=text;return el;};
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const safe=value=>{
  if(typeof value!=='string'||!value.trim())return '';
  try{const u=new URL(value,document.baseURI);return /^https?:$/.test(u.protocol)?u.href:'';}catch{return '';}
};

export class AfterlightScrollStack extends (globalThis.HTMLElement??class{}){
  #slides=[];#index=0;#scene;#cards;#nav;#ribbon;#live;#prev;#next;#pictures=[];#dots=[];
  #io;#abort;#timer;#raf;#visible=false;#manual=false;#hover=false;#wheel=0;#lastWheel=-Infinity;#touch;
  constructor(){super();this.attachShadow({mode:'open'});}
  get slides(){return this.#slides.map(s=>({...s}));}
  set slides(source){
    if(!Array.isArray(source))throw new TypeError('slides must be an array');
    this.#slides=source.filter(x=>typeof x?.image==='string'&&safe(x.image)).slice(0,24)
      .map(x=>({image:x.image,alt:String(x.alt||''),link:safe(x.link)}));
    if(this.isConnected)this.#draw();
  }
  get index(){return this.#index;}
  connectedCallback(){
    this.#abort=new AbortController();
    const listen=(e,n,f,options={})=>e.addEventListener(n,f,{...options,signal:this.#abort.signal});
    const sheet=create('link');sheet.rel='stylesheet';sheet.href=new URL('./style.css',import.meta.url);
    this.#scene=create('section','scene');this.#scene.setAttribute('aria-label',this.getAttribute('label')||'Photo stack');this.#scene.tabIndex=0;
    this.#cards=create('div','cards');
    this.#nav=create('nav','markers');this.#nav.setAttribute('aria-label','Image progress');
    this.#ribbon=create('div','ribbon');this.#ribbon.setAttribute('aria-hidden','true');
    const words=this.getAttribute('ribbon')||'Stories Worth Framing';
    for(let i=0;i<5;i++)this.#ribbon.append(create('span','',words),create('span','mark','✦'));
    this.#live=create('p','live');this.#live.role='status';
    this.#scene.append(this.#ribbon,this.#cards,this.#nav,this.#live);
    this.shadowRoot.replaceChildren(sheet,this.#scene);
    listen(this.#scene,'pointerenter',e=>{if(e.pointerType==='mouse'&&this.hasAttribute('pause-on-hover')){this.#hover=true;this.#queue();}});
    listen(this.#scene,'pointerleave',()=>{this.#hover=false;this.#queue();});
    listen(this.#scene,'wheel',e=>{
      if(['past','sticky'].includes(this.getAttribute('trigger')))return;
      const delta=Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX,d=Math.sign(delta);
      if(!d||e.ctrlKey||!this.#can(d))return;
      e.preventDefault();
      const now=performance.now();
      if(now-this.#lastWheel<575)return;
      this.#wheel+=delta*(e.deltaMode===1?16:1);
      if(Math.abs(this.#wheel)<38)return;
      this.#move(this.#index+Math.sign(this.#wheel),'wheel');this.#lastWheel=now;this.#wheel=0;
    },{passive:false});
    listen(this.#scene,'touchstart',e=>{if(e.touches.length===1)this.#touch=[e.touches[0].clientX,e.touches[0].clientY];},{passive:true});
    listen(this.#scene,'touchmove',e=>{
      const p=e.touches[0];if(!this.#touch||!p||['past','sticky'].includes(this.getAttribute('trigger')))return;
      const dx=this.#touch[0]-p.clientX,dy=this.#touch[1]-p.clientY,d=Math.abs(dy)>Math.abs(dx)?dy:dx;
      if(Math.abs(d)>12&&this.#can(Math.sign(d))&&e.cancelable)e.preventDefault();
    },{passive:false});
    listen(this.#scene,'touchend',e=>{
      const p=e.changedTouches[0],a=this.#touch;this.#touch=undefined;
      if(!a||!p||['past','sticky'].includes(this.getAttribute('trigger')))return;
      const dx=a[0]-p.clientX,dy=a[1]-p.clientY,d=Math.abs(dy)>Math.abs(dx)?dy:dx;
      if(Math.abs(d)>34&&this.#can(Math.sign(d)))this.#move(this.#index+Math.sign(d),'touch');
    });
    listen(this.#scene,'touchcancel',()=>{this.#touch=undefined;},{passive:true});
    listen(this.#scene,'keydown',e=>{
      let next=this.#index;
      if(e.key==='ArrowRight'||e.key==='ArrowDown')next++;
      else if(e.key==='ArrowLeft'||e.key==='ArrowUp')next--;
      else if(e.key==='Home')next=0;
      else if(e.key==='End')next=this.#slides.length-1;
      else return;
      if(!this.#can(next-this.#index))return;
      e.preventDefault();this.#move(next,'keyboard');
    });
    listen(window,'scroll',()=>{
      if(!this.#raf&&['past','sticky'].includes(this.getAttribute('trigger')))this.#raf=requestAnimationFrame(()=>{this.#raf=0;this.#readingScroll();});
    },{passive:true});
    this.#io=new IntersectionObserver(([e])=>{this.#visible=e.isIntersecting;this.#queue();},{threshold:.4});this.#io.observe(this.#scene);
    if(media)listen(media,'change',()=>{this.#queue();for(const p of this.#pictures)p.getAnimations().forEach(a=>a.cancel());});
    this.#draw();
  }
  disconnectedCallback(){this.#abort?.abort();this.#io?.disconnect();clearTimeout(this.#timer);cancelAnimationFrame(this.#raf);this.#raf=0;}
  next(){if(this.#can(1))this.#move(this.#index+1,'control');}
  previous(){if(this.#can(-1))this.#move(this.#index-1,'control');}
  goTo(index){if(Number.isInteger(index))this.#move(index,'control');}
  #can(delta){return delta!==0&&this.#index+delta>=0&&this.#index+delta<this.#slides.length;}
  #draw(){
    this.#index=0;
    this.style.setProperty('--scroll-reach',Math.max(95,this.#slides.length*53)+'vh');
    this.#pictures=this.#slides.map(s=>{
      const box=create(s.link?'a':'div','photo');
      if(s.link)box.href=s.link;
      const img=create('img');img.src=safe(s.image);img.alt=s.alt;img.decoding='async';img.draggable=false;
      box.append(img);return box;
    });
    this.#dots=this.#slides.map((s,i)=>{
      const btn=create('button','dot');btn.type='button';btn.setAttribute('aria-label','Show image '+(i+1));
      btn.addEventListener('click',()=>this.#move(i,'indicator'),{signal:this.#abort.signal});return btn;
    });
    this.#cards.replaceChildren(...this.#pictures);this.#nav.replaceChildren(...this.#dots);
    this.#scene.classList.toggle('short',this.#slides.length<=5);
    this.#update();
    this.#queue();
  }
  #move(index,source){
    if(!this.#slides.length)return;
    if(!['autoplay','scroll'].includes(source)){this.#manual=true;clearTimeout(this.#timer);}
    const before=this.#index;this.#index=clamp(index,0,this.#slides.length-1);
    if(this.#index===before)return;
    this.#update();
    const selected=this.#pictures[this.#index];
    if(!media?.matches&&selected){
      selected.getAnimations().forEach(a=>a.cancel());
      const down=this.#index>before;
      selected.animate([
        {transform:`translate(-50%,calc(-50% + ${down?'52%':'-24%'})) rotate(${down?'13deg':'-7deg'}) scale(.91)`,opacity:.12},
        {transform:'translate(-50%,-50%) rotate(.7deg) scale(1)',opacity:1},
      ],{duration:650,easing:'cubic-bezier(.18,.77,.21,1)'});
    }
    if(!['autoplay','scroll'].includes(source)){
      this.#live.textContent=`Image ${this.#index+1} of ${this.#slides.length}`;
      this.dispatchEvent(new CustomEvent('stackchange',{bubbles:true,composed:true,detail:{index:this.#index,source}}));
    }
  }
  #update(){
    this.#pictures.forEach((p,i)=>{
      const depth=this.#index-i;
      p.dataset.depth=depth>=0&&depth<=2?String(depth):'hidden';
      p.style.zIndex=String(50-Math.max(0,depth));
      p.inert=depth!==0;p.setAttribute('aria-hidden',String(depth!==0));
    });
    this.#dots.forEach((d,i)=>{if(i===this.#index)d.setAttribute('aria-current','true');else d.removeAttribute('aria-current');});
    this.#scene.style.setProperty('--slide-offset',(-this.#index*11)+'cqw');
  }
  #readingScroll(){
    const rect=this.getBoundingClientRect(),r=this.#scene.getBoundingClientRect();
    if(!this.#slides.length)return;
    const isSticky=this.getAttribute('trigger')==='sticky';
    const amount=isSticky?-rect.top:window.innerHeight-rect.top;
    const reach=isSticky?Math.max(1,rect.height-r.height):window.innerHeight+r.height;
    this.#move(Math.round(clamp(amount/reach,0,1)*(this.#slides.length-1)),'scroll');
  }
  #queue(){
    clearTimeout(this.#timer);
    if(!this.#visible||this.#manual||this.#hover||media?.matches||this.#slides.length<2||!(this.hasAttribute('autoplay')||this.getAttribute('trigger')==='autoplay'))return;
    const interval=clamp(Number(this.getAttribute('interval'))||2100,950,15000);
    this.#timer=setTimeout(()=>{this.#move((this.#index+1)%this.#slides.length,'autoplay');this.#queue();},interval);
  }
}
if(globalThis.customElements&&!customElements.get('afterlight-scrollstack'))customElements.define('afterlight-scrollstack',AfterlightScrollStack);
