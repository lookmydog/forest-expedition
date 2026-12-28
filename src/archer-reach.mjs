import {moveOnFloor} from './dungeon.mjs';
// Archer presentation shares the same nominal combat geometry, not sprite sizes.
// Collision assists for giant enemies remain in the engine; previews are nominal.
export const ARCHER_REACH=Object.freeze({rainAim:430,projectile:460,snipeWidth:35,wind:425,windTalent:15,windWidth:42,briarTalent:8});
export const windGeometry=(talent=0,mods={})=>({range:ARCHER_REACH.wind+ARCHER_REACH.windTalent*talent+(mods.reach||0),halfWidth:ARCHER_REACH.windWidth+(mods.width||0)});
export const briarRadius=(r,talent=0)=>r+ARCHER_REACH.briarTalent*talent;
export function rainLanding(p,point,blocked=()=>false){
 const dx=point.x-p.x,dy=point.y-p.y,len=Math.hypot(dx,dy),n=Math.max(1,Math.ceil(len/8));let x=p.x,y=p.y;
 for(let i=1;i<=n;i++){const nx=p.x+dx*i/n,ny=p.y+dy*i/n;if(blocked(nx,ny,3))break;x=nx;y=ny;}return {x,y};
}
const circle=(x,y,radius)=>({shape:'circle',x,y,radius});
export function archerProjectileRange(p,angle,range,blocked=()=>false){const n=Math.max(1,Math.ceil(range/4));let l=0;for(let i=1;i<=n;i++){const d=range*i/n,x=p.x+Math.cos(angle)*d,y=p.y+Math.sin(angle)*d;if(x<38||x>922||y<38||y>602||blocked(x,y,4))break;l=d;}return l;}
export function archerBackPoint(p,angle,d,walls=[]){const q={x:p.x,y:p.y};moveOnFloor(q,-Math.cos(angle)*d,-Math.sin(angle)*d,walls,14);return q;}
export function archerAimGeometry(p,rt,point,{resolved,valid=true,windTalent=0,briarTalent=0,backTalent=0,arrowCount=3,five=false,blocked=()=>false,backPoint}={}){
 if(!rt?.base||p?.job!=='archer'||!point||!valid)return [];
 const kind=rt.base.kind,m=rt.m||{},dx=point.x-p.x,dy=point.y-p.y,d=Math.hypot(dx,dy),angle=d?Math.atan2(dy,dx):p.facing||0;
 const ray=(range,halfWidth,ang=angle,role='damage')=>({shape:'strip',x:p.x,y:p.y,range:role==='projectile'?archerProjectileRange(p,ang,range,blocked):range,halfWidth,angle:ang,role});
 if(kind==='eagleFocus')return [];
 if(kind==='trap')return [circle(p.x,p.y,rt.r)];
 if(kind==='rain'){const dist=Math.min(d,ARCHER_REACH.rainAim),q=rainLanding(p,{x:p.x+Math.cos(angle)*dist,y:p.y+Math.sin(angle)*dist},blocked);return [circle(q.x,q.y,rt.r)];}
 if(kind==='thornVolley'&&resolved)return [circle(resolved.x,resolved.y,briarRadius(rt.r,briarTalent))];
 if(kind==='snipe')return [ray(rt.r,ARCHER_REACH.snipeWidth)];
 if(kind==='windPierce'){const v=windGeometry(windTalent,m);return [ray(v.range,v.halfWidth)];}
 if(kind==='triple')return Array.from({length:arrowCount},(_,j)=>ray(ARCHER_REACH.projectile,0,angle+(j-(arrowCount-1)/2)*(five?.035:.018),'projectile'));
 if(kind==='backshot'){const q=backPoint?.(angle,100+(m.back||0)+backTalent)||{x:p.x-Math.cos(angle)*(100+(m.back||0)+backTalent),y:p.y-Math.sin(angle)*(100+(m.back||0)+backTalent)};return [ray(ARCHER_REACH.projectile,0,angle,'projectile'),{shape:'move',x:p.x,y:p.y,toX:q.x,toY:q.y}];}
 return [];
}
export function archerImpactGeometry(f,job){
 if(job!=='archer'||!(f.radius>0))return null;
 if(f.kind==='rain'&&f.impact||f.kind==='trap'&&f.impact||f.kind==='thornVolley')return circle(f.x,f.y,f.radius);
 return null;
}
const linked=new Set(['archerStar','archerChase','archerBriar']);
export function archerPaintLayout(f,job){
 if(job!=='archer')return null;
 const z=archerImpactGeometry(f,job);
 if(z){const bound=f.kind==='rain'?.487:f.kind==='trap'?.461:.49;return {x:z.x,y:z.y,width:z.radius/bound,height:z.radius/bound,angle:0,area:true};}
 if(f.kind==='snipe'||f.kind==='windPierce'){
  const a=f.facing||0,hit=Number.isFinite(f.toX)&&Number.isFinite(f.toY),dx=hit?f.toX-f.x:Math.cos(a)*(f.pathRange||f.radius),dy=hit?f.toY-f.y:Math.sin(a)*(f.pathRange||f.radius),range=Math.hypot(dx,dy),ang=range?Math.atan2(dy,dx):a;
  // The painted streak's full length follows the actual endpoint. The narrow
  // snipe visual is a single arrow, not an area hit.
  return {x:f.x+dx/2,y:f.y+dy/2,width:Math.max(1,range)/.96,height:f.kind==='snipe'?(f.starLinked?72:64):(f.halfWidth||42)*2/.96,angle:ang,area:false};
 }
 if(f.kind==='archerStar')return {x:f.x,y:f.y,width:112,height:112,angle:0,area:false};
 if(linked.has(f.kind))return {x:f.x-(f.kind==='archerChase'?20:0),y:f.y-(f.kind==='archerBriar'?7:0),width:76,height:76,angle:0,area:false};
 if(f.kind==='arrowLaunch'&&f.skillKind==='backshot')return {x:f.x+Math.cos(f.facing||0)*16,y:f.y+Math.sin(f.facing||0)*16,width:38,height:17,angle:f.facing||0,area:false};
 if(f.kind==='eagleFocus')return {x:f.x,y:f.y,width:82,height:82,angle:0,area:false};
 return null;
}
export function archerOutline(z){
 if(z.shape!=='strip')return [];
 const c=Math.cos(z.angle),s=Math.sin(z.angle),w=z.halfWidth;
 return [{x:z.x-s*w,y:z.y+c*w},{x:z.x+c*z.range-s*w,y:z.y+s*z.range+c*w},{x:z.x+c*z.range+s*w,y:z.y+s*z.range-c*w},{x:z.x+s*w,y:z.y-c*w}];
}
