// Stage 20 giant-wolf breath: two physically located ice covers and a
// full-map breath. All damage uses ordinary strip/circle geometry. No
// special collision bypass or invisible safe region is needed.
export const FENRIR_ICE_DROP='巨冰落墜';
export const FENRIR_ICE_COVER_RADIUS=62;
export const FENRIR_ICE_COVER_SHADOW_HALF=56;
export const FENRIR_ICE_COVER_DROP_TIME=.96;
export const FENRIR_ICE_COVER_FALL_TIME=.46;
const W=960,H=640,EDGE=.001;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const direction=side=>side===-1?-1:1;
const sourceSide=e=>direction(e?.iceCover?.side??(e?.fenrirSide==='left'?-1:1));
function shelter(side,x,y){
 const rear=x-side*FENRIR_ICE_COVER_RADIUS;
 return {x:side===1?0:rear,y:y-FENRIR_ICE_COVER_SHADOW_HALF,width:side===1?rear:W-rear,height:FENRIR_ICE_COVER_SHADOW_HALF*2,rear};
}
// Randomize both axes independently. Reserve distinct vertical lanes so the
// physical circles AND the rear shadows never overlap. Reject layouts that
// would require an impossible run from the farthest arena position.
// Distance to either padded shelter is monotone toward the breath source;
// sampling its edge every 4 units with a 4-unit safety margin bounds all
// possible starting points, not just the currently targeted player.
export const FENRIR_ICE_MIN_SEPARATION=148;
// 1.90s breath warning; preserve a reaction margin at 200u/s.
const MAX_SAFE_WALK=350;
// The side head/torso/paw are painted in front of lower-depth ice art.
// Keep the physical silhouette outside their projected footprint on either
// side so the player does not mistake an occluded block for a missing one.
export function iceCoverVisiblePosition(side,p){
 const u=side===1?W-p.x:p.x;
 return u>=300||(u>=195&&p.y<=200)||(u>=265&&p.y>=472);
}
function reachable(side,positions){
 if(positions.some(p=>!iceCoverVisiblePosition(side,p))||Math.abs(positions[0].y-positions[1].y)<FENRIR_ICE_MIN_SEPARATION)return false;
 const edge=side===1?922:38;
 const rects=positions.map(p=>shelter(side,p.x,p.y));
 for(let y=38;y<=602;y+=4){
  const d=Math.min(...rects.map(r=>Math.hypot(Math.abs(edge-r.rear)+15,Math.max(0,r.y+15-y,y-(r.y+r.height-15)))));
  if(d>MAX_SAFE_WALK)return false;
 }
 return true;
}
function randomLayout(side,random){
 // Sample a broad rectangle covering the arena, not fixed spawn slots.
 const roll=()=>clamp(Number(random())||0,0,1);
 for(let i=0;i<160;i++){
  // One cover nearer the casting edge makes the run achievable; the other
  // is sampled over the whole arena. Both axes remain randomized.
  const positions=[{x:480+side*(480-(195+roll()*105)),y:100+roll()*440},{x:480+side*(roll()*700-350),y:100+roll()*440}];
  if(reachable(side,positions))return positions.sort((a,b)=>a.y-b.y);
 }
 // Bounded randomized safety fallback even for adversarial/constant RNG.
 // Both circles still vary in x and y, with generous reachable shelters.
 return [{x:480+side*(480-(205+roll()*20)),y:140+roll()*40},{x:480+side*(480-(265+roll()*15)),y:475+roll()*25}];
}
export function prepareIceCover(e,side=sourceSide(e),random=Math.random){
 side=direction(side);
 const blocks=randomLayout(side,random).map(({x,y},index)=>{
  const total=FENRIR_ICE_COVER_DROP_TIME+index*.10;
  return {index,x,y,radius:FENRIR_ICE_COVER_RADIUS,age:0,total,remaining:total,fallProgress:0,phase:'warning',landed:false,shadow:shelter(side,x,y)};
 });
 e.iceCover={side,age:0,ready:false,blocks};return e.iceCover;
}
export const iceCoverReady=e=>!!(e?.iceCover?.ready&&e.iceCover.blocks.length===2&&e.iceCover.blocks.every(b=>b.landed));
export function tickIceCover(e,dt,strike,flash){
 const cover=e?.iceCover;if(!cover)return null;
 const delta=Math.max(0,Number.isFinite(dt)?dt:0);
 cover.age+=delta;
 for(const b of cover.blocks){
  if(b.landed)continue;
  b.age=Math.min(b.total,b.age+delta);b.remaining=Math.max(0,b.total-b.age);
  b.fallProgress=clamp(1-b.remaining/FENRIR_ICE_COVER_FALL_TIME,0,1);
  b.phase=b.fallProgress>0?'falling':'warning';
  if(b.remaining>1e-8)continue;
  // Mark landed before callbacks. A landing may cause on-hit combat callbacks;
  // no repeated landing damage or duplicate ice block can be generated.
  b.remaining=0;b.fallProgress=1;b.landed=true;b.phase='landed';
  strike?.(e,[{x:b.x,y:b.y,radius:b.radius}],FENRIR_ICE_DROP,{secondary:true,noFx:true});
  flash?.('fenrirStrike',b.x,b.y,b.radius,e.id,{pattern:FENRIR_ICE_DROP,ttl:.52,coverIndex:b.index,side:cover.side});
 }
 cover.ready=cover.blocks.length===2&&cover.blocks.every(b=>b.landed);return cover;
}
export function clearIceCover(e){if(e)delete e.iceCover;}
export function iceCoverShelters(e,landedOnly=true){
 return (e?.iceCover?.blocks||[]).filter(b=>!landedOnly||b.landed).map(b=>({...b.shadow}));
}
// The horizontal partitions cover all 960x640 world coordinates except the
// two real rectangular shadows behind the ice. A tiny overlap on vertical
// partition boundaries closes strict-inequality seams in attackContains.
function strip(side,y0,y1,depth){
 const mid=(y0+y1)/2;
 return {shape:'strip',x:side===1?W:0,y:mid,angle:side===1?Math.PI:0,radius:depth,halfWidth:(y1-y0)/2+EDGE};
}
export function iceBreathZones(e){
 const side=sourceSide(e),shadows=iceCoverShelters(e).sort((a,b)=>a.y-b.y),zones=[];
 let y=0;
 for(const r of shadows){
  if(r.y>y)zones.push(strip(side,y,r.y,W));
  // The ice itself and the forward-facing side remain dangerous. Safe starts
  // beyond the rear face; there is no collision obstacle or fake immunity.
  zones.push(strip(side,r.y,r.y+r.height,side===1?W-r.rear:r.rear));
  y=r.y+r.height;
 }
 if(y<H)zones.push(strip(side,y,H,W));
 return zones;
}
// Nearest padded point in either anticipated shadow, clamped to true engine
// movement bounds. AI should only prioritize it when preparing/using breath.
// A pending drop can be planned toward; damage omission only uses landed ice.
export function iceCoverSafePoint(e,p){
 if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))return null;
 const rects=iceCoverShelters(e,false),side=sourceSide(e),margin=15;
 let best=null,dist=Infinity;
 for(const r of rects){
  const x=side===1?clamp(p.x,38,Math.min(922,r.rear-margin)):clamp(p.x,Math.max(38,r.rear+margin),922);
  const y=clamp(p.y,Math.max(38,r.y+margin),Math.min(602,r.y+r.height-margin)),d=Math.hypot(x-p.x,y-p.y);
  if(d<dist){dist=d;best={x,y};}
 }
 return best;
}
