export const WIDTH=1000;
export const HEIGHT=600;
export const TOOLS=['pen','eraser','line','rectangle','circle'];
const bound=(number,maximum)=>Math.max(0,Math.min(maximum,number));
const num=n=>Math.round(n*100)/100;
export function sanitize(input){
  if(!Array.isArray(input))return [];
  return input.slice(0,300).flatMap(s=>{
    if(!s||!TOOLS.includes(s.tool)||!Array.isArray(s.points))return [];
    const points=s.points.slice(0,1000).filter(p=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1]))
      .map(([x,y])=>[num(bound(x,WIDTH)),num(bound(y,HEIGHT))]);
    if(!points.length)return [];
    return [{tool:s.tool,color:/^#[0-9a-f]{6}$/i.test(s.color)?s.color:'#171717',width:Math.max(1,Math.min(50,Number(s.width)||4)),points}];
  });
}
function shape(s){
  const [x,y]=s.points[0], [u,v]=s.points.at(-1);
  if(s.tool==='rectangle')return `M${x},${y}H${u}V${v}H${x}Z`;
  if(s.tool==='circle'){
    const r=num(Math.hypot(u-x,v-y));
    return r>0?`M${num(x-r)},${y} a${r},${r} 0 1 1 ${num(2*r)},0 a${r},${r} 0 1 1 ${num(-2*r)},0`:`M${x},${y}h.01`;
  }
  if(s.tool==='line')return `M${x},${y}L${u},${v}`;
  if(s.points.length===1)return `M${x},${y}h.01`;
  return `M${x},${y}L`+s.points.slice(1).map(p=>p.join(',')).join(' ');
}
export function paint(ctx,strokes){
  ctx.clearRect(0,0,WIDTH,HEIGHT);
  ctx.lineCap='round';ctx.lineJoin='round';
  for(const s of strokes){
    ctx.globalCompositeOperation=s.tool==='eraser'?'destination-out':'source-over';
    ctx.strokeStyle=s.tool==='eraser'?'#000':s.color;
    ctx.lineWidth=s.width;
    ctx.stroke(new Path2D(shape(s)));
  }
  ctx.globalCompositeOperation='source-over';
}
export function svg(strokes,transparent=false){
  let body='', defs='';
  sanitize(strokes).forEach((s,i)=>{
    const p=`<path d="${shape(s)}" fill="none" stroke="${s.tool==='eraser'?'#000':s.color}" stroke-width="${s.width}" stroke-linecap="round" stroke-linejoin="round"/>`;
    if(s.tool==='eraser'){
      defs+=`<mask id="erase-${i}" maskUnits="userSpaceOnUse" x="0" y="0" width="${WIDTH}" height="${HEIGHT}"><path d="M0 0h${WIDTH}v${HEIGHT}H0z" fill="white"/>${p}</mask>`;
      body=`<g mask="url(#erase-${i})">${body}</g>`;
    }else body+=p;
  });
  const background=transparent?'':`<path d="M0 0h${WIDTH}v${HEIGHT}H0z" fill="#f4f4f3"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}"><defs>${defs}</defs>${background}${body}</svg>`;
}
