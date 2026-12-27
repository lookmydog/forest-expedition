// Visual-only world object dimensions, relative to the V3 hero's ~110 visible
// world-unit height. No gameplay position, trigger, collision or map change.
export const PROP_DISPLAY=Object.freeze({chest:76,royalChest:96,spring:88,altar:104,hunter:96,ward:96,flame:96,merchant:136,book:116,tablet:128,console:110,seal:84,supply:86});
export const propWidth=kind=>PROP_DISPLAY[kind]||96;
export const gateHeight=(radius,y,sealed=false)=>Math.max(48,Math.min(sealed?151:140,Math.max(119,radius*2.8),Math.max(48,(y+6)/.91)));
export const rectOverlap=(a,b,gap=0)=>a.x<b.x+b.w+gap&&a.x+a.w+gap>b.x&&a.y<b.y+b.h+gap&&a.y+a.h+gap>b.y;
// Actual opaque-pixel extents (alpha > 40) in the existing images, normalized.
// Sprite display bounds are otherwise used conservatively.
const extents={
 'painted-chest':[2/256,2/231,254/256,229/231],'royal-chest':[1/256,1/235,255/256,234/235],
 'blessing-altar':[21/256,6/256,234/256,238/256],'blessing-spring':[32/256,23/254,218/256,233/254],
 'blessing-ward':[33/256,10/256,220/256,242/256],'blessing-flame':[32/255,7/256,212/255,242/256],
 'blessing-hunter':[38/252,4/256,220/252,241/256],
 'merchant-npc':[81/320,13/320,239/320,273/320],'rune-book':[10/320,56/320,310/320,276/320],
 'rune-tablet':[10/320,104/320,310/320,276/320],'rune-console':[1/180,1/180,178/180,179/180],
 'painted-gate':[1/257,1/360,256/257,359/360],'seal-gate-locked':[8/272,8/368,264/272,360/368],'seal-gate-open':[8/272,8/368,264/272,360/368],
};
const cells=[[4,5,156,156],[4,4,155,156],[4,20,156,156],[17,4,143,156],[4,6,156,156],[4,8,156,156],[4,5,156,156],[6,4,154,156],[8,4,152,156]];
export function propRect(s,scale=1){
 const ext=extents[s.key]||(s.key==='discovery-props'?cells[Number(s.frame)]?.map(x=>x/160):null)||[0,0,1,1];
 const w=s.w*scale,h=s.h*scale,x=s.x-w*s.ox,y=s.y-h*s.oy;
 return {x:x+w*ext[0],y:y+h*ext[1],w:w*(ext[2]-ext[0]),h:h*(ext[3]-ext[1])};
}
// Rare close props keep their exact visual feet/interaction anchors. Reduce
// the art only as much as needed; no moving targets or collisions.
export function resolvePropScales(props){
 const scales=props.map(()=>1);
 for(let pass=0;pass<3;pass++)for(let i=0;i<props.length;i++)for(let j=i+1;j<props.length;j++){
  if(!rectOverlap(propRect(props[i],scales[i]),propRect(props[j],scales[j]),3))continue;
  if(props[i].fixed&&props[j].fixed)continue;
  let low=.50,high=1;const at=f=>rectOverlap(propRect(props[i],scales[i]*(props[i].fixed?1:f)),propRect(props[j],scales[j]*(props[j].fixed?1:f)),3);
  if(!at(low)){for(let k=0;k<9;k++){const mid=(low+high)/2;if(at(mid))high=mid;else low=mid;}}
  const factor=low;if(!props[i].fixed)scales[i]=Math.max(.50,scales[i]*factor);if(!props[j].fixed)scales[j]=Math.max(.50,scales[j]*factor);
 }
 return scales;
}
// Anchor names to the actual visible lower edge, not a legacy position
// above the sprite. Keep the name and any secondary line in the same column.
export function anchorLabelsBelow(labels,props,matchY=24,fallback=8){
 const groups=new Map();
 for(const [i,l] of labels.entries()){
  const key=l.x+','+l.y;
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push({...l,index:i});
 }
 const result=labels.map(()=>null);
 for(const group of groups.values()){
  group.sort((a,b)=>(b.priority||0)-(a.priority||0)||a.index-b.index);
  const first=group[0],matches=props.filter(p=>Math.abs(p.anchor.x-first.x)<=1&&Math.abs(p.anchor.y-first.y)<=matchY);
  const bottom=matches.length?Math.max(...matches.map(p=>p.y+p.h)):first.y+fallback;
  let top=Math.ceil(bottom+4);
  for(const l of group){result[l.index]={...l,y:top+l.h/2};top+=l.h+4;}
 }
 return result;
}
// Coordinates are CSS pixels relative to the canvas. Keep the preferred
// position exactly when free. When blocked, search only obstacle boundaries
// and screen edges for the smallest safe translation, not a large grid jump.
export function placeObjectLabels(labels,obstacles,width,height){
 const entries=labels.map((l,i)=>({...l,index:i})).sort((a,b)=>(b.priority||0)-(a.priority||0)||a.index-b.index);
 const accepted=[],result=labels.map(()=>null),pad=4,gap=4;
 for(const l of entries){
  if(l.x< -12||l.x>width+12||l.y< -85||l.y>height+85||l.w>width-pad*2||l.h>height-pad*2)continue;
  const limit=l.priority>=5?Math.max(126,Math.min(320,width*.85)):l.priority>=2?80:44;
  const cx=v=>Math.max(pad,Math.min(width-pad-l.w,Math.round(v)));
  const cy=v=>Math.max(pad,Math.min(height-pad-l.h,Math.round(v)));
  const dx=l.x-l.w/2,dy=l.y-l.h/2;
  const direct={x:cx(dx),y:cy(dy),w:l.w,h:l.h};
  const near=[...obstacles,...accepted].filter(o=>rectOverlap({x:dx-limit,y:dy-limit,w:l.w+2*limit,h:l.h+2*limit},o,gap));
  const free=r=>!near.some(o=>rectOverlap(r,o,gap));
  const d=r=>Math.hypot(r.x-dx,r.y-dy);
  if(d(direct)<=limit+1&&free(direct)){accepted.push(direct);result[l.index]=direct;continue;}
  const xs=new Set([direct.x]),ys=new Set([direct.y]);
  for(const o of near){
   xs.add(cx(Math.floor(o.x-gap-l.w)));xs.add(cx(Math.ceil(o.x+o.w+gap)));
   ys.add(cy(Math.floor(o.y-gap-l.h)));ys.add(cy(Math.ceil(o.y+o.h+gap)));
  }
  let best=null,bestD=Infinity;
  for(const x of xs)for(const y of ys){
   const r={x,y,w:l.w,h:l.h},distance=d(r);
   if(distance>limit+1||distance>=bestD||!free(r))continue;
   best=r;bestD=distance;
  }
  if(best){accepted.push(best);result[l.index]=best;}
 }
 return result;
}
