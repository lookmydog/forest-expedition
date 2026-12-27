import {moonShape,moonContains,moonOutline,moonEscape} from './moon-knight.mjs';
// Authoritative boss geometry shared by warning, damage, pets and dodges.
// Legacy circles/annuli retain their exact strict-outer, inclusive-inner rules.
export function attackContains(point,z,padding=0){
 if(moonShape(z))return moonContains(point,z,padding);
 const x=point.x-z.x,y=point.y-z.y,d=Math.hypot(x,y);
 if(z.shape==='sector'){
  const along=x*Math.cos(z.angle)+y*Math.sin(z.angle),side=-x*Math.sin(z.angle)+y*Math.cos(z.angle);
  return d<z.radius+padding&&along>=-padding&&Math.abs(side)<=Math.max(0,along)*Math.tan(z.halfAngle)+padding;
 }
 if(z.shape==='strip'){
  const along=x*Math.cos(z.angle)+y*Math.sin(z.angle),side=-x*Math.sin(z.angle)+y*Math.cos(z.angle);
  return along>=-padding&&along<z.radius+padding&&Math.abs(side)<z.halfWidth+padding;
 }
 return d<z.radius+padding&&d>=(z.inner||0);
}
export function attackZones(q){
 if(!q)return [];
 const {x,y,radius,inner,shape,angle,halfAngle,halfWidth,shift}=q;
 const first={x,y,radius,inner,...(shape?{shape,angle,...(moonShape(q)?{shift}:(shape==='sector'||shape==='wardenCage')?{halfAngle}:{halfWidth})}:{})};
 return [first,...(q.extra||[])];
}
export function attackOutline(z,steps=28){
 if(moonShape(z))return moonOutline(z);
 const p=(along,side)=>({x:z.x+along*Math.cos(z.angle)-side*Math.sin(z.angle),y:z.y+along*Math.sin(z.angle)+side*Math.cos(z.angle)});
 if(z.shape==='strip')return [p(0,-z.halfWidth),p(z.radius,-z.halfWidth),p(z.radius,z.halfWidth),p(0,z.halfWidth)];
 if(z.shape==='sector')return [{x:z.x,y:z.y},...Array.from({length:steps+1},(_,i)=>{const a=-z.halfAngle+i/steps*z.halfAngle*2;return p(z.radius*Math.cos(a),z.radius*Math.sin(a));})];
 return [];
}
// Benchmark bots can sidestep a strip/cone rather than run down its center.
// This is not used to move the player or to choose a hit.
export function attackExit(point,z){
 if(moonShape(z))return moonEscape(point,z);
 if(z.shape==='wardenCage')return {x:Math.cos(z.angle),y:Math.sin(z.angle)};
 if(z.shape==='strip'||z.shape==='sector'){
  const dx=point.x-z.x,dy=point.y-z.y,c=Math.cos(z.angle),s=Math.sin(z.angle),side=-dx*s+dy*c,sign=side<0?-1:1;
  return {x:-s*sign,y:c*sign};
 }
 return {x:point.x-z.x,y:point.y-z.y};
}
