// Authoritative Stage 6 attack sequence, shared by story, rush and LAN.
export const DRAGON_PATTERNS=Object.freeze(['連環熔火彈','熾焰掃射','熔岩震地衝鋒']);
export const dragonPattern=p=>DRAGON_PATTERNS.includes(p);
export const isVolcanoDragon=(stage,e)=>stage==='volcano'&&e?.kind==='boss'&&!e.secretGuardian&&!e.ritualAnchor;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const circle=(x,y,r)=>({x:clamp(x,40,920),y:clamp(y,40,600),radius:r});
const angry=e=>e.hp<e.maxHp*.5;
const angle=(e,p)=>Math.atan2(p.y-e.y,p.x-e.x);
export const DRAGON_SWEEP_TIME=.8,DRAGON_RING_TIME=.55,DRAGON_OPENING=2.5,DRAGON_JUMP_TIME=.42,DRAGON_LAVA_TIME=3;
export function dragonShot(e,target,shot=1,count=angry(e)?3:2){
 const total=shot===1?1.24:.90;
 return {...circle(target.x,target.y,58),angle:angle(e,target),remaining:total,total,pattern:DRAGON_PATTERNS[0],shot,count,fromX:e.x,fromY:e.y,targetId:target.id};
}
export function dragonTelegraph(e,target,free=(x,y)=>circle(x,y,0)){
 const cycle=angry(e)?[0,1,2,1,2]:[0,1,2],type=cycle[(Math.max(1,e.pattern||1)-1)%cycle.length];
 if(type===0)return dragonShot(e,target);
 if(type===1){const total=angry(e)?1.12:1.32;return {shape:'sector',x:e.x,y:e.y,radius:255,angle:angle(e,target),halfAngle:Math.PI/3,remaining:total,total,pattern:DRAGON_PATTERNS[1],direction:(e.pattern%2?1:-1)};}
 const pos=free(target.x,target.y,26),total=angry(e)?1.18:1.42;
 return {...circle(pos.x,pos.y,angry(e)?205:190),inner:64,fromX:e.x,fromY:e.y,angle:angle(e,target),remaining:total,total,pattern:DRAGON_PATTERNS[2]};
}
export function dragonJump(q){
 const p=clamp(1-q.remaining/DRAGON_JUMP_TIME,0,1),x=q.fromX+(q.x-q.fromX)*p,y=q.fromY+(q.y-q.fromY)*p;
 return {x,y,hop:Math.sin(p*Math.PI)*Math.min(48,Math.max(0,y-110))};
}
export const dragonDamageScale=p=>p===DRAGON_PATTERNS[0]?.50:p===DRAGON_PATTERNS[1]?.72:p===DRAGON_PATTERNS[2]?1.04:1;
export function dragonHazard(q,e){
 const sweep=q.pattern===DRAGON_PATTERNS[1],life=sweep?DRAGON_SWEEP_TIME:DRAGON_RING_TIME;
 return {kind:sweep?'dragonSweep':'dragonRing',pattern:q.pattern,owner:e.id,x:q.x,y:q.y,radius:q.radius,inner:q.inner||0,angle:q.angle,halfAngle:q.halfAngle,direction:q.direction||1,life,ttl:life,age:0,hitIds:[]};
}
export const isDragonHazard=h=>h?.kind==='dragonSweep'||h?.kind==='dragonRing';
export function dragonHazardZone(h,start,end=start){
 const a=clamp(start/h.life,0,1),b=clamp(end/h.life,0,1);
 if(h.kind==='dragonRing'){
  const width=38,reach=h.radius-h.inner;
  return {x:h.x,y:h.y,inner:h.inner+Math.max(0,reach-width)*a,radius:h.inner+width+Math.max(0,reach-width)*b};
 }
 const span=h.halfAngle*2,width=Math.PI/9,travel=span-width,lo=travel*a,hi=travel*b+width;
 const middle=(lo+hi)/2-h.halfAngle;
 return {shape:'sector',x:h.x,y:h.y,radius:h.radius,angle:h.angle+middle*h.direction,halfAngle:(hi-lo)/2};
}
export function applyDragonBurn(p,damage){
 if(!(p.dragonBurn>0))p.dragonBurnTick=1;
 p.dragonBurn=3;p.dragonBurnDamage=Math.max(p.dragonBurnDamage||0,damage);
}
export function tickDragonBurn(p,dt){
 if(!(p.dragonBurn>0)){p.dragonBurnDamage=0;return 0;}
 const active=Math.min(dt,p.dragonBurn);p.dragonBurn=Math.max(0,p.dragonBurn-dt);p.dragonBurnTick=(p.dragonBurnTick??1)-active;
 let damage=0;
 while(p.dragonBurnTick<=1e-8){p.dragonBurnTick+=1;const before=p.hp;p.hp=Math.max(0,p.hp-(p.dragonBurnDamage||0));damage+=before-p.hp;}
 if(p.dragonBurn<=1e-8){p.dragonBurn=0;p.dragonBurnDamage=0;}return damage;
}
