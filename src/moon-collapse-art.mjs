// Visual-only geometry. Sample the same two circles as the damage engine;
// decorative stone plates never intrude into the complementary refuge.
import {moonContains} from './moon-knight.mjs';
const cap=(n)=>Math.max(0,Math.min(1,n));
export function moonCollapseCenter(z){
 const toward=z.shape==='moonLens'?z.shift*.5:-z.radius*.70;
 return {x:z.x+Math.cos(z.angle)*toward,y:z.y+Math.sin(z.angle)*toward};
}
function randomize(seed){let n=seed|0;return ()=>{n=(Math.imul(n,1664525)+1013904223)|0;return (n>>>0)/4294967296;};}
const polar=(p,a,r)=>({x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r});
const cache=new Map();
export function moonCollapseMesh(z,cheap=false){
 const key=[z.x,z.y,z.radius,z.shift,z.angle,z.shape,+cheap].join(':');
 if(cache.has(key))return cache.get(key);
 const rng=randomize(21471+Math.round(z.angle*1000)+Math.round(z.x*17+z.y*29));
 const inside=p=>moonContains(p,z,-4),plates=[],shards=[],cracks=[];
 const step=z.radius/(cheap?5.5:8),r=z.radius,center=moonCollapseCenter(z);
 for(let row=-Math.ceil(r/step);row<=Math.ceil(r/step);row++)for(let col=-Math.ceil(r/step);col<=Math.ceil(r/step);col++){
  const p={x:z.x+(col+(row%2)*.5)*step+(rng()-.5)*step*.45,y:z.y+row*step*.84+(rng()-.5)*step*.36};
  if(!inside(p))continue;
  const rot=rng()*Math.PI*2,pts=Array.from({length:6},(_,i)=>polar(p,rot+i*Math.PI/3,step*(.34+rng()*.22)));
  if(pts.every(inside))plates.push({p,pts,shade:rng(),delay:rng()*.18});
  if(rng()<(cheap?.18:.26)){
   const size=7+rng()*13,angle=Math.atan2(p.y-center.y,p.x-center.x)+(-.5+rng())*.5;
   shards.push({p,size,angle,rot,delay:rng()*.23,flight:12+rng()*36,height:20+rng()*55});
  }
 }
 // Branches crack outward from the moon impact, or from the arc's outer rim.
 const count=cheap?15:27;
 for(let i=0;i<count;i++){
  const a=z.angle+i/count*Math.PI*2+(rng()-.5)*.16;
  const start=z.shape==='moonLens'?center:polar(z,z.angle+Math.PI+(i/(count-1)-.5)*3.25,r*.87);
  if(!inside(start))continue;
  const points=[start];let p=start;
  for(let j=0;j<8;j++){
   const next=polar(p,a+(rng()-.5)*.85,step*(.56+rng()*.44));
   if(!inside(next))break;points.push(next);p=next;
  }
  if(points.length>1)cracks.push(points);
 }
 const value={plates,shards,cracks,center};cache.set(key,value);
 if(cache.size>24)cache.delete(cache.keys().next().value);
 return value;
}
// Arc follows the outside of the actual crescent, from tip to tip.
export function moonCollapseRim(z,progress=1,steps=44){
 const theta=Math.acos(z.shift/(2*z.radius)),span=Math.PI*2-2*theta;
 const end=cap(progress);
 const n=Math.max(2,Math.ceil(steps*end));
 return Array.from({length:n+1},(_,i)=>polar(z,z.angle+theta+span*end*i/n,z.radius-4));
}
export function moonMeteorPose(z,progress){
 const p=cap(progress),center=moonCollapseCenter(z),width=z.radius*(1.07+.13*p),height=width*4/3;
 return {x:center.x,y:center.y-height*.44-z.radius*.75*(1-p)**2,width,height};
}
export function moonCollapseBladePath(z,progress,steps=32){
 const theta=Math.acos(z.shift/(2*z.radius))+.15,span=Math.PI*2-2*theta;
 const end=cap(progress),r=z.radius-29;
 return Array.from({length:steps+1},(_,i)=>polar(z,z.angle+theta+span*end*i/steps,r));
}
