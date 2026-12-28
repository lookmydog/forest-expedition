// Stage 15 authoritative four-skill boss cycle; original phase rituals stay intact.
import {applyMushroomPoison} from './mushroom-boss.mjs';
import {kingRayLength} from './phantom-king.mjs';
export const ROSE_PATTERNS=Object.freeze(['荊棘迴旋斬','緋紅花雨','薔薇印記・凋零','王座盛放']);
export const ROSE_RETURN='荊棘迴旋斬・回掃',ROSE_FEATHER='薔薇羽刃',ROSE_OPENING=1.8,ROSE_MARK_TRACK=.65/1.25,ROSE_MARK_LOCK=1.7/1.25,ROSE_MARK_DURATION=3;
export const isBlackRose=(stage,e)=>stage==='rose'&&e?.kind==='boss'&&!e.secretGuardian&&!e.ritualAnchor;
export const rosePattern=p=>ROSE_PATTERNS.includes(p)||[ROSE_RETURN,ROSE_FEATHER].includes(p);
export const roseDamageScale=p=>({[ROSE_PATTERNS[0]]:.48,[ROSE_RETURN]:.54,[ROSE_PATTERNS[1]]:.29,[ROSE_PATTERNS[2]]:.82,[ROSE_FEATHER]:.27}[p]??1);
export const roseHazard=h=>['roseSweep','roseRain','roseFeather','roseMark'].includes(h.kind);
export const roseCasting=h=>roseHazard(h)&&h.kind!=='roseMark';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
export function roseSweepWarning(e,a,second=false){
 const total=second?.65:1.12;
 return {x:e.x,y:e.y,radius:second?248:238,shape:'sector',angle:a,halfAngle:Math.PI*(second?.44:.42),pattern:second?ROSE_RETURN:ROSE_PATTERNS[0],strike:second?2:1,remaining:total,total};
}
export function roseTelegraph(e,target,hard,free){
 const after=e.phase2||e.hp<=e.maxHp*.5,i=after&&!e.roseEmpowered?3:(Number.isInteger(e.roseCycle)?e.roseCycle:Math.max(1,e.pattern||1)-1)%(after?4:3),a=angle(e,target),pace=e.roseHaste>0?.82:1;
 if(i===0){const q=roseSweepWarning(e,a);q.total=q.remaining*=pace;return q;}
 if(i===1){
  const count=e.phase3?8:hard||after?7:6,spots=[];
  const add=(x,y)=>{const p=free(clamp(x,62,898),clamp(y,62,578),16);if(spots.every(s=>Math.hypot(s.x-p.x,s.y-p.y)>114))spots.push({...p,radius:50,delay:Math.floor(spots.length/2)*.16});};
  add(target.x,target.y);for(let j=0;j<16&&spots.length<count;j++){const b=a+j*2.39996,d=j%2?180:126;add(target.x+Math.cos(b)*d,target.y+Math.sin(b)*d);}
  for(const [x,y] of [[175,125],[480,100],[785,125],[165,325],[795,325],[180,520],[480,540],[780,520]])if(spots.length<count)add(x,y);
  return {...spots[0],extra:spots.slice(1),spots,pattern:ROSE_PATTERNS[1],remaining:1.12*pace,total:1.12*pace};
 }
 if(i===2){const p=free(clamp(target.x,55,905),clamp(target.y,55,585),16);return {...p,radius:90,pattern:ROSE_PATTERNS[2],track:ROSE_MARK_TRACK,lockDuration:ROSE_MARK_LOCK,locked:false,targetId:target.id,remaining:ROSE_MARK_TRACK+ROSE_MARK_LOCK,total:ROSE_MARK_TRACK+ROSE_MARK_LOCK};}
 return {x:e.x,y:e.y,radius:245,angle:a,pattern:ROSE_PATTERNS[3],remaining:1.4,total:1.4,waves:e.phase3?4:3};
}
export function roseTrack(q,target,dt,free){if(q.locked)return;if(target&&q.track>0)Object.assign(q,free(clamp(target.x,55,905),clamp(target.y,55,585),16));q.track=Math.max(0,q.track-dt);if(q.track<=1e-8)q.locked=true;}
export function roseSweep(e,q){return {...q,kind:'roseSweep',owner:e.id,age:0,life:.46,ttl:.46,hitIds:[]};}
export function roseSweepZone(h,lo,hi){
 const dir=h.strike===2?-1:1,from=h.angle-dir*h.halfAngle,a=from+dir*2*h.halfAngle*clamp(lo/h.life,0,1),b=from+dir*2*h.halfAngle*clamp(hi/h.life,0,1);
 return {shape:'sector',x:h.x,y:h.y,radius:h.radius,angle:(a+b)/2,halfAngle:Math.abs(b-a)/2};
}
export function roseRain(e,q){return q.spots.map(s=>({...s,kind:'roseRain',owner:e.id,ttl:.36+s.delay,total:.36+s.delay,pattern:ROSE_PATTERNS[1]}));}
export function roseFeathers(e,q){
 const waves=q.waves||3,result=[],speed=365;
 for(let w=0;w<waves;w++)for(let j=0;j<8;j++){
  const a=q.angle+w*.35+j*Math.PI/4,len=kingRayLength(e,a,1000),delay=w*.27;
  result.push({kind:'roseFeather',owner:e.id,x:e.x,y:e.y,fromX:e.x,fromY:e.y,angle:a,dx:Math.cos(a),dy:Math.sin(a),length:len,speed,age:0,delay,life:len/speed,ttl:len/speed+delay,radius:14,wave:w,pattern:ROSE_FEATHER});
 }
 return result;
}

// One poison application per player per lingering mark. No stacking and no
// reapplication from the same zone after a successful cleanse.
export function roseMark(e,q){return {kind:'roseMark',owner:e.id,x:q.x,y:q.y,radius:q.radius,ttl:ROSE_MARK_DURATION,total:ROSE_MARK_DURATION,hitIds:[],pattern:ROSE_PATTERNS[2]};}
export function roseMarkContact(h,p,damage=2){
 if(p.hp<=0||p.inv>0||h.hitIds.includes(p.id)||Math.hypot(p.x-h.x,p.y-h.y)>=h.radius)return false;
 h.hitIds.push(p.id);applyMushroomPoison(p,damage);return true;
}
