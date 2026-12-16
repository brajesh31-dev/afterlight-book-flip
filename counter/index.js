const finite=(input,fallback)=>{
  if(input===null||input==='')return fallback;
  const n=Number(input);
  return Number.isFinite(n)?Math.min(1e12,Math.max(-1e12,n)):fallback;
};
const bounded=(value,fallback,min,max)=>Math.min(max,Math.max(min,finite(value,fallback)));
const prefers=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
const eases={linear:t=>t,inout:t=>t<.5?4*t*t*t:1-((-2*t+2)**3)/2,out:t=>1-(1-t)**3};

export class AfterlightCounter extends (globalThis.HTMLElement??class{}) {
  #value=0; #text; #format; #raf=0; #timer; #observer; #inside=false; #played=false; #abort;
  constructor(){
    super();
    const root=this.attachShadow({mode:'open'});
    const s=document.createElement('style');
    s.textContent=`
      :host{display:block;text-align:center;color:var(--counter-color,inherit);font-family:inherit}
      span{display:block;font-size:min(var(--counter-size,6rem),calc(130cqw / var(--counter-chars,3)));
        font-weight:var(--counter-weight,700);letter-spacing:var(--counter-spacing,-.04em);
        font-variant-numeric:tabular-nums;line-height:1;white-space:nowrap}
    `;
    this.#text=document.createElement('span');
    root.append(s,this.#text);
  }
  get value(){return this.#value;}
  get running(){return Boolean(this.#raf||this.#timer);}
  connectedCallback(){
    this.#abort=new AbortController();this.#played=false;
    this.reset();
    this.#observer=new IntersectionObserver(([entry])=>{
      const before=this.#inside;this.#inside=entry.isIntersecting;
      if(!this.#inside&&this.hasAttribute('loop'))this.#stop();
      if(!before&&this.#inside&&this.hasAttribute('autoplay')&&(!this.#played||this.hasAttribute('loop')))this.run();
    },{threshold:.35});
    this.#observer.observe(this);
    prefers?.addEventListener('change',()=>{if(prefers.matches&&this.running)this.run();},{signal:this.#abort.signal});
  }
  disconnectedCallback(){this.#observer?.disconnect();this.#abort?.abort();this.#inside=false;this.#stop();}
  reset(){
    this.#stop();this.#played=false;this.#formatter();
    this.#render(finite(this.getAttribute('from'),0));
  }
  run(){
    this.#stop();this.#formatter();this.#played=true;
    const from=finite(this.getAttribute('from'),0),to=finite(this.getAttribute('to'),100);
    const duration=bounded(this.getAttribute('duration'),1200,0,10000);
    const delay=bounded(this.getAttribute('delay'),0,0,5000);
    const ease=eases[this.getAttribute('easing')]??eases.out;
    this.#render(from);
    const finish=()=>{
      this.#raf=0;this.#render(to);
      this.dispatchEvent(new CustomEvent('countend',{bubbles:true,composed:true,detail:{value:to}}));
      if(this.#inside&&this.hasAttribute('loop')&&!prefers?.matches&&duration>0&&from!==to&&this.getAttribute('animate')!=='false'){
        this.#timer=setTimeout(()=>{this.#timer=undefined;this.run();},1600);
      }
    };
    if(prefers?.matches||this.getAttribute('animate')==='false'){finish();return;}
    const start=()=>{
      this.#timer=undefined;
      if(duration===0||from===to){finish();return;}
      const time=performance.now();
      const step=now=>{
        const t=Math.min((now-time)/duration,1);
        if(t>=1){finish();return;}
        this.#render(from+(to-from)*ease(Math.max(0,t)));
        this.#raf=requestAnimationFrame(step);
      };
      this.#raf=requestAnimationFrame(step);
    };
    if(delay>0)this.#timer=setTimeout(start,delay);
    else start();
  }
  #formatter(){
    const digits=Math.trunc(bounded(this.getAttribute('decimals'),0,0,4));
    const options={minimumFractionDigits:digits,maximumFractionDigits:digits,useGrouping:this.getAttribute('grouping')!=='false'};
    try{this.#format=new Intl.NumberFormat(this.getAttribute('locale')||'en-US',options);}
    catch{this.#format=new Intl.NumberFormat('en-US',options);}
    this.style.setProperty('--counter-chars',String(Math.max(
      this.#format.format(finite(this.getAttribute('from'),0)).length,
      this.#format.format(finite(this.getAttribute('to'),100)).length, 1)));
  }
  #render(value){
    this.#value=value;const formatted=this.#format.format(value);
    if(this.#text.textContent!==formatted)this.#text.textContent=formatted;
  }
  #stop(){clearTimeout(this.#timer);cancelAnimationFrame(this.#raf);this.#timer=undefined;this.#raf=0;}
}
if(globalThis.customElements&&!customElements.get('afterlight-counter'))customElements.define('afterlight-counter',AfterlightCounter);
