const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const media=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;

export class RadarPulsePing extends (globalThis.HTMLElement ?? class {}) {
  static observedAttributes=['autoplay','duration','label'];
  #observer; #visible=false; #abort; #button; #halos; #motions=[]; #allow; #running=false;
  constructor(){super();this.attachShadow({mode:'open'});}
  get running(){return this.#running;}
  get duration(){
    const n=Number(this.getAttribute('duration'));
    return Number.isFinite(n)&&n>0?clamp(n,600,12000):1600;
  }
  connectedCallback(){
    this.#abort=new AbortController();
    const opts={signal:this.#abort.signal};
    const sheet=document.createElement('link');
    sheet.rel='stylesheet';
    sheet.href=new URL('./style.css',import.meta.url).href;
    const b=document.createElement('button');b.type='button';this.#button=b;
    this.#halos=['near','far','core'].map(name=>{
      const e=document.createElement('span');e.className=name;e.setAttribute('aria-hidden','true');b.append(e);return e;
    }).slice(0,2);
    this.#labels();
    b.addEventListener('click',()=>this.ping(),opts);
    this.shadowRoot.replaceChildren(sheet,b);
    media?.addEventListener('change',()=>this.#sync(),opts);
    document.addEventListener('visibilitychange',()=>this.#sync(),opts);
    this.#observer=new IntersectionObserver(([e])=>{
      this.#visible=e.isIntersecting;this.#sync();
    },{threshold:.5});
    this.#observer.observe(this);
    this.#sync();
  }
  disconnectedCallback(){
    this.#observer?.disconnect();this.#abort?.abort();this.#visible=false;this.#clear();
  }
  attributeChangedCallback(name){
    if(name==='label')this.#labels();
    else if(this.isConnected){this.#clear();this.#sync();}
  }
  play(){this.#allow=true;this.#sync();}
  pause(){this.#allow=false;this.#clear();}
  ping(){
    this.dispatchEvent(new CustomEvent('radarping',{bubbles:true,composed:true,detail:{duration:this.duration}}));
    if(!this.isConnected||media?.matches||!this.#visible||document.hidden)return;
    if(this.#running){for(const a of this.#motions)a.currentTime=0;return;}
    this.#clear();this.#animate(false);
  }
  #labels(){this.#button?.setAttribute('aria-label',this.getAttribute('label')||'Replay radar pulse');}
  #clear(){for(const a of this.#motions)a.cancel();this.#motions=[];this.#running=false;}
  #sync(){
    if(!this.#visible||document.hidden||media?.matches||!(this.#allow??this.hasAttribute('autoplay'))){this.#clear();return;}
    if(!this.#running){this.#clear();this.#animate(true);}
  }
  #animate(loop){
    const curve='cubic-bezier(.15,.60,.34,.98)';
    const duration=this.duration;
    const animate=(element,frames,delay)=>element.animate(frames,{duration,delay,iterations:loop?Infinity:1,easing:curve,fill:loop?'both':'none'});
    this.#motions=[
      animate(this.#halos[0],[{transform:'scale(1.05)',opacity:.72},{transform:'scale(1.67)',opacity:.42,offset:.63},{transform:'scale(2.05)',opacity:0}],0),
      animate(this.#halos[1],[{transform:'scale(1.42)',opacity:.34},{transform:'scale(2.28)',opacity:.13,offset:.65},{transform:'scale(2.66)',opacity:0}],loop?310:175),
    ];
    this.#running=loop;
  }
}
if(globalThis.customElements&&!customElements.get('radar-pulse-ping'))customElements.define('radar-pulse-ping',RadarPulsePing);
