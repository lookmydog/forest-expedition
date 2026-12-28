// Stage 14: radial root fissures, bounded mobile nature spirits, gravity collapse.
export const ROOT_PATTERNS=Object.freeze(['地脈絞殺','孢子喚靈','樹心坍縮']);
export const ROOT_SPORE='孢子靈彈',ROOT_OPENING=2,ROOT_PULL=1.5,ROOT_FISSURE_GROW=.58,ROOT_FISSURE_TURN=Math.PI/3,ROOT_FISSURE_SWEEP=1.0;
export const isAncientRoot=(stage,e)=>stage==='roots'&&e?.kind==='boss'&&!e.secretGuardian&&!e.ritualAnchor;
export const rootPattern=p=>ROOT_PATTERNS.includes(p)||p===ROOT_SPORE;
export const rootDamageScale=p=>({[ROOT_PATTERNS[0]]:.72,[ROOT_PATTERNS[2]]:.73,[ROOT_SPORE]:.34}[p]??1);
export const rootHazard=h=>['rootFissure','rootWave','rootSpore'].includes(h.kind);
export const rootCasting=h=>h.kind==='rootFissure'||h.kind==='rootWave';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function rootTelegraph(e,target,hard,free,enemies,rng=Math.random){
 const i=(Math.max(1,e.pattern||1)-1)%3,a=Math.atan2(target.y-e.y,target.x-e.x);
 if(i===0){
  // Four 43-degree wedges, equally spaced, with readable gaps.
  const sectors=Array.from({length:4},(_,j)=>({x:e.x,y:e.y,radius:270,shape:'sector',angle:a+j*Math.PI/2,halfAngle:Math.PI*.12}));
  return {...sectors[0],extra:sectors.slice(1),sectors,rotation:ROOT_FISSURE_TURN*(rng()<.5?1:-1),pattern:ROOT_PATTERNS[0],remaining:1.12,total:1.12};
 }
 if(i===1){
  const live=enemies.filter(s=>s.rootOwner===e.id&&s.hp>0),count=(hard||e.phase2?3:2)-live.length,spots=[];
  for(let j=0;j<8&&spots.length<count;j++){
   const theta=a+Math.PI/2+j*Math.PI/4,p=free(clamp(e.x+Math.cos(theta)*250,65,895),clamp(e.y+Math.sin(theta)*250,65,575),16);
   if(Math.hypot(p.x-e.x,p.y-e.y)<110||Math.hypot(p.x-target.x,p.y-target.y)<78||[...live,...spots].some(s=>Math.hypot(s.x-p.x,s.y-p.y)<76))continue;
   spots.push({...p,radius:33,support:!live.some(s=>s.rootSupport)&&!spots.some(s=>s.support)});
  }
  return {x:e.x,y:e.y,radius:95,spots,pattern:ROOT_PATTERNS[1],remaining:1.15,total:1.15};
 }
 return {x:e.x,y:e.y,radius:340,pattern:ROOT_PATTERNS[2],remaining:ROOT_PULL,total:ROOT_PULL};
}
export function rootSpirits(e,q){
 return q.spots.map((s,i)=>{const hp=Math.max(24,Math.min(88,Math.round(e.maxHp*.019)));return {id:e.id+'-nature-'+e.pattern+'-'+i,kind:'seed_wisp',rootOwner:e.id,rootSupport:s.support,summoned:true,x:s.x,y:s.y,hp,maxHp:hp,cd:1.15+i*.3,slow:0,armor:0,frozen:0,pattern:0,walk:0,plantAge:0,rootHealCd:2.5,rootHealBudget:Math.max(1,Math.round(e.maxHp*.012))};});
}
export function rootBegin(e,q){
 const fissure=q.pattern===ROOT_PATTERNS[0],rotation=fissure?(q.rotation||0):0,life=fissure&&rotation?ROOT_FISSURE_GROW+ROOT_FISSURE_SWEEP:.58;
 return {...q,rotation,kind:fissure?'rootFissure':'rootWave',owner:e.id,age:0,life,ttl:life,hitIds:[]};
}
// Positive angles rotate clockwise on the game's y-down coordinate plane.
// Old in-flight checkpoints without rotation finish their original attack.
export function rootFissurePose(h,age){
 const grow=h.rotation?ROOT_FISSURE_GROW:h.life;
 const r=h.radius*clamp(age/grow,0,1);
 const progress=clamp((age-grow)/Math.max(.001,h.life-grow),0,1);
 const turn=progress===0?0:(h.rotation||0)*progress;
 return {radius:r,turn};
}
export function rootZones(h,lo,hi){
 if(h.kind==='rootFissure'){
  const a=rootFissurePose(h,lo),b=rootFissurePose(h,hi),sweep=b.turn-a.turn;
  return h.sectors.map(s=>({...s,radius:b.radius,angle:s.angle+(a.turn+b.turn)/2,halfAngle:s.halfAngle+Math.abs(sweep)/2}));
 }
 const r=h.radius*clamp(hi/h.life,0,1);
 return [{x:h.x,y:h.y,radius:r,inner:h.radius*clamp(lo/h.life,0,1)}];
}
export function rootSpore(e,target){const angle=Math.atan2(target.y-e.y,target.x-e.x);return {kind:'rootSpore',owner:e.id,bossOwner:e.rootOwner,x:e.x,y:e.y,angle,dx:Math.cos(angle),dy:Math.sin(angle),radius:11,ttl:1.45,hitIds:[],pattern:ROOT_SPORE};}
export function rootPull(p,e,dt,move){
 const d=Math.hypot(p.x-e.x,p.y-e.y);if(d>340||d<42)return 0;
 const amount=Math.min(d-42,(p.kind?120:155)*dt);move(p,(e.x-p.x)/d*amount,(e.y-p.y)/d*amount);return amount;
}
