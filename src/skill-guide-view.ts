import {worldActorArt,WORLD_HERO_CELL,WORLD_MOB_CELL,WORLD_BOSS_CELL} from './world-ink.mjs';
import {FOREST_BOSS_CELL,FOREST_HERO_CELL,FOREST_MOB_CELL} from './forest-showcase.mjs';
import {INK_FX_ATLAS,INK_FX_CELL,inkFrame,combatFloat} from './ink-feedback.mjs';
import {classHasKit,kitIds,sanitizeKitLoadout,kitStoredLoadout} from './class-kits.mjs';
import {WARRIOR_IDS,sanitizeWarriorLoadout} from './warrior-kit.mjs';
import {isSuspendedJob} from './roster-availability.mjs';
import {GUIDE_JOBS,JOB_GUIDES,guideEntry,skillPreviewArena,tickSkillPreview,MAGE_COMBO_PREVIEWS,mageComboPreviewArena} from './skill-guide.mjs';
import {atlasCellSize,effectArt,effectPose,effectProgress,projectileArt,projectilePose,sustainPose,playerCastPose,lancerFxLayout,flowerFxLayout,persistentFx,playerFxLayout,rainPose} from './vfx.mjs';
import {ActorMotionTracker,paintedActorMotion,motionCell} from './actor-motion.mjs';
const path='/art/battle/';
const images=new Map<string,HTMLImageElement>();
let onAssetReady=()=>{};
function getImage(name:string){let i=images.get(name);if(!i){i=new Image();i.onload=()=>onAssetReady();i.src=path+name+'.webp';images.set(name,i);}return i;}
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
 let comboId='';const cloneMotion=new ActorMotionTracker();let previousDemo:any=null,cloneScope=0;
 const X=(x:number)=>(x-245)*.9+15,Y=(y:number)=>(y-320)*.72+108;
 function sprite(name:string,x:number,y:number,size:number,flip=false,alpha=1,rot=0){const i=getImage(name);if(!ready(i))return;const h=size,w=size*i.naturalWidth/i.naturalHeight;ctx.save();ctx.translate(X(x),Y(y));ctx.scale(flip?-1:1,1);ctx.rotate(rot);ctx.globalAlpha=alpha;ctx.drawImage(i,-w/2,-h+.16*h,w,h);ctx.restore();}
 function painted(o:any,scale:number,rm:boolean,opacity=1,stage='forest'){
  const track=cloneMotion.observe(o),a=worldActorArt(o,stage,track,rm);if(!a)return false;
  const i=getImage(a.key);if(!ready(i))return false;
  const n=a.key==='forest-showcase-hero'?FOREST_HERO_CELL:a.key==='forest-showcase-boss'?FOREST_BOSS_CELL:a.key==='forest-showcase-mobs'?FOREST_MOB_CELL:a.type==='hero'?WORLD_HERO_CELL:a.type==='boss'?WORLD_BOSS_CELL:WORLD_MOB_CELL,cols=Math.floor(i.naturalWidth/n),size=a.size*scale;
  ctx.save();ctx.translate(X(o.x),Y(o.y));ctx.scale(Math.cos(o.pose?.facing??o.facing??0)<-.15?-1:1,1);ctx.globalAlpha=opacity;
  if(o.shadowDouble)ctx.filter='hue-rotate(35deg) saturate(.65)';
  ctx.drawImage(i,a.frame%cols*n,Math.floor(a.frame/cols)*n,n,n,-size/2,-size*.94,size,size);ctx.restore();return true;
 }
 function fx(pose:any,x:number,y:number,size:number,angle=0,alpha=1,art?:string,detail?:any){const r=pose?.frame;if(!r)return;const brush=inkFrame(art??pose.key,detail?.kind,detail),ink=brush===null?null:getImage(INK_FX_ATLAS),use=!!ink&&ready(ink),i=use?ink!:getImage('vfx-'+r.atlas);if(!ready(i))return;const n=use?INK_FX_CELL:atlasCellSize(r.atlas),idx=use?brush!:r.frame,cols=Math.floor(i.naturalWidth/n),s=size*(pose.size||1);ctx.save();ctx.translate(X(x),Y(y));ctx.rotate(angle+(pose.angle||0));ctx.globalAlpha=Math.min(1,alpha*(pose.alpha??1));ctx.drawImage(i,(idx%cols)*n,Math.floor(idx/cols)*n,n,n,-s/2,-s/2,s,s);ctx.restore();}
 function paint(){
  if(!demo||!ctx)return;const {g,p}=demo,t=g.time*1000,rm=reduced();ctx.clearRect(0,0,canvas.width,canvas.height);const floor=getImage('forest-showcase-floor');if(ready(floor)){ctx.globalAlpha=.92;ctx.drawImage(floor,0,0,480,210);ctx.globalAlpha=1;}else{ctx.fillStyle='#294239';ctx.fillRect(0,0,480,210);}
  ctx.fillStyle='#10231b11';ctx.fillRect(0,0,480,210);
  const persistent=persistentFx([p],g.enemies,t,p.id);
  const paintLayer=(layer:string)=>{for(const e of persistent.filter(e=>e.layer===layer)){if(e.range){ctx.strokeStyle='#c9e1aa60';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(X(e.x),Y(e.y),e.range*.9,e.range*.72,0,0,Math.PI*2);ctx.stroke();}fx(sustainPose(e.art,t,e.ttl,rm),e.x,e.y,Math.min(275,e.size*.88),e.angle,e.opacity,e.art);}};
  paintLayer('ground');
  if(previousDemo!==demo){previousDemo=demo;cloneScope++;}
  cloneMotion.begin(String(cloneScope),t);
  if(p.foxDouble?.hp>0){const c={...p.foxDouble,job:'fox',decoy:true,shadowDouble:true};if(!painted(c,.67,rm,.83))sprite('fox',c.x,c.y,76,Math.cos(c.facing)<0,.82);
   ctx.fillStyle='#bde5ff';ctx.font='11px system-ui';ctx.fillText('影分身',X(c.x)-16,Y(c.y)-65);}
  if(p.foxClone){const c={...p.foxClone,job:'fox',hp:1,decoy:true};if(!painted(c,.67,rm,.5))sprite(job,c.x,c.y,76,false,.5);}
  for(const e of g.enemies){if(!painted(e,.64,rm,1,g.stage))sprite(e.kind,e.x,e.y,57);if(e.moonMarks){ctx.fillStyle='#edceff';ctx.font='bold 12px system-ui';ctx.fillText('月印 ×'+e.moonMarks,X(e.x)-22,Y(e.y)-54)}}
  const pose=playerCastPose(p,rm);if(!painted(p,.72,rm)){const hero=job==='lancer'&&p.pose?(p.pose.kind==='lanceSweep'?'lancer-sweep':'lancer-attack'):job==='summoner'&&p.pose?'summoner-attack':job;sprite(hero,p.x+pose.lean,p.y,78,Math.cos(p.facing)<0,1,pose.rotation);}
  for(const pet of p.summons||[]){if(pet.hp<=0)continue;const name=pet.summonKind+(pet.attackPose>0?'-attack':pet.walk?'-move':'');if(!painted(pet,.62,rm))sprite(name,pet.x,pet.y,pet.summonKind==='summonGolem'?75:53,Math.cos(pet.facing)<0);}
  paintLayer('windup');paintLayer('shot');
  for(const q of g.projectiles){if(q.delay>0)continue;if(q.type==='rain'){fx(rainPose(q,rm),q.x,q.y-q.radius*.23,q.radius*1.8,0,.9);continue;}const a=projectileArt(q,job);if(a)fx(projectilePose(a,t,rm)||sustainPose(a,t,1,rm),q.x,q.y-20,a==='vineA'?(q.type==='vineBolt'?70:45):q.kind==='backshot'?68:q.type==='summonFeather'?55:40,Math.atan2(q.dy||0,q.dx||0),1,a);}
  for(const f of g.fx){const art=effectArt(f,job);if(art&&f.kind!=='damage'){const layout=playerFxLayout(f,job)||lancerFxLayout(f)||flowerFxLayout(f);const size=layout?Math.min(job==='flower'?260:205,layout.size*.85):Math.max(35,Math.min(230,(f.radius||35)*1.35));fx(effectPose(art,effectProgress(f),rm),layout?.x??f.x,layout?.y??f.y-14,size,layout?.angle??f.facing??0,layout?.opacity??1,art,f);}
   if(f.text&&['damage','heal','combo','summonAppear','lanceThrust'].includes(f.kind)){const num=combatFloat(f,rm);if(num&&drawBrushNumber(ctx,num,X(f.x),Y(f.y)-17-num.rise*.56))continue;ctx.font=num?'italic bold '+Math.round(num.size*.75)+'px InkDamage, system-ui':'bold 13px system-ui';ctx.textAlign='center';ctx.strokeStyle='#211c1c';ctx.lineWidth=3;const y=Y(f.y)-35-(num?.rise??(1-f.ttl)*14)*.5;const txt=num?.text??String(f.text);ctx.strokeText(txt,X(f.x),y);ctx.fillStyle=num?.color??(f.kind==='heal'?'#b5edaf':'#ffe0a2');ctx.fillText(txt,X(f.x),y);ctx.textAlign='left';}}
  ctx.fillStyle='#111c19d9';ctx.fillRect(0,180,480,30);ctx.font='12px system-ui';ctx.fillStyle='#e9e2c9';ctx.fillText('HP '+Math.ceil(p.hp)+'/'+p.maxHp+'   MP '+Math.ceil(p.mp)+'/'+p.maxMp,12,198);ctx.fillStyle='#f0d1a4';ctx.textAlign='right';ctx.fillText('累積傷害 '+Math.round(g.enemies.reduce((n:number,e:any)=>n+e.maxHp-e.hp,0)),468,198);ctx.textAlign='left';
 }
 onAssetReady=()=>{if(!panel.hidden&&!frame)paint()};
 function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;play.textContent='播放技能演示';}
 function loop(now:number){if(panel.hidden||document.hidden){stop();return;}if(!last||now-last>=48){last=now;const more=tickSkillPreview(demo,.05);paint();if(!more){stop();return;}}frame=requestAnimationFrame(loop);}
 function replay(){stop();demo=comboId&&job==='mage'?mageComboPreviewArena(comboId):skillPreviewArena(job,index);paint();if(demo?.combo){const c=demo.combo;panel.querySelector('.skillGuideDemoBar small')!.textContent=c.name+' · '+(c.branch===undefined?'Lv.1 基礎融合':'Lv.60 終極天賦演示');}play.textContent='重新播放';frame=requestAnimationFrame(loop);}
 function render(){
  stop();comboId='';const profile=readProfile(job);tabs.replaceChildren(...Object.entries(GUIDE_JOBS).filter(([k])=>!isSuspendedJob(k)||k===job).map(([k,n])=>{const b=document.createElement('button');b.type='button';b.textContent=n+(getUnlocked(k)?'':' 🔒');b.setAttribute('aria-pressed',String(k===job));b.onclick=()=>{job=k;index=0;render();};return b;}));
  $('skillGuidePortrait').className='jobPortrait '+job;$('skillGuideJobTitle').textContent=GUIDE_JOBS[job]+(getUnlocked(job)?'':'（尚未解鎖・可預覽）');$('skillGuideJobDesc').textContent=JOB_GUIDES[job];
  list.replaceChildren(...(classHasKit(job)?[-1,0,1,2,3,4,5,6,7]:[-1,0,1,2,3]).map(i=>{const s=guideEntry(job,i,profile)!,b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed',String(index===i));b.append(text('b',s.name),text('small',i===-1?'Space':classHasKit(job)?(['Q','E','R','F'][sanitizeKitLoadout(kitStoredLoadout(profile,job),profile,job).indexOf(kitIds(job)[i])]||'未配置'):['Q','E','R','F'][i]));b.onclick=()=>{index=i;render();};return b;}));
  const s=guideEntry(job,index,profile)!;const hint=panel.querySelector('.skillGuideDemoBar small')!;hint.textContent='Lv.1 基礎技能演示 · '+(s.kind==='lightning'?'已冰凍目標':s.kind==='moonBurst'?'預先疊三層月印':s.kind==='summonResonance'?'預先召喚狼與鳥':s.kind==='warriorRiposte'?'預先取得反擊機會':'獨立模擬');const stats=document.createElement('div');stats.className='guideStats';for(const [label,value] of [['消耗',s.cost],['冷卻',s.cd],['基礎效果值',s.damage],['持續／機制',s.duration]]){const n=document.createElement('div');n.append(text('small',label),text('b',value));stats.append(n);}
  content.replaceChildren(text('h3',s.name+'　'+s.level),text('p',s.description),stats,text('p',s.upgrade,'guideUpgrade'));
  if(job==='mage'){const combos=MAGE_COMBO_PREVIEWS.filter(c=>c.steps.includes(s.kind));if(combos.length){const row=document.createElement('div');row.className='guideStats';for(const c of combos){const b=document.createElement('button');b.type='button';b.textContent='連攜演示 · '+c.name;b.onclick=()=>{comboId=c.id;replay();canvas.scrollIntoView({block:'center'});};row.append(b);}content.append(text('h3','融合與連攜演示'),row);}}
  if(s.pet)content.append(text('p','夢靈原始 HP 係數 '+s.pet.hp+'｜攻擊間隔 '+s.pet.interval+' 秒｜射程 '+s.pet.range+'。實際 HP 隨角色等級、最大 HP 與強化增加。','muted'));
  evoContent.replaceChildren();if(s.evolutions.length){evoContent.append(text('h3','技能進化（Lv.'+s.evolutions[0].unlocks+' 開放）'));for(const e of s.evolutions){const box=document.createElement('div');box.className='guideEvolution';box.append(text('b',e.name+(e.active?' ✓ 已啟用':!e.available?' · 未解鎖':'')),text('small',e.desc));evoContent.append(box);}}
  demo=skillPreviewArena(job,index);paint();if(!reduced())replay();else setTimeout(()=>{if(!panel.hidden)paint()},180);
 }
 play.onclick=replay;
 close.onclick=()=>{stop();panel.hidden=true;demo=null;returnFocus?.focus();};
 panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close.click();}if(e.key==='Tab'){const items=[...panel.querySelectorAll<HTMLElement>('button:not([disabled])')];if(!items.length)return;const first=items[0],last=items[items.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 return {open(selected:string,skillIndex=0){returnFocus=document.activeElement as HTMLElement;job=GUIDE_JOBS[selected]?selected:'warrior';index=skillIndex;panel.hidden=false;render();panel.querySelector('.panel')?.scrollTo({top:0});close.focus();},close(){if(!panel.hidden)close.click()}};
}
