// Stage 3: locked charge lane with timed laid mines, a converging-warning beam,
// and five real outward-spiralling shards. Authoritative geometry is shared
// with players, clone/pet collision and renderers.
import {blocked} from './dungeon.mjs';
export const CRYSTAL_PATTERNS=Object.freeze(['晶甲衝鋒','星晶光束','五晶旋散']);
export const CRYSTAL_MINE='晶雷爆裂';
export const CRYSTAL_SHARD='旋晶命中';
export const crystalPattern=p=>CRYSTAL_PATTERNS.includes(p)||p===CRYSTAL_MINE||p===CRYSTAL_SHARD;
export const isCrystalBoss=(g,e)=>g.stage==='ruins'&&!g.endgameMode&&e?.kind==='boss'&&!e.secretGuardian;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const length=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const inside=(x,y,pad=0)=>x>=38+pad&&x<=922-pad&&y>=38+pad&&y<=602-pad;
const ray=(e,angle,dist,walls,radius)=>{
 const dx=Math.cos(angle),dy=Math.sin(angle);let safe=0;
 // Stop along the exact warned path, including wall and boundary clipping.
 for(let d=Math.min(8,dist);d<=dist+1e-8;d=Math.min(dist,d+8)){
  const x=e.x+dx*d,y=e.y+dy*d;
  if(!inside(x,y,0)||blocked(x,y,walls||[],radius))break;
  safe=d;if(d>=dist-1e-8)break;
 }
 return safe;
};
export const CRYSTAL_CHARGE_SPEED=520;
export const CRYSTAL_MINE_DELAY=1;
export const CRYSTAL_MINE_SPACING=90;
export const CRYSTAL_MINE_RADIUS=40;
export const CRYSTAL_SHARD_LIFE=5.4;
export const CRYSTAL_SHARD_RADIAL_SPEED=210;
export const CRYSTAL_SHARD_ANGULAR_SPEED=1.35*1.30;
export const CRYSTAL_BEAM_CONVERGE=.725;
export const CRYSTAL_BEAM_HOLD=1;
// Exact forward intersection with the room boundary: beam spans the arena.
export function crystalBeamLength(e,angle){
 const dx=Math.cos(angle),dy=Math.sin(angle);
 return Math.max(0,Math.min(Math.abs(dx)<1e-8?Infinity:((dx>0?922:38)-e.x)/dx,Math.abs(dy)<1e-8?Infinity:((dy>0?602:38)-e.y)/dy));
}
export function updateCrystalBeam(q,e,target){
 if(q.pattern!==CRYSTAL_PATTERNS[1]||q.beamLocked||q.beamHold==null)return;
 if(target?.hp>0&&length(e,target)>.01){
  q.angle=Math.atan2(target.y-e.y,target.x-e.x);q.radius=crystalBeamLength(e,q.angle);e.facing=q.angle;
 }
}
export function crystalBeamProgress(q){
 return q.beamHold==null?clamp(1-q.remaining/Math.max(.01,q.total||q.remaining),0,1):clamp(1-(q.remaining-q.beamHold)/CRYSTAL_BEAM_CONVERGE,0,1);
}

export const CRYSTAL_SHARD_RADIUS=16;
export function crystalTelegraph(e,target,g){
 const i=(Math.max(1,e.pattern||1)-1)%3,angle=length(e,target)>.01?Math.atan2(target.y-e.y,target.x-e.x):Number.isFinite(e.facing)?e.facing:Math.PI/2;
 if(i===0){const requested=clamp(length(e,target)+155,140,e.phase2?420:380),distance=ray(e,angle,requested,g.walls,26);
  // When facing directly into an arena edge, charge safely in place rather
  // than warn a path outside the room. Normal live targets always give path.
  return {shape:'strip',x:e.x,y:e.y,angle,halfWidth:60,radius:distance,remaining:1.28,pattern:CRYSTAL_PATTERNS[0]};
 }
 if(i===1){const distance=crystalBeamLength(e,angle);
  return {shape:'strip',x:e.x,y:e.y,angle,halfWidth:e.phase2?38:34,radius:distance,remaining:CRYSTAL_BEAM_CONVERGE+CRYSTAL_BEAM_HOLD,beamHold:CRYSTAL_BEAM_HOLD,beamLocked:false,targetId:target.id||"",pattern:CRYSTAL_PATTERNS[1]};
 }
 return {x:e.x,y:e.y,angle,radius:46,remaining:1.12,pattern:CRYSTAL_PATTERNS[2]};
}
export function beginCrystalCharge(e,z){
 return {angle:z.angle,length:z.radius,travelled:0,nextMine:48,hitIds:[],halfWidth:z.halfWidth};
}
export function crystalTravelZones(a,b,halfWidth,angle){
 const d=length(a,b);
 return [{shape:'strip',x:a.x,y:a.y,angle:Number.isFinite(angle)?angle:Math.atan2(b.y-a.y,b.x-a.x),halfWidth,radius:d},
 // The charge body extends to the actual current endpoint; no damage outside
 // the warned strip: its longitudinal cap is not extended.
 ];
}
export function crystalMine(e,x,y,now){
 return {kind:'crystalMine',owner:e.id,x,y,radius:CRYSTAL_MINE_RADIUS,remaining:CRYSTAL_MINE_DELAY,detonateAt:now+CRYSTAL_MINE_DELAY,ttl:CRYSTAL_MINE_DELAY};
}
export function crystalShardPosition(o,age){
 const radius=46+age*CRYSTAL_SHARD_RADIAL_SPEED,a=o.angle+age*CRYSTAL_SHARD_ANGULAR_SPEED;
 // Reflect at the playable bounds rather than disappear at the first wall.
 // All five discrete crystals continue sweeping across the whole arena.
 const reflect=(v,lo,hi)=>{const width=hi-lo,t=((v-lo)%(2*width)+2*width)%(2*width);return lo+(t<=width?t:2*width-t);};
 return {x:reflect(o.originX+Math.cos(a)*radius,54,906),y:reflect(o.originY+Math.sin(a)*radius,54,586)};
}
export function crystalShards(e,angle=0){
 return Array.from({length:5},(_,i)=>{const o={kind:'crystalShard',owner:e.id,originX:e.x,originY:e.y,angle:angle+i*Math.PI*2/5,age:0,ttl:CRYSTAL_SHARD_LIFE,radius:CRYSTAL_SHARD_RADIUS,hitIds:[],index:i};return {...o,...crystalShardPosition(o,0)};});
}
export const crystalHazard=h=>h?.kind==='crystalMine'||h?.kind==='crystalShard';
export const crystalInside=(x,y,walls,r=0)=>inside(x,y,r)&&!blocked(x,y,walls||[],r);
export const crystalDamageScale=p=>p===CRYSTAL_PATTERNS[0]?.78:p===CRYSTAL_MINE?.45:p===CRYSTAL_SHARD?.47:1;
