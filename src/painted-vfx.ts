import {waterInk} from './water-visual.mjs';
import {FENRIR_SKILL_FX_KEY,FENRIR_WOLF_FX_KEY,FENRIR_SKILL_FX_CELL,fenrirSkillFx,fenrirComboFx,fenrirMarkVisual,fenrirPounceShadow} from './fenrir-skill-vfx.mjs';
import {fenrirTornadoVisual} from './fenrir-tornado.mjs';
import {isRangedSmoothAtlas,rangedArtJob,rangedFxLoop,rangedFxKey,smoothCelBase} from './ranged-smooth-vfx.mjs';
import {warriorSkillFx,warriorWaveArt} from './warrior-skill-motion.mjs';
import {flowerChargeOrbVisual,flowerChargeLandingVisual} from './flower-basic-charge.mjs';
import {catChargeVisual} from './cat-basic-charge.mjs';
import {catSlashVisual,catSlashSmoothArt} from './cat-slash-visual.mjs';
import {summonVisual,summonShot} from './summoner-visual.mjs';
import {archerChargeShot} from './archer-basic-charge.mjs';
import {foxVisualLayout} from './fox-visual.mjs';
import {classPaintLayout} from './class-reach.mjs';
import {archerPaintLayout,archerShotLayout,archerRainVisible,archerVisualTint,archerGroundLayer} from './archer-reach.mjs';
import {WORLD_BRUSH_CELL,WORLD_BRUSH_GROUND,WORLD_BRUSH_ATTACK,brushBudget,persistentBrush} from './world-ink-brush.mjs';
import {MAGE_SPIRIT_ORB,isMageSpiritOrb,magePaintLayout,magePoseProgress,mageImpactGeometry,mageContactKind} from './mage-reach.mjs';
import {warriorImpactGeometry,warriorPaintLayout} from './warrior-reach.mjs';
import {ROSE_INK_ATLAS,ROSE_INK_CELL} from './black-rose-view';
import {ROOT_INK_ATLAS,ROOT_INK_CELL} from './ancient-root-view';
import {AMBER_INK_ATLAS,AMBER_INK_CELL} from './amber-beetle-view';
import {VENOM_INK_ATLAS,VENOM_INK_CELL} from './venom-serpent-view';
import {BLOOM_INK_ATLAS,BLOOM_INK_CELL} from './bloom-boss-view';
import {STAR_INK_ATLAS,STAR_INK_CELL} from './star-crown-view';
import {WARDEN_INK_ATLAS,WARDEN_INK_CELL} from './moon-warden-view';
import {FOX_INK_ATLAS,FOX_INK_CELL} from './shrine-fox-view';
import {KING_INK_ATLAS,KING_INK_CELL} from './phantom-king-view';
import {DRAGON_INK_ATLAS,DRAGON_INK_CELL} from './volcano-dragon-view';
import {FOREST_EFFECT_CELL,warriorBasicFxLayout} from './forest-showcase.mjs';
import Phaser from 'phaser';
import {INK_FX_ATLAS,INK_FX_CELL,inkFrame} from './ink-feedback.mjs';
import {TREANT_PATTERNS} from './treant-boss.mjs';
import {MUSHROOM_JUMP,MUSHROOM_POISON} from './mushroom-boss.mjs';
import {CRYSTAL_PATTERNS,CRYSTAL_MINE,CRYSTAL_SHARD} from './crystal-boss.mjs';
import {MOON_PATTERNS,MOON_COLLAPSE_RETURN} from './moon-knight.mjs';
import {frostBearPattern} from './frost-bear.mjs';
import {FROST_INK_ATLAS,FROST_INK_CELL,FROST_INK_FRAMES,frostMouth,frostIciclePose,frostMistPose,frostPillarPoses,frostShatterPose,frostBreathPose} from './frost-ink-motion.mjs';
import {forestBossFrame} from './forest-showcase.mjs';
import {FX_ATLASES,atlasCellSize,sustainPose,projectilePose,fxFrame,fxLimits,claimFx,effectArt,projectileArt,effectPose,effectProgress,directionAware,lancerFxLayout,flowerFxLayout,playerFxLayout,rainPose,archerFlashPose} from './vfx.mjs';
type Layer='shot'|'ground'|'impact'|'windup';
export function loadPaintedVfx(scene:Phaser.Scene){
 scene.load.spritesheet(FENRIR_WOLF_FX_KEY,'/art/fenrir-player/wolf-skill-fx.webp',{frameWidth:FENRIR_SKILL_FX_CELL,frameHeight:FENRIR_SKILL_FX_CELL});
 scene.load.spritesheet(FENRIR_SKILL_FX_KEY,'/art/fenrir-player/skill-fx.webp',{frameWidth:FENRIR_SKILL_FX_CELL,frameHeight:FENRIR_SKILL_FX_CELL});
 scene.load.spritesheet(WORLD_BRUSH_GROUND,'/art/battle/world-ink-ground-v2.webp',{frameWidth:WORLD_BRUSH_CELL,frameHeight:WORLD_BRUSH_CELL});
 scene.load.spritesheet(WORLD_BRUSH_ATTACK,'/art/battle/world-ink-attack-v2.webp',{frameWidth:WORLD_BRUSH_CELL,frameHeight:WORLD_BRUSH_CELL});
 scene.load.image(MAGE_SPIRIT_ORB,'/art/battle/mage-spirit-orb.webp');
 scene.load.spritesheet('forest-showcase-effects','/art/battle/forest-showcase-effects.webp',{frameWidth:FOREST_EFFECT_CELL,frameHeight:FOREST_EFFECT_CELL});
 scene.load.spritesheet(ROSE_INK_ATLAS,'/art/battle/rose-ink-effects.webp',{frameWidth:ROSE_INK_CELL,frameHeight:ROSE_INK_CELL});
 scene.load.spritesheet(ROOT_INK_ATLAS,'/art/battle/root-ink-effects.webp',{frameWidth:ROOT_INK_CELL,frameHeight:ROOT_INK_CELL});
 scene.load.spritesheet(AMBER_INK_ATLAS,'/art/battle/amber-ink-effects.webp',{frameWidth:AMBER_INK_CELL,frameHeight:AMBER_INK_CELL});
 scene.load.spritesheet(VENOM_INK_ATLAS,'/art/battle/venom-ink-effects.webp',{frameWidth:VENOM_INK_CELL,frameHeight:VENOM_INK_CELL});
 scene.load.spritesheet(BLOOM_INK_ATLAS,'/art/battle/bloom-ink-effects.webp',{frameWidth:BLOOM_INK_CELL,frameHeight:BLOOM_INK_CELL});
 scene.load.spritesheet(STAR_INK_ATLAS,'/art/battle/star-ink-effects.webp',{frameWidth:STAR_INK_CELL,frameHeight:STAR_INK_CELL});
 scene.load.spritesheet(WARDEN_INK_ATLAS,'/art/battle/warden-ink-effects.webp',{frameWidth:WARDEN_INK_CELL,frameHeight:WARDEN_INK_CELL});
 scene.load.image('fox-ghost-orb','/art/battle/fox-ghost-orb.webp');
 scene.load.spritesheet(FOX_INK_ATLAS,'/art/battle/fox-boss-ink-effects.webp',{frameWidth:FOX_INK_CELL,frameHeight:FOX_INK_CELL});
 scene.load.spritesheet(KING_INK_ATLAS,'/art/battle/king-ink-effects.webp',{frameWidth:KING_INK_CELL,frameHeight:KING_INK_CELL});
 scene.load.spritesheet(DRAGON_INK_ATLAS,'/art/battle/dragon-ink-effects.webp',{frameWidth:DRAGON_INK_CELL,frameHeight:DRAGON_INK_CELL});
 scene.load.spritesheet(FROST_INK_ATLAS,'/art/battle/frost-ink-effects.webp',{frameWidth:FROST_INK_CELL,frameHeight:FROST_INK_CELL});
 scene.load.spritesheet(INK_FX_ATLAS,'/art/battle/ink-vfx.webp',{frameWidth:INK_FX_CELL,frameHeight:INK_FX_CELL});
 for(let i=0;i<FX_ATLASES.length;i++)scene.load.spritesheet('vfx-'+i,'/art/battle/vfx-'+i+'.webp',{frameWidth:atlasCellSize(i),frameHeight:atlasCellSize(i)});
}
export class PaintedVfx {
 private pool:Record<Layer,Phaser.GameObjects.Image[]>={shot:[],ground:[],impact:[],windup:[]};
 // Separate floor-only pool: never reuse an above-actor sprite with an altered depth.
 private rootFloor:Phaser.GameObjects.Image[]=[];private rootUsed=0;private roseFloor:Phaser.GameObjects.Image[]=[];private roseUsed=0;
 private waterPool:Phaser.GameObjects.Image[]=[];private waterUsed=0;
 private fenrirPool:Phaser.GameObjects.Image[]=[];private fenrirUsed=0;
 private worldInkPool:Phaser.GameObjects.Image[]=[];private worldInkUsed=0;private worldInkLimit:number;
 inkWorld=false;private counts={shot:0,ground:0,impact:0,windup:0,total:0};private limits:any;private reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 constructor(private scene:Phaser.Scene,quality:any){this.limits=fxLimits(quality);this.worldInkLimit=brushBudget(quality.cheap)}
 begin(){this.counts={shot:0,ground:0,impact:0,windup:0,total:0};this.rootUsed=0;this.roseUsed=0;this.worldInkUsed=0;this.fenrirUsed=0;this.waterUsed=0}
 end(){for(let i=this.waterUsed;i<this.waterPool.length;i++)this.waterPool[i].setVisible(false);for(const layer of Object.keys(this.pool) as Layer[])for(let i=this.counts[layer];i<this.pool[layer].length;i++)this.pool[layer][i].setVisible(false);for(let i=this.rootUsed;i<this.rootFloor.length;i++)this.rootFloor[i].setVisible(false);for(let i=this.roseUsed;i<this.roseFloor.length;i++)this.roseFloor[i].setVisible(false);for(let i=this.worldInkUsed;i<this.worldInkPool.length;i++)this.worldInkPool[i].setVisible(false);for(let i=this.fenrirUsed;i<this.fenrirPool.length;i++)this.fenrirPool[i].setVisible(false)}
 waterEffect(f:any,time:number){const a=waterInk(f,time);const key=a?.key||"water-player-fx";if(!a||!this.scene.textures.exists(key)||this.waterUsed>=22)return false;const i=this.waterUsed++;let o=this.waterPool[i];if(!o){o=this.scene.add.image(0,0,key,a.frame).setDepth(1.14);this.waterPool.push(o);}o.setTexture(key,a.frame).setOrigin(.5,.5).setPosition(a.x,a.y).setDisplaySize(a.w,a.h).setRotation(a.angle).setDepth(f.type==='waterOrb'||f.kind==='waterOrbLaunch'||f.kind==='waterOrbVisual'?2.4:1.14).setAlpha(a.alpha).setVisible(true);return true;}
 // Dedicated bounded pool for critical world effects. All artwork is below
 // the actor layer (including large boss waves); exact warning lines remain
 // in Graphics, and the previous cheap path remains the last-resort fallback.
 worldBrush=(frame:number,x:number,y:number,w:number,h:number,alpha:number,angle=0,_ground=true)=>{
  if(![frame,x,y,w,h,alpha,angle].every(Number.isFinite)||!(w>0&&h>0&&alpha>.01)||this.worldInkUsed>=this.worldInkLimit)return false;
  const key=frame<32?WORLD_BRUSH_GROUND:WORLD_BRUSH_ATTACK,cell=frame<32?frame:frame-32;
  if(!Number.isInteger(cell)||cell<0||!this.scene.textures.exists(key)||!this.scene.textures.get(key).has(cell))return false;
  const i=this.worldInkUsed++;let obj=this.worldInkPool[i];if(!obj){obj=this.scene.add.image(0,0,key,cell).setDepth(1.13);this.worldInkPool.push(obj);}
  if(obj.texture.key!==key||String(obj.frame.name)!==String(cell))obj.setTexture(key,cell);
  obj.setOrigin(.5).setPosition(x,y).setDisplaySize(w,h).setRotation(angle).setAlpha(Math.min(1,alpha)).setFlipX(false).clearTint().setVisible(true);return true;
 };
 // In busy battles preserve a painted fallback for persistent fields even
 // if the ordinary GPU pool has reached its per-layer cap.
 persistentFallback(e:any){const frame=persistentBrush(e.art);if(frame===null)return false;const size=e.art==='archerTrapA'?e.size:e.range>0?e.range*2:e.size;
  return this.worldBrush(frame,e.x,e.y,size,size,e.opacity*Math.max(.2,Math.min(1,e.ttl/.45)),e.angle||0,true);
 }
 private draw(layer:Layer,art:string,x:number,y:number,size:number,alpha:number,angle=0,progress?:number,tint?:number,override?:any,aspect?:{width:number,height:number},inkOverride?:number){
  const a=override||(progress===undefined?null:effectPose(art,progress,this.reduced.matches,rangedArtJob(art))),ref=a?.frame||fxFrame(art);
  const brush=inkOverride??inkFrame(art,undefined,undefined),useInk=!isRangedSmoothAtlas(ref?.atlas)&&brush!==null&&this.scene.textures.exists(INK_FX_ATLAS);
  const key=useInk?INK_FX_ATLAS:ref?'vfx-'+ref.atlas:'',frame=useInk?brush:ref?.frame;
  if(!key||frame===undefined||frame===null||!this.scene.textures.exists(key)||!claimFx(this.counts,this.limits,layer))return false;
  const i=this.counts[layer]-1;let obj=this.pool[layer][i];if(!obj){obj=this.scene.add.image(0,0,key,frame).setDepth(layer==='ground'?1.12:layer==='windup'?2.8:3.6);this.pool[layer].push(obj);}
  if(obj.texture.key!==key||String(obj.frame.name)!==String(frame))obj.setTexture(key,frame);
  // The approved raster ink brush is animated by scale, angle and fade using the
  // engine's existing visual duration. Keep exact warning geometry independent.
  const brushSize=useInk&&progress!==undefined&&!this.reduced.matches ? .80+.24*Math.sin(Math.PI*Math.min(1,progress+.17)) : 1;
  const animationSize=(a?.size||1)*brushSize;
  obj.setOrigin(.5).setFlipX(false).setPosition(x,y).setDisplaySize((aspect?.width??size)*animationSize,(aspect?.height??size)*animationSize).setRotation(angle+(a?.angle||0)).setAlpha(alpha*(a?.alpha??1)).setVisible(true);
  if(tint!==undefined)obj.setTint(tint);else obj.clearTint();return true;
 }
 private forestEffect(frame:number,x:number,y:number,size:number,alpha:number,rotation=0,tint?:number){
  const layer='impact',key='forest-showcase-effects';
  if(!this.scene.textures.exists(key)||!claimFx(this.counts,this.limits,layer))return false;
  const i=this.counts[layer]-1;let obj=this.pool[layer][i];
  if(!obj){obj=this.scene.add.image(0,0,key,frame).setDepth(3.6);this.pool[layer].push(obj);}
  if(obj.texture.key!==key||String(obj.frame.name)!==String(frame))obj.setTexture(key,frame);
  obj.setOrigin(.5).setFlipX(false).setPosition(x,y).setDisplaySize(size,size).setRotation(rotation).setAlpha(alpha).setVisible(true);if(tint===undefined)obj.clearTint();else obj.setTint(tint);return true;
 }
 forestCast(f:any,job:string,target?:any){
  const p=effectProgress(f),a=Math.min(1,(1-p)*2.8),r=Math.max(13,f.radius||20);
  if((f.kind==='slash'||f.kind==='attack')&&job==='warrior'){
   const l=warriorBasicFxLayout(f,p);
   return this.forestEffect(0,l.x,l.y,l.size,l.opacity,l.angle);
  }
  if(f.kind==='hitSpark'){
   const offset=target?.kind==='boss'?22:25,kind=f.kindOfHit||'';
   const tint=f.crit?undefined:/ice|frozen|frost/.test(kind)?0xc2e9ff:/lightning|bolt/.test(kind)?0xd6baff:({fox:0xe4c3ff,cat:0xd5c1ff,flower:0xd8f0b1,summoner:0xbcdde6} as Record<string,number>)[job];
   return this.forestEffect(1,f.x,f.y-offset,(f.crit?91:65)*(.72+.27*Math.sin(Math.PI*Math.min(1,p+.15))),a,Math.atan2(f.dirY||0,f.dirX||1)*.15,tint);
  }
  if(f.kind==='playerImpact')return this.forestEffect(1,f.x,f.y-33,62*(.75+.25*Math.sin(p*Math.PI)),a,.1,0xff9878);
  return false;
 }
 private fenrirImage(key:string,frame:number,x:number,y:number,w:number,h:number,alpha:number,depth:number,angle=0,flip=false,originY=.5){
  if(!this.scene.textures.exists(key)||this.fenrirUsed>=36||alpha<=.01)return false;
  const i=this.fenrirUsed++;let obj=this.fenrirPool[i];if(!obj){obj=this.scene.add.image(0,0,key,frame);this.fenrirPool.push(obj);}
  obj.setTexture(key,frame).setDepth(depth).setOrigin(.5,originY).setPosition(x,y).setDisplaySize(w,h).setRotation(angle).setAlpha(alpha).setVisible(true).setFlipX(flip).clearTint();return true;
 }
 fenrirTornado(q:any){
  const p=fenrirTornadoVisual(q,this.reduced.matches);
  return this.fenrirImage('fenrir-tornado-loop',p.frame,p.x,p.y,p.width,p.height,p.alpha,1.12);
 }
 private fenrirInk(l:any){return l&&this.fenrirImage(l.atlas==='wolf'?FENRIR_WOLF_FX_KEY:FENRIR_SKILL_FX_KEY,l.frame,l.x,l.y,l.width,l.height,l.opacity,l.layer==='ground'?1.12:3.35,l.angle);}
 fenrirPlayerCast(f:any){return this.fenrirInk(fenrirSkillFx(f,effectProgress(f),this.reduced.matches));}
 fenrirCombo(f:any){for(const l of fenrirComboFx(f,effectProgress(f),this.reduced.matches))this.fenrirInk(l);}
 fenrirMark(e:any,players:any[],now:number){return this.fenrirInk(fenrirMarkVisual(e,players,now,this.reduced.matches));}
 fenrirShadow(f:any){const p=fenrirPounceShadow(f,this.reduced.matches);return p&&this.fenrirImage('fenrir-player-motion-'+p.atlas,p.frame,p.x,p.y,p.size,p.size,p.opacity,1.65,0,p.flip,.93);}
 // Shared warrior paint placement, driven by the authoritative hit event.
 warriorCast(f:any){
  const revised=warriorSkillFx(f,effectProgress(f),this.reduced.matches);
  if(revised)return this.draw(revised.layer,revised.art,revised.x,revised.y,1,revised.alpha,revised.angle,undefined,undefined,undefined,{width:revised.width,height:revised.height});
  const progress=effectProgress(f),l=warriorPaintLayout(f,'warrior'),z=warriorImpactGeometry(f,'warrior');
  if(f.kind==='warriorCleave'||f.kind==='warriorCounterHit'||f.kind==='slash'&&f.text==='劍氣風暴'){
   const art=f.kind==='warriorCleave'?'warriorCleaveA':'warriorRiposteA';
   return this.draw('impact',art,f.x,f.y-12,49,.90,f.facing||0,progress);
  }
  if(!z)return false;
  if(f.kind==='slash'||f.kind==='attack')return this.forestCast(f,'warrior');
  if(!l)return false;
  const art=l.art||effectArt(f,'warrior');if(!art)return false;
  const pose=effectPose(art,progress,this.reduced.matches);
  // Keep the exact calibrated envelope rather than applying another scale
  // multiplier or offset from the generic skill renderer.
  return this.draw('impact',art,l.x,l.y,1,.91,l.angle,undefined,undefined,{...pose,size:1,angle:z.shape==='circle'?pose.angle:0},{width:l.width,height:l.height},f.kind==='guard'?undefined:inkFrame(art,f.kind,f)??undefined);
 }
 spiritOrb(q:any,t:number){
  if(!this.scene.textures.exists(MAGE_SPIRIT_ORB)||!claimFx(this.counts,this.limits,'shot'))return false;
  const i=this.counts.shot-1;let obj=this.pool.shot[i];if(!obj){obj=this.scene.add.image(0,0,MAGE_SPIRIT_ORB).setDepth(3.6);this.pool.shot.push(obj);}
  const art=rangedFxLoop('mage','mageSpiritOrb',t,this.reduced.matches,560),ref=art?fxFrame(art):null,key=ref?'vfx-'+ref.atlas:MAGE_SPIRIT_ORB;
  if(this.scene.textures.exists(key)){if(obj.texture.key!==key||ref&&String(obj.frame.name)!==String(ref.frame))obj.setTexture(key,ref?.frame);}
  else if(obj.texture.key!==MAGE_SPIRIT_ORB)obj.setTexture(MAGE_SPIRIT_ORB);
  const size=51*(this.reduced.matches?1:.97+.03*Math.sin(t*.018));
  obj.setOrigin(.62,.5).setPosition(q.x,q.y).setDisplaySize(size,size).setRotation(Math.atan2(q.dy||0,q.dx||0)).setAlpha(.98).setVisible(true).setFlipX(false).clearTint();return true;
 }
 mageCast(f:any){
  const progress=effectProgress(f),l=magePaintLayout(f,'mage',progress,this.reduced.matches);if(!l||f.miss)return false;
  const art=effectArt(f,'mage');if(!art)return false;
  const pose=effectPose(art,magePoseProgress(f.kind,progress),this.reduced.matches,'mage');
  // Actual ground extent is calibrated to the visible alpha envelope;
  // don't apply the generic capped square or raised impact offset.
  const ground=f.kind==='iceWall'||f.kind==='blindMist';
  return this.draw(ground?'ground':'impact',art,l.x,l.y,l.size,ground?.78:.90,l.angle,undefined,undefined,{...pose,size:1,angle:0},undefined,inkFrame(art,f.kind,f)??undefined);
 }
 // Consume the same fixed phases as the skill guide. Return only layers
 // denied by the bounded GPU pool, so gameplay can draw a small fallback.
 flowerChargeOrb(p:any,t:number){
  const l=flowerChargeOrbVisual(p,t,this.reduced.matches);if(!l)return false;
  return this.draw('shot',rangedFxLoop('flower',smoothCelBase(l.art),l.age*1000,this.reduced.matches,890)||l.art,l.x,l.y,l.size,l.opacity);
 }
 flowerChargeLand(f:any){
  const l=flowerChargeLandingVisual(f,effectProgress(f),this.reduced.matches);if(!l)return false;
  return this.draw(l.tier===2?'ground':'impact',rangedFxKey('flower',smoothCelBase(l.art),effectProgress(f),this.reduced.matches)||l.art,l.x,l.y,l.size,l.opacity);
 }
 catCharge(f:any){
  const layers=catChargeVisual(f,effectProgress(f),this.reduced.matches);if(!layers)return [];
  return layers.filter(l=>!this.draw(l.layer,rangedFxKey('cat',smoothCelBase(l.art),effectProgress(f),this.reduced.matches)||l.art,l.x,l.y,1,l.opacity,l.angle,undefined,undefined,undefined,{width:l.width,height:l.height}));
 }
 catSlash(f:any,job:string){
  const layers=catSlashVisual(f,job,effectProgress(f),this.reduced.matches);if(!layers)return [];
  return layers.filter(l=>!this.draw(l.role==='strike'?'ground':'impact',catSlashSmoothArt(l,f,effectProgress(f),this.reduced.matches),l.x,l.y,1,l.opacity,l.angle,undefined,undefined,undefined,{width:l.width,height:l.height}));
 }
 classCast(f:any,job:string){
  const l=classPaintLayout(f,job),art=effectArt(f,job);if(!l||!art)return false;
  const pose=effectPose(art,effectProgress(f),this.reduced.matches,job);
  return this.draw('ground',art,l.x,l.y,1,.86,l.angle,undefined,undefined,{...pose,size:1,angle:0},{width:l.width,height:l.height});
 }
 foxCast(f:any){const l=foxVisualLayout(f,'fox');if(!l)return false;
  const pose=effectPose(l.art,effectProgress(f),this.reduced.matches,'fox');
  return this.draw(l.layer,l.art,l.x,l.y,1,l.opacity,l.angle,undefined,l.tint,{...pose,size:1,angle:0},{width:l.width,height:l.height});}
 archerCast(f:any){
  const l=archerPaintLayout(f,'archer'),art=effectArt(f,'archer');if(!l||!art)return false;
  const pose=archerFlashPose(f,art,this.reduced.matches);
  return this.draw(archerGroundLayer(f,l)?'ground':'impact',art,l.x,l.y,1,f.kind==='trap'?.84:.93,l.angle,undefined,f.starLinked?undefined:f.archerTint,{...pose,size:1,angle:0},{width:l.width,height:l.height});
 }
 basicCharge(v:any){
  if(v.job==='water')return this.waterEffect({kind:'waterOrbVisual',x:v.focusX,y:v.focusY,chargeTier:v.tier,visualSize:v.focusSize*.9,alpha:.85},0);
  if(v.job==='fenrir'){const key=v.wolf?FENRIR_WOLF_FX_KEY:FENRIR_SKILL_FX_KEY;return this.fenrirImage(key,6*8+3,v.x,v.y+4,v.haloWidth,v.haloHeight,.45+.3*v.energy,1.12)||false;}
  const a=this.draw('ground',v.ground,v.x,v.y+6,1,.49+.21*v.energy,0,undefined,v.color,undefined,{width:v.haloWidth,height:v.haloHeight});
  const aspect=v.kind==='spirit'||v.kind==='moon'?{width:v.focusSize,height:v.focusSize}:v.kind==='blade'?{width:v.focusSize*.86,height:v.focusSize*1.26}:{width:v.focusSize*1.25,height:v.focusSize*.52};
  const focus=this.draw('windup',v.art,v.focusX,v.focusY,1,.86,v.kind==='spirit'?0:v.weaponAngle,undefined,v.core,undefined,aspect);return a||focus;
 }
 summonCast(f:any,job?:string){const art=summonVisual(f,effectProgress(f),job);if(!art)return false;let drawn=false;
  for(const l of art){if(l.brush!==undefined){const smooth=l.smoothArt?rangedFxKey('summoner',l.smoothArt,effectProgress(f),this.reduced.matches):null;if(smooth&&this.draw(l.layer,smooth,l.x,l.y,1,l.opacity,l.angle,undefined,l.tint,undefined,{width:l.width,height:l.height})){drawn=true;continue;}drawn=this.worldBrush(l.brush,l.x,l.y,l.width,l.height,l.opacity*Math.min(1,(1-effectProgress(f))*2.6),l.angle,true)||drawn;continue;}const pose=effectPose(l.art,effectProgress(f),this.reduced.matches,'summoner');
   drawn=this.draw(l.layer,l.art,l.x,l.y,1,l.opacity,l.angle,undefined,l.tint,{...pose,size:1,angle:0},{width:l.width,height:l.height})||drawn;}
  return drawn;
 }
 shot(q:any,job:string,t:number){
  if(q.delay>0)return false;const sShot=summonShot(q,job);if(sShot){const pose=projectilePose(sShot.art,t,this.reduced.matches,'summoner')||(sShot.vertical?effectPose(sShot.art,this.reduced.matches?.25:.25+(Math.floor(t/90)%2)*.25,this.reduced.matches):null);
   return this.draw('shot',sShot.art,sShot.x,sShot.y,1,.97,sShot.angle,undefined,sShot.tint,pose?{...pose,size:1,angle:0,alpha:1}:undefined,{width:sShot.width,height:sShot.height});}
  const charge=archerChargeShot(q,t,this.reduced.matches);if(charge)return this.draw('shot',charge.art,charge.x,charge.y,1,.99,charge.angle,undefined,undefined,undefined,{width:charge.width,height:charge.height});if(q.type==='warriorWave'){const art=warriorWaveArt(q,t,this.reduced.matches);return this.draw('shot',art,q.x,q.y-15,1,.97,q.angle||0,undefined,undefined,undefined,{width:48,height:54});}if(isMageSpiritOrb(q,job))return this.spiritOrb(q,t);const art=projectileArt(q,job);if(!art)return false;
  if(q.type==='rain'){if(!archerRainVisible(q))return true;return this.draw('shot','archerRainA',q.x,q.y,q.radius/.487,.94,0,undefined,archerVisualTint('rain',q.mods),{...rainPose(q,this.reduced.matches),size:1,angle:0});}
  const aShot=archerShotLayout(q,job);if(aShot)return this.draw('shot',aShot.art,aShot.x,aShot.y,1,.97,aShot.angle,undefined,aShot.tint,{...projectilePose(aShot.art,t,this.reduced.matches,'archer'),size:1,angle:0},{width:aShot.width,height:aShot.height});
  const size=art==='vineA'?(q.type==='vineBolt'?87:56):q.type==='fire'?88:q.type==='foxfire'?59:q.type==='moonBlade'?66:q.type==='bolt'?53:q.type==='summonFeather'?68:q.kind==='backshot'?84:61,
    ang=Math.atan2(q.dy||0,q.dx||0),pulse=this.reduced.matches?1:.95+.06*Math.sin(t*.016);
  // The tip stays near the hit position; the brush trail extends behind it.
  return this.draw('shot',art,q.x-(q.dx||0)*size*.17,q.y-(this.inkWorld?29:14)-(q.dy||0)*size*.17,size*pulse,.96,ang,undefined,job==='summoner'?(q.type==='summonFeather'?0xe8dfff:0xdbb4ff):undefined,projectilePose(art,t,this.reduced.matches,job));
 }
 persistent(e:any,t:number){if(e.art==='eagleFocusA')return this.draw('ground',e.art,e.x,e.y,e.size,e.opacity,0,undefined,e.tint,sustainPose(e.art,t,e.ttl,this.reduced.matches,true));return this.draw(e.layer,e.art,e.x,e.y,e.size,e.opacity,e.angle,undefined,e.tint,sustainPose(e.art,t,e.ttl,this.reduced.matches,true));}
 ground(art:string,x:number,y:number,r:number,t:number,opacity=.53,ttl=Infinity){
  return this.draw('ground',art,x,y,r*2.05,opacity,0,undefined,undefined,sustainPose(art,t,ttl,this.reduced.matches,true));
 }
 roseSprite=(frame:number,x:number,y:number,width:number,height:number,alpha:number,angle=0,_ground=false)=>{
  // Rose skills and feathers sit between the floor and actors.
  // The vector projectile core stays readable after the bitmap budget is exhausted.
  if(alpha<=.01)return true;
  if(!this.scene.textures.exists(ROSE_INK_ATLAS)||this.counts.total>=this.limits.total||this.roseUsed>=12)return false;
  this.counts.total++;const i=this.roseUsed++;let obj=this.roseFloor[i];if(!obj){obj=this.scene.add.image(0,0,ROSE_INK_ATLAS,frame).setDepth(1.12);this.roseFloor.push(obj);}
  if(obj.texture.key!==ROSE_INK_ATLAS||String(obj.frame.name)!==String(frame))obj.setTexture(ROSE_INK_ATLAS,frame);
  obj.setOrigin(.5).setFlipX(false).setPosition(x,y).setDisplaySize(width,height).setRotation(angle).setAlpha(alpha).setVisible(true).clearTint();return true;
 }
 rootSprite=(frame:number,x:number,y:number,width:number,height:number,alpha:number,angle=0,_ground=false)=>{
  // Root fissures, core spirals and spores sit between the floor and actors.
  // Eight fissure branches fit even in cheap mode; honor the global FX cap.
  if(alpha<=.01)return true;
  if(!this.scene.textures.exists(ROOT_INK_ATLAS)||this.counts.total>=this.limits.total||this.rootUsed>=8)return false;
  this.counts.total++;const i=this.rootUsed++;let obj=this.rootFloor[i];if(!obj){obj=this.scene.add.image(0,0,ROOT_INK_ATLAS,frame).setDepth(1.12);this.rootFloor.push(obj);}
  if(obj.texture.key!==ROOT_INK_ATLAS||String(obj.frame.name)!==String(frame))obj.setTexture(ROOT_INK_ATLAS,frame);
  obj.setOrigin(.5).setFlipX(false).setPosition(x,y).setDisplaySize(width,height).setRotation(angle).setAlpha(alpha).setVisible(true).clearTint();return true;
 }
 amberSprite=(frame:number,x:number,y:number,width:number,height:number,alpha:number,angle=0,ground=false)=>{
  const layer:Layer=ground?'ground':'impact';
  if(alpha<=.01)return true;
  if(!this.scene.textures.exists(AMBER_INK_ATLAS)||!claimFx(this.counts,this.limits,layer))return false;
  const i=this.counts[layer]-1;let obj=this.pool[layer][i];if(!obj){obj=this.scene.add.image(0,0,AMBER_INK_ATLAS,frame).setDepth(ground?1.12:3.6);this.pool[layer].push(obj);}
  if(obj.texture.key!==AMBER_INK_ATLAS||String(obj.frame.name)!==String(frame))obj.setTexture(AMBER_INK_ATLAS,frame);
  obj.setOrigin(.5).setFlipX(false).setPosition(x,y).setDisplaySize(width,height).setOrigin(.5).setRotation(angle).setAlpha(alpha).setVisible(true).clearTint().setFlipX(false);return true;
 }
 venomSprite=(frame:number,x:number,y:number,width:number,height:number,alpha:number,angle=0,ground=false)=>{
  const layer:Layer=ground?'ground':'impact';
  if(alpha<=.01)return true;
  if(!this.scene.textures.exists(VENOM_INK_ATLAS)||!claimFx(this.counts,this.limits,layer))return false;
  const i=this.counts[layer]-1;let obj=this.pool[layer][i];if(!obj){obj=this.scene.add.image(0,0,VENOM_INK_ATLAS,frame).setDepth(ground?1.12:3.6);this.pool[layer].push(obj);}
  if(obj.texture.key!==VENOM_INK_ATLAS||String(obj.frame.name)!==String(frame))obj.setTexture(VENOM_INK_ATLAS,frame);
  obj.setOrigin(.5).setFlipX(false).setPosition(x,y).setDisplaySize(width,height).setOrigin(.5).setRotation(angle).setAlpha(alpha).setVisible(true).clearTint().setFlipX(false);return true;
 }
 bloomSprite=(frame:number,x:number,y:number,width:number,height:number,alpha:number,angle=0,ground=false)=>{
  const layer:Layer=ground?'ground':'impact';
  if(alpha<=.01)return true;
  if(!this.scene.textures.exists(BLOOM_INK_ATLAS)||!claimFx(this.counts,this.limits,layer))return false;
  const i=this.counts[layer]-1;let obj=this.pool[layer][i];if(!obj){obj=this.scene.add.image(0,0,BLOOM_INK_ATLAS,frame).setDepth(ground?1.12:3.6);this.pool[layer].push(obj);}
  if(obj.texture.key!==BLOOM_INK_ATLAS||String(obj.frame.name)!==String(frame))obj.setTexture(BLOOM_INK_ATLAS,frame);
  obj.setOrigin(.5).setFlipX(false).setPosition(x,y).setDisplaySize(width,height).setOrigin(.5).setRotation(angle).setAlpha(alpha).setVisible(true).clearTint().setFlipX(false);return true;
 }
 starSprite=(frame:number,x:number,y:number,width:number,height:number,alpha:number,angle=0,ground=false)=>{
  const layer:Layer=ground?'ground':'impact';
  if(alpha<=.01)return true;
  if(!this.scene.textures.exists(STAR_INK_ATLAS)||!claimFx(this.counts,this.limits,layer))return false;
  const i=this.counts[layer]-1;let obj=this.pool[layer][i];if(!obj){obj=this.scene.add.image(0,0,STAR_INK_ATLAS,frame).setDepth(ground?1.12:3.6);this.pool[layer].push(obj);}
  if(obj.texture.key!==STAR_INK_ATLAS||String(obj.frame.name)!==String(frame))obj.setTexture(STAR_INK_ATLAS,frame);
  obj.setOrigin(.5).setFlipX(false).setPosition(x,y).setDisplaySize(width,height).setOrigin(.5).setRotation(angle).setAlpha(alpha).setVisible(true).clearTint().setFlipX(false);return true;
 }
 wardenSprite=(frame:number,x:number,y:number,width:number,height:number,alpha:number,angle=0,ground=false)=>{
  const layer:Layer=ground?'ground':'impact';
  if(alpha<=.01)return true;
  if(!this.scene.textures.exists(WARDEN_INK_ATLAS)||!claimFx(this.counts,this.limits,layer))return false;
  const i=this.counts[layer]-1;let obj=this.pool[layer][i];if(!obj){obj=this.scene.add.image(0,0,WARDEN_INK_ATLAS,frame).setDepth(ground?1.12:3.6);this.pool[layer].push(obj);}
  if(obj.texture.key!==WARDEN_INK_ATLAS||String(obj.frame.name)!==String(frame))obj.setTexture(WARDEN_INK_ATLAS,frame);
  obj.setOrigin(.5).setFlipX(false).setPosition(x,y).setDisplaySize(width,height).setOrigin(.5).setRotation(angle).setAlpha(alpha).setVisible(true).clearTint().setFlipX(false);return true;
 }
 foxGhostSprite=(frame:number,x:number,y:number,width:number,height:number,alpha:number,angle=0,ground=false)=>{
  const key='fox-ghost-orb',layer:Layer='impact';if(alpha<=.01)return true;
  if(!this.scene.textures.exists(key)||!claimFx(this.counts,this.limits,layer))return false;
  const i=this.counts[layer]-1;let obj=this.pool[layer][i];if(!obj){obj=this.scene.add.image(0,0,key).setDepth(3.6);this.pool[layer].push(obj);}
  if(obj.texture.key!==key)obj.setTexture(key);obj.setOrigin(.5).setFlipX(false).setPosition(x,y).setDisplaySize(width,height).setRotation(0).setAlpha(alpha).setVisible(true).clearTint();return true;
 }
 foxBossSprite=(frame:number,x:number,y:number,width:number,height:number,alpha:number,angle=0,ground=false)=>{
  const layer:Layer=ground?'ground':'impact';
  if(alpha<=.01)return true;
  if(!this.scene.textures.exists(FOX_INK_ATLAS)||!claimFx(this.counts,this.limits,layer))return false;
  const i=this.counts[layer]-1;let obj=this.pool[layer][i];if(!obj){obj=this.scene.add.image(0,0,FOX_INK_ATLAS,frame).setDepth(ground?1.12:3.6);this.pool[layer].push(obj);}
  if(obj.texture.key!==FOX_INK_ATLAS||String(obj.frame.name)!==String(frame))obj.setTexture(FOX_INK_ATLAS,frame);
  obj.setOrigin(.5).setFlipX(false).setPosition(x,y).setDisplaySize(width,height).setOrigin(.5).setRotation(angle).setAlpha(alpha).setVisible(true).clearTint().setFlipX(false);return true;
 }
 foxBossClone=(x:number,y:number,size:number,alpha:number,flip:boolean)=>{
  const key='world-boss-shrine-special',layer:Layer='impact';
  if(!this.scene.textures.exists(key)||!claimFx(this.counts,this.limits,layer))return false;
  const i=this.counts[layer]-1;let obj=this.pool[layer][i];if(!obj){obj=this.scene.add.image(0,0,key,1).setDepth(3.6);this.pool[layer].push(obj);}
  obj.setTexture(key,1).setOrigin(.5,.94).setPosition(x,y+8).setDisplaySize(size,size).setRotation(0).setFlipX(flip).setAlpha(alpha).setVisible(true).setTint(0xffaede);return true;
 }
 kingSprite=(frame:number,x:number,y:number,width:number,height:number,alpha:number,angle=0,ground=false)=>{
  const layer:Layer=ground?'ground':'impact';
  if(alpha<=.01)return true;
  if(!this.scene.textures.exists(KING_INK_ATLAS)||!claimFx(this.counts,this.limits,layer))return false;
  const i=this.counts[layer]-1;let obj=this.pool[layer][i];if(!obj){obj=this.scene.add.image(0,0,KING_INK_ATLAS,frame).setDepth(ground?1.12:3.6);this.pool[layer].push(obj);}
  if(obj.texture.key!==KING_INK_ATLAS||String(obj.frame.name)!==String(frame))obj.setTexture(KING_INK_ATLAS,frame);
  obj.setOrigin(.5).setFlipX(false).setPosition(x,y).setDisplaySize(width,height).setOrigin(.5).setRotation(angle).setAlpha(alpha).setVisible(true).clearTint().setFlipX(false);return true;
 }
 kingAfterimage=(x:number,y:number,size:number,alpha:number,flip:boolean)=>{
  const key='world-boss-castle',layer:Layer='impact';
  if(!this.scene.textures.exists(key)||!claimFx(this.counts,this.limits,layer))return false;
  const i=this.counts[layer]-1;let obj=this.pool[layer][i];if(!obj){obj=this.scene.add.image(0,0,key,2).setDepth(3.6);this.pool[layer].push(obj);}
  obj.setTexture(key,2).setOrigin(.5,.94).setPosition(x,y+8).setDisplaySize(size,size).setRotation(0).setFlipX(flip).setAlpha(alpha).setVisible(true).setTint(0xcbb0ff);return true;
 }
 dragonSprite=(frame:number,x:number,y:number,width:number,height:number,alpha:number,angle=0,ground=false)=>{
  const layer:Layer=ground?'ground':'impact';
  if(alpha<=.01)return true;
  if(!this.scene.textures.exists(DRAGON_INK_ATLAS)||!claimFx(this.counts,this.limits,layer))return false;
  const i=this.counts[layer]-1;let obj=this.pool[layer][i];if(!obj){obj=this.scene.add.image(0,0,DRAGON_INK_ATLAS,frame).setDepth(ground?1.12:3.6);this.pool[layer].push(obj);}
  if(obj.texture.key!==DRAGON_INK_ATLAS||String(obj.frame.name)!==String(frame))obj.setTexture(DRAGON_INK_ATLAS,frame);
  obj.setOrigin(.5).setFlipX(false).setPosition(x,y).setDisplaySize(width,height).setRotation(angle).setAlpha(alpha).setVisible(true).clearTint();return true;
 }
 private frostSprite(frame:number,pose:any,layer:Layer='impact'){
  if(pose.alpha<=.015)return true;
  if(!this.scene.textures.exists(FROST_INK_ATLAS)||!claimFx(this.counts,this.limits,layer))return false;
  const i=this.counts[layer]-1;let obj=this.pool[layer][i];
  if(!obj){obj=this.scene.add.image(0,0,FROST_INK_ATLAS,frame).setDepth(layer==='ground'?1.12:layer==='windup'?2.8:3.6);this.pool[layer].push(obj);}
  if(obj.texture.key!==FROST_INK_ATLAS||String(obj.frame.name)!==String(frame))obj.setTexture(FROST_INK_ATLAS,frame);
  obj.setOrigin(.5).setFlipX(false).setPosition(pose.x,pose.y).setDisplaySize(pose.width,pose.height).setRotation(pose.angle||0).setAlpha(pose.alpha).setVisible(true).clearTint();return true;
 }
 // Small-monster impacts use the same painted frost vocabulary at the real
 // hit dimensions, with their silhouette kept above the ground effects.
 iceMobImpact(f:any){
  const p=effectProgress(f),fade=Math.min(1,(1-p)*2),r=f.radius,a=f.angle||0;
  if(f.shape==='strip'){
   return this.frostSprite(FROST_INK_FRAMES.breath,{x:f.x+Math.cos(a)*r*.5,y:f.y+Math.sin(a)*r*.5,width:r,height:f.halfWidth*2,angle:a,alpha:.85*fade},'ground');
  }
  if(f.shape==='sector'){
   const w=r*2*Math.sin(f.halfAngle);
   return this.frostSprite(FROST_INK_FRAMES.mist,{x:f.x+Math.cos(a)*r*.5,y:f.y+Math.sin(a)*r*.5,width:r,height:w,angle:a,alpha:.88*fade},'ground');
  }
  return this.frostSprite(FROST_INK_FRAMES.shatter,{x:f.x,y:f.y-r*.15,width:r*1.8,height:r*1.8,angle:0,alpha:.9*fade},'ground');
 }
 frostBearFall(z:any,p:number){
  return this.frostSprite(FROST_INK_FRAMES.icicle,frostIciclePose(z,p,this.reduced.matches));
 }
 frostBearWindup(e:any,z:any,p:number){
  if(z.shape==='sector'&&p>.24){
   const face=z.angle||0,mouth=frostMouth(e,forestBossFrame(e),Math.cos(face)<-.15),len=32+36*p;
   const a=Math.atan2(Math.sin(face)*.65+.36,Math.cos(face));
   this.frostSprite(FROST_INK_FRAMES.breath,{x:mouth.x+Math.cos(a)*len*.48,y:mouth.y+Math.sin(a)*len*.48,width:len,height:20+11*p,angle:a,alpha:.38+.38*p},'windup');
  }
 }
 frostBear(f:any,enemy?:any){
  const p=effectProgress(f),a=f.angle||0,r=f.radius,reduced=this.reduced.matches;
  if(f.shape==='sector'){
   const drawn=this.frostSprite(FROST_INK_FRAMES.mist,frostMistPose(f,p,reduced));
   if(drawn&&p<.60){const from=enemy||{x:f.fromX??f.x,y:f.fromY??f.y};const mouth=frostMouth(from,enemy?forestBossFrame(enemy):2,Math.cos(a)<-.15);
    this.frostSprite(FROST_INK_FRAMES.breath,frostBreathPose(f,p,mouth,reduced));}
   return drawn;
  }
  if(f.shape==='strip'){
   this.frostSprite(FROST_INK_FRAMES.crack,{x:f.x+Math.cos(a)*r*.5,y:f.y+Math.sin(a)*r*.5,width:r,height:f.halfWidth*2,angle:a,alpha:.68*(1-p)},'ground');
   const poses=frostPillarPoses(f,p,reduced);let drawn=0;
   for(const pose of poses)if(this.frostSprite(FROST_INK_FRAMES.pillar,pose))drawn++;
   return drawn===poses.length;
  }
  return this.frostSprite(FROST_INK_FRAMES.shatter,frostShatterPose(f,p,reduced));
 }
 dodgeBrush(f:any){return this.draw('impact','',f.x,f.y-7,61,.68,0,effectProgress(f),undefined,undefined,undefined,11);}
 bossBrush(f:any,forest=false){
  if(f.kind!=='enemy'||f.text||!f.radius)return false;
  const p=effectProgress(f),a=Math.min(1,(1-p)*2),r=f.radius;
  if(f.pattern===TREANT_PATTERNS[1]&&forest&&this.forestEffect(3,f.x,f.y-7,r*1.9,.93*a))return true;
  if(f.pattern===TREANT_PATTERNS[1])return this.draw('impact','',f.x,f.y-8,r*1.45,.88*a,0,p,undefined,undefined,undefined,27);
  if(f.pattern===MUSHROOM_JUMP)return this.draw('impact','',f.x,f.y-10,r*1.45,.81*a,0,p,undefined,undefined,undefined,27);
  if(f.pattern===MUSHROOM_POISON)return this.draw('impact','',f.x,f.y-5,r*1.65,.74*a,0,p,undefined,undefined,undefined,26);
  if(f.pattern===CRYSTAL_PATTERNS[1]){
   const ang=f.angle||0;
   return this.draw('impact','',f.x+Math.cos(ang)*r*.5,f.y+Math.sin(ang)*r*.5,r,.92*a,ang,p,undefined,undefined,{width:r,height:Math.max(6,f.halfWidth*2*.9)},29);
  }
  if(f.pattern===CRYSTAL_MINE||f.pattern===CRYSTAL_SHARD)return this.draw('impact','',f.x,f.y-8,Math.min(95,r*1.8),.85*a,0,p,undefined,undefined,undefined,28);
  // The two collapse phases must keep the mathematically exact safe crescent;
  // use the painted moon's geometry view, not an overlapping raster circle.
  if(f.pattern===MOON_PATTERNS[3]||f.pattern===MOON_COLLAPSE_RETURN)return false;
  return false;
 }
  cast(f:any,job:string,showHit=true){
  if(f.kind==='enemy'&&frostBearPattern(f.pattern))return showHit&&this.frostBear(f);
  const art=effectArt(f,job);if(!art||!showHit||f.kind==='moonField'||f.kind==='lightning'&&Number.isFinite(f.fromX)&&!Number.isFinite(f.toX)||f.kind==='enemy'&&f.inner)return false;
  if((f.kind==='hitSpark'||f.kind==='playerImpact')&&this.counts.impact>=Math.floor(this.limits.impact*.38))return false;
  const progress=effectProgress(f),r=Math.max(13,f.radius||22),direction=directionAware(art),angle=Number.isFinite(f.facing)?f.facing:Number.isFinite(f.fromX)?Math.atan2(f.y-f.fromY,f.x-f.fromX):0;
  const special=playerFxLayout(f,job);if(special)return this.draw(f.kind==='foxDoubleStrike'?'shot':'impact',art,special.x,special.y,special.size,special.opacity,special.angle,progress,undefined,undefined,undefined,inkFrame(art,f.kind,f)??undefined);
  const flower=flowerFxLayout(f);
  if(flower)return this.draw('impact',art,flower.x,flower.y,flower.size,flower.opacity,flower.angle,progress);
  const lance=lancerFxLayout(f);
  if(lance)return this.draw('impact',art,lance.x,lance.y,lance.size,.92,lance.angle,progress,f.text==='架槍反擊'?0xffe4b3:undefined);
  let x=f.x,y=f.y,size=Math.min(310,r*1.95),opacity=.84;
  if(f.kind==='slash'||f.kind==='attack'&&['warrior','cat'].includes(job)){x+=Math.cos(angle)*r*.40;y+=Math.sin(angle)*r*.40-12;size=r*1.53;}
  if(f.kind==='hitSpark'||f.kind==='playerImpact'){size=f.crit?52:Math.max(24,r*1.45);opacity=.94;}
  if(f.kind==='guard'){y-=15;size=Math.max(65,r*2.05)}
  if(f.kind==='lightning')y-=r*.48;
  if(f.kind==='ice')y-=r*.21;
  if(f.kind==='enemy'){size=r*1.85;opacity=.76;}
  if(f.kind==='moonBlade')size=65;
  if(f.kind==='foxOrbit')size=100;
  if(f.kind==='foxRelease')size=188;
  const tint=f.kind==='enemy'&&f.inner&&/火|熔/.test(f.pattern)?0xff9b68:undefined;
  return this.draw('impact',art,x,y,size,opacity,direction?angle:0,progress,tint,undefined,undefined,inkFrame(art,f.kind,f)??undefined);
 }
}
