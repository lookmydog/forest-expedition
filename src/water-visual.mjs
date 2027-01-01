import {WATER_KINDS} from './water-spirit.mjs';
export const WATER_MOTION='water-player-motion',WATER_FX='water-player-fx',WATER_CELL=176,WATER_FX_CELL=192;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),cel=(n,t)=>Math.min(n-1,Math.floor(clamp(t,0,1)*n));
export function waterPose(p,track,quiet=false,time=0){
 const q=p.pose,i=WATER_KINDS.indexOf(q?.kind);
 if(p.hp<=0)return {key:WATER_MOTION,frame:56+7,size:96};
 if(p.hurtTime>0)return {key:WATER_MOTION,frame:50+cel(6,1-p.hurtTime/.2),size:96};
 if(p.dodge)return {key:WATER_MOTION,frame:28+cel(10,p.dodge.elapsed/p.dodge.duration),size:96};
 if(i>=0){const elapsed=q.duration-q.left,phase=elapsed<(q.windup||.18)?cel(10,elapsed/(q.windup||.18)):10+cel(18,(elapsed-(q.windup||.18))/(q.duration-(q.windup||.18)));return {key:WATER_MOTION,frame:88+i*28+(quiet?12:phase),size:96};}
 if(p.basicCharge)return {key:WATER_MOTION,frame:64+(p.basicCharge.elapsed>=2?12:0)+cel(12,(p.basicCharge.elapsed%1)),size:96};
 if(q?.kind==='waterBasic'||q?.kind==='waterCharge')return {key:WATER_MOTION,frame:38+cel(12,1-q.left/q.duration),size:96};
 return {key:WATER_MOTION,frame:track?.moving?12+(quiet?0:Math.floor((track.distance||0)/7)%16):quiet?0:Math.floor(time*9)%12,size:96};
}
export function waterInk(f,now=0){
 let i=WATER_KINDS.indexOf(f.kind),x=f.x,y=f.y,r=f.radius||0;
 if(f.type==='waterOrb'||f.kind==='waterOrbVisual'){const tier=f.chargeTier||0,angle=f.angle||0,size=tier===2?58:tier===1?44:36;return {key:'water-player-orbs',frame:tier,x:x-Math.cos(angle)*(tier===2?0:7),y:y-12-Math.sin(angle)*(tier===2?0:7),w:size,h:size,angle,alpha:1};}
 if(f.kind==='waterCurrent')return {key:'water-player-orbs',frame:3,x,y,w:r*1.94,h:r*1.4,angle:0,alpha:.75};
 if(f.kind==='waterCurrent'||f.kind==='waterChargeImpact'||f.kind==='waterConduct'||f.kind==='waterFreeze'||f.kind==='waterSpring'||f.kind==='waterShieldHit')i=f.kind==='waterShieldHit'?3:f.kind==='waterSpring'?5:1;
 if(i<0||!r)return null;
 const progress=clamp(1-f.ttl/(f.visualDuration||f.ttl||1),0,1),t=f.field?(now*.75)%1:progress,frame=i*12+cel(12,t),alpha=f.field?.68:Math.min(.98,f.ttl*5);
 if(f.shape==='strip')return {frame,x:x+Math.cos(f.angle)*r/2,y:y+Math.sin(f.angle)*r/2,w:r,h:f.halfWidth*2,angle:f.angle,alpha};
 if(f.shape==='sector')return {frame,x:x+Math.cos(f.angle)*r*.55,y:y+Math.sin(f.angle)*r*.55,w:r*.56,h:r*.56,angle:f.angle-Math.PI/2,alpha};
 return {frame,x,y:y-(i===3?35:i===2?r*.45:i===7?r*.25:0),w:i===3?100:r*1.94,h:i===2?r*2.5:i===7?r*2.2:i===3?106:r*1.94,angle:0,alpha};
}
