import {makeClockFormatter} from './format.js';

const subscribers=new Set();
let timer;
const visible=()=>!document.hidden;
function schedule(){
  clearTimeout(timer);
  if(!subscribers.size||!visible())return;
  // Reschedule from the real clock, rather than advancing an internal counter.
  timer=setTimeout(refresh,1000-Date.now()%1000+8);
}
function refresh(){
  if(visible()&&subscribers.size){
    const now=new Date();
    for(const subscriber of subscribers)subscriber(now);
  }
  schedule();
}
function subscribe(cb){
  if(!subscribers.size)document.addEventListener('visibilitychange',refresh);
  subscribers.add(cb);cb(new Date());schedule();
}
function unsubscribe(cb){
  subscribers.delete(cb);
  if(!subscribers.size)document.removeEventListener('visibilitychange',refresh);
  schedule();
}

export class AfterlightClock extends (globalThis.HTMLElement??class{}) {
  static observedAttributes=['zone','hour-format','seconds','locale','label'];
  #formatter; #time; #label;
  constructor(){
    super();
    const root=this.attachShadow({mode:'open'});
    const style=document.createElement('style');
    style.textContent=`
      :host { display:block; min-width:0; color:var(--clock-color,inherit); text-align:center; font-size:var(--clock-size,inherit); }
      time,.label {display:block;line-height:1.3}
      time {white-space:nowrap;font-variant-numeric:tabular-nums;font-weight:var(--clock-weight,400)}
      .label:empty {display:none}
    `;
    this.#time=document.createElement('time');
    this.#label=document.createElement('span');
    this.#label.className='label';
    root.append(style,this.#time,this.#label);
  }
  get zone(){return this.#formatter?.resolvedOptions().timeZone??'UTC';}
  get value(){return this.#time.textContent;}
  connectedCallback(){this.#configure();subscribe(this.#update);}
  disconnectedCallback(){unsubscribe(this.#update);}
  attributeChangedCallback(){if(this.isConnected){this.#configure();this.#update(new Date());}}
  #configure(){
    this.#formatter=makeClockFormatter({
      zone:this.getAttribute('zone')||'UTC',
      hour24:this.getAttribute('hour-format')==='24',
      seconds:this.getAttribute('seconds')!=='false',
      locale:this.getAttribute('locale')||'en-US',
    });
    this.#label.textContent=this.getAttribute('label')||'';
  }
  #update=now=>{
    const value=this.#formatter.format(now);
    if(value===this.#time.textContent)return;
    this.#time.textContent=value;
    this.#time.dateTime=now.toISOString();
  };
}
if(globalThis.customElements&&!customElements.get('afterlight-clock'))customElements.define('afterlight-clock',AfterlightClock);
