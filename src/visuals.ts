import {waterPose} from './water-visual.mjs';
import {bossSilhouetteScale} from './boss-visual-scale.mjs';
import {CHAPTER_ELEMENT_IDS,chapterElementStage,c5Mob} from './chapter-five.mjs';
import {fenrirMotionFrame,FENRIR_MOTION_CELL} from './fenrir-motion.mjs';
import {CHAPTER_FOUR_IDS} from './chapter-four.mjs';
import {chapter4Hidden} from './chapter-four-boss.mjs';
import {ICE_MOB_SHEETS,ICE_MOB_CELL,iceMob} from './chapter-four-mobs.mjs';
import {MOB_SMOOTH_SHEETS,BOSS_SMOOTH_SHEETS,monsterSmoothCell,mobSmoothPose,BossSmoothTracker,legacyBossWindup,attackProgress} from './monster-smooth-motion.mjs';
import {RANGED_HERO_CELL,RANGED_HERO_KEYS} from './ranged-smooth-motion.mjs';
import {WARRIOR_SKILL_KEY,WARRIOR_SKILL_CELL} from './warrior-skill-motion.mjs';
import {WARRIOR_SMOOTH_KEY,WARRIOR_SMOOTH_CELL} from './warrior-smooth-motion.mjs';
import {venomHidden,VENOM_PATTERNS} from './venom-serpent.mjs';
import {STAR_PATTERNS} from './star-crown.mjs';
import {WARDEN_PATTERNS} from './moon-warden.mjs';
import {FOX_BOSS_PATTERNS} from './shrine-fox.mjs';
import {KING_PATTERNS,kingHidden,kingDescent} from './phantom-king.mjs';
import {actorVisualScale} from './actor-visual-size.mjs';
import {propWidth,gateHeight} from './world-prop-layout.mjs';
import {WORLD_STAGES,WORLD_HEROES,WORLD_MOBS,WORLD_HERO_CELL,WORLD_BOSS_CELL,WORLD_MOB_CELL,worldInkStage,inkFloorKey,inkFloorFile,worldActorArt,worldPatrolArt,WORLD_MOB_ORIGIN_Y,WORLD_MOB_FOOT_OFFSET} from './world-ink.mjs';
import {FOREST_BOSS_CELL,FOREST_HERO_CELL,FOREST_MOB_CELL,FOREST_BOSS_SIZE,FOREST_HERO_SIZE,FOREST_MOB_SIZE,forestShowcase,forestActorScale,isPaintedTreant,forestBossFrame,forestHeroFrame,forestMobFrame} from './forest-showcase.mjs';
import {moonKnightScale} from './moon-knight.mjs';
import {mushroomAirborne,mushroomScale,mushroomFlight} from './mushroom-boss.mjs';
import {MOTION_SHEETS,motionCell,ActorMotionTracker,paintedActorMotion,nonBossFacingFlip} from './actor-motion.mjs';
import {MOTION_BOUNDS} from './motion-bounds.mjs';
import {ROSE_DRAGON,isRoseDragon} from './rose-dragon.mjs';
import Phaser from 'phaser';
import {actorAttackPose,playerCastPose} from './vfx.mjs';
import {idlePose} from './idle-motion.mjs';
import {patrolPose} from './patrol-motion.mjs';
import {sealGateTexture} from './dungeon-art-layout.mjs';
import {bakeFoxAtlas,foxFrame} from './fox-motion.mjs';
const ACTORS=['lancer','lancer-attack','lancer-sweep','warrior','mage','archer','slime','wolf','spore','wisp','sentry','phantom','forest_boss','marsh_boss','ruins_boss','temple_boss','fox','shrine_boss','lava_lizard','ember','volcano_boss','haunted','mirror','castle_boss','cat','shadowbat','locksentinel','moonprison_boss','frost_wolf','ice_sprite','frost_boss','astrolabe','star_knight','astral_boss','flower','thornling','blight_sprite','bloom_boss','poisoncap','venom_moth','toxin_boss','amber_beetle','pollen_priest','pollen_boss','root_wolf','seed_wisp','roots_boss','rose_knight','orchid_wisp','rose_boss','summoner','summoner-move','summoner-attack','summonWolf','summonWolf-move','summonWolf-attack','summonBird','summonBird-move','summonBird-attack','summonGolem','summonGolem-move','summonGolem-attack'];
export const BLESSINGS:Record<string,{color:number,label:string}>={spring:{color:0x92e6e2,label:'療癒泉'},altar:{color:0xffce8c,label:'古森祭壇'},hunter:{color:0xb9e79c,label:'獵人石碑'},ward:{color:0xaed8ff,label:'守護石'},flame:{color:0xd9b3ff,label:'靈火營地'}};
const MAPS=['forest','marsh','ruins','temple','shrine','volcano','castle','moonprison','frost','astral','bloom','toxin','pollen','roots','rose',...CHAPTER_FOUR_IDS,...CHAPTER_ELEMENT_IDS,'training'];
type G=Phaser.GameObjects.Graphics;
const motionQuery=window.matchMedia('(prefers-reduced-motion: reduce)');
const reduced=()=>motionQuery.matches;
export function loadVisuals(scene:Phaser.Scene){
 scene.load.spritesheet('water-player-orbs','/art/battle/water-player-orbs.webp',{frameWidth:192,frameHeight:192});
 scene.load.spritesheet('water-player-motion','/art/battle/water-player-motion.webp',{frameWidth:176,frameHeight:176});
 scene.load.spritesheet('water-player-fx','/art/battle/water-player-fx.webp',{frameWidth:192,frameHeight:192});
 for(const form of ['human','wolf','transition'])scene.load.spritesheet('fenrir-player-motion-'+form,'/art/fenrir-player/'+form+'-motion.webp',{frameWidth:FENRIR_MOTION_CELL,frameHeight:FENRIR_MOTION_CELL});
 for(const stage of CHAPTER_FOUR_IDS)scene.load.spritesheet('chapter4-boss-'+stage,'/art/battle/chapter4-boss-'+stage+'.webp',{frameWidth:176,frameHeight:176});
 scene.load.spritesheet('chapter6-leviathan-vfx','/art/battle/chapter6-leviathan-vfx.webp',{frameWidth:384,frameHeight:384});
 scene.load.spritesheet('chapter6-leviathan-deep-vfx','/art/battle/chapter6-leviathan-deep-vfx.webp',{frameWidth:384,frameHeight:384});
 scene.load.spritesheet('chapter6-ritual-wave','/art/battle/chapter6-ritual-wave.webp',{frameWidth:768,frameHeight:192});
 scene.load.spritesheet('chapter6-boss-ink','/art/battle/chapter6-boss-ink.webp',{frameWidth:192,frameHeight:192});
 scene.load.spritesheet('chapter5-boss-ink-v2','/art/battle/chapter5-boss-ink-v2.webp',{frameWidth:192,frameHeight:192});
 scene.load.spritesheet('chapter7-v3-parts','/art/battle/chapter7-v3-parts.webp',{frameWidth:192,frameHeight:192});
 scene.load.spritesheet('chapter7-boss-ink','/art/battle/chapter7-boss-ink.webp',{frameWidth:192,frameHeight:192});
 scene.load.spritesheet('chapter8-parts','/art/battle/chapter8-parts.webp',{frameWidth:192,frameHeight:192});
 scene.load.spritesheet('chapter8-effects','/art/battle/chapter8-effects.webp',{frameWidth:192,frameHeight:192});
 for(let n=21;n<=39;n++){scene.load.spritesheet((n>35?'chapter8-':n>30?'chapter7-':n>25?'chapter6-':'chapter5-')+'mobs-'+n,'/art/battle/'+(n>35?'chapter8-':n>30?'chapter7-':n>25?'chapter6-':'chapter5-')+'mobs-'+n+'.webp',{frameWidth:112,frameHeight:112});scene.load.spritesheet((n>35?'chapter8-':n>30?'chapter7-':n>25?'chapter6-':'chapter5-')+'mob-attack-'+n,'/art/battle/'+(n>35?'chapter8-':n>30?'chapter7-':n>25?'chapter6-':'chapter5-')+'mob-attack-'+n+'.webp',{frameWidth:320,frameHeight:192});for(const suffix of (n===25||n===30||n===35)?['a','b']:n===37?['','b']:[''])scene.load.spritesheet((n>35?'chapter8-':n>30?'chapter7-':n>25?'chapter6-':'chapter5-')+'boss-'+n+suffix,'/art/battle/'+(n>35?'chapter8-':n>30?'chapter7-':n>25?'chapter6-':'chapter5-')+'boss-'+n+suffix+'.webp',{frameWidth:176,frameHeight:176});}
 for(const key of ICE_MOB_SHEETS)scene.load.spritesheet(key,'/art/battle/'+key+'.webp',{frameWidth:ICE_MOB_CELL,frameHeight:ICE_MOB_CELL});
 scene.load.image('forest-showcase-floor','/art/battle/forest-showcase-floor.webp');
 scene.load.image('forest-showcase-front','/art/battle/forest-showcase-front.webp');
 scene.load.spritesheet('forest-showcase-boss','/art/battle/forest-showcase-boss.webp',{frameWidth:FOREST_BOSS_CELL,frameHeight:FOREST_BOSS_CELL});
 scene.load.spritesheet('forest-showcase-hero','/art/battle/forest-showcase-hero.webp',{frameWidth:FOREST_HERO_CELL,frameHeight:FOREST_HERO_CELL});
 scene.load.spritesheet(WARRIOR_SKILL_KEY,'/art/battle/warrior-skill-motion.webp',{frameWidth:WARRIOR_SKILL_CELL,frameHeight:WARRIOR_SKILL_CELL});
 for(const key of RANGED_HERO_KEYS)scene.load.spritesheet(key,'/art/battle/'+key+'.webp',{frameWidth:RANGED_HERO_CELL,frameHeight:RANGED_HERO_CELL});
 scene.load.spritesheet(WARRIOR_SMOOTH_KEY,'/art/battle/warrior-smooth-motion.webp',{frameWidth:WARRIOR_SMOOTH_CELL,frameHeight:WARRIOR_SMOOTH_CELL});
 scene.load.spritesheet('forest-showcase-mobs','/art/battle/forest-showcase-mobs.webp',{frameWidth:FOREST_MOB_CELL,frameHeight:FOREST_MOB_CELL});
 scene.load.spritesheet('treant-flower-motion','/art/battle/treant-flower-motion.webp',{frameWidth:144,frameHeight:144});
 for(let i=0;i<MOTION_SHEETS.length;i++)scene.load.spritesheet('actor-motion-'+i,'/art/battle/actor-motion-'+i+'.webp',{frameWidth:motionCell(i),frameHeight:motionCell(i)});
 for(const key of ACTORS)scene.load.image('actor-'+key,'/art/battle/'+key+'.webp');
 for(const key of MAPS){if(key==='forest')scene.load.image('floor-forest','/art/battle/floor-forest.webp');else scene.load.image(inkFloorKey(key),'/art/battle/'+inkFloorFile(key));}
 for(const job of WORLD_HEROES)scene.load.spritesheet('world-hero-'+job,'/art/battle/world-hero-'+job+'.webp',{frameWidth:WORLD_HERO_CELL,frameHeight:WORLD_HERO_CELL});
 scene.load.spritesheet('world-boss-astral-special','/art/battle/world-boss-astral-special.webp',{frameWidth:WORLD_BOSS_CELL,frameHeight:WORLD_BOSS_CELL});
 scene.load.spritesheet('world-boss-moonprison-special','/art/battle/world-boss-moonprison-special.webp',{frameWidth:WORLD_BOSS_CELL,frameHeight:WORLD_BOSS_CELL});
 scene.load.spritesheet('world-boss-shrine-special','/art/battle/world-boss-shrine-special.webp',{frameWidth:WORLD_BOSS_CELL,frameHeight:WORLD_BOSS_CELL});
 scene.load.spritesheet('world-boss-castle-special','/art/battle/world-boss-castle-special.webp',{frameWidth:WORLD_BOSS_CELL,frameHeight:WORLD_BOSS_CELL});
 for(const stage of WORLD_STAGES.filter(k=>k!=='forest'&&k!=='training'&&!chapterElementStage(k)))scene.load.spritesheet('world-boss-'+stage,'/art/battle/world-boss-'+stage+'.webp',{frameWidth:WORLD_BOSS_CELL,frameHeight:WORLD_BOSS_CELL});
 for(const key of [...MOB_SMOOTH_SHEETS,...BOSS_SMOOTH_SHEETS]){const n=monsterSmoothCell(key);scene.load.spritesheet(key,'/art/battle/'+key+'.webp',{frameWidth:n,frameHeight:n});}
 for(const kind of WORLD_MOBS)scene.load.spritesheet('world-mob-'+kind,'/art/battle/world-mob-'+kind+'.webp',{frameWidth:WORLD_MOB_CELL,frameHeight:WORLD_MOB_CELL});
 for(const key of Object.keys(BLESSINGS))scene.load.image('blessing-'+key,'/art/battle/blessing-'+key+'.webp');
 scene.load.image('painted-gate','/art/battle/portal.webp');
 for(const k of ['seal-gate-locked','seal-gate-open'])scene.load.image(k,'/art/battle/'+k+'.webp');
 scene.load.image('painted-chest','/art/battle/chest.webp');
 scene.load.image('royal-chest','/art/battle/chest-royal.webp');
}
const col=(k:string)=>({vineBolt:0xa8dd91,healBloom:0xf7e6ad,bloomField:0xb7dca4,bloomBurst:0xf2adc5,moonBlade:0xe5caff,moonStep:0xc4affb,moonField:0xc4affb,moonBurst:0xe6d5ff,foxfire:0xffb56d,foxOrbit:0xffc27d,foxClone:0xd6afff,foxCharm:0xf6a7e2,foxRelease:0xffdea0,fire:0xff9d49,ice:0x8fdfff,lightning:0xc3abff,bolt:0xb9c6ff,guard:0x8ee9db,break:0xff9b83,rain:0xd8ef9d,arrow:0xe7efb1,trap:0xe7c27b,spin:0xffd58b,slash:0xffe4ae,charge:0xffcd80,heal:0x99f4bf,combo:0xd5bbff,level:0xffe9a0} as Record<string,number>)[k]||0xffe8b7;
export class BattleVisuals {
 sprites:Phaser.GameObjects.Image[]=[];used=0;gates:Phaser.GameObjects.Image[]=[];gateUsed=0;chests:Phaser.GameObjects.Image[]=[];chestUsed=0;shrines:Phaser.GameObjects.Image[]=[];shrineUsed=0;foxMotion:Record<string,any>={};floor:Phaser.GameObjects.Image;foreground?:Phaser.GameObjects.Image;forestShowcase=false;inkWorld=false;motion=new ActorMotionTracker();bossMotion=new BossSmoothTracker();
 constructor(private scene:Phaser.Scene,private quality:any){this.floor=scene.add.image(480,320,'floor-forest').setDisplaySize(960,640).setDepth(-2);if(!reduced()){for(const key of ['actor-fox','actor-shrine_boss']){if(scene.textures.exists(key==='actor-fox'?'world-hero-fox':'world-boss-shrine'))continue;try{const atlas=bakeFoxAtlas(scene,key,key==='actor-shrine_boss');if(atlas)this.foxMotion[key]=atlas;}catch{ /* static sprite fallback */ }}}}
 stage(key:string){
  const k=inkFloorKey(key);this.inkWorld=worldInkStage(key)&&this.scene.textures.exists(k);this.forestShowcase=this.inkWorld&&key==='forest';
  if(this.forestShowcase&&this.scene.textures.exists('forest-showcase-front')){if(!this.foreground)this.foreground=this.scene.add.image(480,320,'forest-showcase-front').setDisplaySize(960,640).setDepth(.6);this.foreground.setVisible(true);}else this.foreground?.setVisible(false);
  const use=this.inkWorld?k:'floor-'+key;
  if(!this.scene.textures.exists(use)){this.floor.setVisible(false);return false;}
  this.floor.setVisible(true).setTexture(use).setDisplaySize(960,640);
  // The opaque floor already includes its four illustrated borders.
  // Repainting those strips ABOVE actors/portals clipped the upper 4% of
  // tall sprites (especially victory gates). Keep all decorative map art
  // below the interactive objects, and leave world/camera bounds unchanged.
  return true;
 }
 begin(scope='',t=0){this.motion.begin(scope,t);this.bossMotion.begin(scope,t);this.used=0;this.gateUsed=0;this.chestUsed=0;this.shrineUsed=0}
 end(){for(let i=this.used;i<this.sprites.length;i++)this.sprites[i].setVisible(false);for(let i=this.gateUsed;i<this.gates.length;i++)this.gates[i].setVisible(false);for(let i=this.chestUsed;i<this.chests.length;i++)this.chests[i].setVisible(false);for(let i=this.shrineUsed;i<this.shrines.length;i++)this.shrines[i].setVisible(false)}
 hasSealedGateArt(o:any){const texture=sealGateTexture(o);return !!texture&&this.scene.textures.exists(texture);}
 gate(g:G,o:any,c:number,t:number){
  const sealed=this.hasSealedGateArt(o),key=sealed?sealGateTexture(o)!:'painted-gate';
  if(!this.scene.textures.exists(key))return false;
  const i=this.gateUsed++;let s=this.gates[i];if(!s){s=this.scene.add.image(0,0,key).setOrigin(.5,.91).setDepth(1.5);this.gates.push(s)}
  if(s.texture.key!==key)s.setTexture(key);
  const r=o.radius,pulse=this.quality.cheap?.65:.5+.5*Math.sin(t/350),h=gateHeight(r,o.y,sealed),w=h*s.width/s.height;
  g.fillStyle(0x10232c,.48).fillEllipse(o.x,o.y+12,r*2,23);g.fillStyle(c,.12).fillEllipse(o.x,o.y+9,r*1.8,24);g.lineStyle(3,c,.82).strokeEllipse(o.x,o.y+9,r*1.8,24);
  s.setVisible(true).setPosition(o.x,o.y+12).setDisplaySize(w,h);
  if(sealed){s.clearTint();return true;}
  s.setTint(Phaser.Display.Color.GetColor(Math.min(255,165+(c>>16)*.36),Math.min(255,165+((c>>8)&255)*.36),Math.min(255,165+(c&255)*.36)));
  // Route colors stay visible on a distinct ring and glowing inset, even with particles off.
  g.fillStyle(c,.18+pulse*.13).fillEllipse(o.x,o.y-17,r*.82,r*1.3);
  if(!this.quality.cheap)for(let j=0;j<4;j++){const a=t*.001+j*Math.PI/2;g.fillStyle(c,.72).fillCircle(o.x+Math.cos(a)*r*.70,o.y+5+Math.sin(a)*12,2)}
  return true;
 }
 chest(g:G,o:any,royal:boolean,t:number,claimed=false){
  const key=royal?'royal-chest':'painted-chest';if(!this.scene.textures.exists(key))return false;
  const i=this.chestUsed++;let s=this.chests[i];if(!s){s=this.scene.add.image(0,0,key).setOrigin(.5,.83).setDepth(1.5);this.chests.push(s)}
  if(s.texture.key!==key)s.setTexture(key);
  const width=propWidth(royal?'royalChest':'chest'),height=width*s.height/s.width,radius=royal?38:32,c=royal?0xe5b4ff:0xffd18a;
  g.fillStyle(0x112024,.45).fillEllipse(o.x,o.y+10,width,16);
  if(!claimed){g.fillStyle(c,.10).fillEllipse(o.x,o.y+8,radius*1.9,24);g.lineStyle(2,c,.72).strokeEllipse(o.x,o.y+8,radius*1.9,24);}
  s.setVisible(true).setPosition(o.x,o.y+9).setDisplaySize(width,height).setAlpha(claimed?.68:1);
  if(claimed)s.setTint(0xb3b5ab);else s.clearTint();
  if(!claimed&&!this.quality.cheap){const a=t*.002;g.fillStyle(c,.6).fillCircle(o.x+Math.cos(a)*radius*.66,o.y-15-Math.sin(a)*8,2.2)}
  return true;
 }
 shrine(g:G,o:any,route:string,claimed:boolean,t:number){
  const key='blessing-'+route,style=BLESSINGS[route];if(!style||!this.scene.textures.exists(key))return false;
  const i=this.shrineUsed++;let s=this.shrines[i];if(!s){s=this.scene.add.image(0,0,key).setOrigin(.5,.88).setDepth(1.5);this.shrines.push(s)}
  if(s.texture.key!==key)s.setTexture(key);
  const c=style.color,w=propWidth(route),h=w*s.height/s.width,pulse=reduced()?.5:.5+.5*Math.sin(t*.0025);
  g.fillStyle(0x102521,.55).fillEllipse(o.x,o.y+14,89,29);
  if(!claimed){g.fillStyle(c,.12+pulse*.06).fillEllipse(o.x,o.y+10,104,36);g.lineStyle(2,c,.85).strokeEllipse(o.x,o.y+10,92,28);g.lineStyle(1,0xffe9bc,.65).strokeEllipse(o.x,o.y+10,102,34);
   // Engraved four cardinal runes; no new emitters or full-screen filters.
   for(let j=0;j<4;j++){const a=j*Math.PI/2,x=o.x+Math.cos(a)*44,y=o.y+10+Math.sin(a)*14;g.fillStyle(c,.88).fillTriangle(x-3,y,x,y-4,x+3,y);g.fillTriangle(x-3,y,x,y+4,x+3,y);}
   for(let j=0;j<(this.quality.cheap?3:6);j++){const a=reduced()?j*2.4:t*.0015+j*2.4,xx=o.x+Math.cos(a)*34,yy=o.y-22-(reduced()?j*5:((t*.013+j*15)%43));g.fillStyle(c,.70).fillCircle(xx,yy,1.8);}
  }
  s.setVisible(true).setPosition(o.x,o.y+12).setDisplaySize(w,h).setAlpha(claimed?.68:1);
  if(claimed)s.setTint(0xb3c5b7);else s.clearTint();return true;
 }
 actor(g:G,o:any,t:number,stage:string){
  if(o.job==='water'){const frame=waterPose(o,this.motion.observe(o),reduced(),t/1000),key=frame.key;if(this.scene.textures.exists(key)){let sprite=this.sprites[this.used++];if(!sprite){sprite=this.scene.add.image(0,0,key).setDepth(2+this.used*.001);this.sprites.push(sprite);}const size=FOREST_HERO_SIZE*actorVisualScale(stage,o);sprite.setTexture(key,frame.frame).setVisible(true).setOrigin(.5,.93).setPosition(o.x,o.y+6).setDisplaySize(size,size).setAngle(0).setFlipX(frame.flip).setAlpha(1).clearTint();g.fillStyle(0x081c26,.22).fillEllipse(o.x,o.y+5,size*.4,size*.11);return true;}}
  if(o.job==='fenrir'&&o.hp>0){const frame=fenrirMotionFrame(o,t/1000,this.motion.observe(o),reduced()),key='fenrir-player-motion-'+frame.atlas;if(this.scene.textures.exists(key)){let sprite=this.sprites[this.used++];if(!sprite){sprite=this.scene.add.image(0,0,key).setDepth(2+this.used*.001);this.sprites.push(sprite);}const size=frame.size;sprite.setTexture(key,frame.index).setVisible(true).setOrigin(.5,.93).setPosition(o.x,o.y+6).setDisplaySize(size,size).setAngle(0).setFlipX(frame.flip??(Math.cos(o.facing||0)<0)).setAlpha(1).clearTint();g.fillStyle(0x081c26,.38).fillEllipse(o.x,o.y+5,size*.6,size*.18);return true;}}
  if(chapter4Hidden(o))return true;
  const travelled=this.motion.observe(o),forestScale=forestActorScale(o,this.inkWorld),bodyScale=actorVisualScale(stage,o);
  const vanish=kingHidden(o),q=o.telegraph,p=vanish?1-q.remaining/q.total:0;
  const burrow=venomHidden(o),burrowP=burrow?1-o.telegraph.remaining/o.telegraph.total:0;
  const flight=burrow?{alpha:Math.max(0,1-burrowP/.13),height:-28*burrowP}:mushroomAirborne(o)?mushroomFlight(o.telegraph):vanish?(q.strike===1?{alpha:Math.max(0,1-p/.18),height:0}:kingDescent(q)):null;
  if(flight&&flight.alpha<=0)return true;
  const patrol=this.inkWorld&&o.patrolGuard?worldPatrolArt(o,stage,travelled,reduced()):null;
  if(o.rootOwner&&o.hp>0&&this.scene.textures.exists('root-ink-effects')){
   let s=this.sprites[this.used++];if(!s){s=this.scene.add.image(0,0,'root-ink-effects',2).setDepth(2+this.used*.001);this.sprites.push(s);}
   const age=Math.min(1,(o.plantAge??1)/.4),pulse=o.attackPose>0&&!reduced()?1+.12*Math.sin(Math.PI*attackProgress(o,travelled)):1,bob=o.walk?Math.sin((o.plantAge||0)*12)*2.6:0,size=60*(.4+.6*age);
   s.setTexture('root-ink-effects',o.rootSupport?3:2).setOrigin(.5,.91).setPosition(o.x,o.y+6+bob).setDisplaySize(size*pulse,size/pulse).setFlipX(Math.cos(o.facing||0)<0).setAngle(0).setAlpha(age).setVisible(true);
   if(o.hit>0)s.setTint(0xffbcbb);else if(o.frozen>0)s.setTint(0xb6eaff);else s.clearTint();g.fillStyle(0x27352b,.38).fillEllipse(o.x,o.y+4,26,10);return true;
  }
  if(o.bloomOwner&&o.hp>0&&this.scene.textures.exists('bloom-ink-effects')){
   let s=this.sprites[this.used++];if(!s){s=this.scene.add.image(0,0,'bloom-ink-effects',0).setDepth(2+this.used*.001);this.sprites.push(s);}
   const age=Math.min(1,(o.plantAge??1)/.5),pulse=o.attackPose>0&&!reduced()?1+.12*Math.sin(Math.PI*attackProgress(o,travelled)):1,size=66*(.4+.6*age);
   s.setTexture('bloom-ink-effects',0).setOrigin(.5,.96).setPosition(o.x,o.y+7).setDisplaySize(size*pulse,size/pulse).setFlipX(Math.cos(o.facing||0)<0).setAngle(0).setAlpha(age).setVisible(true);
   if(o.hit>0)s.setTint(0xffbcbb);else if(o.frozen>0)s.setTint(0xb6eaff);else s.clearTint();g.fillStyle(0x27352b,.38).fillEllipse(o.x,o.y+4,30,11);return true;
  }
  let art=this.inkWorld?(patrol||worldActorArt(o,stage,travelled,reduced())):null;
  if(art&&monsterSmoothCell(art.key)&&!this.scene.textures.exists(art.key))art=patrol?worldPatrolArt(o,stage,travelled,reduced(),true):worldActorArt(o,stage,travelled,reduced(),true);
  if(o.hp>0&&art&&this.scene.textures.exists(art.key)){
   let {key,frame}=art;const {size,type}=art;if(stage==='rose'&&type==='boss'){if(o.roseOpening)frame=3;else if(o.telegraph||o.roseActive)frame=2;}if(stage==='roots'&&type==='boss'){if(o.rootOpening)frame=3;else if(o.telegraph||o.rootActive)frame=2;}if(stage==='pollen'&&type==='boss'){if(o.amberOpening)frame=3;else if(o.amberCharge||o.amberCocoon||o.telegraph)frame=2;}if(stage==='bloom'&&type==='boss'&&o.bloomOpening)frame=2;if(stage==='toxin'&&type==='boss'){if(o.venomOpening)frame=3;else if(o.telegraph?.pattern===VENOM_PATTERNS[0]||o.telegraph?.pattern===VENOM_PATTERNS[2]||o.attackPose>0)frame=2;}
   if(stage==='castle'&&type==='boss'&&this.scene.textures.exists('world-boss-castle-special')){
    const special=o.kingOpening?(o.attackPose>0?2:3):o.telegraph?.pattern===KING_PATTERNS[1]?0:vanish&&q.strike===2?1:-1;
    if(special>=0){key='world-boss-castle-special';frame=special;}
   }
   if(stage==='shrine'&&type==='boss'&&this.scene.textures.exists('world-boss-shrine-special')){
    const special=o.foxBossOpening?3:o.telegraph?.pattern===FOX_BOSS_PATTERNS[0]?0:o.telegraph?.pattern===FOX_BOSS_PATTERNS[1]?1:o.telegraph?.pattern===FOX_BOSS_PATTERNS[2]?2:-1;
    if(special>=0){key='world-boss-shrine-special';frame=special;}
   }
   if(stage==='astral'&&type==='boss'&&this.scene.textures.exists('world-boss-astral-special')){
    const a=o.telegraph?.pattern||o.starActive,special=o.starOpening?3:a===STAR_PATTERNS[0]?0:a===STAR_PATTERNS[1]?1:STAR_PATTERNS.includes(a)?2:-1;
    if(special>=0){key='world-boss-astral-special';frame=special;}
   }
   if(stage==='moonprison'&&type==='boss'&&this.scene.textures.exists('world-boss-moonprison-special')){
    const special=o.wardenOpening?3:o.telegraph?.pattern===WARDEN_PATTERNS[0]?0:o.telegraph?.pattern===WARDEN_PATTERNS[1]?1:o.telegraph?.pattern===WARDEN_PATTERNS[2]?2:-1;
    if(special>=0){key='world-boss-moonprison-special';frame=special;}
   }
   if(type==='boss'){
     const m=this.bossMotion.pose(o,key,frame,{reduced:reduced(),instant:!!flight});
     // A special attack keeps its authored contact pose. Ordinary windups
     // progress across the full warning clock and land on exact frame 2.
     const w=!flight&&!key.endsWith('-special')?legacyBossWindup(o,key,reduced()):null,chosen=w||m;
     if(chosen&&this.scene.textures.exists(chosen.key)){key=chosen.key;frame=chosen.frame;}
    }
   const customBoss=type==='boss',customHero=type==='hero',customMob=type==='mob',summon=type==='summon';
   const face=o.pose?.facing??(o.telegraph?(stage==='frost'&&Number.isFinite(o.telegraph.angle)?o.telegraph.angle:Math.atan2(o.telegraph.y-o.y,o.telegraph.x-o.x)):o.attackFacing)??o.facing??0;
   const flip=(art.key.startsWith('chapter4-boss-')||(art.key.startsWith('chapter5-')||art.key.startsWith('chapter6-')||art.key.startsWith('chapter7-')||art.key.startsWith('chapter8-')))?!!art.flip:patrol?.flip??((key===WARRIOR_SMOOTH_KEY||key===WARRIOR_SKILL_KEY||RANGED_HERO_KEYS.includes(key))?!!art.flip:(customBoss?(stage!=='forest'&&Math.cos(face)<-.15):(travelled?.moving?travelled.flip:Math.cos(face)<-.15)));
   let s=this.sprites[this.used++];if(!s){s=this.scene.add.image(0,0,key,frame).setDepth(2+this.used*.001);this.sprites.push(s);}
   if(s.texture.key!==key||String(s.frame.name)!==String(frame))s.setTexture(key,frame);
   const landing=flight&&flight.height<180&&flight.alpha>0&&o.telegraph.remaining<o.telegraph.total*.12;
   const x=landing?o.telegraph.x:o.x,y=landing?o.telegraph.y:o.y;
   const alpha=o.c5Burrow?.12:o.c5Decoy||o.c6Part==='mirror'?.54:o.iceDeath?Math.min(1,o.ttl/.24):flight?flight.alpha:o.chargeBatVisual?.90:o.shadowDouble?.91:o.decoy?(o.job==='fox'?.62:.43):o.inv>0&&customHero ? .86 : 1;
   const renderSize=customBoss?size*bossSilhouetteScale(key,frame):size;
   s.setOrigin(.5,(key.startsWith('chapter4-boss-')||(key.startsWith('chapter5-')||key.startsWith('chapter6-')||key.startsWith('chapter7-')||key.startsWith('chapter8-')))?.965:WORLD_MOB_ORIGIN_Y).setPosition(x,y+WORLD_MOB_FOOT_OFFSET-((key.startsWith('chapter5-')||key.startsWith('chapter6-')||key.startsWith('chapter7-')||key.startsWith('chapter8-'))?0:(customMob||summon||customBoss&&['volcano','shrine','rose'].includes(stage)?(o.hopHeight||0):0))-(flight?.height||0)-((art as any).height||0)).setDisplaySize(renderSize,renderSize).setFlipX(flip).setAngle(0).setAlpha(alpha).setVisible(true);
   if(o.chargeBatVisual)s.setTint(o.tier===2?0xb9ffeb:0xe1cdfa);else if(o.roseHaste>0&&!o.roseOpening)s.setTint(0xffc5aa);else if(o.rootOpening)s.setTint(0xc3c0a6);else if(o.venomOpening)s.setTint(0xd5c0c0);else if(o.wardenGlow)s.setTint(0x9deaff);else if(o.kind==='wisp'&&stage==='shrine'&&o.foxResonance)s.setTint(0x9de8ff);else if(o.kingOrder||o.kingCharge)s.setTint(0xff8caa);else if(o.shadowDouble)s.setTint(0x8acfff);else if(o.decoy)s.setTint(o.chargeTier===2?0xffc18e:0xd9b2ff);else if(o.foxRelease>0)s.setTint(0xffe0b6);else if(o.foxCharm>0)s.setTint(0xf1bbf8);else if(summon&&o.boost>0)s.setTint(0xf0deb7);else if(o.hit>0||o.hurtTime>0)s.setTint(0xffd1bb);else if(o.frozen>0)s.setTint(0xb6eaff);else s.clearTint();
   if(!flight){const shadow=customBoss?size*.39:(customHero?70:52)*bodyScale;
    g.fillStyle(0x27352b,.25).fillEllipse(o.x+6*bodyScale,o.y+7,shadow,customBoss?size*.10:18*bodyScale);
    g.fillStyle(0x202a22,.31).fillEllipse(o.x,o.y+4,shadow*.62,customBoss?size*.06:12*bodyScale);}
   if(o.foxRelease>0){g.fillStyle(0xffc386,.05).fillEllipse(o.x,o.y-48*bodyScale,102*bodyScale,125*bodyScale);g.lineStyle(3,0xffdba5,.8).strokeEllipse(o.x,o.y+8,64*bodyScale,24*bodyScale);}
   if(customHero&&o.profile){const w=(o.profile.inventory||[]).find((i:any)=>i.id===o.profile.equipped?.weapon),rarity=w?.rarity||0;if(rarity>=1){const c=rarity===3?0xffc67c:rarity===2?0xd6b1ff:0x97e5b1;g.lineStyle(2,c,.65).strokeEllipse(o.x,o.y+8,39*bodyScale,14*bodyScale);}}
   if(o.phase2||o.elite)g.lineStyle(2,o.phase2?0xd46f58:0xffcb7a,.85).strokeEllipse(o.x,o.y+7,(customBoss?72*moonKnightScale(stage,o):45)*bodyScale,18*moonKnightScale(stage,o)*bodyScale);
   return true;
  }
  if(o.kind==='treantFlower'&&o.hp>0&&this.scene.textures.exists('treant-flower-motion')){
   const a=mobSmoothPose(o,travelled,reduced()),use=a&&this.scene.textures.exists(a.key);
   const frame=use?a.frame:o.hit>0?3:o.attackPose>0?2:o.telegraph?1:0,key=use?a.key:'treant-flower-motion',age=Math.min(1,(o.plantAge??1)/.42);
   let s=this.sprites[this.used++];if(!s){s=this.scene.add.image(0,0,key,frame).setDepth(2+this.used*.001);this.sprites.push(s);}
   s.setTexture(key,frame).setOrigin(.5,.96).setPosition(o.x,o.y+8).setDisplaySize(74*(.55+.45*age)*forestScale*bodyScale,74*(.55+.45*age)*forestScale*bodyScale).setFlipX(Math.cos(o.facing||0)<0).setAngle(0).setAlpha(age).setVisible(true);
   if(o.hit>0)s.setTint(0xffc4ae);else s.clearTint();
   g.fillStyle(0x0a171b,.45).fillEllipse(o.x,o.y+7,43*bodyScale,13*bodyScale);return true;
  }
  // Patrol guards keep their actual movement art after engagement. Use the
  // original attack art during telegraphs, strikes and leaps.
  if(o.patrolGuard&&o.walk>0&&o.patrolMoving&&!o.telegraph&&!o.leap&&!(o.attackPose>0)&&!reduced()){
   const pose=patrolPose(o,false,true);
   if(pose.animated&&this.scene.textures.exists(pose.key)){
    let s=this.sprites[this.used++];if(!s){s=this.scene.add.image(0,0,pose.key,pose.frame).setDepth(2+this.used*.001);this.sprites.push(s);}
    if(s.texture.key!==pose.key)s.setTexture(pose.key,pose.frame);else s.setFrame(pose.frame);
    s.setVisible(true).setOrigin(.5,.90).setPosition(o.x,o.y+10+pose.bob).setDisplaySize(70*forestScale*bodyScale,70*forestScale*bodyScale).setFlipX(pose.flip).setAngle(pose.angle).setAlpha(1);
    if(o.hit>0)s.setTint(0xffc4ae);else if(o.objectiveKind)s.setTint(o.objectiveKind==='summoningNest'?0xffb18e:0xdac6ff);else if(o.frozen>0)s.setTint(0xb6eaff);else s.clearTint();
    g.fillStyle(0x0a171b,.48).fillEllipse(o.x,o.y+8,38*pose.shadow*bodyScale,12*bodyScale);
    if(o.elite)g.lineStyle(3,0xffcb7a,.85).strokeEllipse(o.x,o.y+8,45,18);
    return true;
   }
  }
  const player=!!o.job,boss=o.kind==='boss',dragon=isRoseDragon(stage,o),summon=!!o.summonKind,animatedSummon=summon||o.job==='summoner';
  const base=o.objectiveKind==='summoningNest'&&this.scene.textures.exists('blessing-flame')?'blessing-flame':o.secretGuardian||o.ritualAnchor?'discovery-props':'actor-'+(summon?o.summonKind:player?o.job:boss?stage+'_boss':o.kind);
  const animated=o.job==='lancer'&&!reduced()&&o.pose?(o.pose.kind==='lanceSweep'?'-sweep':'-attack'):animatedSummon&&!reduced()?(o.attackPose>0||o.pose||o.cast?'-attack':o.walk>0&&Math.floor(t*.012)%2===0?'-move':summon&&o.summonKind==='summonBird'&&Math.floor(t*.009)%2===0?'-move':''):'';
  const painted=paintedActorMotion(o,stage,travelled,reduced());
  const motion=painted&&this.scene.textures.exists(painted.key)?painted:null;if(o.hp<=0&&!motion)return false;
  const key=motion?motion.key:this.scene.textures.exists(base+animated)?base+animated:base;
  if(!this.scene.textures.exists(key))return false;
  let s=this.sprites[this.used++];if(!s){s=this.scene.add.image(0,0,key).setOrigin(.5,.94).setDepth(2+this.used*.001);this.sprites.push(s)}
  const move=o.chargeMotion||o.dodge,phase=move?Math.min(1,move.elapsed/move.duration):0,crouch=move?Math.sin(phase*Math.PI):0,walk=Math.min(1,o.walk||0);
  const bob=reduced()?0:player?Math.sin((travelled?.distance||0)*Math.PI/56)*walk*1.7:Math.sin(t*.009+o.x*.05)*(walk?2:1);
  const hop=o.hopHeight||0,h=o.objectiveKind?92:player?(o.job==='fox'?66:63):boss?(dragon?ROSE_DRAGON.height:stage==='shrine'?105:91):summon?(o.summonKind==='summonGolem'?60:o.summonKind==='summonBird'?44:48):['wolf','lava_lizard','frost_wolf','root_wolf'].includes(o.kind)?49:['wisp','phantom','ember','mirror','haunted','shadowbat','locksentinel','ice_sprite','astrolabe','star_knight','blight_sprite','venom_moth','pollen_priest','seed_wisp','orchid_wisp','rose_knight'].includes(o.kind)?55:45;
  const m=!motion&&!reduced()?this.foxMotion[key]:null;
  if(m){const frame=foxFrame(t,{offset:o.decoy?440:boss?670:0,release:o.foxRelease>0});if(s.texture.key!==m.key)s.setTexture(m.key,frame);else if(s.frame.name!==frame)s.setFrame(frame);s.setOrigin(.5,(m.pad+.94*m.height)/m.fh);}else{const frame=motion?motion.frame:key==='discovery-props'?(o.ritualAnchor?8:o.secretGuardian?6:undefined):undefined;if(s.texture.key!==key)s.setTexture(key,frame);else if(frame!==undefined)s.setFrame(frame);s.setOrigin(.5,.94);}
  const fw=m?m.width/m.height:s.width/s.height,visH=Math.min(h,(o.objectiveKind?100:player?(o.job==='fox'?83:o.job==='lancer'?105:61):boss?(dragon?ROSE_DRAGON.width:stage==='shrine'?122:91):summon?68:54)/fw);
  const pose=o.pose,attack=player?playerCastPose(o,reduced()):actorAttackPose(o,reduced()),face=attack.facing??o.facing??0,flip=player||summon?Math.cos(face)<-.15:!boss&&travelled&&!reduced()?nonBossFacingFlip(o,travelled):false;
  const runningWarrior=player&&o.job==='warrior'&&walk>.01;
  const lean=motion||move||runningWarrior?0:attack.lean,idle=motion||boss?{width:1,height:1,tilt:0}:idlePose(o,t,reduced()),squash=motion||runningWarrior||boss?0:attack.squash;
  const mb=motion?(MOTION_BOUNDS[motion.key]?.[motion.frame]||[.86,.86]):null,maxW=o.objectiveKind?100:player?(o.job==='fox'?83:o.job==='lancer'?105:61):boss?(dragon?ROSE_DRAGON.width:stage==='shrine'?122:91):summon?68:54;
  const motionSize=mb?Math.min(maxW/mb[0],h/mb[1]):0;
  const scale=mushroomScale(o)*moonKnightScale(stage,o)*forestScale*bodyScale;const tilt=move?(move.dx||0)*crouch*14:attack.rotation*Math.cos(face)*(runningWarrior?24:dragon?30:57)+walk*Math.sin(t*.015)*(dragon?1.5:3);
  if(!flight)g.fillStyle(0x0a171b,.48).fillEllipse(o.x,o.y+8,(dragon?145:boss?68:38)*(1-hop/150)*scale,(dragon?38:boss?20:12)*scale);
  if(o.foxRelease>0){const pulse=reduced()?.7:.65+.2*Math.sin(t*.005);g.fillStyle(0xffc386,.06).fillEllipse(o.x,o.y-23*bodyScale,91*bodyScale,94*bodyScale);g.lineStyle(3,0xffdba5,pulse).strokeEllipse(o.x,o.y+8,64*bodyScale,24*bodyScale);g.lineStyle(1,0xfff2cf,.68).strokeEllipse(o.x,o.y+8,74*bodyScale,29*bodyScale);}
  s.setVisible(true).setPosition((flight&&flight.height<180&&flight.alpha>0&&o.telegraph.remaining<o.telegraph.total*.12?o.telegraph.x:o.x)+Math.cos(face)*lean,(flight&&flight.height<180&&flight.alpha>0&&o.telegraph.remaining<o.telegraph.total*.12?o.telegraph.y:o.y)+10+(motion?motion.bob:bob)-hop-(flight?.height||0)+Math.sin(face)*lean).setDisplaySize((motion?motionSize:visH*fw*(1+.08*crouch+squash*.65)*(m?m.fw/m.width:1)*idle.width)*scale,(motion?motionSize:visH*(1-.18*crouch-squash)*(m?m.fh/m.height:1)*idle.height)*scale).setFlipX(motion?motion.flip:flip).setAngle(reduced()?0:motion?motion.angle:tilt+idle.tilt*(flip?-1:1)).setAlpha(flight?flight.alpha:o.shadowDouble?.91:o.decoy?(o.job==='fox'?.62:.43):o.hp<=0?.8:o.inv>0&&player?.85:1);
  if(o.shadowDouble)s.setTint(0x8acfff);else if(o.decoy)s.setTint(o.chargeTier===2?0xffc18e:0xd9b2ff);else if(o.foxRelease>0)s.setTint(0xffe0b6);else if(o.foxCharm>0)s.setTint(0xf1bbf8);else if(summon&&o.boost>0)s.setTint(0xf0deb7);else if(o.hit>0||o.hurtTime>0)s.setTint(0xffc4ae);else if(o.frozen>0)s.setTint(0xb6eaff);else s.clearTint();
  if(player&&o.profile){
   const inv=o.profile.inventory||[],w=inv.find((i:any)=>i.id===o.profile.equipped?.weapon),rarity=w?.rarity||0;
   if(rarity>=1){const c=rarity===3?0xffc67c:rarity===2?0xd6b1ff:0x97e5b1;g.lineStyle(2,c,.65).strokeEllipse(o.x,o.y+8,39*bodyScale,14*bodyScale)}
   const specColor=({guardian:0x8bd3ea,vanguard:0xffa16e,pyromancer:0xff8c4d,storm:0xbbbbff,marksman:0xe5d79a,ranger:0x97db91,foxfire:0xffa66c,moonveil:0xffd8c4} as Record<string,number>)[o.profile.specialty];if(specColor){g.fillStyle(specColor,.13).fillEllipse(o.x,o.y+7,42,16);for(let i=0;i<(this.quality.cheap?1:3);i++){const a=(this.quality.cheap?0:t*.002)+i*Math.PI*2/3;g.fillStyle(specColor,.85).fillCircle(o.x+Math.cos(a)*21,o.y+8+Math.sin(a)*7,2)}}
  }
  if(!flight&&(o.elite||o.phase2)){g.lineStyle(3,o.phase2?0xff7367:0xffcb7a,.85).strokeEllipse(o.x,o.y+8,(dragon?146:boss?72*moonKnightScale(stage,o):45)*bodyScale,(dragon?36:18*moonKnightScale(stage,o))*bodyScale)}
  return true
 }
 defeated(g:G,stage:string){
  const deaths=this.motion.departures();if(reduced())return;
  for(const o of deaths){
   if(iceMob(o.kind))continue;
   const dragon=isRoseDragon(stage,o),boss=o.kind==='boss',data=this.inkWorld?worldActorArt(o,stage,null,true):null;
   const custom=data&&this.scene.textures.exists(data.key)?data:null,key=custom?custom.key:o.secretGuardian?'discovery-props':'actor-'+(boss?stage+'_boss':o.kind);
   if(!this.scene.textures.exists(key))continue;
   let s=this.sprites[this.used++];if(!s){s=this.scene.add.image(0,0,key).setDepth(2+this.used*.001);this.sprites.push(s);}
   const frame=custom?(key.startsWith('chapter4-boss-')?18+Math.min(4,Math.floor(o.progress*5)):boss?3:custom.frame):o.secretGuardian?6:undefined;
   if(s.texture.key!==key||frame!==undefined&&String(s.frame.name)!==String(frame))s.setTexture(key,frame);
   const scale=moonKnightScale(stage,o)*forestActorScale(o,this.inkWorld)*actorVisualScale(stage,o),h=custom?custom.size:dragon?ROSE_DRAGON.height*scale:boss?91*scale:50*actorVisualScale(stage,o),w=custom?custom.size:Math.min(dragon?ROSE_DRAGON.width*scale:boss?91*scale:54*scale,h*s.width/s.height),height=custom?w:w*s.height/s.width,a=1-o.progress;
   s.setVisible(true).setOrigin(.5,(key.startsWith('chapter4-boss-')||(key.startsWith('chapter5-')||key.startsWith('chapter6-')||key.startsWith('chapter7-')||key.startsWith('chapter8-')))?.965:.94).setPosition(o.x,o.y+8).setDisplaySize(key.startsWith('chapter4-boss-')?w:w*(1+.08*o.progress),key.startsWith('chapter4-boss-')?height:height*(1-.38*o.progress)).setFlipX(boss&&stage==='forest'?false:o.flip).setAngle(key.startsWith('chapter4-boss-')?0:(o.flip?-1:1)*24*o.progress).setAlpha(a*.72).clearTint();
  }
 }
 ambient(g:G,t:number,theme:string){
  const c=theme==='marsh'?0x9de2a2:theme==='ruins'?0xb9dfff:theme==='temple'?0xd6b6fd:theme==='shrine'?0xffba78:theme==='volcano'?0xff9461:theme==='frost'?0xc0ecff:theme==='astral'?0xffdca2:theme==='bloom'?0xd8edc0:theme==='toxin'?0xc9a2dd:theme==='pollen'?0xf5d488:theme==='roots'?0xb3ce95:theme==='rose'?0xf3a8cf:['castle','moonprison'].includes(theme)?0xb7b0ff:0xf0e0a0;
  for(let i=0;i<(reduced()?4:this.quality.ambient);i++){const x=(i*137.31+37)%960+(reduced()?0:Math.sin(t*.00045+i)*11),y=(i*91.7+21)%640+(reduced()?0:Math.cos(t*.0004+i*2)*8),a=.21+.16*Math.sin(t*.0019+i*1.7);if(!this.quality.cheap)g.fillStyle(c,a*.25).fillCircle(x,y,4);g.fillStyle(c,a).fillCircle(x,y,1.3+i%2*.6)}
 }
}
const hash=(n:number)=>{const r=Math.sin(n*78.233+12.9898)*43758.5453;return r-Math.floor(r)};
// Deterministic finite-lived particles: no emitters or persistent per-entity allocations.
export function skillParticles(g:G,f:any,t:number,budget:{left:number,burst:number,trail:number,cheap:boolean}){
 const type=f.kind==='hitSpark'?(f.kindOfHit||'slash'):f.kind;
 if(!['fire','ice','lightning','guard','break','rain','trap','spin','slash','charge','combo','heal','level','hitSpark','playerImpact','dash','dodgeTrail','chargeTrail','foxOrbit','foxClone','foxCharm','foxRelease','foxfire','moonBlade','moonStep','moonField','moonBurst','vineBolt','healBloom','bloomField','bloomBurst'].includes(type)&&f.kind!=='hitSpark')return;
 const duration=f.kind==='hitSpark'||f.kind==='playerImpact'?.20:type==='heal'||type==='level'?1.2:type==='fire'||type==='rain'?.42:type==='dodgeTrail'?.20:type==='chargeTrail'?.23:.33;
 const a=Math.min(1,Math.max(0,f.ttl/duration)),p=1-a,r=Math.min(120,Math.max(10,f.radius||20)),c=col(type),n=Math.min(budget.left,reduced()?4:budget.burst);
 if(n<=0)return;budget.left-=n;
 if(!['dodgeTrail','chargeTrail'].includes(type)){if(!budget.cheap)g.fillStyle(c,a*.055).fillCircle(f.x,f.y,r*.85);g.lineStyle(2,c,a*.24).strokeCircle(f.x,f.y,r*(.32+p*.64));}
 for(let i=0;i<n;i++){
  const seed=i+f.x*.23+f.y*.71,ang=hash(seed)*Math.PI*2,dir=f.facing??0;
  const theta=['slash','charge','break'].includes(type)?dir+(hash(seed)*2-1)*1.15:ang;
  const speed=.25+hash(seed+8)*.85,rr=r*(.15+p*.9)*speed,x=f.x+Math.cos(theta)*rr,y=f.y+Math.sin(theta)*rr-(type==='fire'||type==='heal'||type==='level'?p*20:0),size=1.2+hash(seed+3)*2.8;
  if(type==='ice'){g.fillStyle(c,a*.85).fillTriangle(x-size,y+size,x+size,y+size,x,y-size*2);g.lineStyle(1,0xf0fcff,a*.8).lineBetween(x,y-size*2,x,y+size);}
  else if(type==='lightning'){g.lineStyle(size*.65,c,a*.85).lineBetween(x-5,y-9,x+3,y-3).lineBetween(x+3,y-3,x,y+4);}
  else if(type==='slash'||type==='spin'||type==='charge'||type==='break'||type==='rain'||type==='dash'){g.lineStyle(size*.55,c,a*.85).lineBetween(x-Math.cos(theta)*9,y-Math.sin(theta)*9,x,y);g.fillStyle(0xffffe8,a*.92).fillCircle(x,y,size*.5);}
  else {if(!budget.cheap)g.fillStyle(c,a*.18).fillCircle(x,y,size*2.4);g.fillStyle(c,a*.8).fillCircle(x,y,size);g.fillStyle(0xfff8df,a*.65).fillCircle(x,y,size*.4);}
 }
}
export function projectileParticles(g:G,q:any,t:number,budget:{left:number,burst:number,trail:number,cheap:boolean}){
 if(q.delay>0||q.type==='rain')return;
 const c=col(q.type),x=q.x,y=q.y-15,dx=q.dx||0,dy=q.dy||0,n=Math.min(budget.left,reduced()?2:budget.trail);budget.left-=n;
 for(let i=0;i<n;i++){const age=((t*.008+i*.61)%n)/n,along=age*42,side=Math.sin(i*7+t*.008)*age*8,xx=x-dx*along-dy*side,yy=y-dy*along+dx*side;g.fillStyle(c,(1-age)*.7).fillCircle(xx,yy,1.2+(1-age)*2.8);}
}

export function blessingLight(g:G,f:any,t:number,budget:{left:number,burst:number,trail:number,cheap:boolean}){
 const c=BLESSINGS[f.route]?.color||0xe6d5a3,p=Math.max(0,Math.min(1,1-f.ttl/1.45)),a=1-p;
 const r=25+38*p;g.lineStyle(3,c,a*.8).strokeEllipse(f.x,f.y+8,r*2,r*.65);g.lineStyle(1,0xfff3d6,a*.75).strokeEllipse(f.x,f.y+8,r*2.25,r*.76);
 // Bounded rising petals, shared with the existing frame particle budget.
 const n=Math.min(budget.left,reduced()?3:budget.cheap?5:10);budget.left-=n;
 for(let j=0;j<n;j++){const q=j*2.39996,xx=f.x+Math.cos(q+p*.6)*r*.70,yy=f.y-12-p*55+Math.sin(q)*12;g.fillStyle(c,a*.8).fillTriangle(xx-3,yy,xx,yy-6,xx+3,yy);g.fillTriangle(xx-3,yy,xx,yy+4,xx+3,yy);}
}
