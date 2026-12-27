// Stage 11: real sweep sectors, staggered pollen impacts and fixed turret adds.
export const BLOOM_PATTERNS=Object.freeze(['腐藤狂掃','蝕心花雨','森羅凋零綻放']);
export const BLOOM_SEED='腐化種彈',BLOOM_POLLEN='劇毒花粉',BLOOM_OPENING=2;
export const isBloomBoss=(stage,e)=>stage==='bloom'&&e?.kind==='boss'&&!e.secretGuardian&&!e.ritualAnchor;
export const bloomPattern=p=>BLOOM_PATTERNS.includes(p)||p===BLOOM_SEED||p===BLOOM_POLLEN;
export const bloomDamageScale=p=>({[BLOOM_PATTERNS[0]]:.75,[BLOOM_PATTERNS[1]]:.17,[BLOOM_PATTERNS[2]]:.52,[BLOOM_SEED]:.13,[BLOOM_POLLEN]:.04}[p]??1);
export const bloomHazard=h=>['bloomSweep','bloomRain','bloomPool','bloomWave','bloomSeed'].includes(h.kind);
export const bloomCasting=h=>['bloomSweep','bloomRain','bloomWave'].includes(h.kind);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function bloomTelegraph(e,target,free=(x,y)=>({x,y})){
 const i=(Math.max(1,e.pattern||1)-1)%3,a=Math.atan2(target.y-e.y,target.x-e.x);
 if(i===0)return {x:e.x,y:e.y,radius:230,shape:'sector',angle:a,halfAngle:Math.PI*5/12,pattern:BLOOM_PATTERNS[0],remaining:1.2,total:1.2};
 if(i===1){const count=e.phase2?7:6,spots=Array.from({length:count},(_,j)=>{const theta=a+j*2.39996,r=j===0?0:j%2?110:178;return {...free(clamp(target.x+Math.cos(theta)*r,50,910),clamp(target.y+Math.sin(theta)*r,50,590),12),radius:44,delay:Math.floor(j/2)*.24};});return {...spots[0],extra:spots.slice(1),spots,pattern:BLOOM_PATTERNS[1],remaining:1.12,total:1.12};}
 return {x:e.x,y:e.y,radius:260,pattern:BLOOM_PATTERNS[2],remaining:1.8,total:1.8};
}
export function bloomBegin(e,q){
 const common={owner:e.id,age:0,hitIds:[],pattern:q.pattern};
 if(q.pattern===BLOOM_PATTERNS[0])return [{...q,...common,kind:'bloomSweep',life:.48,ttl:.48}];
 if(q.pattern===BLOOM_PATTERNS[1])return q.spots.map(s=>({...s,...common,hitIds:[],kind:'bloomRain',life:.50+s.delay,ttl:.50+s.delay}));
 return [{...q,...common,kind:'bloomWave',life:.70,ttl:.70}];
}
export function bloomSweepZone(h,start,end){
 const a=h.angle-h.halfAngle,lo=a+2*h.halfAngle*clamp(start/h.life,0,1),hi=a+2*h.halfAngle*clamp(end/h.life,0,1);
 return {shape:'sector',x:h.x,y:h.y,radius:h.radius,angle:(lo+hi)/2,halfAngle:(hi-lo)/2};
}
export function bloomWaveZone(h,start,end){return {x:h.x,y:h.y,inner:h.radius*clamp(start/h.life,0,1),radius:h.radius*clamp(end/h.life,0,1)};}
export function bloomChildren(e,enemies,hard,free){
 const max=hard||e.phase2?3:2,live=enemies.filter(s=>s.bloomOwner===e.id&&s.hp>0),result=[];
 const base=e.facing||0,offsets=[-Math.PI/2,Math.PI/2,Math.PI,Math.PI/3,-Math.PI/3,0];
 for(let j=0;j<6&&live.length+result.length<max;j++){
  const a=base+offsets[j],p=free(clamp(e.x+Math.cos(a)*190,48,912),clamp(e.y+Math.sin(a)*190,48,592),16);
  if(Math.hypot(p.x-e.x,p.y-e.y)<90||[...live,...result].some(s=>Math.hypot(s.x-p.x,s.y-p.y)<65))continue;
  const hp=Math.max(25,Math.round(e.maxHp*.022));result.push({id:e.id+'-sapling-'+e.pattern+'-'+j,kind:'thornling',bloomOwner:e.id,summoned:true,...p,hp,maxHp:hp,cd:.75+result.length*.24,slow:0,armor:0,frozen:0,pattern:0,walk:0,plantAge:0});
 }
 return result;
}
export function bloomSeed(e,target){const angle=Math.atan2(target.y-e.y,target.x-e.x);return {kind:'bloomSeed',owner:e.id,bossOwner:e.bloomOwner,x:e.x,y:e.y,angle,dx:Math.cos(angle),dy:Math.sin(angle),ttl:1.55,radius:11,hitIds:[],pattern:BLOOM_SEED};}
