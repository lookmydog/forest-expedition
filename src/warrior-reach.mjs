// Warrior presentation geometry. The same constants determine the existing
// hit tests; nothing here changes damage, target caps, or enemy hit assistance.
export const WARRIOR_REACH=Object.freeze({basicBack:8,basicHalfWidth:70,rendHalfWidth:65,bashHalfWidth:58,riposteHalfWidth:65,breakOffset:85,aimCap:140,chargeMax:150,pierceHalfWidth:45,pierceBack:15,pierceFront:18,counterBonus:22,guardNova:138});
const W=WARRIOR_REACH;
export const warriorCircle=(x,y,radius,role='damage')=>({shape:'circle',x,y,radius,role});
export const warriorStrip=(x,y,angle,radius,halfWidth,back=0,role='damage')=>({shape:'strip',x,y,angle,radius,halfWidth,back,role});
export const warriorMelee=(x,y,angle,radius)=>({shape:'melee',x,y,angle,radius,halfWidth:W.basicHalfWidth,back:W.basicBack,role:'damage'});
export const warriorChargeDistance=(dist,extra=0)=>Math.min(W.chargeMax+extra,dist+extra);
export function warriorImpactGeometry(f,job){
 if(job!=='warrior'||!(f.radius>0))return null;
 const {x,y,radius:r,kind}=f,a=f.facing||0;
 if(kind==='slash'||kind==='attack'){
  // Talent's secondary slash is a hit on one actual target, not another sweep.
  if(f.text==='劍氣風暴')return null;
  return f.legacyLine?warriorStrip(x,y,a,r,65):warriorMelee(x,y,a,r);
 }
 if(kind==='warriorRend')return warriorStrip(x,y,a,r,f.halfWidth??W.rendHalfWidth);
 if(kind==='warriorBash')return warriorStrip(x,y,a,r,W.bashHalfWidth);
 if(kind==='warriorRiposte')return warriorStrip(x,y,a,r,W.riposteHalfWidth);
 if(kind==='warriorPierce')return warriorStrip(x,y,a,r,W.pierceHalfWidth,W.pierceBack);
 if(['spin','charge','break','warriorCounter'].includes(kind))return warriorCircle(x,y,r);
 if(kind==='warriorRally')return warriorCircle(x,y,r,'field');
 if(kind==='guard'&&(f.rangeEffect==='burst'||f.text==='聖盾震波'))return warriorCircle(x,y,r);
 if(kind==='warriorTaunt')return warriorCircle(x,y,r,'field');
 return null;
}
export function warriorBounds(z){
 if(z.shape==='circle')return {left:-z.radius,right:z.radius,top:-z.radius,bottom:z.radius};
 return {left:-(z.back||0),right:z.radius,top:-z.halfWidth,bottom:z.halfWidth};
}
export function warriorContains(z,x,y){
 const dx=x-z.x,dy=y-z.y;
 if(z.shape==='circle')return Math.hypot(dx,dy)<=z.radius;
 const c=Math.cos(z.angle),s=Math.sin(z.angle),a=dx*c+dy*s,b=-dx*s+dy*c;
 return a>=-(z.back||0)-1e-7&&a<=z.radius+1e-7&&Math.abs(b)<=z.halfWidth+1e-7&&(z.shape!=='melee'||Math.hypot(dx,dy)<=z.radius+1e-7);
}
// Area boundaries do not pretend to override walls, target count, or special
// enemy colliders. Melee is a disk clipped by the original forward/side tests.
export function warriorOutline(z,steps=48){
 const c=Math.cos(z.angle||0),s=Math.sin(z.angle||0),p=(a,b)=>({x:z.x+c*a-s*b,y:z.y+s*a+c*b});
 if(z.shape==='circle')return Array.from({length:steps},(_,i)=>{const a=i/steps*2*Math.PI;return p(Math.cos(a)*z.radius,Math.sin(a)*z.radius)});
 if(z.shape==='strip')return [p(-z.back,-z.halfWidth),p(z.radius,-z.halfWidth),p(z.radius,z.halfWidth),p(-z.back,z.halfWidth)];
 const w=Math.min(z.radius,z.halfWidth),back=Math.min(z.back,z.radius),b=Math.min(w,Math.sqrt(Math.max(0,z.radius*z.radius-back*back))),ang=Math.asin(w/z.radius);
 return [p(-back,-b),...Array.from({length:steps/2+1},(_,i)=>{const a=-ang+2*ang*i/(steps/2);return p(z.radius*Math.cos(a),z.radius*Math.sin(a))}),p(-back,b)];
}
// Drag aim uses the same runtime radius (including gear/evolutions), direction,
// center and charge distance as the cast itself. Walls shorten the preview.
export function warriorAimGeometry(p,rt,point,{chargeTalent=0,rallyTalent=0,counter=false,party=false,tauntRadius=260,blocked=()=>false,visible=()=>true}={}){
 if(!rt?.base||p?.job!=='warrior'||!point)return [];
 const {kind}=rt.base,r=rt.r,m=rt.m||{},dx=point.x-p.x,dy=point.y-p.y,d=Math.hypot(dx,dy),a=d?Math.atan2(dy,dx):p.facing||0,c=Math.cos(a),s=Math.sin(a),dist=Math.min(d,W.aimCap),{x,y}=p;
 if(kind==='charge'){
  const travel=warriorChargeDistance(dist,(m.charge||0)+chargeTalent),n=Math.max(1,Math.ceil(travel/3));let end=0;
  for(let i=1;i<=n;i++){const v=travel*i/n,nx=x+c*v,ny=y+s*v;if(nx<38||nx>(p.arenaWidth||960)-38||ny<38||ny>602||blocked(nx,ny,14))break;end=v;}
  return [...(m.pierce&&end>0?[warriorStrip(x,y,a,end+W.pierceFront,W.pierceHalfWidth,W.pierceBack)]:[]),warriorCircle(x+c*end,y+s*end,r)];
 }
 if(kind==='break'){const end=Math.min(W.breakOffset,dist),cx=x+c*end,cy=y+s*end;return visible(x,y,cx,cy)?[warriorCircle(cx,cy,r)]:[];}
 if(kind==='spin')return [warriorCircle(x,y,r)];
 if(kind==='warriorRend')return [warriorStrip(x,y,a,r,W.rendHalfWidth+(m.width||0))];
 if(kind==='warriorBash')return [warriorStrip(x,y,a,r,W.bashHalfWidth)];
 if(kind==='warriorRiposte')return [counter?warriorCircle(x,y,r+W.counterBonus):warriorStrip(x,y,a,r,W.riposteHalfWidth)];
 if(kind==='warriorRally')return [warriorCircle(x,y,r+rallyTalent,'field')];
 if(kind==='guard')return [...(m.burst?[warriorCircle(x,y,r)]:[]),...(party?[warriorCircle(x,y,tauntRadius,'field')]:[])];
 return [];
}
// Alpha-envelope bounds measured on the shipped watercolor cells, including
// faint brush edges. Scale artwork inside the hit footprint; an ink contour
// remains at the exact boundary throughout the brief impact.
const stripBounds={warriorRend:[-.483,.463,-.483,.456],warriorBash:[-.497,.497,-.470,.456],warriorRiposte:[-.400,.463,-.428,.477]};
const circleSize={spin:1/.480,charge:1/.467,break:1/.655,warriorCounter:1/.493,warriorRally:1/.485,guard:1/.493};
export function warriorPaintLayout(f,job){
 const z=warriorImpactGeometry(f,job);if(!z)return null;
 if(z.shape==='melee'||['warriorPierce','warriorTaunt'].includes(f.kind))return null;
 if(z.shape==='strip'){
  const b=stripBounds[f.kind];if(!b)return null;
  const width=z.radius/(b[1]-b[0]),height=2*z.halfWidth/(b[3]-b[2]),along=-b[0]*width,side=-(b[2]+b[3])*height/2,c=Math.cos(z.angle),s=Math.sin(z.angle);
  return {x:z.x+c*along-s*side,y:z.y+s*along+c*side,width,height,angle:z.angle,art:null};
 }
 const scale=circleSize[f.kind]||2;
 return {x:z.x,y:z.y,width:z.radius*scale,height:z.radius*scale,angle:f.kind==='break'||f.kind==='charge'?f.facing||0:0,art:f.kind==='guard'?'warriorCounterA':null};
}
