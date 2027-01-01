import {chargeTier} from './warrior-basic-charge.mjs';
import {waterInk,waterHandAnchor} from "./water-visual.mjs";
import {FENRIR_WOLF_NAMES,fenrirChargeName} from './fenrir-wolf-form.mjs';
import {basicChargeVisual} from './basic-charge-visual.mjs';
import {FENRIR_SKILL_FX_CELL,FENRIR_SKILL_FX_COLS,fenrirSkillFx,fenrirComboFx,fenrirMarkVisual,fenrirPounceShadow,fenrirBloodParticles} from './fenrir-skill-vfx.mjs';
import {fenrirTornadoVisual} from './fenrir-tornado.mjs';
import {fenrirMotionFrame,FENRIR_MOTION_CELL,FENRIR_MOTION_COLS} from './fenrir-motion.mjs';
import {monsterSmoothCell} from './monster-smooth-motion.mjs';
import {RANGED_HERO_KEYS,RANGED_HERO_CELL} from './ranged-smooth-motion.mjs';
import {isRangedSmoothAtlas,rangedFxLoop,rangedFxKey} from './ranged-smooth-vfx.mjs';
import {WARRIOR_SKILL_KEY,WARRIOR_SKILL_CELL,warriorSkillFx,warriorWaveArt} from './warrior-skill-motion.mjs';
import {WARRIOR_SMOOTH_KEY,WARRIOR_SMOOTH_CELL} from './warrior-smooth-motion.mjs';
import {fxFrame} from './vfx.mjs';
import {catSlashVisual,catSlashFallback,catSlashSmoothArt} from './cat-slash-visual.mjs';
import {WORLD_BRUSH_CELL,WORLD_BRUSH_ATTACK,WORLD_BRUSH_GROUND} from './world-ink-brush.mjs';
import {summonVisual,summonShot,summonLinks,summonStatus} from './summoner-visual.mjs';
import {foxVisualLayout,foxPostCastOutline,foxCaption,foxImpactEmbers} from './fox-visual.mjs';
import {classImpactGeometry,classPaintLayout,POLISHED_JOBS} from './class-reach.mjs';
import {archerPaintLayout,archerImpactGeometry,archerShotLayout,archerRainVisible,archerVisualTint,archerGroundLayer,archerCastVisible} from './archer-reach.mjs';
import {MAGE_SPIRIT_ORB,isMageSpiritOrb,magePaintLayout,magePoseProgress,mageImpactGeometry,mageContactKind} from './mage-reach.mjs';
import {warriorImpactGeometry,warriorOutline,warriorPaintLayout} from './warrior-reach.mjs';
import {warriorBasicFxLayout} from './forest-showcase.mjs';
import {actorVisualScale} from './actor-visual-size.mjs';
import {talentNode} from './talents.mjs';
import {skillCatalog} from './engine.mjs';
import {worldActorArt,WORLD_HERO_CELL,WORLD_MOB_CELL,WORLD_BOSS_CELL} from './world-ink.mjs';
import {FOREST_BOSS_CELL,FOREST_HERO_CELL,FOREST_MOB_CELL} from './forest-showcase.mjs';
import {INK_FX_ATLAS,INK_FX_CELL,inkFrame,combatFloat,numberLayout} from './ink-feedback.mjs';
import {classHasKit,kitIds,sanitizeKitLoadout,kitStoredLoadout} from './class-kits.mjs';
import {WARRIOR_IDS,sanitizeWarriorLoadout} from './warrior-kit.mjs';
import {isSuspendedJob} from './roster-availability.mjs';
import {GUIDE_JOBS,guideJobEntries,JOB_GUIDES,guideEntry,skillPreviewArena,waterChargePreview,fenrirWolfPreview,archerEvolutionPreview,tickSkillPreview,comboPreviews,comboPreviewArena} from './skill-guide.mjs';
import {atlasCellSize,effectArt,effectPose,effectProgress,projectileArt,projectilePose,sustainPose,playerCastPose,lancerFxLayout,flowerFxLayout,persistentFx,playerFxLayout,rainPose,archerFlashPose} from './vfx.mjs';
import {ActorMotionTracker,paintedActorMotion,motionCell} from './actor-motion.mjs';
const path='/art/battle/';
const images=new Map<string,HTMLImageElement>();
let onAssetReady=()=>{};
function getImage(name:string){let i=images.get(name);if(!i){i=new Image();i.onload=()=>onAssetReady();i.src=((name.startsWith('fenrir-player/')||name.startsWith('fenrir-boss/'))?'/art/'+name:path+name)+'.webp';images.set(name,i);}return i;}
function ready(i:HTMLImageElement){return i.complete&&i.naturalWidth>0}
const digitSheet=new Image(),tintedDigits=new Map<string,HTMLCanvasElement>();
digitSheet.onload=()=>onAssetReady();
digitSheet.src=path+'ink-digits.png';
function drawBrushNumber(ctx:CanvasRenderingContext2D,num:any,x:number,y:number){
 if(!ready(digitSheet))return false;
 let atlas=tintedDigits.get(num.color);
 if(!atlas){atlas=document.createElement('canvas');atlas.width=digitSheet.naturalWidth;atlas.height=digitSheet.naturalHeight;
  const g=atlas.getContext('2d')!;g.drawImage(digitSheet,0,0);g.globalCompositeOperation='multiply';g.fillStyle=num.color;g.fillRect(0,0,atlas.width,atlas.height);g.globalCompositeOperation='destination-in';g.drawImage(digitSheet,0,0);tintedDigits.set(num.color,atlas);
 }
 const chars='0123456789+−MIS★ ',advance=(c:string)=>c===' '?24:c==='1'?46:c==='★'?49:61,scale=num.size*.76/104*num.scale;
 const width=[...num.text].reduce((n:number,c:string)=>n+advance(c),0);
 ctx.save();ctx.translate(x+num.drift*.76,y);ctx.rotate(num.rotation);ctx.scale(scale,scale);ctx.globalAlpha=num.alpha;
 let pos=-width/2;for(const c of num.text){const i=chars.indexOf(c);if(i>=0&&c!==' ')ctx.drawImage(atlas,i%8*72,Math.floor(i/8)*104,72,104,pos,-52,72,104);pos+=advance(c);}
 ctx.restore();return true;
}
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const text=(tag:string,value:string,cls='')=>{const n=document.createElement(tag);n.textContent=value;if(cls)n.className=cls;return n};
export function createSkillGuide(readProfile:(job:string)=>any,getUnlocked:(job:string)=>boolean){
 const $=(id:string)=>document.getElementById(id)!;
 const panel=$('skillGuidePanel'),canvas=$('skillGuideCanvas') as HTMLCanvasElement,ctx=canvas.getContext('2d')!;
 const tabs=$('skillGuideJobs'),list=$('skillGuideList'),content=$('skillGuideContent'),evoContent=$('skillGuideEvolution'),play=$('skillGuidePlay') as HTMLButtonElement,close=$('skillGuideClose') as HTMLButtonElement;
 let job='warrior',index=0,demo:any=null,frame=0,last=0,returnFocus:HTMLElement|null=null;
 let comboId='',evolutionId='',wolfPreview=false,chargePreview=0;let comboDetail:HTMLElement|null=null,comboStatus:HTMLElement|null=null;const cloneMotion=new ActorMotionTracker();let previousDemo:any=null,cloneScope=0;const hiddenFloats=new Set<string>(),floatPlacements=new Map<string,number[]>();
 const X=(x:number)=>(x-245)*.9+15,Y=(y:number)=>(y-320)*.72+108;
 function sprite(name:string,x:number,y:number,size:number,flip=false,alpha=1,rot=0){const i=getImage(name);if(!ready(i))return;const h=size,w=size*i.naturalWidth/i.naturalHeight;ctx.save();ctx.translate(X(x),Y(y));ctx.scale(flip?-1:1,1);ctx.rotate(rot);ctx.globalAlpha=alpha;ctx.drawImage(i,-w/2,-h+.16*h,w,h);ctx.restore();}
 function painted(o:any,scale:number,rm:boolean,opacity=1,stage='forest'){
  const track=cloneMotion.observe(o),a=worldActorArt(o,stage,track,rm);if(!a)return false;
  const i=getImage(a.key);if(!ready(i))return false;
  const n=a.cell??monsterSmoothCell(a.key)??(RANGED_HERO_KEYS.includes(a.key)?RANGED_HERO_CELL:a.key===WARRIOR_SKILL_KEY?WARRIOR_SKILL_CELL:a.key===WARRIOR_SMOOTH_KEY?WARRIOR_SMOOTH_CELL:a.key==='forest-showcase-hero'?FOREST_HERO_CELL:a.key==='forest-showcase-boss'?FOREST_BOSS_CELL:a.key==='forest-showcase-mobs'?FOREST_MOB_CELL:a.type==='hero'?WORLD_HERO_CELL:a.type==='boss'?WORLD_BOSS_CELL:WORLD_MOB_CELL),cols=Math.floor(i.naturalWidth/n),size=a.size*scale/actorVisualScale(stage,o);
  ctx.save();ctx.translate(X(o.x),Y(o.y));ctx.scale((a.flip??(Math.cos(o.pose?.facing??o.facing??0)<-.15))?-1:1,1);ctx.globalAlpha=opacity;
  if(o.shadowDouble)ctx.filter='hue-rotate(165deg) saturate(.8)';
  ctx.drawImage(i,a.frame%cols*n,Math.floor(a.frame/cols)*n,n,n,-size/2,-size*.94,size,size);ctx.restore();return true;
 }
 function fx(pose:any,x:number,y:number,size:number,angle=0,alpha=1,art?:string,detail?:any){const r=pose?.frame;if(!r)return;const brush=isRangedSmoothAtlas(r.atlas)?null:inkFrame(art??pose.key,detail?.kind,detail),ink=brush===null?null:getImage(INK_FX_ATLAS),use=!!ink&&ready(ink),i=use?ink!:getImage('vfx-'+r.atlas);if(!ready(i))return;const n=use?INK_FX_CELL:atlasCellSize(r.atlas),idx=use?brush!:r.frame,cols=Math.floor(i.naturalWidth/n),s=size*(pose.size||1);ctx.save();ctx.translate(X(x),Y(y));ctx.rotate(angle+(pose.angle||0));ctx.globalAlpha=Math.min(1,alpha*(pose.alpha??1));ctx.drawImage(i,(idx%cols)*n,Math.floor(idx/cols)*n,n,n,-s/2,-s/2,s,s);ctx.restore();}
 function warriorGuideFx(f:any,rm:boolean){
  const z=warriorImpactGeometry(f,'warrior'),contact=f.kind==='warriorCleave'||f.kind==='warriorCounterHit'||f.kind==='slash'&&f.text==='劍氣風暴';
  const revised=warriorSkillFx(f,effectProgress(f),rm);if(!z&&!contact&&!revised)return false;
  const progress=effectProgress(f),alpha=Math.min(1,(1-progress)*2.6);
  if(z){const points=warriorOutline(z);ctx.save();ctx.beginPath();points.forEach((v:any,i:number)=>i?ctx.lineTo(X(v.x),Y(v.y)):ctx.moveTo(X(v.x),Y(v.y)));ctx.closePath();ctx.globalAlpha=alpha;ctx.strokeStyle=z.role==='field'?'#a4e3cf88':'#ffd49b88';ctx.fillStyle='#ffd49b0d';ctx.lineWidth=1.5;ctx.fill();ctx.stroke();ctx.restore();}
  if(revised){archerFrame({frame:fxFrame(revised.art),alpha:1},revised.x,revised.y,revised.width,revised.height,revised.angle,revised.alpha);return true;}
  if(contact){const art=f.kind==='warriorCleave'?'warriorCleaveA':'warriorRiposteA';fx(effectPose(art,progress,rm),f.x,f.y-12,43,f.facing||0,.9,art);return true;}
  if(f.kind==='slash'||f.kind==='attack'){
   const l=warriorBasicFxLayout(f,progress),i=getImage('forest-showcase-effects');if(ready(i)){ctx.save();ctx.translate(X(l.x),Y(l.y));ctx.scale(.9,.72);ctx.rotate(l.angle);ctx.globalAlpha=l.opacity;ctx.drawImage(i,0,0,256,256,-l.size/2,-l.size/2,l.size,l.size);ctx.restore();}return true;
  }
  const l=warriorPaintLayout(f,'warrior');if(!l)return true;
  const art=l.art||effectArt(f,'warrior'),pose=effectPose(art,progress,rm),brush=f.kind==='guard'?null:inkFrame(art,f.kind,f),i=getImage(brush===null?'vfx-'+pose.frame.atlas:INK_FX_ATLAS);
  if(ready(i)){const n=brush===null?atlasCellSize(pose.frame.atlas):INK_FX_CELL,idx=brush??pose.frame.frame,cols=Math.floor(i.naturalWidth/n);
   ctx.save();ctx.translate(X(l.x),Y(l.y));ctx.scale(.9,.72);ctx.rotate(l.angle+(z?.shape==='circle'?pose.angle:0));ctx.globalAlpha=.91*pose.alpha;ctx.drawImage(i,idx%cols*n,Math.floor(idx/cols)*n,n,n,-l.width/2,-l.height/2,l.width,l.height);ctx.restore();}
  return true;
 }
 function spiritGuide(q:any,t:number,rm:boolean){const art=rangedFxLoop('mage','mageSpiritOrb',t,rm,560),r=art?fxFrame(art):null,i=getImage(r?'vfx-'+r.atlas:MAGE_SPIRIT_ORB);if(ready(i)){ctx.save();ctx.translate(X(q.x),Y(q.y));ctx.scale(.9,.72);ctx.rotate(Math.atan2(q.dy||0,q.dx||0));if(r){const n=atlasCellSize(r.atlas),cols=Math.floor(i.naturalWidth/n);ctx.drawImage(i,r.frame%cols*n,Math.floor(r.frame/cols)*n,n,n,-51*.62,-25.5,51,51);}else ctx.drawImage(i,-51*.62,-25.5,51,51);ctx.restore();return;}ctx.fillStyle='#c8deff';ctx.beginPath();ctx.arc(X(q.x),Y(q.y),9,0,Math.PI*2);ctx.fill();}
 function mageGuideFx(f:any,rm:boolean){
  const z=mageImpactGeometry(f,'mage'),contact=mageContactKind(f);if(f.kind==='lightning'&&Number.isFinite(f.fromX)&&!Number.isFinite(f.toX)){ctx.save();ctx.globalAlpha=Math.min(1,(1-effectProgress(f))*2.6);ctx.strokeStyle='#e6d6ff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(X(f.fromX),Y(f.fromY));ctx.lineTo(X(f.x),Y(f.y));ctx.stroke();ctx.restore();return true;}if(!z&&!contact)return false;
  const progress=effectProgress(f),a=Math.min(1,(1-progress)*2.6),l=magePaintLayout(f,'mage',progress,rm);
  if(z){ctx.save();ctx.globalAlpha=a;ctx.strokeStyle=z.role==='field'?'#9be7d5aa':z.element==='fire'?'#ffbc80aa':z.element==='ice'?'#a8e4ffaa':z.element==='ward'?'#a2efdfaa':'#cdbdffaa';ctx.fillStyle='#cdbdff0a';ctx.lineWidth=1.6;ctx.beginPath();ctx.ellipse(X(z.x),Y(z.y),z.radius*.9,z.radius*.72,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore();}
  if(f.kind==='starShift'&&Number.isFinite(f.fromX)){ctx.strokeStyle='#d2dbff80';ctx.beginPath();ctx.moveTo(X(f.fromX),Y(f.fromY));ctx.lineTo(X(f.x),Y(f.y));ctx.stroke();}
  if(f.miss||!l)return true;
  const art=effectArt(f,'mage'),pose=effectPose(art,magePoseProgress(f.kind,progress),rm,'mage'),brush=isRangedSmoothAtlas(pose.frame?.atlas)?null:inkFrame(art,f.kind,f),i=getImage(brush===null?'vfx-'+pose.frame.atlas:INK_FX_ATLAS);
  if(ready(i)){const n=brush===null?atlasCellSize(pose.frame.atlas):INK_FX_CELL,idx=brush??pose.frame.frame,cols=Math.floor(i.naturalWidth/n);ctx.save();ctx.translate(X(l.x),Y(l.y));ctx.scale(.9,.72);ctx.globalAlpha=.90*pose.alpha;ctx.drawImage(i,idx%cols*n,Math.floor(idx/cols)*n,n,n,-l.size/2,-l.size/2,l.size,l.size);ctx.restore();}
  return true;
 }
 // Same sizes, tint and phase selection as gameplay, including reduced motion.
 const archerTintCache=new Map<string,HTMLCanvasElement>();
 function archerFrame(pose:any,x:number,y:number,w:number,h:number,angle:number,alpha:number,tint?:number){
  const r=pose?.frame;if(!r)return;const i=getImage('vfx-'+r.atlas);if(!ready(i))return;
  const n=atlasCellSize(r.atlas),idx=r.frame,cols=Math.floor(i.naturalWidth/n),sx=idx%cols*n,sy=Math.floor(idx/cols)*n;
  ctx.save();ctx.translate(X(x),Y(y));ctx.scale(.9,.72);ctx.rotate(angle);ctx.globalAlpha=alpha*(pose.alpha??1);
  if(tint!==undefined){const k=r.atlas+':'+idx+':'+tint;let c=archerTintCache.get(k);if(!c){c=document.createElement('canvas');c.width=c.height=n;const t=c.getContext('2d')!;t.drawImage(i,sx,sy,n,n,0,0,n,n);t.globalCompositeOperation='multiply';t.fillStyle='#'+tint.toString(16).padStart(6,'0');t.fillRect(0,0,n,n);t.globalCompositeOperation='destination-in';t.drawImage(i,sx,sy,n,n,0,0,n,n);archerTintCache.set(k,c);}ctx.drawImage(c,-w/2,-h/2,w,h);}
  else ctx.drawImage(i,sx,sy,n,n,-w/2,-h/2,w,h);
  ctx.restore();
 }
 function archerGuideFx(f:any,rm:boolean,ground=false){
  const l=archerPaintLayout(f,'archer');if(!l)return false;if(!archerCastVisible(f,demo?.g.fx))return true;
  if(archerGroundLayer(f,l)!==ground)return true;
  const z=archerImpactGeometry(f,'archer'),progress=effectProgress(f),art=effectArt(f,'archer'),pose=archerFlashPose(f,art,rm);
  if(z){ctx.save();ctx.strokeStyle='#c5e6a5aa';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(X(z.x),Y(z.y),z.radius*.9,z.radius*.72,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
  archerFrame(pose,l.x,l.y,l.width,l.height,l.angle,f.kind==='trap'?.84:.93,f.starLinked?undefined:f.archerTint);
  return true;
 }
 function foxGuideFx(f:any,rm:boolean,ground=false){
  if(job!=='fox')return false;if(f.kind==='foxSoul'&&f.miss)return true;
  const l=foxVisualLayout(f,'fox');if(!l)return false;if((l.layer==='ground')!==ground)return true;
  const z=classImpactGeometry(f,'fox');
  if(l.outline&&z){ctx.save();const points=warriorOutline(z);ctx.beginPath();points.forEach((v:any,i:number)=>i?ctx.lineTo(X(v.x),Y(v.y)):ctx.moveTo(X(v.x),Y(v.y)));ctx.closePath();ctx.globalAlpha=Math.min(.7,(1-effectProgress(f))*1.82);ctx.strokeStyle='#e4d8a1aa';ctx.lineWidth=1.4;ctx.stroke();ctx.restore();}
  archerFrame(effectPose(l.art,effectProgress(f),rm,job),l.x,l.y,l.width,l.height,l.angle,l.opacity,l.tint);
  for(const e of foxImpactEmbers(f,effectProgress(f),false,rm)){ctx.save();ctx.globalAlpha=e.alpha;ctx.fillStyle='#ffcb91';ctx.beginPath();ctx.arc(X(e.x),Y(e.y),e.radius,0,Math.PI*2);ctx.fill();ctx.restore();}
  return true;
 }
 function summonGuideFx(f:any,rm:boolean,ground=false){
  if(job!=='summoner')return false;const arts=summonVisual(f,effectProgress(f),job);if(!arts)return false;
  if(ground&&(f.kind==='dreamBurst'||f.kind==='summonSmash'&&f.command)){ctx.save();ctx.strokeStyle='#d7e4b499';ctx.lineWidth=1.4;ctx.beginPath();ctx.ellipse(X(f.x),Y(f.y),f.radius*.9,f.radius*.72,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
  for(const l of arts)if((l.layer==='ground')===ground){
   if(l.brush!==undefined){const smooth=l.smoothArt?rangedFxKey('summoner',l.smoothArt,effectProgress(f),rm):null;if(smooth){archerFrame({frame:fxFrame(smooth),alpha:1},l.x,l.y,l.width,l.height,l.angle,l.opacity,l.tint);continue;}const i=getImage(l.brush<32?WORLD_BRUSH_GROUND:WORLD_BRUSH_ATTACK),n=WORLD_BRUSH_CELL,k=l.brush%32;if(ready(i)){const cols=Math.floor(i.naturalWidth/n);ctx.save();ctx.translate(X(l.x),Y(l.y));ctx.scale(.9,.72);ctx.rotate(l.angle);ctx.globalAlpha=l.opacity*Math.min(1,(1-effectProgress(f))*2.6);ctx.drawImage(i,k%cols*n,Math.floor(k/cols)*n,n,n,-l.width/2,-l.height/2,l.width,l.height);ctx.restore();}}
   else archerFrame(effectPose(l.art,effectProgress(f),rm,job),l.x,l.y,l.width,l.height,l.angle,l.opacity,l.tint);
  }
  return true;
 }
 function catGuideFx(f:any,rm:boolean,ground=false){
  if(job!=='cat')return false;if(f.kind==='catReap')return true;
  const layers=catSlashVisual(f,job,effectProgress(f),rm);if(!layers)return false;
  if(ground){const z=classImpactGeometry(f,job)||{shape:'strip',x:f.x,y:f.y,angle:f.facing||0,radius:f.radius,halfWidth:f.halfWidth,back:0,role:'damage'};
   const points=warriorOutline(z);ctx.save();ctx.beginPath();points.forEach((q:any,i:number)=>i?ctx.lineTo(X(q.x),Y(q.y)):ctx.moveTo(X(q.x),Y(q.y)));ctx.closePath();ctx.strokeStyle='#e4d8a170';ctx.lineWidth=1.2;ctx.stroke();ctx.restore();}
  for(const l of layers)if((l.role==='strike')===ground){
   const pose={frame:fxFrame(catSlashSmoothArt(l,f,effectProgress(f),rm)),size:1,alpha:1};
   if(pose?.frame&&ready(getImage('vfx-'+pose.frame.atlas)))archerFrame({...pose,size:1,alpha:1},l.x,l.y,l.width,l.height,l.angle,l.opacity);
   else for(const stroke of catSlashFallback(l)){ctx.save();ctx.globalAlpha=l.opacity*stroke.alpha;ctx.strokeStyle='#'+stroke.color.toString(16).padStart(6,'0');ctx.lineWidth=stroke.width*.8;ctx.beginPath();stroke.points.forEach((q:any,i:number)=>i?ctx.lineTo(X(q.x),Y(q.y)):ctx.moveTo(X(q.x),Y(q.y)));ctx.stroke();ctx.restore();}
  }
  return true;
 }
 function classGuideFx(f:any,rm:boolean){
  const z=classImpactGeometry(f,job),layout=classPaintLayout(f,job);if(!z&&!layout)return false;const progress=effectProgress(f),alpha=Math.min(1,(1-progress)*2.6),points=z?warriorOutline(z):[];
  ctx.save();ctx.beginPath();points.forEach((v:any,i:number)=>i?ctx.lineTo(X(v.x),Y(v.y)):ctx.moveTo(X(v.x),Y(v.y)));ctx.closePath();ctx.globalAlpha=alpha;ctx.strokeStyle='#e4d8a1aa';ctx.lineWidth=1.5;if(job!=='fox'||foxPostCastOutline(f))ctx.stroke();ctx.restore();
  const l=classPaintLayout(f,job),art=effectArt(f,job);if(!l||!art||['moonField','moonStepPath'].includes(f.kind))return true;
  const pose=effectPose(art,progress,rm,job),brush=isRangedSmoothAtlas(pose.frame?.atlas)?null:inkFrame(art,f.kind,f),i=getImage(brush===null?'vfx-'+pose.frame.atlas:INK_FX_ATLAS);
  if(ready(i)){const n=brush===null?atlasCellSize(pose.frame.atlas):INK_FX_CELL,idx=brush??pose.frame.frame,cols=Math.floor(i.naturalWidth/n);ctx.save();ctx.translate(X(l.x),Y(l.y));ctx.scale(.9,.72);ctx.rotate(l.angle);ctx.globalAlpha=.86*pose.alpha;ctx.drawImage(i,idx%cols*n,Math.floor(idx/cols)*n,n,n,-l.width/2,-l.height/2,l.width,l.height);ctx.restore();}
  return true;
 }
 function fenrirInk(l:any){if(!l)return;const img=getImage('fenrir-player/'+(l.atlas==='wolf'?'wolf-skill-fx':'skill-fx')),c=FENRIR_SKILL_FX_CELL;if(!ready(img))return;ctx.save();ctx.translate(X(l.x),Y(l.y));ctx.scale(.9,.72);ctx.rotate(l.angle||0);ctx.globalAlpha=l.opacity;ctx.drawImage(img,l.frame%FENRIR_SKILL_FX_COLS*c,Math.floor(l.frame/FENRIR_SKILL_FX_COLS)*c,c,c,-l.width/2,-l.height/2,l.width,l.height);ctx.restore();}
 function fenrirGuideTornado(q:any,rm:boolean){const l=fenrirTornadoVisual(q,rm),img=getImage('fenrir-boss/tornado-loop');if(!ready(img))return;ctx.save();ctx.translate(X(l.x),Y(l.y));ctx.scale(.9,.72);ctx.globalAlpha=l.alpha;ctx.drawImage(img,l.frame%4*224,Math.floor(l.frame/4)*224,224,224,-l.width/2,-l.height/2,l.width,l.height);ctx.restore();}
 function paint(){
  if(!demo||!ctx)return;const {g,p}=demo,t=g.time*1000,rm=reduced();ctx.clearRect(0,0,canvas.width,canvas.height);const floor=getImage('forest-showcase-floor');if(ready(floor)){ctx.globalAlpha=.92;ctx.drawImage(floor,0,0,480,210);ctx.globalAlpha=1;}else{ctx.fillStyle='#294239';ctx.fillRect(0,0,480,210);}
  ctx.fillStyle='#10231b11';ctx.fillRect(0,0,480,210);
  const persistent=persistentFx([p],g.enemies,t,p.id);
  const paintLayer=(layer:string)=>{for(const e of persistent.filter(e=>e.layer===layer)){if(e.range){ctx.strokeStyle='#c9e1aa60';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(X(e.x),Y(e.y),e.range*.9,e.range*.72,0,0,Math.PI*2);ctx.stroke();}if(job==='fox'&&['foxReleaseRingA','foxBindV2A','foxCloneBurstA','foxCharmMarkA','foxDoubleA','foxClone'].includes(e.art)){const p=sustainPose(e.art,t,e.ttl,rm,true);archerFrame(p,e.x,e.y,e.size*(p.size||1),e.size*(p.size||1),e.angle,e.opacity,e.tint);}else if(job==='archer'&&['archerTrapA','thornVolleyA','eagleFocusA'].includes(e.art)){const p=sustainPose(e.art,t,e.ttl,rm,true);archerFrame(p,e.x,e.y,e.size*(p.size||1),e.size*(p.size||1),e.angle,e.opacity,e.tint);}else if(job==='warrior'&&e.art==='warriorRallyA'||job==='mage'&&e.art==='iceWallA'){const p=sustainPose(e.art,t,e.ttl,rm,true),i=getImage('vfx-'+p.frame.atlas);if(ready(i)){const n=atlasCellSize(p.frame.atlas),cols=Math.floor(i.naturalWidth/n),size=e.size*(p.size||1);ctx.save();ctx.translate(X(e.x),Y(e.y));ctx.scale(.9,.72);ctx.globalAlpha=e.opacity*p.alpha;ctx.drawImage(i,p.frame.frame%cols*n,Math.floor(p.frame.frame/cols)*n,n,n,-size/2,-size/2,size,size);ctx.restore();}}else fx(sustainPose(e.art,t,e.ttl,rm,true),e.x,e.y,Math.min(275,e.size*.88),e.angle,e.opacity,e.art);}};
  paintLayer('ground');if(job==='water'){for(const f of g.fx){const a=waterInk(f,g.time,'guide'),im=getImage(a?.key||'water-player-fx');if(a&&ready(im)){ctx.save();ctx.translate(X(a.x),Y(a.y));ctx.rotate(a.angle);ctx.globalAlpha=a.alpha;ctx.drawImage(im,(a.frame%(a.key?4:12))*192,Math.floor(a.frame/(a.key?4:12))*192,192,192,-a.w/2,-a.h/2,a.w,a.h);ctx.restore();}}}
  for(const f of g.fx)for(const l of fenrirComboFx(f,effectProgress(f),rm))if(l.layer==='ground')fenrirInk(l);
  if(job==='fenrir'){
   for(const f of g.fx){const l=fenrirSkillFx(f,effectProgress(f),rm);if(l?.layer==='ground')fenrirInk(l);const sh=fenrirPounceShadow(f,rm);if(sh){const img=getImage('fenrir-player/'+sh.atlas+'-motion'),c=FENRIR_MOTION_CELL;if(ready(img)){ctx.save();ctx.translate(X(sh.x),Y(sh.y));ctx.globalAlpha=sh.opacity;ctx.scale(sh.flip?-1:1,1);ctx.drawImage(img,sh.frame%FENRIR_MOTION_COLS*c,Math.floor(sh.frame/FENRIR_MOTION_COLS)*c,c,c,-sh.size/2,-sh.size*.93,sh.size,sh.size);ctx.restore();}}}
   for(const q of g.projectiles)if(q.type==='fenrirTornado')fenrirGuideTornado(q,rm);
  }
  if(p.foxFold){const c=p.foxFold;ctx.save();ctx.fillStyle='#ffdc9b';ctx.textAlign='center';ctx.font='11px system-ui';ctx.fillText(c.until?'楓印 '+Math.max(0,c.until-g.time).toFixed(1)+'s':'楓印',X(c.x),Y(c.y)+14);ctx.restore();}
  if(job==='summoner'){
   for(const z of summonLinks(p,g.enemies,g.time)){ctx.save();ctx.globalAlpha=z.alpha;ctx.strokeStyle='#'+z.color.toString(16).padStart(6,'0');ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(X(z.from.x),Y(z.from.y-6));ctx.lineTo(X(z.to.x),Y(z.to.y-6));ctx.stroke();ctx.restore();}
   for(const f of g.fx)summonGuideFx(f,rm,true);
  }
  if(job==='fox')for(const f of g.fx)foxGuideFx(f,rm,true);
  if(job==='archer')for(const f of g.fx){archerGuideFx(f,rm,true);if(f.kind==='dodgeTrail'&&f.style==='archerBack'){ctx.save();ctx.strokeStyle='#79c5ad';ctx.lineWidth=3;ctx.globalAlpha=Math.min(1,f.ttl/.2)*.65;ctx.beginPath();ctx.moveTo(X(f.fromX),Y(f.fromY)+5);ctx.lineTo(X(f.toX),Y(f.toY)+5);ctx.stroke();ctx.restore();}}
  if(job==='mage')for(const f of g.fx)if(f.kind==='iceWall'||f.kind==='blindMist')mageGuideFx(f,rm);
  if(job==='cat')for(const f of g.fx)catGuideFx(f,rm,true);
  // The actual sandbox telegraph for interrupted / guarded hits.
  if(demo.combo||demo.kind==='dreamProtect')for(const e of g.enemies){const w=e.telegraph;if(!w)continue;ctx.save();ctx.strokeStyle='#b6514c';ctx.fillStyle='#9d413c44';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(X(w.x),Y(w.y),w.radius*.9,w.radius*.72,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore();}

  if(previousDemo!==demo){previousDemo=demo;cloneScope++;hiddenFloats.clear();floatPlacements.clear();}
  cloneMotion.begin(String(cloneScope),t);
  if(p.foxDouble?.hp>0){const c={...p.foxDouble,job:'fox',decoy:true,shadowDouble:true};if(!painted(c,.59,rm,.91))sprite('fox',c.x,c.y,76,Math.cos(c.facing)<0,.91);
   const l=foxCaption(c,p,true);ctx.fillStyle='#c3f1ff';ctx.font='11px system-ui';ctx.textAlign='center';ctx.fillText(l.text,X(l.x),Y(l.y));ctx.textAlign='left';}
  if(p.foxClone){const c={...p.foxClone,job:'fox',hp:1,decoy:true};if(!painted(c,.67,rm,.62))sprite(job,c.x,c.y,76,false,.62);}
  for(const e of g.enemies){if(!painted(e,.64,rm,1,g.stage))sprite(e.kind,e.x,e.y,57);if(e.moonMarks){ctx.fillStyle='#edceff';ctx.font='bold 12px system-ui';ctx.fillText('月印 ×'+e.moonMarks,X(e.x)-22,Y(e.y)-54)}}
  const pose=playerCastPose(p,rm);if(job==='fenrir'){const f=fenrirMotionFrame(p,g.time,cloneMotion.observe(p),rm),img=getImage('fenrir-player/'+f.atlas+'-motion'),size=f.size*.94,c=FENRIR_MOTION_CELL;if(ready(img)){ctx.save();ctx.translate(X(p.x),Y(p.y));ctx.scale((f.flip??(Math.cos(p.facing)<0))?-1:1,1);ctx.drawImage(img,f.index%FENRIR_MOTION_COLS*c,Math.floor(f.index/FENRIR_MOTION_COLS)*c,c,c,-size/2,-size*.93,size,size);ctx.restore();}}else if(!painted(p,.72,rm)){const hero=job==='lancer'&&p.pose?(p.pose.kind==='lanceSweep'?'lancer-sweep':'lancer-attack'):job==='summoner'&&p.pose?'summoner-attack':job;sprite(hero,p.x+pose.lean,p.y,78,Math.cos(p.facing)<0,1,pose.rotation);}
  for(const partner of g.players.filter((q:any)=>q.id!==p.id)){if(!painted(partner,.72,rm))sprite(partner.job,partner.x,partner.y,78,Math.cos(partner.facing)<0);}
  for(const pet of p.summons||[]){if(pet.hp<=0)continue;const name=pet.summonKind+(pet.attackPose>0?'-attack':pet.walk?'-move':'');if(!painted(pet,.62,rm))sprite(name,pet.x,pet.y,pet.summonKind==='summonGolem'?75:53,Math.cos(pet.facing)<0);if(job==='summoner'){const status=summonStatus(pet,p,g.time);if(status){ctx.save();ctx.font='bold 10px system-ui';ctx.textAlign='center';ctx.fillStyle='#e9e0ff';ctx.strokeStyle='#223124';ctx.lineWidth=2;ctx.strokeText(status,X(pet.x),Y(pet.y)+11);ctx.fillText(status,X(pet.x),Y(pet.y)+11);ctx.restore();}}}
  if(job==='water'&&p.basicCharge&&!p.basicCharge.release){const tier=chargeTier(p.basicCharge.elapsed),h=waterHandAnchor(p.x,p.y,p.facing,tier,true,'guide'),im=getImage('water-player-orbs'),size=24+tier*9;if(ready(im)){ctx.save();ctx.translate(X(h.x),Y(h.y));ctx.globalAlpha=.87;ctx.drawImage(im,tier*192,0,192,192,-size/2,-size/2,size,size);ctx.restore();}}
  if(job==='fenrir'&&p.basicCharge){const v=basicChargeVisual(p,t,null,rm);if(v){const l={atlas:v.wolf?'wolf':'human',frame:6*8+3,x:v.x,y:v.y+4,width:v.haloWidth,height:v.haloHeight,opacity:.55+.3*v.energy};fenrirInk(l);ctx.save();ctx.fillStyle='#d9f2ff';ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.fillText(v.tier===2?'二段就緒':v.tier===1?'一段就緒':v.elapsed.toFixed(1)+'s',X(p.x),Y(p.y)+23);ctx.restore();}}
  paintLayer('windup');paintLayer('shot');
  for(const q of g.projectiles){if(q.delay>0)continue;if(q.type==='fenrirTornado'||q.type==='waterOrb')continue;if(q.type==='warriorWave'){archerFrame({frame:fxFrame(warriorWaveArt(q,t,rm)),alpha:1},q.x,q.y-15,48,54,q.angle||0,.97);continue;}if(isMageSpiritOrb(q,job)){spiritGuide(q,t,rm);continue;}if(q.type==='rain'){if(archerRainVisible(q)){const pose=rainPose(q,rm);archerFrame(pose,q.x,q.y,q.radius/.487,q.radius/.487,0,.94,archerVisualTint('rain',q.mods));}continue;}const aShot=archerShotLayout(q,job);if(aShot){archerFrame(projectilePose(aShot.art,t,rm,'archer'),aShot.x,aShot.y,aShot.width,aShot.height,aShot.angle,.97,aShot.tint);continue;}const sShot=summonShot(q,job);if(sShot){const pose=projectilePose(sShot.art,t,rm,'summoner')||(sShot.vertical?effectPose(sShot.art,rm?.25:.25+(Math.floor(t/90)%2)*.25,rm):sustainPose(sShot.art,t,1,rm));archerFrame({...pose,alpha:1},sShot.x,sShot.y,sShot.width,sShot.height,sShot.angle,.97,sShot.tint);continue;}const a=projectileArt(q,job);if(a)fx(projectilePose(a,t,rm,job)||sustainPose(a,t,1,rm,true),q.x,q.y-20,a==='vineA'?(q.type==='vineBolt'?70:45):q.kind==='backshot'?68:q.type==='summonFeather'?55:40,Math.atan2(q.dy||0,q.dx||0),1,a);}
  if(job==='water')for(const q of g.projectiles){if(q.type!=='waterOrb'||q.delay>0)continue;const a=waterInk(q,g.time,'guide');const im=getImage('water-player-orbs');if(a&&ready(im)){ctx.save();ctx.translate(X(a.x),Y(a.y));ctx.rotate(a.angle);ctx.drawImage(im,a.frame*192,0,192,192,-a.w/2,-a.h/2,a.w,a.h);ctx.restore();}}
  if(job==='fenrir')for(const e of g.enemies)fenrirInk(fenrirMarkVisual(e,[p],g.time,rm));
  for(const f of g.fx){const combo=fenrirComboFx(f,effectProgress(f),rm);if(combo.length){for(const l of combo)if(l.layer==='impact')fenrirInk(l);continue;}if(f.kind==='fenrirTornado'&&!f.wolfCast)continue;
   if(job==='fenrir'){
    const l=fenrirSkillFx(f,effectProgress(f),rm);if(l){if(l.layer!=='ground')fenrirInk(l);if(f.kind==='fenrirChargeRelease'){ctx.save();ctx.textAlign='center';ctx.font='bold 13px system-ui';ctx.lineWidth=2;ctx.strokeStyle='#18312e';ctx.strokeText(f.text,X(f.x),Y(f.y)-35);ctx.fillStyle='#def3ff';ctx.fillText(f.text,X(f.x),Y(f.y)-35);ctx.restore();}continue;}
    if(f.kind==='fenrirBloodReturn'){for(const q of fenrirBloodParticles(f,effectProgress(f))){ctx.save();ctx.globalAlpha=q.alpha;ctx.fillStyle='#c15d76';ctx.beginPath();ctx.ellipse(X(q.x),Y(q.y),q.size*.85,q.size*.5,0,0,Math.PI*2);ctx.fill();ctx.restore();}continue;}
   }
   if(demo.partner&&f.owner===demo.partner.id&&['mage','archer'].includes(demo.partner.job)){if(demo.partner.job==='mage'&&mageGuideFx(f,rm)||demo.partner.job==='archer'&&archerGuideFx(f,rm))continue;}
   const art=effectArt(f,job);if(!catGuideFx(f,rm)&&!summonGuideFx(f,rm)&&!foxGuideFx(f,rm)&&!(POLISHED_JOBS.includes(job)&&classGuideFx(f,rm))&&!(job==='archer'&&archerGuideFx(f,rm))&&!(job==='warrior'&&warriorGuideFx(f,rm))&&!(job==='mage'&&mageGuideFx(f,rm))&&art&&f.kind!=='damage'){const layout=playerFxLayout(f,job)||lancerFxLayout(f)||flowerFxLayout(f);const size=layout?Math.min(job==='flower'?260:205,layout.size*.85):Math.max(35,Math.min(230,(f.radius||35)*1.35));fx(effectPose(art,effectProgress(f),rm,job),layout?.x??f.x,layout?.y??f.y-14,size,layout?.angle??f.facing??0,layout?.opacity??1,art,f);}
   if(f.text&&['damage','heal','combo','summonAppear','dreamProtectHit','lanceThrust','archerStar','archerChase','archerBriar','catReap'].includes(f.kind)){const num=combatFloat(f,rm);if(num)continue;ctx.font=num?'italic bold '+Math.round(num.size*.75)+'px InkDamage, system-ui':'bold 13px system-ui';ctx.textAlign='center';ctx.strokeStyle='#211c1c';ctx.lineWidth=3;const y=Y(f.y)-35-(num?.rise??(1-f.ttl)*14)*.5;const txt=num?.text??String(f.text);ctx.strokeText(txt,X(f.x),y);ctx.fillStyle=num?.color??(f.kind==='heal'?'#b5edaf':'#ffe0a2');ctx.fillText(txt,X(f.x),y);ctx.textAlign='left';}}
  for(const num of numberLayout(g.fx,{reduced:rm,time:g.time,hidden:hiddenFloats,placements:floatPlacements})){if(!drawBrushNumber(ctx,{...num,drift:0},X(num.x),Y(num.y))){ctx.save();ctx.font='bold 16px system-ui';ctx.fillStyle=num.color;ctx.textAlign='center';ctx.fillText(num.text,X(num.x),Y(num.y));ctx.restore();}}
  ctx.fillStyle='#111c19d9';ctx.fillRect(0,180,480,30);ctx.font='12px system-ui';ctx.fillStyle='#e9e2c9';ctx.fillText('HP '+Math.ceil(p.hp)+'/'+p.maxHp+'   MP '+Math.ceil(p.mp)+'/'+p.maxMp+(job==='fox'?'   妖力 '+Math.floor(p.foxPower||0):''),12,198);ctx.fillStyle='#f0d1a4';ctx.textAlign='right';ctx.fillText('累積傷害 '+Math.round(g.enemies.reduce((n:number,e:any)=>n+e.maxHp-e.hp,0)),468,198);ctx.textAlign='left';
 }
 onAssetReady=()=>{if(!panel.hidden&&!frame)paint()};
 function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;play.textContent=comboId?'重新播放連攜':'播放技能演示';}
 function loop(now:number){if(panel.hidden||document.hidden){stop();return;}if(!last||now-last>=48){last=now;const more=tickSkillPreview(demo,.05);paint();if(comboStatus&&demo.combo){const action=demo.activeStep||demo.combo.steps[Math.max(0,demo.nextCast-1)];comboStatus.textContent=demo.triggered?'✓ 實際觸發 '+demo.combo.name:demo.started?'演示中：'+(skillCatalog(job).find((x:any)=>x.kind===action)?.name||action||'準備'):'準備演示';if(!more&&!demo.triggered)comboStatus.textContent='本次未觸發，請重新播放';}if(!more){stop();return;}}frame=requestAnimationFrame(loop);}
 function replay(){
  stop();demo=comboId?comboPreviewArena(job,comboId):evolutionId&&job==='archer'?archerEvolutionPreview(index,evolutionId):(job==='fenrir'?fenrirWolfPreview(index,wolfPreview,chargePreview):job==='water'?waterChargePreview(index,chargePreview):skillPreviewArena(job,index));if(demo?.combo&&job==='fenrir'&&wolfPreview){demo.p.fenrirForm=7;demo.p.fenrirFormMax=7;}paint();
  if(job==='fenrir'&&!demo?.combo)panel.querySelector('.skillGuideDemoBar small')!.textContent='Lv.60 · '+(wolfPreview&&index!==3?'銀狼型態':'人形')+' · '+(demo.chargeName||(wolfPreview&&index!==3?FENRIR_WOLF_NAMES[demo.kind]:'基礎演示'));
  if(demo?.evolution)panel.querySelector('.skillGuideDemoBar small')!.textContent='Lv.'+demo.p.profile.level+' '+demo.evolution+'・獨立進化演示';
  if(demo?.combo){const c=demo.combo;panel.querySelector('.skillGuideDemoBar small')!.textContent=c.name+' · '+(c.party?'雙角色實戰演示':c.talent?'Lv.60 天賦演示':'基礎連攜演示')+'・獨立模擬';if(comboStatus)comboStatus.textContent='準備演示';}
  play.textContent=comboId?'重新播放連攜':'重新播放';frame=requestAnimationFrame(loop);
 }
 function showCombo(c:any){
  comboId=c.id;evolutionId='';
  const catalog=skillCatalog(job),name=(k:string)=>k==='attack'?'普攻':catalog.find((x:any)=>x.kind===k)?.name||k;
  const steps=c.sequence?c.sequence.filter((x:any)=>x.kind).map((x:any)=>x.partner?(GUIDE_JOBS[c.partner]+ '・'+(skillCatalog(c.partner).find((v:any)=>v.kind===x.kind)?.name||x.kind)):name(x.kind)):c.steps.map(name);
  const compact:string[]=[];for(let i=0;i<steps.length;i++){let n=1;while(steps[i+n]===steps[i])n++;compact.push(steps[i]+(n>1?' ×'+n:''));i+=n-1;}
  const talent=c.talent?talentNode(c.talent):null,profile=readProfile(job);
  const required=talent?talent.name+'（Lv.'+(talent.level||5)+'；'+((profile.talents?.[talent.id]||0)>0?'已習得':'尚未習得，可試看')+'）':'無指定天賦；須已習得並配置技能';
  comboStatus=text('p','準備演示','comboGuideStatus');
  comboDetail!.replaceChildren(text('b',c.name+(c.party?' · 跨職業聯攜':c.fusion?' · 融合技':talent?' · 天賦衍生':' · 基礎連攜')),text('p',compact.join(' → '),'comboGuideSequence'),text('small','天賦條件：'+required),text('p','觸發：'+c.condition),text('p','效果：'+c.result),comboStatus);
  comboDetail!.hidden=false;
  content.querySelectorAll<HTMLButtonElement>('[data-guide-combo]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.guideCombo===c.id)));
  replay();canvas.scrollIntoView({block:'end'});
 }
 function render(){
  stop();comboId='';evolutionId='';comboDetail=null;comboStatus=null;play.textContent='播放技能演示';const profile=readProfile(job);tabs.replaceChildren(...guideJobEntries().filter(([k])=>!isSuspendedJob(k)||k===job).map(([k,n])=>{const b=document.createElement('button');b.type='button';b.textContent=n+(getUnlocked(k)?'':' 🔒');b.setAttribute('aria-pressed',String(k===job));b.onclick=()=>{job=k;index=0;wolfPreview=false;chargePreview=0;render();};return b;}));
  $('skillGuidePortrait').className='jobPortrait '+job;$('skillGuideJobTitle').textContent=GUIDE_JOBS[job]+(getUnlocked(job)?'':'（尚未解鎖・可預覽）');$('skillGuideJobDesc').textContent=JOB_GUIDES[job];
  list.replaceChildren(...(classHasKit(job)?[-1,0,1,2,3,4,5,6,7]:[-1,0,1,2,3]).map(i=>{const s=guideEntry(job,i,profile)!,b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed',String(index===i));b.append(text('b',s.name),text('small',i===-1?'Space':classHasKit(job)?(['Q','E','R','F'][sanitizeKitLoadout(kitStoredLoadout(profile,job),profile,job).indexOf(kitIds(job)[i])]||'未配置'):['Q','E','R','F'][i]));b.onclick=()=>{index=i;if(i===3)wolfPreview=false;chargePreview=0;render();};return b;}));
  const s=guideEntry(job,index,profile)!;const hint=panel.querySelector('.skillGuideDemoBar small')!;hint.textContent='Lv.1 基礎技能演示 · '+(s.kind==='lightning'?'已冰凍目標':s.kind==='moonBurst'?'預先疊三層月印':s.kind==='summonResonance'?'預先召喚狼與鳥':s.pet?'首次召喚 → 冷卻完再次指令':s.kind==='warriorRiposte'?'預先取得反擊機會':'獨立模擬');const stats=document.createElement('div');stats.className='guideStats';for(const [label,value] of [['消耗',s.pet?s.cost+'／指令 '+s.pet.commandCost+' MP':s.cost],['冷卻',s.cd],['基礎效果值',s.damage],['持續／機制',s.duration],['原生屬性',s.element],...(s.effectiveElement!==s.element?[['目前符文後屬性',s.effectiveElement]]:[])]){const n=document.createElement('div');n.append(text('small',label),text('b',value));stats.append(n);}
  content.replaceChildren(text('h3',s.name+'　'+s.level),text('p',s.description),stats,text('p',s.elementEffect,'guideUpgrade'),text('p',s.upgrade,'guideUpgrade'));
  if(index===-1&&s.chargeElements&&job!=='lancer')content.append(text('p','一段蓄力：'+s.chargeElements[0].effectiveElement+'；二段蓄力：'+s.chargeElements[1].effectiveElement,'muted'));
  if(job==='fenrir'){
   const row=document.createElement('div');row.className='guideStats comboGuideButtons';
   for(const wolf of [false,true]){const b=document.createElement('button');b.type='button';b.dataset.fenrirForm=wolf?'wolf':'human';b.textContent=wolf?'銀狼型態':'人形';b.disabled=wolf&&index===3;b.setAttribute('aria-pressed',String(wolfPreview===wolf));b.onclick=()=>{wolfPreview=wolf;render();};row.append(b);}
   if(index===-1)for(const tier of [0,1,2]){const b=document.createElement('button');b.type='button';b.dataset.fenrirCharge=String(tier);b.textContent=tier?fenrirChargeName(tier,wolfPreview):'普通攻擊';b.setAttribute('aria-pressed',String(chargePreview===tier));b.onclick=()=>{chargePreview=tier;render();};row.append(b);}
   content.append(text('p',index===-1?'長按1秒重擊、2秒短撲；不耗MP、不給無敵幀，不觸發額外流血、刻痕或吸血。':wolfPreview&&index!==3?'獸化招式：'+(FENRIR_WOLF_NAMES[s.kind]||s.name)+'；保留技能原有資源及判定。':'可切換人形或銀狼型態，查看實際招式差異。','muted'),row);
  }
  if(job==='water'&&index===-1){const row=document.createElement('div');row.className='guideStats comboGuideButtons';for(const tier of [0,1,2]){const b=document.createElement('button');b.type='button';b.textContent=['普通攻擊','凝露彈・1秒','流泉彈・2秒'][tier];b.setAttribute('aria-pressed',String(chargePreview===tier));b.onclick=()=>{chargePreview=tier;render();};row.append(b);}content.append(row);}
  const combos=comboPreviews(job);
  if(combos.length){
   const row=document.createElement('div');row.className='guideStats comboGuideButtons';
   const related=(c:any)=>c.steps.includes(s.kind)||c.related?.includes(s.kind);
   for(const c of [...combos].sort((a,b)=>Number(!!related(b))-Number(!!related(a)))){
    const b=document.createElement('button');b.type='button';b.dataset.guideCombo=c.id;b.setAttribute('aria-pressed','false');
    b.append(text('b',c.name),text('small',c.party?'跨職業聯攜':c.fusion?'融合技':c.talent?'天賦衍生':'基礎連攜'));
    b.onclick=()=>showCombo(c);row.append(b);
   }
   comboDetail=document.createElement('div');comboDetail.className='comboGuideDetail';comboDetail.hidden=true;
   content.append(text('h3','融合與連攜演示'),text('p','本職業全部連攜（即使尚未習得，也可觀看獨立實戰演示）。','muted'),row,comboDetail);
  }

  if(s.pet)content.append(text('p','夢靈原始 HP 係數 '+s.pet.hp+'｜攻擊間隔 '+s.pet.interval+' 秒｜射程 '+s.pet.range+'。實際 HP 隨角色等級、最大 HP 與強化增加。','muted'));
  evoContent.replaceChildren();if(s.evolutions.length){evoContent.append(text('h3','技能進化（Lv.'+s.evolutions[0].unlocks+' 開放）'));if(job==='archer'){const b=document.createElement('button');b.type='button';b.textContent='播放基礎動畫';b.dataset.guideEvolution='base';b.onclick=()=>{comboId='';comboStatus=null;if(comboDetail)comboDetail.hidden=true;evolutionId='';render();canvas.scrollIntoView({block:'end'});};evoContent.append(b);}for(const e of s.evolutions){const box=document.createElement('div');box.className='guideEvolution';box.append(text('b',e.name+(e.active?' ✓ 已啟用':!e.available?' · 未解鎖':'')),text('small',e.desc));if(job==='archer'){const b=document.createElement('button');b.type='button';b.dataset.guideEvolution=e.id;b.textContent='試看 '+e.name;b.onclick=()=>{comboId='';comboStatus=null;if(comboDetail)comboDetail.hidden=true;content.querySelectorAll('[data-guide-combo]').forEach(el=>el.setAttribute('aria-pressed','false'));evolutionId=e.id;replay();canvas.scrollIntoView({block:'end'});};box.append(b);}evoContent.append(box);}}
  demo=job==='fenrir'?fenrirWolfPreview(index,wolfPreview,chargePreview):job==='water'?waterChargePreview(index,chargePreview):skillPreviewArena(job,index);paint();if(!reduced())replay();else setTimeout(()=>{if(!panel.hidden)paint()},180);
 }
 play.onclick=replay;
 close.onclick=()=>{stop();panel.hidden=true;demo=null;returnFocus?.focus();};
 panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close.click();}if(e.key==='Tab'){const items=[...panel.querySelectorAll<HTMLElement>('button:not([disabled])')];if(!items.length)return;const first=items[0],last=items[items.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 return {open(selected:string,skillIndex=0){returnFocus=document.activeElement as HTMLElement;job=GUIDE_JOBS[selected]?selected:'warrior';index=skillIndex;panel.hidden=false;render();panel.querySelector('.panel')?.scrollTo({top:0});close.focus();},close(){if(!panel.hidden)close.click()}};
}
