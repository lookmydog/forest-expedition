import {bossCadenceIndex} from './boss-rhythm.mjs';
// Stage 10: authoritative attack geometry and bounded multi-hit cadence.
import {kingStrip,kingRayLength} from './phantom-king.mjs';
export const STAR_PATTERNS=Object.freeze(['星軌射線','行星引力場','群星共振','星墜審判']);
export const STAR_METEOR='星墜流星',STAR_SATELLITE='行星撞擊',STAR_BURST='群星爆裂',STAR_OPENING=2;
export const isStarCrown=(s,e)=>s==='astral'&&e?.kind==='boss'&&!e.secretGuardian&&!e.ritualAnchor;
export const starPattern=p=>STAR_PATTERNS.includes(p)||[STAR_METEOR,STAR_SATELLITE,STAR_BURST].includes(p);
export const starDamageScale=p=>({[STAR_PATTERNS[0]]:.48,[STAR_SATELLITE]:.65,[STAR_PATTERNS[2]]:.30,[STAR_BURST]:.55,[STAR_METEOR]:.48,[STAR_PATTERNS[3]]:1.12}[p]??1);
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
export const starHazard=h=>['starRay','starGravity','starLinks','starMeteor'].includes(h.kind);
export function starRays(h,age=0){return Array.from({length:4},(_,i)=>{const a=h.angle+age*.48+i*Math.PI/2;const start={x:h.x+Math.cos(a)*24,y:h.y+Math.sin(a)*24};return kingStrip(start.x,start.y,a,kingRayLength(start,a,1100),17);});}
export function starSatellites(h,age=h.age||0){return Array.from({length:4},(_,i)=>{const a=h.angle+age*1.9+i*TAU/4,r=i%2?137:103;return {x:h.x+Math.cos(a)*r,y:h.y+Math.sin(a)*r,radius:18,angle:a};});}
export function starLinks(e,stars){const z=[];const edge=(a,b)=>{const len=Math.hypot(a.x-b.x,a.y-b.y);if(len>1)z.push(kingStrip(a.x,a.y,angle(a,b),len,12));};for(const s of stars)edge(e,s);if(stars.length>=2)for(let i=0;i<stars.length-(stars.length===2?1:0);i++)edge(stars[i],stars[(i+1)%stars.length]);return z;}
export const liveStars=(e,enemies)=>enemies.filter(s=>s.hp>0&&s.kind==='astrolabe'&&(!s.starOwner||s.starOwner===e.id));
export function starOrder(e,enemies,free){let stars=liveStars(e,enemies);if(!stars.length){stars=[-1,1].map((sgn,i)=>{let pos=free(e.x+sgn*145,e.y+65,16),hp=Math.max(24,Math.round(e.maxHp*.045));return {id:e.id+'-star-'+e.pattern+'-'+i,kind:'astrolabe',...pos,hp,maxHp:hp,summoned:true,starOwner:e.id,cd:999,slow:0,armor:0,frozen:0,pattern:0,walk:0};});enemies.push(...stars);}for(const s of stars){s.starLink=e.id;delete s.telegraph;delete s.recoil;s.walk=0;}return stars;}
export function starTelegraph(e,target,enemies,free=(x,y)=>({x,y})){
 const i=bossCadenceIndex('astral',e,4),a=angle(e,target)+.3;
 if(i===0){const z=starRays({...e,angle:a});return {...z[0],extra:z.slice(1),cx:e.x,cy:e.y,baseAngle:a,pattern:STAR_PATTERNS[0],remaining:1.2,total:1.2};}
 if(i===1)return {x:e.x,y:e.y,radius:180,angle:a,pattern:STAR_PATTERNS[1],remaining:1.15,total:1.15};
 if(i===2){const stars=starOrder(e,enemies,free),z=starLinks(e,stars);return {...(z[0]||{x:e.x,y:e.y,radius:1}),extra:z.slice(1),cx:e.x,cy:e.y,pattern:STAR_PATTERNS[2],remaining:1.15,total:1.15};}
 const spots=Array.from({length:8},(_,j)=>{const theta=a+j*2.39996,r=j%2?215:115;return {...free(clamp(target.x+Math.cos(theta)*r,55,905),clamp(target.y+Math.sin(theta)*r,55,585),12),radius:42,delay:Math.floor(j/2)*.37};});
 return {...spots[0],extra:spots.slice(1).map(s=>({...s})),spots,centerX:clamp(target.x,200,760),centerY:clamp(target.y,200,440),pattern:STAR_PATTERNS[3],stage:'rain',remaining:1.12,total:1.12};
}
export function starBegin(e,q){const common={owner:e.id,age:0,hitIds:[],tick:0,pattern:q.pattern};
 if(q.pattern===STAR_PATTERNS[0])return [{...common,kind:'starRay',x:q.cx,y:q.cy,angle:q.baseAngle,life:2.45,ttl:2.45}];
 if(q.pattern===STAR_PATTERNS[1])return [{...common,kind:'starGravity',x:q.x,y:q.y,radius:q.radius,angle:q.angle,life:2.4,ttl:2.4}];
 if(q.pattern===STAR_PATTERNS[2])return [{...common,kind:'starLinks',x:e.x,y:e.y,life:2.35,ttl:2.35}];
 return q.spots.map(s=>({...s,...common,kind:'starMeteor',pattern:STAR_METEOR,life:.72+s.delay,ttl:.72+s.delay}));
}
export function starFinal(q){return {x:q.centerX,y:q.centerY,radius:248,pattern:STAR_PATTERNS[3],stage:'final',remaining:2.35,total:2.35};}
