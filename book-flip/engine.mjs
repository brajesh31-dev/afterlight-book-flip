export const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
export function spreadCount(count,single=false){
 return count>0 ? single?count:Math.floor(count/2)+1 : 0;
}
export function spreadAt(index,count,single=false){
 if(!count)return {left:null,right:null};
 const i=clamp(Math.trunc(index)||0,0,spreadCount(count,single)-1);
 if(single)return {left:null,right:i};
 if(i===0)return {left:null,right:0};
 return {left:2*i-1,right:2*i<count?2*i:null};
}
export function pagelabel(pair,total){
 const pages=[pair.left,pair.right].filter(x=>Number.isInteger(x)).map(x=>x+1);
 return pages.length?pages.join('–')+' / '+total:'0 / 0';
}
export function turnFaces(from,to,direction,count,single=false){
 const a=spreadAt(from,count,single),b=spreadAt(to,count,single);
 return single?{left:null,right:b.right,front:a.right,back:b.right}
 :direction>0?{left:a.left,right:b.right,front:a.right,back:b.left}
 :{left:b.left,right:a.right,front:a.left,back:b.right};
}
export function stripPose(progress,width,direction=1,segments=18){
 const p=clamp(progress,0,1), step=width/segments, fold=Math.sin(Math.PI*p);
 let x=0,z=0;const pose=[];
 for(let i=0;i<segments;i++){
  const u=(i+.5)/segments;
  const a=Math.PI*p+(u-.35)*fold*(.88+.23*Math.sin(Math.PI*p));
  pose.push({x:x*direction,z,theta:-a*direction*180/Math.PI,shade:clamp(Math.abs(Math.sin(a))*(.06+.25*u)+fold*.06,0,.45)});
  x+=step*Math.cos(a);z+=step*Math.sin(a);
 }
 return pose;
}
export function commitsDrag(progress,velocity){
 return progress>=.44||(progress>=.14&&velocity>.45);
}
