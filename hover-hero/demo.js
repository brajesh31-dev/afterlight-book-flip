import './index.js';
const art = name => new URL(`./demo-art/${name}.webp`, import.meta.url).href;
const works = [
  ['Sand Study','2026','Photography','sand'],
  ['Last Light','2026','Identity','sunset'],
  ['Tidal Line','2026','Digital Design','coast'],
  ['Underwood','2026','Web Design','forest'],
];
for (const hero of document.querySelectorAll('afterlight-hero')) {
  hero.opening = art('opening');
  hero.projects = works.map(([title,year,category,file])=>({title,year,category,image:art(file)}));
}
document.querySelector('[data-copy-hero]')?.addEventListener('click', async e => {
  const status=document.querySelector('#hero-copy-status');
  const url=new URL('./../packages/afterlight-hover-hero-1.0.0.tgz',import.meta.url);
  const command='npm i '+url.href;
  try {
    await navigator.clipboard.writeText(command);
    status.textContent='Install command copied.';
  } catch {
    status.textContent=command;
  }
});
