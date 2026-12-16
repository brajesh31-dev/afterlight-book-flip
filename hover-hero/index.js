const reduce = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
const make = (tag, cls, text) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text) el.textContent = text;
  return el;
};
const safe = (value, image = false) => {
  try {
    const url = new URL(value, document.baseURI);
    if (['https:', 'http:'].includes(url.protocol) || (image && url.protocol === 'blob:')) return url.href;
  } catch { /* Ignore invalid URLs. */ }
  return '';
};

export class AfterlightHero extends (globalThis.HTMLElement ?? class {}) {
  #projects = [];
  #opening = '';
  #active = -1;
  #timer;
  #observer;
  #inside = false;
  #manual = false;
  #mobile = false;
  #nav;
  #scroll;
  #image;
  #buttons = [];
  #layers = [];
  #abort;

  constructor() {
    super();
    this.attachShadow({mode: 'open'});
  }
  set projects(items) {
    if (!Array.isArray(items)) throw new TypeError('projects must be an array');
    this.#projects = items.filter(x => x && typeof x.title === 'string' && typeof x.image === 'string')
      .map(x => ({title:x.title, image:x.image, year:String(x.year ?? ''), category:String(x.category ?? ''), href:x.href}));
    if (this.isConnected) this.#render();
  }
  get projects() { return this.#projects.map(p => ({...p})); }
  set opening(value) { this.#opening = String(value ?? ''); if (this.isConnected) this.#render(); }
  get opening() { return this.#opening; }
  get activeIndex() { return this.#active; }
  connectedCallback() { this.#render(); }
  disconnectedCallback() { this.#clear(); }
  #clear() {
    clearTimeout(this.#timer);
    this.#observer?.disconnect();
    this.#abort?.abort();
  }
  #render() {
    this.#clear();
    this.#abort = new AbortController();
    this.#active = -1;
    this.#inside = false;
    this.#manual = false;
    this.#mobile = false;
    const opts = {signal: this.#abort.signal};
    const css = make('link');
    css.rel = 'stylesheet';
    css.href = new URL('./style.css', import.meta.url);
    const stage = make('section','stage');
    stage.setAttribute('aria-label','Selected projects');
    this.#image = make('div','images');
    this.#image.setAttribute('aria-hidden','true');
    const assets = [this.#opening, ...this.#projects.map(p => p.image)];
    this.#layers = assets.map((src, i) => {
      const img = make('img', i ? 'layer' : 'layer active');
      img.alt = '';
      img.decoding = 'async';
      const url = src && safe(src, true);
      if (url) img.src = url;
      return img;
    });
    this.#image.append(...this.#layers);
    this.#nav = make('nav','titles');
    this.#nav.setAttribute('aria-label','Select a project');
    this.#scroll = make('div','scroll');
    this.#scroll.tabIndex = 0;
    this.#scroll.setAttribute('aria-label','Swipe or scroll through selected projects');
    const labels = (el, p) => {
      el.append(make('span','name',p.title), make('span','meta',[p.year,p.category].filter(Boolean).join(' · ')));
    };
    if (this.#opening) {
      const intro = make('div','slide opening');
      intro.dataset.index = '-1';
      intro.append(make('span','meta','Selected work'),make('strong','name','Field Studies'));
      this.#scroll.append(intro);
    }
    this.#buttons = this.#projects.map((p,i) => {
      const url = p.href && safe(p.href);
      const el = make(url ? 'a' : 'button','project');
      if (url) el.href = url;
      else el.type = 'button';
      labels(el,p);
      const choose = source => { this.#takeover(); this.#show(i,source); };
      el.addEventListener('pointerenter',e => { if (e.pointerType !== 'touch') choose('pointer'); },opts);
      el.addEventListener('focus',() => choose('keyboard'),opts);
      el.addEventListener('click',() => choose('activate'),opts);
      this.#nav.append(el);
      const slide = make('div','slide');
      slide.dataset.index = String(i);
      const copy = make(url ? 'a' : 'div','slide-copy');
      if (url) copy.href = url;
      labels(copy,p);
      slide.append(copy);
      this.#scroll.append(slide);
      return el;
    });
    this.#nav.addEventListener('pointerleave',() => {
      if (!this.#nav.contains(this.shadowRoot.activeElement)) this.#show(-1,'pointer');
    },opts);
    this.#nav.addEventListener('focusout',e => {
      if (!this.#nav.contains(e.relatedTarget)) this.#show(-1,'keyboard');
    },opts);
    this.#nav.addEventListener('keydown',e => {
      let next = this.#active;
      if (e.key === 'Escape') { this.#show(-1,'keyboard'); return; }
      if (e.key === 'ArrowDown') next++;
      else if (e.key === 'ArrowUp') next--;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = this.#buttons.length - 1;
      else return;
      e.preventDefault();
      this.#buttons[Math.max(0,Math.min(next,this.#buttons.length-1))]?.focus();
    },opts);
    this.#scroll.addEventListener('scroll',() => {
      if (!this.#mobile) return;
      const slot = Math.round(this.#scroll.scrollTop / (this.#scroll.clientHeight || 1));
      this.#show(slot - Number(Boolean(this.#opening)),'scroll');
    },opts);
    for (const type of ['pointerdown','wheel','keydown']) stage.addEventListener(type,() => this.#takeover(),{...opts,passive:true});
    stage.append(this.#image,make('div','shade'),this.#nav,this.#scroll);
    this.shadowRoot.replaceChildren(css,stage);
    const media = matchMedia('(max-width: 620px)');
    const layout = () => {
      this.#mobile = media.matches;
      this.#show(-1,'layout');
      this.#scroll.scrollTop = 0;
      this.#schedule();
    };
    media.addEventListener('change',layout,opts);
    reduce?.addEventListener('change',() => this.#schedule(),opts);
    layout();
    this.#observer = new IntersectionObserver(entries => {
      this.#inside = entries[0].isIntersecting;
      this.#schedule();
    },{threshold:.25});
    this.#observer.observe(this);
  }
  #show(i, source) {
    if (i < -1 || i >= this.#projects.length) return;
    const previous = this.#active;
    this.#active = i;
    const layer = i < 0 && !this.#opening && this.#projects.length ? 1 : i+1;
    this.#layers.forEach((img,n) => img.classList.toggle('active',layer === n));
    this.#nav.classList.toggle('engaged',i >= 0);
    this.#buttons.forEach((el,n) => {
      el.classList.toggle('current',n === i);
      if (n === i) el.setAttribute('aria-current','true');
      else el.removeAttribute('aria-current');
    });
    if (previous !== i) this.dispatchEvent(new CustomEvent('herochange',{bubbles:true,composed:true,detail:{index:i,source,project:this.projects[i] ?? null}}));
  }
  #takeover() { this.#manual = true; clearTimeout(this.#timer); }
  #schedule() {
    clearTimeout(this.#timer);
    if (!this.hasAttribute('autoplay') || !this.#inside || this.#manual || reduce?.matches || !this.#projects.length) return;
    this.#timer = setTimeout(() => {
      const next = this.#active + 1 < this.#projects.length ? this.#active + 1 : (this.#opening || !this.#mobile ? -1 : 0);
      if (this.#mobile) this.#scroll.scrollTo({top:Math.max(0,next + Number(Boolean(this.#opening))) * this.#scroll.clientHeight,behavior:'smooth'});
      this.#show(next,'autoplay');
      this.#schedule();
    },this.#active < 0 ? 1650 : 2150);
  }
}
if (globalThis.customElements && !customElements.get('afterlight-hero')) customElements.define('afterlight-hero',AfterlightHero);
