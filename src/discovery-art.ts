import {propWidth} from './world-prop-layout.mjs';
import {worldPatrolArt,worldActorHeight,worldInkStage,WORLD_MOB_ORIGIN_Y,WORLD_MOB_FOOT_OFFSET} from './world-ink.mjs';
import Phaser from 'phaser';
import {PATROL_ATLASES,PATROL_CELL,patrolPose} from './patrol-motion.mjs';
import {TRAVELER_CELL,TRAVELER_V3_SIZE,travelerLabelOffset,travelerFrame} from './traveler-motion.mjs';
import {discoveries,HOLD_SECONDS,optionAffordability} from './exploration.mjs';
const key='discovery-props',cell=160;
const patrolReduced=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
const frames:Record<string,number>={wall:0,key:1,chest:2,merchant:3,traveler:4,altar:5,guardian:6,supply:7,seal:8};
export function loadDiscoveryArt(scene:Phaser.Scene){scene.load.spritesheet(key,'/art/battle/discovery-props.webp',{frameWidth:cell,frameHeight:cell});scene.load.image('merchant-npc','/art/battle/merchant-npc.webp');scene.load.spritesheet('traveler-npc','/art/battle/traveler-npc.webp',{frameWidth:TRAVELER_CELL,frameHeight:TRAVELER_CELL});for(let i=0;i<PATROL_ATLASES.length;i++)scene.load.spritesheet('patrol-'+i,'/art/battle/patrol-'+i+'.webp',{frameWidth:PATROL_CELL,frameHeight:PATROL_CELL});scene.load.image('rune-book','/art/battle/rune-book.webp');scene.load.image('rune-tablet','/art/battle/rune-tablet.webp');scene.load.image('rune-console','/art/battle/rune-console.webp');scene.load.spritesheet('rune-glyphs','/art/battle/rune-glyphs.webp',{frameWidth:64,frameHeight:64});}
type G=Phaser.GameObjects.Graphics;
type Label=(x:number,y:number,text:string,color?:string,size?:string)=>void;
export class DiscoveryArt{
 private reserved:{x:number,y:number,w:number,h:number}[]=[];private pool:Phaser.GameObjects.Image[]=[];private used=0;private runePool:Phaser.GameObjects.Image[]=[];private runeUsed=0;private consolePool:Phaser.GameObjects.Image[]=[];private consoleUsed=0;private patrolSprite?:Phaser.GameObjects.Image;
 constructor(private scene:Phaser.Scene){}
 props(){return [...this.pool.slice(0,this.used),...this.consolePool.slice(0,this.consoleUsed),...(this.patrolSprite?.visible?[this.patrolSprite]:[])];}
 avoidRects(){return [...this.reserved,...this.runePool.slice(0,this.runeUsed).map(s=>{const b=s.getBounds();return {x:b.x,y:b.y,w:b.width,h:b.height};})];}
 begin(){this.reserved=[];this.used=0;this.runeUsed=0;this.consoleUsed=0;this.patrolSprite?.setVisible(false)}
 end(){for(let i=this.used;i<this.pool.length;i++)this.pool[i].setVisible(false);for(let i=this.runeUsed;i<this.runePool.length;i++)this.runePool[i].setVisible(false);for(let i=this.consoleUsed;i<this.consolePool.length;i++)this.consolePool[i].setVisible(false)}
 private item(g:G,art:string,x:number,y:number,size:number,alpha=1,variant=0,flip=false){
  if(['merchant','book','tablet','supply'].includes(art))size=propWidth(art);
  if(art==='chest')size=Math.max(size,92);
  const texture=art==='nest'&&this.scene.textures.exists('blessing-flame')?'blessing-flame':art==='book'?'rune-book':art==='tablet'?'rune-tablet':art==='merchant'&&this.scene.textures.exists('merchant-npc')?'merchant-npc':art==='traveler'&&this.scene.textures.exists('traveler-npc')?'traveler-npc':key,frame=texture===key?frames[art]:texture==='traveler-npc'?variant:undefined;if((texture===key&&frame===undefined)||!this.scene.textures.exists(texture)){g.fillStyle(0x5b5145,.8).fillRoundedRect(x-size*.24,y-size*.45,size*.48,size*.45,4);return;}
  let s=this.pool[this.used++];if(!s){s=this.scene.add.image(x,y,texture,frame).setOrigin(.5,.84).setDepth(1.56);this.pool.push(s);}
  s.setTexture(texture,frame).setOrigin(.5,texture==='traveler-npc'?.90:.84).setPosition(x,y+7).setDisplaySize(size,size).setFlipX(texture==='traveler-npc'&&flip).setAlpha(alpha).setVisible(true);
  g.fillStyle(0x15221e,.32).fillEllipse(x,y+6,size*.55,12);
 }
 private hold(g:G,x:number,y:number,value:number){
  const p=Math.max(0,Math.min(1,value/HOLD_SECONDS));
  if(!p)return;this.reserved.push({x:x-28,y,w:56,h:5});g.fillStyle(0x15201d,.9).fillRoundedRect(x-28,y,56,5,2);g.fillStyle(0xe8ce96,.94).fillRoundedRect(x-27,y+1,54*p,3,1);
 }
 private inscription(word:string,x:number,y:number,width=21,size=25){
  if(!word||!this.scene.textures.exists('rune-glyphs'))return;
  for(let i=0;i<word.length;i++){
   const frame=word.charCodeAt(i)-65;if(frame<0||frame>=26)continue;
   let image=this.runePool[this.runeUsed++];if(!image){image=this.scene.add.image(0,0,'rune-glyphs').setDepth(1.57);this.runePool.push(image);}
   image.setFrame(frame).setPosition(x+(i-(word.length-1)/2)*width,y).setDisplaySize(size,size).setVisible(true).setAlpha(.94);
  }
 }
 private console(g:G,o:any,p:any,label:Label){
  const status=o.status||'locked',color=status==='solved'?0x9ce3a9:status==='ready'?0xffd078:0xae9674,near=p&&Math.hypot(p.x-o.x,p.y-o.y)<100;
  if(this.scene.textures.exists('rune-console')){
   let a=this.consolePool[this.consoleUsed++];if(!a){a=this.scene.add.image(0,0,'rune-console').setDepth(1.56).setOrigin(.5,.90);this.consolePool.push(a);}
   a.setPosition(o.x,o.y+8).setDisplaySize(propWidth('console'),propWidth('console')).setAlpha(status==='locked'?.76:1).setVisible(true);
  }else this.item(g,'seal',o.x,o.y,100);
  g.fillStyle(color,near?.13:.05).fillCircle(o.x,o.y,44);g.lineStyle(near?2.1:1.1,color,near?.9:.48).strokeCircle(o.x,o.y,44);
  const x=o.x,y=o.y-92,d=19;
  g.fillStyle(0x192b24,.98).beginPath().moveTo(x,y-d).lineTo(x+d,y).lineTo(x,y+d).lineTo(x-d,y).closePath().fillPath();
  g.lineStyle(2.5,color,.96).beginPath().moveTo(x,y-d).lineTo(x+d,y).lineTo(x,y+d).lineTo(x-d,y).closePath().strokePath();
  this.inscription('G',x,o.y-40);
  if(status==='ready')this.inscription('B',x,y);
  else if(status==='solved')g.lineStyle(3,color,1).beginPath().moveTo(x-8,y).lineTo(x-2,y+7).lineTo(x+9,y-7).strokePath();
  else{g.lineStyle(2,color,1).strokeRoundedRect(x-5,y-10,10,11,4);g.fillStyle(color,.9).fillRoundedRect(x-8,y-2,16,11,3);}
  label(x,o.y+28,status==='solved'?'✓ 已解謎':status==='ready'?'精靈機關・可調查':'精靈機關・封印中','#'+color.toString(16),'15px');
 }
 private runes(g:G,objects:any[],hold:any,quest:any,label:Label,p?:any){
  for(const o of objects){
   if(o.kind==='mechanism'){this.console(g,o,p,label);continue;}
   const done=quest?.order?.slice(0,quest.progress).includes(o.id);
   const book=o.art==='book',tablet=o.kind==='tablet'&&!book;this.item(g,book?'book':tablet?'tablet':'seal',o.x,o.y,book?106:tablet?114:80,done?.75:1);
   g.lineStyle(2,done?0x8fdbb8:0xd6bb80,.9).strokeEllipse(o.x,o.y+7,84,28);
   label(o.x,o.y+32,(done?'✓ ':'')+o.label+(o.kind==='tablet'?' · 停留閱讀':'祭壇'),'#f2e3bb','15px');
   if(o.kind==='tablet'){const word=o.inscription||'ELF';if(book)this.inscription(word,o.x,o.y-70);else{const spacing=Math.min(18,72/word.length);this.inscription(word,o.x+2,o.y-26,spacing,spacing+3);}}else{g.fillStyle(done?0x8fdbb8:0xd6bb80,.78).fillCircle(o.x,o.y-44,4);}
   if(hold?.last===o.id)this.hold(g,o.x,o.y+48,hold.hold);
  }
 }
 renderGraph(g:G,graph:any,p:any,t:number,label:Label){
  this.runes(g,graph.runeObjects||[],graph.runeHold,graph.runeVault,label,p);
  const clue=graph.eventClue;if(clue){this.item(g,'wall',clue.x,clue.y,88);g.fillStyle(0xffd9a5,.64).fillCircle(clue.x,clue.y-25,3);label(clue.x,clue.y+32,'微弱鈴聲 · 靠近探查','#ecd9a6','14px');if(p&&Math.hypot(p.x-clue.x,p.y-clue.y)<115)this.hold(g,clue.x,clue.y+47,clue.hold);}
 const crack=graph.crack;if(crack){this.item(g,'wall',crack.x,crack.y,95);if(p&&Math.hypot(p.x-crack.x,p.y-crack.y)<120){label(crack.x,crack.y+34,'停留探查裂縫','#f5dfac','14px');this.hold(g,crack.x,crack.y+46,graph.secretHold);}}
 }
 render(g:G,state:any,p:any,t:number,label:Label){
  const d=state.discovery;if(d){const def=discoveries[d.kind];if(!def)return;
   const art=d.revealed?(d.kind==='secret'?'seal':def.art):'wall',size=d.kind==='secret'?95:81;
   this.item(g,art,d.x,d.y,size);
   if(d.revealed){g.lineStyle(1.6,0xe7ce95,.72).strokeEllipse(d.x,d.y+5,63,24);label(d.x,d.y+30,d.kind==='secret'?'密道已開啟':def.label,'#f5dfac','15px');}
   else {const near=p&&Math.hypot(p.x-d.x,p.y-d.y)<110;g.fillStyle(0xffd697,.30+.15*Math.sin(t*.003)).fillCircle(d.x+3,d.y-27,3);if(near){label(d.x,d.y+31,'停留探查裂縫','#f5dfac','14px');this.hold(g,d.x,d.y+42,d.hold);}}
  }
  const escort=state.escort;
  if(escort&&!state.detour&&state.graph?.current===escort.room){
   const n=escort.npc,frame=travelerFrame(n,false,patrolReduced?.matches===true),size=worldInkStage(state.stage)?TRAVELER_V3_SIZE:78;this.item(g,'traveler',n.x,n.y,size,1,frame,!!n.flip);
   g.lineStyle(2,0x9ce4d2,.8).strokeEllipse(n.x,n.y+7,44,15);
   label(n.x,n.y-travelerLabelOffset(frame,size),escort.completed?'旅人・已安全抵達':escort.waiting?'旅人・等我一下！':'旅人・護送中','#c9f7de','15px');
   if(escort.safe&&escort.room===escort.target){const o=escort.safe;this.item(g,'seal',o.x,o.y,78,escort.completed?.65:1);g.lineStyle(3,0x9ce4d2,.9).strokeCircle(o.x,o.y,54);g.fillStyle(0x9ce4d2,.13).fillCircle(o.x,o.y,54);label(o.x,o.y+62,escort.completed?'✓ 護送完成':'安全撤離點 · 等旅人抵達','#b9ffe3','15px');}
  }
  const r=state.room;if(r?.type!=='discovery')return;
  if(r.objective){
   const q=r.objective,ready=q.status==='ready',active=q.status==='active',guard=q.kind==='ritualGuard',nest=q.kind==='summoningNest';
   const color=q.failed?0xe39784:q.status==='success'?0x9ee1b0:guard?0x9adaae:nest?0xdf986f:0xc5a2ef;
   if(guard||ready||q.status==='success'){
    const x=q.x,y=guard?q.y:145;
    this.item(g,guard?'altar':nest?'nest':'seal',x,y,guard?126:114,q.failed?.36:q.status==='success'&&!guard?.45:1);
    g.fillStyle(color,.09).fillCircle(x,y,guard?53:38);g.lineStyle(2,color,.68).strokeEllipse(x,y+6,guard?105:86,30);
    label(x,y-85,guard?'精靈祭壇':nest?'召喚巢穴':'力量封印','#'+color.toString(16),'17px');
    if(guard){g.fillStyle(0x182c26,.94).fillRoundedRect(x-48,y-62,96,10,3);g.fillStyle(color,.96).fillRoundedRect(x-46,y-60,92*Math.max(0,q.hp/q.maxHp),6,2);label(x,y+31,'祭壇生命 '+Math.ceil(q.hp)+'/'+q.maxHp,'#'+color.toString(16),'14px');}
   }
   if(ready){
    const o=q.trigger;this.item(g,'seal',o.x,o.y,73);g.fillStyle(color,.08).fillCircle(o.x,o.y,57);g.lineStyle(2,color,.75).strokeCircle(o.x,o.y,57);label(o.x,o.y+39,'停留開啟挑戰・可跳過','#f2e3bb','14px');this.hold(g,o.x,o.y+53,r.hold);
   }else if(!active)label(480,390,q.failed?'挑戰失敗 · 可返回主路':r.notice+' · 可返回','#'+color.toString(16),'16px');
   return;
  }
  if(r.npc&&!r.rescue?.started){const merchant=r.npc.art==='merchant',traveler=r.npc.art==='traveler';const travelerSize=worldInkStage(state.stage)?TRAVELER_V3_SIZE:88,travelerPose=traveler&&r.claimed?1:0;this.item(g,r.npc.art,r.npc.x,r.npc.y,merchant?94:traveler?travelerSize:r.rescue?94:112,merchant||traveler?1:r.claimed?.72:1,travelerPose);label(r.npc.x,r.npc.y-(merchant?111:traveler?travelerLabelOffset(travelerPose,travelerSize):r.rescue?69:79),r.rescue?'停留救助旅人':r.name,'#f4d9ac','16px');}
  if(r.rescue&&!r.rescue.started)this.hold(g,r.npc.x,r.npc.y+21,r.hold);
  if(r.puzzle){const q=r.puzzle;if(r.tablet&&!q.seen)this.runes(g,[{...r.tablet,label:'精靈石碑',inscription:q.mechanism.clues[0][0]}],q,q,label,p);if(r.console)this.console(g,{...r.console,status:q.solved?'solved':q.seen&&(!r.graphEvent||state.graph?.runeLexicon)?'ready':'locked'},p,label);}

  if(r.patrol&&!r.patrol.engaged&&!r.claimed){
   const q=r.patrol,reduced=patrolReduced?.matches===true,world=worldPatrolArt(q,state.stage,null,reduced);
   const v3=world&&this.scene.textures.exists(world.key),pose=patrolPose(q,reduced),base='actor-'+q.kind,animated=pose.animated&&this.scene.textures.exists(pose.key),key=v3?world.key:animated?pose.key:base,frame=v3?world.frame:animated?pose.frame:undefined;
   if(this.scene.textures.exists(key)){
    let a=this.patrolSprite;if(!a){a=this.scene.add.image(0,0,key,frame).setDepth(1.56);this.patrolSprite=a;}
    if(a.texture.key!==key||frame!==undefined&&String(a.frame.name)!==String(frame))a.setTexture(key,frame);
    const h=v3?world.size:animated?70:54,w=v3?world.size:animated?70:Math.min(58,h*a.width/a.height);
    a.setOrigin(.5,v3?WORLD_MOB_ORIGIN_Y:animated?.90:.94).setPosition(q.x,q.y+(v3?WORLD_MOB_FOOT_OFFSET:9)+(v3?0:animated?pose.bob:0)).setDisplaySize(w,h).setFlipX(v3?world.flip:animated&&pose.flip).setAngle(v3?0:animated?pose.angle:0).setAlpha(1).setVisible(true);
    if(v3){g.fillStyle(0x27352b,.25).fillEllipse(q.x+6,q.y+7,52,18);g.fillStyle(0x202a22,.31).fillEllipse(q.x,q.y+4,52*.62,12);}
    else g.fillStyle(0x17241b,.55).fillEllipse(q.x,q.y+7,40*(animated?pose.shadow:1),13);
   }else this.item(g,'guardian',q.x,q.y,88);
   g.fillStyle(0xe7b48b,.10).fillCircle(q.x,q.y,q.radius);g.lineStyle(2,0xe7b48b,.72).strokeCircle(q.x,q.y,q.radius);label(q.x,q.y-(v3?worldActorHeight(q,state.stage)+14:68),'巡邏守衛','#ffe4bd','15px');
  }

  if(r.chest&&!r.chest.opened){this.item(g,'chest',r.chest.x,r.chest.y,108);label(r.chest.x,r.chest.y-79,r.puzzle?.solved?'靠近領取寶箱':'古文封印寶箱','#f3ddb1','15px');}
  for(const o of r.options||[]){
   const reason=p?optionAffordability(p,o.id,state):'',enabled=!r.claimed&&!reason,c=enabled?0xe9cf92:0x9baba3;this.item(g,o.art,o.x,o.y,81,enabled?1:.45);
   g.lineStyle(1.7,c,.65).strokeEllipse(o.x,o.y+7,80,27);label(o.x,o.y+32,o.label,'#f1e1be','15px');label(o.x,o.y+50,r.claimed?'本次已選擇':reason||o.detail,enabled?'#ddc99b':'#aebdb4',o.id==='curseTrial'?'11px':'13px');
   if(r.selected===o.id&&!r.claimed)this.hold(g,o.x,o.y+63,r.hold);
  }
  if(r.notice&&r.event!=='secret'&&r.graphEvent!==true)label(480,365,r.notice,'#d7edc2','16px');
 }
}
