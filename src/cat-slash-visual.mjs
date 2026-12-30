import {rangedFxKey,smoothCelBase} from './ranged-smooth-vfx.mjs';
// Presentation only: hit geometry and consumed marks come from the engine.
// A twin slash's second stroke is a visual beat, not another damage event.
export const CAT_SLASH_KINDS=['moonTwin','moonReap'];
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
const key=(prefix,i)=>prefix+'ABCD'[i];
export function catSlashVisual(f,job,progress,reduced=false){
 if(job!=='cat'||!CAT_SLASH_KINDS.includes(f?.kind)||!(f.radius>0&&f.halfWidth>0))return null;
 const p=clamp(progress,0,1),elapsed=p*(f.visualDuration||.64),twin=f.kind==='moonTwin',a=f.facing||0;
 const frame=reduced?(twin?1:0):elapsed<.12?0:elapsed<.28?1:elapsed<.46?2:3;
 const fade=reduced?.87:Math.min(1,(1-p)*3.4);
 const strike={art:key(twin?'catTwinInk':'catReapInk',frame),x:f.x+Math.cos(a)*f.radius/2,y:f.y+Math.sin(a)*f.radius/2,width:f.radius,height:f.halfWidth*2,angle:a,opacity:fade,role:'strike',twin,frame};
 const layers=[strike];
 const ci=reduced?1:Math.min(3,Math.floor(p*4));
 if(twin)for(const hit of (f.moonContacts||[]).slice(0,2)){
  if(!Number.isFinite(hit.x)||!Number.isFinite(hit.y))continue;
  layers.push({art:key('catTwinMark',ci),x:hit.x,y:hit.y+4,width:46,height:46,angle:0,opacity:fade*.86,role:'mark'});
 }
 // No burst on a whiff or an unmarked target. One consumed-mark victim only.
 if(!twin&&!f.miss&&f.moonConsumed>0&&Number.isFinite(f.hitX)&&Number.isFinite(f.hitY)){
  const n=clamp(f.moonConsumed,1,5),size=44+8*n;
  layers.push({art:key('catReapBreak',ci),x:f.hitX,y:f.hitY+3,width:size,height:size,angle:0,opacity:fade,role:'break',marks:n});
 }
 return layers;
}

// A small curved, bounded last-resort stroke, not a range rectangle or a dot.
export function catSlashFallback(l){
 const c=Math.cos(l.angle),s=Math.sin(l.angle),point=(x,y)=>({x:l.x+c*x*l.width-s*y*l.height,y:l.y+s*x*l.width+c*y*l.height});
 if(l.role==='strike'){
  const curve=sign=>[[-.45,.35*sign],[-.22,.29*sign],[.03,.03*sign],[.26,-.28*sign],[.46,-.36*sign]].map(([x,y])=>point(x,y));
  const strokes=[{points:curve(1),width:l.twin?4:6,color:l.twin?0xdaf5ff:0xe9d4ff,alpha:l.frame>1?.62:1}];
  if(l.twin&&l.frame>0)strokes.push({points:curve(-1),width:4,color:0xb2d9ff,alpha:1});
  return strokes;
 }
 if(l.role==='mark')return [{points:Array.from({length:9},(_,i)=>{const a=(.2+i*.78)*Math.PI/1.5;return point(Math.cos(a)*.32,Math.sin(a)*.32)}),color:0xe7e1ff,width:2,alpha:.9}];
 return Array.from({length:Math.min(7,l.marks+2)},(_,i)=>{const a=i*2*Math.PI/Math.min(7,l.marks+2);return {points:[point(Math.cos(a)*.16,Math.sin(a)*.16),point(Math.cos(a)*.43,Math.sin(a)*.43)],width:2.4,color:i%2?0xeccfff:0xffe6ad,alpha:.95}});
}

// Keep the authored 0.12/0.28/0.46 second strike transitions. Interpolate
// within each beat only, not by showing the second cut ahead of its time.
export function catSlashSmoothArt(layer,f,progress,reduced=false){
 const p=clamp(progress,0,1),base=smoothCelBase(layer.art);
 if(layer.role!=='strike')return rangedFxKey('cat',base,p,reduced)||layer.art;
 const duration=f.visualDuration||.64,t=p*duration,bounds=[0,.12,.28,.46,Math.max(.461,duration)],i=layer.frame;
 const within=clamp((t-bounds[i])/Math.max(.001,bounds[i+1]-bounds[i]),0,.9999);
 return rangedFxKey('cat',base,(i+within)/4,reduced)||layer.art;
}
