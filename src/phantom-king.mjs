import {bossCadenceIndex} from './boss-rhythm.mjs';
// Stage 7 authoritative boss attacks. Independent of presentation, game modes
// and network snapshot frequency.
export const KING_PATTERNS=Object.freeze(['幽影裂空斬','幻影敕令','王權瞬獄斬']);
export const KING_CHARGE='幽靈穿刺',KING_OPENING=2,KING_WAVE_SPEED=560,KING_GHOST_SPEED=570;
export const kingPattern=p=>KING_PATTERNS.includes(p)||p===KING_CHARGE;
export const isPhantomKing=(stage,e)=>stage==='castle'&&e?.kind==='boss'&&!e.secretGuardian&&!e.ritualAnchor;
export const kingHidden=e=>e?.kind==='boss'&&e.telegraph?.pattern===KING_PATTERNS[2];
export const kingGhost=e=>e?.hp>0&&!e.ritualAnchor&&!e.objectiveKind&&!e.foxCharm&&['mirror','haunted','phantom'].includes(e.kind);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
export function kingRayLength(e,a,limit=520){
 const dx=Math.cos(a),dy=Math.sin(a);
 return Math.max(0,Math.min(limit,Math.abs(dx)<1e-8?Infinity:((dx>0?922:38)-e.x)/dx,Math.abs(dy)<1e-8?Infinity:((dy>0?602:38)-e.y)/dy));
}
export const kingStrip=(x,y,a,length,halfWidth)=>({shape:'strip',x,y,angle:a,radius:length,halfWidth});
export function kingCross(target,strike=1,a=0,free=(x,y)=>({x,y})){
 const pos=free(clamp(target.x,68,892),clamp(target.y,112,568),26),cx=pos.x,cy=pos.y;
 const len=400,width=30,base=a+Math.PI/4+(strike===2?Math.PI/6:0);
 const line=theta=>kingStrip(cx-Math.cos(theta)*len/2,cy-Math.sin(theta)*len/2,theta,len,width);
 const total=strike===1?1.26:1.04;
 return {...line(base),extra:[line(base+Math.PI/2),...(strike===2?[{x:cx,y:cy,radius:100}]:[])],centerX:cx,centerY:cy,baseAngle:a,strike,remaining:total,total,pattern:KING_PATTERNS[2],targetId:target.id};
}
export function kingTelegraph(e,target,free){
 const n=bossCadenceIndex('castle',e,3),a=angle(e,target);
 if(n===0){
  const zones=[0,-.48,.48].map(offset=>kingStrip(e.x,e.y,a+offset,kingRayLength(e,a+offset),23));
  return {...zones[0],extra:zones.slice(1),remaining:1.28,total:1.28,pattern:KING_PATTERNS[0]};
 }
 if(n===1)return {x:e.x,y:e.y,radius:78,remaining:1.30,total:1.30,pattern:KING_PATTERNS[1],targetX:target.x,targetY:target.y,targetId:target.id};
 return {...kingCross(target,1,a,free),fromX:e.x,fromY:e.y};
}
export function kingWaves(e,zones){
 return zones.filter(z=>z.radius>0).map((z,i)=>({...z,kind:'kingWave',owner:e.id,pattern:KING_PATTERNS[0],originX:z.x,originY:z.y,length:z.radius,life:z.radius/KING_WAVE_SPEED,ttl:z.radius/KING_WAVE_SPEED,age:0,hitIds:[],lane:i}));
}
export function kingWavePosition(h,t){const d=clamp(t*KING_WAVE_SPEED,0,h.length);return {x:h.originX+Math.cos(h.angle)*d,y:h.originY+Math.sin(h.angle)*d};}
export function kingWaveZone(h,start,end){
 const d=Math.max(0,start*KING_WAVE_SPEED-16),to=Math.min(h.length,end*KING_WAVE_SPEED+16);
 return kingStrip(h.originX+Math.cos(h.angle)*d,h.originY+Math.sin(h.angle)*d,h.angle,to-d,h.halfWidth);
}
export function kingOrderGhosts(e,enemies,target,free){
 let ghosts=enemies.filter(kingGhost);
 if(!ghosts.length){
  ghosts=[-1,1].map((sign,i)=>{const p=free(e.x+sign*110,e.y+70,16),hp=Math.max(24,Math.round(e.maxHp*.045));return {id:e.id+'-escort-'+e.pattern+'-'+i,kind:i?'haunted':'mirror',...p,hp,maxHp:hp,summoned:true,kingOwner:e.id,cd:999,slow:0,armor:0,frozen:0,pattern:0,walk:0};});
  enemies.push(...ghosts);
 }
 for(const ghost of ghosts){
  const a=angle(ghost,target),length=kingRayLength(ghost,a,Math.max(90,Math.hypot(ghost.x-target.x,ghost.y-target.y)+105));
  ghost.kingOrder={owner:e.id,x:ghost.x,y:ghost.y,angle:a,length,halfWidth:26};
  ghost.telegraph={...kingStrip(ghost.x,ghost.y,a,length,26),pattern:KING_CHARGE,total:e.telegraph.total,remaining:e.telegraph.remaining};ghost.walk=0;delete ghost.leap;delete ghost.recoil;
 }
 return ghosts;
}
export function kingBeginCharge(ghost){
 const q=ghost.kingOrder;if(!q)return;
 ghost.kingCharge={...q,travelled:0,nextMist:30,hitIds:[]};delete ghost.kingOrder;delete ghost.telegraph;
}
export const kingFog=(x,y,owner)=>({kind:'kingFog',x,y,radius:28,ttl:1.8,owner});
export const kingDamageScale=p=>p===KING_PATTERNS[0]?.72:p===KING_CHARGE?.78:p===KING_PATTERNS[2]?.78:1;
export function kingDescent(q){const p=clamp(1-q.remaining/.32,0,1);return {height:(1-p)*65,alpha:p};}
