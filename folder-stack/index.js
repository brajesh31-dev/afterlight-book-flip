const MOTION=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
const NS='http://www.w3.org/2000/svg';
const COLORS=['#1f2535','#ffcb46','#df815d','#555795','#10273c','#eea173','#0989c9','#b2faa5'];
const TINTS=['#eabff0','#9cd6fb','#f4be83','#b4adf2','#baf7da','#b7dcf9','#f5acc7','#d0e7a2'];
const POS=[[-91,-166,-14],[-8,-197,-12],[80,-139,11],[-101,-70,-10],[-19,-91,4],[56,-56,-9],[122,-55,12],[124,-172,10]];
const shape='M17 0h106c31 0 39 20 55 34 10 8 20 13 34 13h7c10 0 17 7 17 17v41c0 10-7 17-17 17H17c-10 0-17-7-17-17V17C0 7 7 0 17 0Z';
const create=(name,cls,text)=>{const e=document.createElement(name);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
const num=(value,min,max)=>typeof value==='number'&&Number.isFinite(value)?Math.max(min,Math.min(max,value)):null;
const safe=value=>{
  try{const u=new URL(value,document.baseURI);return /^https?:$/.test(u.protocol)?u.href:'';}catch{return '';}
};

export class AfterlightFolder extends (globalThis.HTMLElement??class{}){
  #items=[]; #list; #root; #button; #abort; #io; #resize; #auto; #open=false; #pinned=false; #manual=false; #visible=false;
  constructor(){super();this.attachShadow({mode:'open'});}
  get opened(){return this.#open;}
  get items(){return this.#items.map(i=>({...i}));}
  set items(values){
    if(!Array.isArray(values))throw new TypeError('items must be an array');
    this.#items=values.filter(v=>typeof v?.label==='string').slice(0,8).map(x=>({...x,label:x.label.slice(0,32)}));
    if(this.isConnected)this.#draw();
  }
  connectedCallback(){
    this.#abort=new AbortController();const opts={signal:this.#abort.signal};
    const css=create('link');css.rel='stylesheet';css.href=new URL('./style.css',import.meta.url);
    this.#root=create('section','folder');this.#root.setAttribute('aria-label',this.getAttribute('label')||'Folder');
    this.#list=create('ul','items');this.#list.id='folder-items';
    this.#button=create('button','face');this.#button.type='button';this.#button.setAttribute('aria-controls','folder-items');this.#button.setAttribute('aria-expanded','false');
    const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 236 122');svg.setAttribute('aria-hidden','true');svg.setAttribute('preserveAspectRatio','none');
    const p=document.createElementNS(NS,'path');p.setAttribute('d',shape);svg.append(p);
    this.#button.append(svg,create('strong','title',this.getAttribute('label')||'Folder'),create('span','caption',this.getAttribute('description')||'Open to see the collection.'));
    this.#root.append(this.#list,this.#button);this.shadowRoot.replaceChildren(css,this.#root);
    this.#open=false;this.#pinned=false;this.#manual=false;
    this.#draw();this.#state(false,'initial');
    const listen=(e,name,fn)=>e.addEventListener(name,fn,opts);
    listen(this.#button,'pointerenter',e=>{
      if(e.pointerType==='mouse'&&this.getAttribute('trigger')!=='click'){this.#take();this.#state(true,'hover');}
    });
    listen(this.#root,'pointerleave',()=>{if(!this.#pinned&&this.#manual)this.#state(false,'hover');});
    listen(this.#button,'click',()=>{
      this.#take();this.#pinned=!this.#pinned;this.#state(this.#pinned,'activate');
    });
    listen(this.#button,'focus',()=>this.#take());
    listen(this.#root,'keydown',e=>{if(e.key==='Escape'){e.preventDefault();this.#take();this.#pinned=false;this.#state(false,'keyboard');}});
    this.#resize=new ResizeObserver(()=>this.#layout());this.#resize.observe(this.#root);
    this.#io=new IntersectionObserver(([e])=>{
      this.#visible=e.isIntersecting;if(this.#visible)this.#queue();else{clearTimeout(this.#auto);if(!this.#manual)this.#state(false,'autoplay');}
    },{threshold:.4});this.#io.observe(this);
    MOTION?.addEventListener('change',()=>{clearTimeout(this.#auto);if(MOTION.matches&&!this.#manual)this.#state(false,'motion');else this.#queue();},opts);
  }
  disconnectedCallback(){this.#abort?.abort();this.#resize?.disconnect();this.#io?.disconnect();clearTimeout(this.#auto);}
  show(){this.#take();this.#pinned=true;this.#state(true,'api');}
  hide(){this.#take();this.#pinned=false;this.#state(false,'api');}
  #take(){this.#manual=true;clearTimeout(this.#auto);}
  #state(next,source){
    const old=this.#open;this.#open=next;
    this.#button.setAttribute('aria-expanded',String(next));
    this.#list.setAttribute('aria-hidden',String(!next));
    this.#root.classList.toggle('open',next);
    if(old!==next&&source!=='autoplay')this.dispatchEvent(new CustomEvent('folderchange',{bubbles:true,composed:true,detail:{opened:next,source}}));
  }
  #queue(){
    clearTimeout(this.#auto);
    if(!this.hasAttribute('autoplay')||this.#manual||!this.#visible||MOTION?.matches)return;
    this.#auto=setTimeout(()=>{
      this.#state(!this.#open,'autoplay');this.#queue();
    },this.#open?1900:1400+Math.min(3000,Math.max(0,Number(this.getAttribute('delay'))||0)));
  }
  #draw(){
    this.#list.replaceChildren(...this.#items.map((item,i)=>{
      const tile=item.kind==='tile'||item.kind==='image';
      const t=create('li',tile?'piece tile':'piece chip',tile?'':item.label);
      if(tile){
        const src=item.kind==='image'&&safe(item.src);
        const child=src?create('img'):create('span','glyph',String(item.symbol||item.label.slice(0,1)));
        if(src){child.src=src;child.alt=item.label;}else t.setAttribute('aria-label',item.label);
        t.append(child);
      }
      const color=/^#[0-9a-f]{6}$/i.test(item.color)?item.color:(tile?COLORS[i]:TINTS[i]);
      t.style.setProperty('--piece',color);
      if(/^#[0-9a-f]{6}$/i.test(item.ink))t.style.setProperty('--ink',item.ink);
      t.style.setProperty('--step',String(i));
      return t;
    }));
    this.#layout();
  }
  #layout(){
    if(!this.#root)return;
    const all=[...this.#list.children];
    const scale=Math.min(1,Math.max(.72,this.#root.clientWidth/236));
    const chips=all.filter(c=>c.classList.contains('chip'));
    const tiles=all.filter(c=>c.classList.contains('tile'));
    const rows=[];
    let row=[],rowWidth=0;
    for(const node of chips){
      const w=node.offsetWidth||62;
      if(row.length&&(rowWidth+w+8>Math.min(263,this.#root.clientWidth+20)||row.length===3)){rows.push(row);row=[];rowWidth=0;}
      row.push([node,w]);rowWidth+=w+8;
    }
    if(row.length)rows.push(row);
    const apply=(node,x,y,r,i)=>{
      const item=this.#items[i], tilt=num(item.tilt,-30,30);
      const tx=num(item.x,-128,128),ty=num(item.y,-290,-24);
      const kind=node.classList.contains('tile');
      node.style.setProperty('--x',Math.round((tx??x)*scale)+'px');
      node.style.setProperty('--y',Math.round((ty??y)*scale)+'px');
      node.style.setProperty('--r',(tilt??r)+'deg');
      const cx=(i-(all.length-1)/2)*(kind?26:20);
      const peek=num(item.peek,8,90);
      node.style.setProperty('--cx',Math.round(cx*scale)+'px');
      node.style.setProperty('--cy',Math.round(-(peek??((kind?22:9)+(i*19)%28))*scale)+'px');
      node.style.setProperty('--cr',(i%2?10:-10)+(i%3-1)*5+'deg');
    };
    tiles.forEach((node,i)=>apply(node,...POS[i],all.indexOf(node)));
    rows.forEach((line,j)=>{
      const wid=line.reduce((a,[,w])=>a+w+8,-8);let x=-wid/2;
      line.forEach(([node,w],i)=>{
        const rowOffset=tiles.length?150:0;
        apply(node,x+w/2,-30-j*35-rowOffset+(i%2?3:-5),i%2?6:-9,all.indexOf(node));x+=w+8;
      });
    });
  }
}
if(globalThis.customElements&&!customElements.get('afterlight-folder'))customElements.define('afterlight-folder',AfterlightFolder);
