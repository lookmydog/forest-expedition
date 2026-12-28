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
// Start the same painted moon at the beginning of the 1.45-second warning.
// It travels continuously into the existing impact pose; opacity only is cosmetic.
export function moonCollapseWindup(progress){
 const p=cap(progress);
 return {progress:p,alpha:.26+.62*cap(p/.65),boltAlpha:(.26+.62*cap(p/.65))*.82*cap(p*2.2),pulse:1+.018*Math.sin(p*42)*Math.sin(Math.PI*p)};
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

// Pure display choreography using the original attack clock. Ground reveals
// are intersections with the authoritative footprint, not additional attacks.
export function meteorImpactMotion(progress){
 const p=cap(progress),spread=cap(p/.49),pulse2=cap((p-.42)/.58);
 return {
  fracture:cap(.13+.94*(1-(1-spread)**2)),
  firstWave:{size:.14+1.07*spread,alpha:cap((1-spread)*1.65)},
  secondWave:{size:.12+1.05*pulse2,alpha:p<.42?0:.73*(1-pulse2)},
  smoke:cap((p-.04)*1.19),
  moonAlpha:1-cap((p-.43)/.34),
  moonPulse:1+.047*Math.sin(p*48)*Math.sin(p*Math.PI),
  burst:Math.sin(Math.PI*cap((p-.44)/.56)),
 };
}
// Clip a convex lens by an expanding regular disk. This is display geometry
// only, and is identical for solo and snapshot-driven multiplayer rendering.
export function moonLensReveal(z,progress,steps=48){
 const c=moonCollapseCenter(z),radius=z.radius*Math.min(1.12,Math.max(0,progress)*1.12);
 if(radius<1)return [];
 let pts=moonOutlineForLens(z,steps);
 const q=Array.from({length:steps},(_,i)=>polar(c,2*Math.PI*i/steps,radius));
 for(let i=0;i<q.length&&pts.length;i++){
  const a=q[i],b=q[(i+1)%q.length],side=p=>(b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x),next=[];
  for(let j=0;j<pts.length;j++){
   const x=pts[j],y=pts[(j+1)%pts.length],u=side(x),v=side(y);
   if(u>=-1e-7)next.push(x);
   if((u>=0)!==(v>=0)){const t=u/(u-v);next.push({x:x.x+(y.x-x.x)*t,y:x.y+(y.y-x.y)*t});}
  }pts=next;
 }return pts;
}
function moonOutlineForLens(z,steps){
 const theta=Math.acos(z.shift/(2*z.radius)),inner=polar(z,z.angle,z.shift);
 const arc=(c,lo,hi)=>Array.from({length:steps+1},(_,i)=>polar(c,z.angle+lo+(hi-lo)*i/steps,z.radius));
 return [...arc(z,-theta,theta),...arc(inner,Math.PI-theta,Math.PI+theta)];
}
// A swept crescent reveal: each radial line begins at the actual inner circle
// and ends on the outer circle. No interpolated corner crosses the safe lens.
export function moonCrescentReveal(z,progress,steps=64){
 const theta=Math.acos(z.shift/(2*z.radius)),span=(2*Math.PI-2*theta)*cap(progress);
 const n=Math.max(2,Math.ceil(steps*cap(progress))),outer=[],inner=[];
 for(let i=0;i<=n;i++){
  const a=theta+span*i/n,d=z.shift*Math.cos(a)+Math.sqrt(z.radius*z.radius-z.shift*z.shift*Math.sin(a)**2);
  outer.push(polar(z,z.angle+a,z.radius));inner.push(polar(z,z.angle+a,d));
 }
 return [...outer,...inner.reverse()];
}
export function moonLightning(z,progress,cheap=false,impact=false){
 const p=cap(progress),c=moonCollapseCenter(z),rng=randomize(8451+Math.floor(p*19)*941+Math.round(z.angle*1000)),paths=[];
 const moon=moonMeteorPose(z,impact?1:p),anchor={x:moon.x,y:moon.y+moon.height*.23};
 for(let i=0;i<(cheap?3:5);i++){
  const sign=i%2?1:-1,end={x:anchor.x+sign*z.radius*(.38+rng()*.45),y:anchor.y-z.radius*(.42+rng()*.38)};
  const pts=Array.from({length:7},(_,j)=>{
   const t=j/6;return {x:anchor.x+(end.x-anchor.x)*t+(j>0&&j<6?(rng()-.5)*z.radius*.14:0),y:anchor.y+(end.y-anchor.y)*t+(j>0&&j<6?(rng()-.5)*z.radius*.12:0)};
  });paths.push(pts);
  const at=pts[3],tip={x:at.x+sign*z.radius*(.12+rng()*.18),y:at.y-z.radius*.14};
  paths.push([at,{x:(at.x+tip.x)/2+(rng()-.5)*12,y:(at.y+tip.y)/2},tip]);
 }return {paths,anchor,center:c};
}
export function moonDust(z,progress,cheap=false){
 const p=cap(progress),c=moonCollapseCenter(z),rng=randomize(4181+Math.round(z.angle*930)),out=[];
 for(let i=0;i<(cheap?7:13);i++){
  const a=i/(cheap?7:13)*Math.PI*2+rng()*.22,d=z.radius*(.12+p*(.67+rng()*.14));
  const q=polar(c,a,d);if(!moonContains(q,z,-8))continue;
  out.push({...q,size:z.radius*(.20+.22*p+rng()*.09),rotation:a+2*p,alpha:Math.sin(Math.PI*p)*(.47+rng()*.23)});
 }return out;
}
