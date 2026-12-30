import {GROUND,BRUSH} from './world-ink-brush.mjs';
// Actual summon events are the only source of these visual decisions.
// Composed from the project's own color-ink brush sprites; no gameplay damage,
// duration, summon count or cooldown is derived from the rendering.
const finite=(x,y)=>Number.isFinite(x)&&Number.isFinite(y);
export const SUMMON_COMMAND_TEXT=Object.freeze({summonWolf:'狼・突襲',summonBird:'鳥・貫穿羽刃',summonGolem:'樹靈・震地'});
export const SUMMON_COMMAND_COLOR=Object.freeze({summonWolf:0xd9bcff,summonBird:0xa9e6f9,summonGolem:0xd6e5a0});
// Selection uses actual projectile / hit event, not the selected class alone.
export const isDreamSpiritBasic=(q,job)=>job==='summoner'&&q?.type==='bolt'&&q.kind==='attack';
export const isDreamSpiritContact=(f,job)=>job==='summoner'&&(f?.kind==='hitSpark'&&f.kindOfHit==='attack'||f?.kind==='boltLaunch'&&f.skillKind==='attack');
export function summonVisual(f,progress=0,job){

 const a=f.facing||0,r=f.radius||0;
 const brush=(frame,x,y,width,height=width,angle=0,opacity=.9)=>({brush:frame,x,y,width,height,angle,opacity,layer:'ground'});
 const sprite=(art,x,y,width,height=width,angle=0,layer='impact',alpha=.96,tint)=>({art,x,y,width,height,angle,layer,opacity:alpha,tint});
 if(isDreamSpiritContact(f,job))return [sprite('dreamSpiritDustA',f.x,f.y-(f.kind==='hitSpark'?9:18),f.kind==='boltLaunch'?29:f.crit?50:42,f.kind==='boltLaunch'?29:f.crit?50:42,0,'impact',f.kind==='boltLaunch'?.68:.95)];
 if(f.kind==='batChargeSpawn')return [sprite('dreamSwapA',f.x,f.y-6,60,56,0,'ground',.92,0xc3f4e4)];
 if(f.kind==='batChargeFire')return [sprite('dreamMarkA',f.x,f.y-12,36,34,a,'impact',.88,0xdec8ff)];
 if(f.kind==='batChargeImpact')return [sprite('dreamBurstA',f.x,f.y-9,43,43,a,'impact',.84,f.tier===2?0xb7f3ef:0xd8bdff)];
 if(f.kind==='batChargeBeam'&&f.length>0)return [{...brush(BRUSH.starBeam,f.x+Math.cos(a)*f.length/2,f.y+Math.sin(a)*f.length/2-9,f.length,48,a,.99),smoothArt:'dreamBatBeam'}];
 if(f.kind==='summonEvade')return [sprite('dreamSwapA',f.x,f.y-3,55,34,a,'ground',.83,0xc2e9f1)];
 if(f.kind==='summonBite'){
  if(!f.command)return [sprite('clawA',f.x,f.y-11,48,37,a,'impact',.9,0xd8c5ff)];
  const x=f.fromX??f.x,y=f.fromY??f.y,dist=Math.hypot(f.x-x,f.y-y);
  const ang=Math.atan2(f.y-y,f.x-x);
  return [sprite('moonTwinA',(x+f.x)/2,(y+f.y)/2-10,Math.max(48,dist+18),46,ang,'impact',.98,0xd5c3ff),
          sprite('clawA',f.x,f.y-12,60,54,a,'impact',.99,0xd8baff)];
 }
 if(f.kind==='summonSmash'){
  if(!f.command)return [sprite('enemyHeavy',f.x,f.y-6,58,50,0,'ground',.85,0xe7d6ad)];
  return [brush(GROUND.roots,f.x,f.y,r*2,r*2,0,.90),brush(BRUSH.slam,f.x,f.y,Math.min(124,r*1.4),Math.min(124,r*1.4),0,.85),
          sprite('dreamForestA',f.x,f.y-11,76,66,0,'impact',.98,0xddebb1)];
 }
 if(f.kind==='summonFeatherImpact')return [sprite('moonTwinA',f.x,f.y-9,42,30,a,'impact',.96,0xc7edff)];
 if(f.kind==='dreamSwap'&&finite(f.fromX,f.fromY)){
  const x=f.fromX,y=f.fromY,dist=Math.hypot(f.x-x,f.y-y),ang=Math.atan2(f.y-y,f.x-x);
  return [sprite('dreamSwapA',x,y-9,82,68,0,'ground'),sprite('dreamSwapA',f.x,f.y-9,82,68,0,'ground'),
          sprite('moonTwinA',(x+f.x)/2,(y+f.y)/2-12,Math.max(42,dist),34,ang,'impact',.88,0xbdebf1)];
 }
 if(f.kind==='dreamProtectHit'&&finite(f.fromX,f.fromY)){
  const x=f.fromX,y=f.fromY,dist=Math.hypot(f.x-x,f.y-y),ang=Math.atan2(f.y-y,f.x-x);
  return [sprite('dreamProtectA',x,y-10,77,75,0,'ground',.93),
          sprite('moonTwinA',(x+f.x)/2,(y+f.y)/2-13,Math.max(45,dist),27,ang,'impact',.86,0xadf4e3),
          sprite('dreamProtectA',f.x,f.y-16,87,87,0,'impact')];
 }
 if(f.kind==='dreamBurst')return [brush(GROUND.astral,f.x,f.y,r*2,r*2,0,.83),sprite('dreamBurstA',f.x,f.y,r*2.03,r*2.03,0,'ground',.99)];
 // linked mark remains tied to the engine's successful effect, not a predicted hit.
 if(f.kind==='dreamMark')return [sprite('dreamMarkA',f.x,f.y+9,105,95,0,'ground',.99),
  sprite('dreamBurstA',f.x,f.y+9,105,95,0,'ground',.80)];
 if(f.command&&SUMMON_COMMAND_TEXT[f.kind])return [sprite(({summonWolf:'dreamWolfA',summonBird:'dreamBirdA',summonGolem:'dreamGolemA'})[f.kind],f.x,f.y-4,82,82,0,'ground',.92, SUMMON_COMMAND_COLOR[f.kind])];
 return null;
}
// Projectile tail never extends beyond actual contact point. Ordinary feathers
// remain short. Command feathers are a different painted feather, not a second shot.
export function summonShot(q,job){
 if(isDreamSpiritBasic(q,job)&&!(q.delay>0)){
  // Core pixel x=104 of 144; compensate the center so the head, not tail,
  // stays at the authoritative projectile location. Short ink tail only.
  const width=62,height=52,dx=q.dx||0,dy=q.dy||0,offset=width*(104/144-.5);
  return {art:'dreamSpiritShotA',x:q.x-dx*offset,y:q.y-16-dy*offset,width,height,angle:Math.atan2(dy,dx),basic:true};
 }

 if(q.type==='batChargeBolt')return {art:'foxSoulPearlA',x:q.x-(q.dx||0)*9,y:q.y-12-(q.dy||0)*9,width:40,height:35,angle:Math.atan2(q.dy||0,q.dx||0),tint:0xe0bfff};
 if(q.type!=='summonFeather'||q.delay>0)return null;
 const command=q.kind==='summonCommandBird',angle=Math.atan2(q.dy||0,q.dx||0);
 return {art:command?'dreamStarA':'enemyWing',x:q.x-(q.dx||0)*(command?31:10),y:q.y-12-(q.dy||0)*(command?31:10),width:command?34:44,height:command?100:34,angle:command?angle-Math.PI/2:angle,tint:command?0xd9f6ff:0xe8dfff,vertical:command};
}
// Links and labels only exist while the actual live command/buff/protection exists.
// The link is not an attack-range outline; it is a command status.
export function summonLinks(p,enemies,time){
 if(p.job!=='summoner'||p.hp<=0)return [];
 const out=[];
 for(const s of p.summons||[]){
  if(s.hp<=0)continue;
  if(s.boost>0)out.push({from:p,to:s,color:0xd9bcff,alpha:.48,kind:'resonance'});
  if(p.kitProtect?.id===s.id&&p.kitProtect.until>time)out.push({from:p,to:s,color:0xadefdc,alpha:.76,kind:'protect'});
  const e=s.classCommand?.until>time&&enemies.find(e=>e.id===s.classCommand.target&&e.hp>0);
  if(e)out.push({from:s,to:e,color:SUMMON_COMMAND_COLOR[s.summonKind],alpha:.65,kind:'command',text:SUMMON_COMMAND_TEXT[s.summonKind]});
 }
 return out;
}
export function summonStatus(s,p,time){
 if(s.evade?.until>time)return '避險';
 if(s.classCommand?.until>time)return SUMMON_COMMAND_TEXT[s.summonKind];
 if(p.kitProtect?.id===s.id&&p.kitProtect.until>time)return '護主';
 if(s.classDeploy?.until>time)return '守陣';
 if(s.classDeploy?.arriveBy>time&&!s.classDeploy.until)return '部署中';
 return '';
}
