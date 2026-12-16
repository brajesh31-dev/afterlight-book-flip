const motion=typeof matchMedia==='function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
const clamp=(x,min=0,max=1)=>Math.min(max,Math.max(min,x));
const elt=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls;if(text)e.textContent=text;return e;};
const safe=value=>{
  if (!value) return '';
  try {const u=new URL(value,document.baseURI);return /^https?:$/.test(u.protocol)?u.href:'';} catch {return '';}
};

export class AfterlightPeel extends (globalThis.HTMLElement ?? class {}) {
  #value=0; #target=0; #opened=false; #raf=0; #abort; #size; #stage; #cover; #curl; #link; #reset;
  #drag; #skipClick=false; #manual=false; #auto; #visible; #hovering=false; #status;
  get opened(){return this.#opened;}
  get progress(){return this.#value;}
  constructor(){super();this.attachShadow({mode:'open'});}
  connectedCallback(){
    this.#abort=new AbortController();this.#value=0;this.#target=0;this.#opened=false;
    const opts={signal:this.#abort.signal};
    const listen=(element,type,fn)=>element.addEventListener(type,fn,opts);
    const css=elt('link','');css.rel='stylesheet';css.href=new URL('./style.css',import.meta.url);
    const a=(name,fallback='')=>this.getAttribute(name)??fallback;
    this.#stage=elt('div','plate');
    const photo=elt('div','photo');
    const back=elt('img','back');back.alt=a('photo-alt',a('caption'));const photoSrc=safe(a('photo'));if(photoSrc)back.src=photoSrc;
    const footer=elt('div','photo-foot');
    footer.append(elt('span','caption',a('caption','Field detail')));
    const href=safe(a('href'));
    this.#link=elt(href?'a':'span','photo-link',a('link-label','View field notes'));
    if(href){this.#link.href=href;this.#link.inert=true;this.#link.setAttribute('aria-hidden','true');footer.append(this.#link);}
    photo.append(back,footer);
    const title=a('title','Field print');
    this.#cover=elt('button','cover');this.#cover.type='button';
    this.#cover.setAttribute('aria-label','Peel print: '+title);
    this.#cover.setAttribute('aria-expanded','false');
    const header=elt('span','plate-head');header.append(elt('span','label',a('collection','Field studies')),elt('span','number',a('plate','Plate I')));
    const print=elt('img','art');print.alt='';print.draggable=false;const printSrc=safe(a('cover'));if(printSrc)print.src=printSrc;
    const titleBlock=elt('span','titleblock');titleBlock.append(elt('span','label',a('subtitle')),elt('span','title',title));
    this.#cover.append(header,print,titleBlock);
    this.#curl=elt('div','curl'); this.#curl.setAttribute('aria-hidden','true');
    this.#reset=elt('button','reset','Restore print');this.#reset.type='button';this.#reset.hidden=true;
    this.#status=elt('span','status');this.#status.role='status';
    this.#stage.append(photo,this.#cover,this.#curl,this.#reset,this.#status);
    this.shadowRoot.replaceChildren(css,this.#stage);
    this.#size=new ResizeObserver(()=>this.#paint());this.#size.observe(this.#stage);
    listen(this.#stage,'pointerenter',e=>{if(e.pointerType!=='touch')this.#hovering=true;});
    listen(this.#stage,'pointermove',e=>{
      if(this.#drag?.id===e.pointerId){
        this.#skipClick ||= Math.abs(e.clientY-this.#drag.y)>7;
        this.#move(clamp((this.#drag.y-e.clientY)/Math.max(1,this.#stage.clientHeight*.67)));
      } else if(!this.#opened && e.pointerType!=='touch' && !motion?.matches){
        if(!this.#manual)this.#take(true);
        const rect=this.#stage.getBoundingClientRect();
        if(this.#hovering)this.#move(Math.max(.15,clamp(1-(e.clientY-rect.top)/rect.height)*1.11));
      }
    });
    listen(this.#stage,'pointerleave',()=>{this.#hovering=false;if(!this.#opened&&!this.#drag)this.#move(0);});
    listen(this.#cover,'pointerdown',e=>{
      if(e.button!==0)return;
      this.#take(false);
      this.#skipClick=false;
      this.#drag={id:e.pointerId,y:e.clientY};
      this.#cover.setPointerCapture(e.pointerId);
    });
    listen(this.#cover,'pointerup',e=>{
      if(this.#drag?.id!==e.pointerId)return;
      const moved=this.#skipClick;
      this.#drag=undefined;
      if(moved){
        if(this.#target>=.45)this.reveal('drag');
        else this.#move(0);
      }
    });
    for(const type of ['pointercancel','lostpointercapture'])listen(this.#cover,type,()=>{
      if(this.#drag){this.#drag=undefined;this.#skipClick=false;this.#move(0);}
    });
    listen(this.#cover,'click',e=>{
      if(this.#skipClick&&e.detail!==0){this.#skipClick=false;return;}
      this.reveal(e.detail?'pointer':'keyboard');
    });
    listen(this.#reset,'click',()=>this.reset('keyboard'));
    listen(this.#stage,'keydown',e=>{if(e.key==='Escape'){e.preventDefault();this.reset('keyboard');}});
    listen(this.#stage,'focusin',()=>this.#take(false));
    if(motion)listen(motion,'change',()=>{this.#move(this.#opened?1:0);this.#queue();});
    this.#visible=new IntersectionObserver(([e])=>{
      clearTimeout(this.#auto);
      if(e.isIntersecting){this.dataset.inView='';this.#queue();}
      else{delete this.dataset.inView;if(!this.#manual)this.#move(0);}
    },{threshold:.35});
    this.#visible.observe(this);
    this.#paint();
  }
  disconnectedCallback(){
    this.#size?.disconnect();this.#visible?.disconnect();this.#abort?.abort();
    cancelAnimationFrame(this.#raf);clearTimeout(this.#auto);this.#raf=0;this.#drag=undefined;
    this.#manual=false;this.#hovering=false;
  }
  reveal(source='api'){
    this.#take(false);
    if(this.#opened)return;
    this.#opened=true;this.#move(1);
    this.#cover.setAttribute('aria-expanded','true');
    this.#link.inert=false;this.#link.removeAttribute('aria-hidden');this.#reset.hidden=false;
    if(this.shadowRoot.activeElement===this.#cover)this.#reset.focus({preventScroll:true});
    this.#cover.inert=true;
    this.#status.textContent='Photograph revealed.';
    this.#emit(source);
  }
  reset(source='api'){
    this.#take(false);
    const before=this.#opened;this.#opened=false;this.#move(0);
    this.#cover.inert=false;this.#cover.setAttribute('aria-expanded','false');
    if(this.shadowRoot.activeElement===this.#reset)this.#cover.focus({preventScroll:true});
    this.#reset.hidden=true;this.#link.inert=true;this.#link.setAttribute('aria-hidden','true');
    if(before){this.#status.textContent='Print restored.';this.#emit(source);}
  }
  #emit(source){this.dispatchEvent(new CustomEvent('peelchange',{bubbles:true,composed:true,detail:{opened:this.#opened,source}}));}
  #take(hover){
    this.#manual=true;clearTimeout(this.#auto);
    if(!hover&&!this.#opened&&this.#target>.96&&!this.#drag)this.#move(0);
  }
  #queue(){
    clearTimeout(this.#auto);
    if(!this.hasAttribute('autoplay')||this.#manual||motion?.matches||!('inView' in this.dataset))return;
    const wait=Number(this.getAttribute('delay')||0);
    const steps=[[1100+clamp(wait,0,5000),.31],[580,.71],[570,1],[1800,0]];
    const step=i=>{
      const [ms,progress]=steps[i];
      this.#auto=setTimeout(()=>{this.#move(progress);if(i+1<steps.length)step(i+1);else this.#queue();},ms);
    };
    step(0);
  }
  #move(p){
    this.#target=p;
    if(motion?.matches){cancelAnimationFrame(this.#raf);this.#raf=0;this.#value=p;this.#paint();return;}
    if(this.#raf)return;
    let previous=performance.now();
    const next=now=>{
      this.#value+=(this.#target-this.#value)*(1-Math.exp(-Math.min(38,now-previous)/51));
      previous=now;
      const finished=Math.abs(this.#value-this.#target)<.003;
      if(finished)this.#value=this.#target;
      this.#paint();this.#raf=finished?0:requestAnimationFrame(next);
    };
    this.#raf=requestAnimationFrame(next);
  }
  #paint(){
    const w=this.#stage.clientWidth,h=this.#stage.clientHeight;
    if(!w||!h)return;
    const p=this.#value, right=.977-1.055*p, left=right+(.26+.16*Math.sin(Math.PI*p)*Math.exp(-2*p))*(1-p);
    const at=clamp((left-1)/(left-right)), l=Math.min(left,1), r=right;
    const px=at*w,py=l*h,qx=w,qy=r*h;
    this.#cover.style.clipPath=p>.985?'polygon(0 0,100% 0,100% 0,0 0)':`polygon(0 0,100% 0,100% ${Math.max(0,r)*100}%,${at*100}% ${Math.max(0,l)*100}%,0 ${Math.max(0,l)*100}%)`;
    const rollHeight=4+Math.pow(p,.70)*59, len=Math.hypot(qx-px,qy-py),angle=Math.atan2(qy-py,qx-px)*180/Math.PI;
    Object.assign(this.#curl.style,{left:px+'px',top:(py-rollHeight*.67)+'px',width:(len+Math.min(12,p*32))+'px',height:rollHeight+'px',transform:`rotate(${angle}deg)`,opacity:String(p>.88?clamp((1-p)/.12):1)});
  }
}
if(globalThis.customElements&&!customElements.get('afterlight-peel')) customElements.define('afterlight-peel',AfterlightPeel);
