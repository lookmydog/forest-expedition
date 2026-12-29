import {actorVisualScale} from './actor-visual-size.mjs';
// First-stage visual vertical slice. All positions are visual projections of
// existing world coordinates; collision radii, map dimensions and gameplay are untouched.
export const FOREST_BOSS_CELL=384,FOREST_HERO_CELL=288,FOREST_EFFECT_CELL=256,FOREST_MOB_CELL=224;
export const FOREST_BOSS_SIZE=352,FOREST_HERO_SIZE=188,FOREST_MOB_SIZE=142;
export const PLAYER_GAIT_STEP=28;
export const forestShowcase=(stage,training=false)=>stage==='forest'&&!training;
export const isPaintedTreant=o=>o?.kind==='boss'&&!o.secretGuardian&&!o.objectiveKind&&!o.ritualAnchor;
export function forestActorScale(o,enabled){
 if(!enabled||o.objectiveKind||o.secretGuardian||o.ritualAnchor)return 1;
 if(o.job)return 1.78;
 if(o.kind==='boss')return 2.8;
 if(o.kind==='treantFlower')return 1.37;
 if(o.summonKind)return 1.35;
 return 1.55;
}
export function forestBossFrame(o){
 if(o.telegraph){
  const p=1-o.telegraph.remaining/Math.max(.01,o.telegraph.total||o.telegraph.remaining);
  return p<.20?1:2;
 }
 return o.attackPose>0?2:o.recovery>0?3:0;
}
export function forestMobFrame(o,track,reduced=false){
 const offset=o.kind==='wolf'?4:0;
 if(reduced)return offset;
 if(o.attackPose>0||o.leap)return offset+3;
 if(o.telegraph)return offset+1;
 return offset+(track?.moving?1+Math.floor(track.distance/12)%2:0);
}
export function forestHeroFrame(o,track,reduced=false){
 if(reduced)return 0;
 if(o.dodge||o.chargeMotion)return 7;
 if(['warrior','archer','summoner','fox','mage','cat','flower'].includes(o.job)&&o.basicCharge&&!o.basicCharge.release&&o.basicCharge.elapsed>0&&!track?.moving)return 4;
 const p=o.pose;
 if(p&&p.left>0&&!['guard','foxRelease','moonField'].includes(p.kind)){
  const elapsed=Math.max(0,p.duration-p.left),wind=Math.max(0,p.windup||0);
  if(elapsed<wind&&!track?.moving)return 4;
  if(elapsed>=wind&&elapsed<wind+.13)return 5;
  if(!track?.moving&&elapsed>=wind&&elapsed<wind+.27)return 6;
 }
 if(track?.moving)return 1+Math.floor(track.distance/PLAYER_GAIT_STEP)%3;
 if(o.cast)return 4;
 return 0;
}
// Measured center positions from the packed pose sheet, relative to bottom-center
// image origin. The per-frame values are kept in one shared render-only file.
export const FOREST_HANDS=Object.freeze([[[-0.3038, -0.142], [0.3122, -0.1519]], [[-0.3248, -0.1589], [0.3094, -0.1744]], [[-0.367, -0.0788], [0.3741, -0.0717]], [[-0.2503, -0.1533], [0.2728, -0.1491]]]);
export function forestHand(o,side,angle,frame=forestBossFrame(o)){
 // Assign each of the opposing world lanes to a distinct physical screen hand.
 const left=Math.sin(angle)*side>=0;
 const [x,y]=FOREST_HANDS[frame]?.[left?0:1]||FOREST_HANDS[2][left?0:1];
 const size=FOREST_BOSS_SIZE*actorVisualScale('forest',{...o,kind:'boss'});
 return {x:o.x+x*size,y:o.y+8+y*size};
}
export function forestFloatEvents(events,actors){
 const enemies=actors.filter(o=>!o.job&&!o.summonKind),players=actors.filter(o=>!!o.job);
 return events.map(f=>{
  if(!['damage','hurt','heal'].includes(f.kind))return f;
  const eligible=f.kind==='damage'?enemies:players;
  let best=null,d=Infinity;
  for(const o of eligible){const dist=Math.hypot(f.x-o.x,f.y-(o.y-20));if(dist<d&&dist<70){best=o;d=dist}}
  if(!best)return f;
  // Tall actors have an explicit UI anchor; the number still represents
  // the original FX event, and never changes combat damage.
  if(isPaintedTreant(best))return {...f,x:best.x+(best.x>790?-1:1)*105,y:Math.max(78,best.y-112)};
  const extra=best.job?41:best.kind==='treantFlower'?21:18;
  return {...f,y:Math.max(56,f.y-extra)};
 });
}

// Frame 0 is a right-facing crescent. Its nontransparent pixels occupy only
// the front arc. Anchor its forward tip to the real melee event's reach,
// not the old 2.15× sprite with a 40-unit upward offset.
export function warriorBasicFxLayout(f,progress=0){
 const r=Math.max(1,Number(f.radius)||105),angle=Number(f.facing)||0,p=Math.max(0,Math.min(1,progress)),scale=.90+.10*Math.sin(p*Math.PI);
 return {x:f.x+Math.cos(angle)*r*.49,y:f.y+Math.sin(angle)*r*.49,size:r*1.10*scale,angle,opacity:Math.min(1,(1-p)*2.8)};
}
