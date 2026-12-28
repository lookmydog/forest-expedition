import {bossCadenceIndex} from './boss-rhythm.mjs';
// Chapter I's Moon Eclipse Knight. Gameplay geometry is also rendered verbatim.
export const MOON_PATTERNS=Object.freeze(['半月斬','迴旋月牙','弦月地伏斬','崩月']);
export const MOON_COLLAPSE_RETURN='崩月・弦月追斬';
export const MOON_HP_MULTIPLIER=2;
export const MOON_SIZE_MULTIPLIER=2;
export const MOON_GROUND_TIME=1;
export const MOON_FAN_WAVE_SPEED_MULTIPLIER=1.5;
export const MOON_FAN_WAVE_LIFE=1.42/MOON_FAN_WAVE_SPEED_MULTIPLIER;
export const MOON_COLLAPSE_RADIUS=270;
export const moonKnight=(stage,e)=>stage==='temple'&&e?.kind==='boss'&&!e.secretGuardian;
// The storyline, ten-king rush, and abyss use the same actual boss kit.
export const isMoonKnight=(g,e)=>moonKnight(g.stage,e);
export const moonKnightScale=(stage,e)=>moonKnight(stage,e)&&e.moonKnightEnhanced?MOON_SIZE_MULTIPLIER:1;
export const moonPattern=p=>MOON_PATTERNS.includes(p)||p===MOON_COLLAPSE_RETURN;
export const moonShape=z=>z?.shape==='moonCrescent'||z?.shape==='moonLens';
export const moonHazard=h=>h?.kind==='moonWave';
// Endgame has its own tuned HP curve. Upgrade the body/kit without applying
// the story HP multiplier a second time to that independent budget.
export const moonKnightHpScale=e=>e.moonKnightEnhanced?(e.moonKnightHpMultiplier??MOON_HP_MULTIPLIER):1;
export function allocateMoonKnight(e,{preserveHp=false}={}){
 if(e.moonKnightEnhanced||!(e.maxHp>0))return;
 const ratio=Math.max(0,Math.min(1,e.hp/e.maxHp));e.moonKnightEnhanced=true;
 e.moonKnightHpMultiplier=preserveHp?1:MOON_HP_MULTIPLIER;
 if(!preserveHp){e.maxHp*=MOON_HP_MULTIPLIER;e.hp=ratio>0?Math.max(1,Math.round(e.maxHp*ratio)):0;}
 // Legacy challenge checkpoints may have an obsolete generic ring windup.
 // Start the new kit cleanly, leave all rewards and HP exactly as saved.
 if(preserveHp&&e.telegraph&&!moonPattern(e.telegraph.pattern)){delete e.telegraph;e.cd=Math.max(.85,e.cd||0);}
}
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const TAU=2*Math.PI;
const polar=(x,y,a,r)=>({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r});
export function moonContains(point,z,pad=0){
 const d=Math.hypot(point.x-z.x,point.y-z.y);
 if(d>=z.radius+pad)return false;
 const inner=polar(z.x,z.y,z.angle,z.shift),id=Math.hypot(point.x-inner.x,point.y-inner.y);
 return z.shape==='moonCrescent'?id>=z.radius-pad:id<z.radius+pad;
}
export function moonOutline(z,steps=56){
 const {x,y,radius:r,angle:a,shift:d}=z,theta=Math.acos(clamp(d/(2*r),0,1)),inner=polar(x,y,a,d);
 const arc=(cx,cy,from,to)=>Array.from({length:steps+1},(_,i)=>polar(cx,cy,a+from+(to-from)*i/steps,r));
 return z.shape==='moonLens'?
  [...arc(x,y,-theta,theta),...arc(inner.x,inner.y,Math.PI-theta,Math.PI+theta)]:
  [...arc(x,y,theta,TAU-theta),...arc(inner.x,inner.y,Math.PI+theta,Math.PI-theta)];
}
// Candidate short escape paths for the existing benchmark controller.
export function moonEscape(point,z){
 for(let dist=8;dist<=z.radius*2+60;dist+=8)for(let i=0;i<24;i++){
  const angle=i*TAU/24,q=polar(point.x,point.y,angle,dist);
  if(q.x<38||q.x>922||q.y<38||q.y>602||moonContains(q,z,6))continue;
  return {x:Math.cos(angle),y:Math.sin(angle)};
 }
 return {x:point.x-z.x,y:point.y-z.y};
}
const randomAngle=(previous=NaN)=>{const start=Math.floor(Math.random()*8)*TAU/8;return start===previous?(start+TAU/4)%TAU:start;};
export function groundCrescent(target,phase=1,previous=NaN){
 const angle=randomAngle(previous),radius=146,center=polar(target.x,target.y,angle,radius*.62);
 return {...center,shape:'moonCrescent',angle,shift:radius*.86,radius,remaining:MOON_GROUND_TIME,total:MOON_GROUND_TIME,pattern:MOON_PATTERNS[2],strike:phase,targetId:target.id||''};
}
export function collapseMoon(target){
 const radius=MOON_COLLAPSE_RADIUS,shift=radius*.65,first=randomAngle(),candidates=Array.from({length:8},(_,i)=>first+i*TAU/8);
 // Prefer a reachable safe-crescent interior even near arena boundaries.
 const angle=candidates.find(a=>{const p=polar(target.x,target.y,a+Math.PI,radius*.7);return p.x>=55&&p.x<=905&&p.y>=55&&p.y<=585;})??first;
 return {x:target.x,y:target.y,shape:'moonLens',angle,shift,radius,remaining:1.45,total:1.45,pattern:MOON_PATTERNS[3],strike:1,targetId:target.id||''};
}
export const collapseReturn=q=>({...q,shape:'moonCrescent',remaining:.95,total:.95,pattern:MOON_COLLAPSE_RETURN,strike:2});
export function moonTelegraph(e,target){
 const index=bossCadenceIndex('temple',e,4),angle=Math.atan2(target.y-e.y,target.x-e.x);
 if(index===2)return groundCrescent(target);
 if(index===3)return collapseMoon(target);
 return {x:e.x,y:e.y,shape:'sector',angle,halfAngle:index===0?Math.PI/3:Math.PI/4,radius:index===0?410:350,remaining:index===0?1.05:1.10,pattern:MOON_PATTERNS[index]};
}
// Three staggered waves weave through the fan in a Z formation. The return
// pair launches simultaneously, curves outward then returns to its origin.
export function moonWaves(e,q){
 const spin=q.pattern===MOON_PATTERNS[1],n=spin?2:3;
 return Array.from({length:n},(_,i)=>{
  const h={kind:'moonWave',owner:e.id,pattern:q.pattern,originX:e.x,originY:e.y,baseAngle:q.angle,index:i,delay:spin?0:i*.19,age:0,life:spin?2.25:MOON_FAN_WAVE_LIFE,radius:spin?49:55,hitIds:[]};
  return {...h,...moonWaveZone(h,0),ttl:h.life+h.delay};
 });
}
export function moonWaveZone(h,age){
 const t=clamp(age/h.life,0,1),spin=h.pattern===MOON_PATTERNS[1],sign=h.index===0?-1:1;
 let pos,angle;
 if(spin){
  const reach=315*Math.sin(Math.PI*t),side=sign*66*Math.sin(Math.PI*t);
  const front=polar(h.originX,h.originY,h.baseAngle,reach+38);
  pos=polar(front.x,front.y,h.baseAngle+Math.PI/2,side);angle=h.baseAngle+Math.PI+sign*age*4.1;
 }else{
  const a=h.baseAngle+[-.48,.48,0][h.index]+Math.sin(t*TAU)*.15*(h.index===1?-1:1);
  pos=polar(h.originX,h.originY,a,55+t*355);angle=a+Math.PI;
 }
 return {...pos,shape:'moonCrescent',angle,radius:h.radius,shift:h.radius*.88};
}
export const moonDamageScale=p=>p===MOON_PATTERNS[0]?.65:p===MOON_PATTERNS[1]?.63:p===MOON_PATTERNS[2]?.70:p===MOON_PATTERNS[3]?1: p===MOON_COLLAPSE_RETURN?.86:1;
