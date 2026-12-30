import {iceCoverShelters,FENRIR_ICE_DROP} from './fenrir-ice-cover.mjs';
import {PULL_PATTERN,TORNADO_PATTERN} from './fenrir-human-hazards.mjs';
import {TEAM_HUNT,TEAM_FROST} from './fenrir-team-pressure.mjs';
import {fenrirHumanSmoothPose} from './fenrir-human-smooth.mjs';
import type Phaser from 'phaser';
import {attackOutline} from './attack-geometry.mjs';
import {FENRIR_HUMAN,FENRIR_WOLF,FENRIR_TRANSFORM,fenrirPawPose,fenrirBossHidden,fenrirStompFootPose,fenrirHumanPose,fenrirInkFrame,FENRIR_INK_FRAMES,FENRIR_ROCK,fenrirSideSign,fenrirGuardAmount,fenrirGuardActive,fenrirFrostArmor,fenrirFrostBroken,FENRIR_REACTIVE_COUNTER,fenrirHowlZone} from './fenrir-boss.mjs';
import {wolfBiteArtPose,wolfHowlArtSegments,wolfCollapseArtTiles} from './fenrir-wolf-art.mjs';
export const FENRIR_PREVIEW=import.meta.env.DEV||import.meta.env.MODE==='fenrir-boss-lab';
export function loadFenrirBossArt(scene:Phaser.Scene){
 scene.load.spritesheet('fenrir-tornado-loop','/art/fenrir-boss/tornado-loop.webp',{frameWidth:224,frameHeight:224});
 scene.load.image('fenrir-boss-torso','/art/fenrir-boss/torso.webp');
 for(const [key,file] of [['fenrir-bite-full','bite-full.webp'],['fenrir-howl-wave','howl-wave.webp'],['fenrir-collapse-fissure','collapse-fissure.webp']] as const)scene.load.image(key,'/art/fenrir-boss/'+file);
 for(const [key,path,cell] of [['fenrir-boss-human','/art/fenrir-boss/human-atlas.webp',192],['fenrir-boss-human-smooth','/art/fenrir-boss/human-smooth.webp',192],['fenrir-boss-transform','/art/fenrir-boss/wolf-atlas.webp',192],['fenrir-boss-head','/art/fenrir-boss/head.webp',384],['fenrir-boss-paws','/art/fenrir-boss/paws.webp',320],['fenrir-stomp-paws','/art/fenrir-boss/stomp-paws.webp',320],['fenrir-boss-ink','/art/fenrir-boss/ink-smooth.webp',224]] as const)scene.load.spritesheet(key,path,{frameWidth:cell,frameHeight:cell});
}
type G=Phaser.GameObjects.Graphics;
const cap=(x:number)=>Math.max(0,Math.min(1,x));
function drawZone(g:G,z:any,p:number,locked=false){
 if(z.inner>0){
  // Keep the safe inner circle literally empty; fill only the annulus.
  const fill=(outer:number,alpha:number)=>{if(outer<=z.inner)return;g.fillStyle(0xe65d5f,alpha);for(let i=0;i<48;i++){const a=i*Math.PI/24,b=(i+1)*Math.PI/24;g.beginPath().moveTo(z.x+Math.cos(a)*z.inner,z.y+Math.sin(a)*z.inner).lineTo(z.x+Math.cos(a)*outer,z.y+Math.sin(a)*outer).lineTo(z.x+Math.cos(b)*outer,z.y+Math.sin(b)*outer).lineTo(z.x+Math.cos(b)*z.inner,z.y+Math.sin(b)*z.inner).closePath().fillPath();}};
  fill(z.radius,.16);fill(z.inner+(z.radius-z.inner)*cap(p),.23);g.lineStyle(3,0xeb7175,.92).strokeCircle(z.x,z.y,z.radius).strokeCircle(z.x,z.y,z.inner);return;
 }
 if(z.shape){const pts=attackOutline(z);if(!pts.length)return;
  g.fillStyle(0xb84043,.17).beginPath();pts.forEach((q:any,i:number)=>i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y));g.closePath().fillPath().lineStyle(3,locked?0xff956b:0xe9585d,.93).strokePath();
  const small=attackOutline({...z,radius:z.radius*cap(p)});g.fillStyle(0xe65d5f,.24).beginPath();small.forEach((q:any,i:number)=>i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y));g.closePath().fillPath();return;}
 g.fillStyle(0xc13941,.16).fillCircle(z.x,z.y,z.radius).fillStyle(0xe9565f,.23).fillCircle(z.x,z.y,z.radius*cap(p)).lineStyle(3,0xeb7175,.92).strokeCircle(z.x,z.y,z.radius);
}
export class FenrirBossArt {
 private sprites:Phaser.GameObjects.Image[]=[];private used=0;
 constructor(private scene:Phaser.Scene){}
 begin(){this.used=0;}
 end(){for(let i=this.used;i<this.sprites.length;i++)this.sprites[i].setVisible(false);}
 private paint(key:string,frame:number,x:number,y:number,w:number,h:number,alpha=1,angle=0,depth=2,tint?:number,flip=false,fill=false){
  if(!this.scene.textures.exists(key)||this.used>=48)return;
  const actualFrame=['fenrir-boss-torso','fenrir-bite-full','fenrir-howl-wave','fenrir-collapse-fissure'].includes(key)?undefined:frame;let obj=this.sprites[this.used++];if(!obj){obj=this.scene.add.image(0,0,key,actualFrame);this.sprites.push(obj);}
  obj.setTexture(key,actualFrame).setOrigin(.5).setDisplaySize(w,h).setPosition(x,y).setRotation(angle).setDepth(depth).setAlpha(alpha).setFlipX(flip).clearTint().setVisible(true);if(tint){if(fill)obj.setTintFill(tint);else obj.setTint(tint);}
 }
 // The original atlas includes substantial transparent margins. Size the
 // visible brush marks, not the cell, against the authoritative hit geometry.
 // Stable row bounds preserve the painted animation instead of resizing every frame.
 private ink(row:number,n:number,x:number,y:number,w:number,h:number,alpha=1,angle=0,tint=0xd4efff,depth=1.24){
  const height=[149,205,135,151][row];
  this.paint('fenrir-boss-ink',row*FENRIR_INK_FRAMES+n,x,y,w*224/214,h*224/height,alpha,angle,depth,tint);
 }
 private humanImpact(f:any,index:number,p:number){
  // Contact starts at a painted impact pose, then transitions through the
  // remaining interpolated frames. No new attack ticks are produced.
  const n=fenrirInkFrame(0,.24+p*.76),a=1-.72*p,ice=index===4?0xe3a1bd:index===3?0xb7b7ef:0xb8e8ff;
  if(f.inner>0){
   const w=f.radius-f.inner,count=index===10?20:14;
   for(const band of [.24,.76]){
    const r=f.inner+w*band;
    for(let k=0;k<count;k++){const theta=(k+(band>.5?.5:0))*2*Math.PI/count;
     this.ink(2,n,f.x+Math.cos(theta)*r,f.y+Math.sin(theta)*r,2*Math.PI*r/count*1.35,w*.48,a*.98,theta+Math.PI/2,band>.5?0x91d3ed:0xddf5ff);
    }
   }
   return;
  }
  if(f.shape==='strip'){
   const c=Math.cos(f.angle),s=Math.sin(f.angle),d=f.radius*.5,w=f.halfWidth;
   const row=index===0||index===7?2:0;
   // Dense cold-blue wash under the bright slash: fills the actual lane
   // without using a flat rectangle or pretending the hit is wider.
   this.ink(2,n,f.x+c*d,f.y+s*d,f.radius*.99,w*1.98,Math.min(1,a*1.25),f.angle,0x549bc9,1.22);
   this.ink(row,n,f.x+c*d,f.y+s*d,f.radius*.99,w*1.90,Math.min(1,a*1.30), f.angle,ice);
   const count=index===9?Math.ceil(f.radius/106):4,len=f.radius/count;
   for(let k=0;k<count;k++){
    const dist=(k+.5)*len,side=(k%2?1:-1)*w*.17;
    this.ink(3,n,f.x+c*dist-s*side,f.y+s*dist+c*side,Math.min(len*.94,w*2.8),w*1.55,Math.min(1,a*1.1),f.angle,0xe2f8ff,1.25);
   }
   if(index===7){const run=f.radius*cap(p*3);this.paint('fenrir-boss-transform',6+Math.min(1,Math.floor(p*3)),f.x+c*run,f.y+s*run-12,w*2.4,w*2.4,a*.84,0,1.3,0x97ddff,c<0);}
   return;
  }
  if(f.shape==='sector'){
   // Radial brush strokes fill the fan without drawing through the safe
   // backside. The outer ice chips are spaced along the real curved edge.
   const r=f.radius,count=f.halfAngle>1?5:3,spread=f.halfAngle;
   for(let k=0;k<count;k++){
    const theta=f.angle+((k+.5)/count*2-1)*spread,c=Math.cos(theta),s=Math.sin(theta),width=Math.min(r*.32,r*Math.sin(spread/count)*1.12);
    this.ink(2,n,f.x+c*r*.60,f.y+s*r*.60,r*.64,width*1.12,Math.min(1,a*1.20),theta,index===4?0xad4c87:0x559cc9,1.22);
    this.ink(0,n,f.x+c*r*.62,f.y+s*r*.62,r*.68,width,Math.min(1,a*1.25),theta,ice,1.24);
    this.ink(1,n,f.x+c*r*.76,f.y+s*r*.76,r*.39,width*1.8,Math.min(1,a*1.20),theta,ice,1.25);
    this.ink(3,n,f.x+c*r*.83,f.y+s*r*.83,r*.30,width*.85,a*.85,theta,0xe7faff,1.26);
   }
   return;
  }
  const r=f.radius;
  this.ink(3,n,f.x,f.y,r*1.85,r*1.85,Math.min(1,a*1.3),0,0x5898cb,1.22);
  this.ink(3,n,f.x,f.y,r*1.66,r*1.66,Math.min(1,a*1.22),0,ice);
  for(let k=0;k<8;k++){
   const theta=k*Math.PI/4+(index===3?p*.24:0),d=r*.72;
   this.ink(index===3?1:3,n,f.x+Math.cos(theta)*d,f.y+Math.sin(theta)*d,r*.39,r*.39,a*.95,theta,0xc9edff,1.25);
  }
  if(index===5)this.ink(0,n,f.x,f.y-r*.08,r*.62,r*1.28,a*.9,Math.PI/2,0xe9f9ff,1.26);
  if(index===8){const theta=f.plan?.angle||0;this.ink(0,n,f.x,f.y,r*1.75,r*.68,a*.95,theta,0xe6fcff,1.26);}
 }
 // Each crystal exists before the breath. Draw the geometrically correct
 // shadow beneath actors, and a physical ice silhouette without body overlap.
 private coverArt(g:G,e:any,time:number){
  if(!e.iceCover)return;
  const active=e.telegraph?.pattern===FENRIR_WOLF[3]||e.fenrirCast?.pattern===FENRIR_WOLF[3];
  for(const r of iceCoverShelters(e)){
   g.fillStyle(0x70b4ca,active?.14:.045).fillRect(r.x,r.y,r.width,r.height);
   g.lineStyle(active?2:1,0x9fe7d8,active?.66:.30).strokeRect(r.x,r.y,r.width,r.height);
  }
  for(const b of e.iceCover.blocks){
   g.fillStyle(0x273747,b.landed?.42:.17+.19*b.fallProgress).fillEllipse(b.x,b.y+6,b.radius*1.95,b.radius*.65);
   if(!b.landed){
    // Non-red physical frost gathering and visible falling crystal, even
    // if the optional danger-warning setting is disabled.
    const r=b.radius,alpha=.30+.30*(1-b.remaining/b.total);
    this.ink(3,Math.floor(time*14)%FENRIR_INK_FRAMES,b.x,b.y,r*1.8,r*.75,alpha,0,0xb3e7f5,1.88);
    if(b.fallProgress>0){const h=(1-b.fallProgress)*180,sz=r*2.45;this.paint('frost-ink-effects',2,b.x,b.y-h-sz*.16,sz,sz,1,0,2.32,0xc6ecff);}
    continue;
   }
   const sz=b.radius*2.65;
   this.paint('frost-ink-effects',1,b.x,b.y-sz*.31,sz,sz,1,0,2.32,0xc9eeff);
   this.ink(3,Math.floor(time*9)%FENRIR_INK_FRAMES,b.x,b.y+2,b.radius*1.8,b.radius*.82,.30,0,0xc6f2ff,1.24);
  }
 }
 private tornadoArt(g:G,e:any,time:number){
  for(const t of e.fenrirTornadoes||[]){
   const r=t.radius,alpha=Math.min(1,.78+t.age/.16,t.remaining/.25);
   // Full funnel sprite; its narrow foot stays at the real collision centre.
   const frame=(Math.floor(t.age*16)+(t.id?.endsWith('-1')?4:0))%8;
   this.paint('fenrir-tornado-loop',frame,t.x,t.y-r*1.38,r*2.34,r*3.05,alpha,0,1.38);
   // Individual ice chips orbit inside the painted funnel.
   for(let k=0;k<5;k++){
     const a=time*5.4+k*2.4+t.angle,band=(k+.5)/5,w=r*(.20+.72*band);
     const x=t.x+Math.cos(a)*w,y=t.y-r*(.16+2.15*band)+Math.sin(a)*r*.10;
     this.ink(3,Math.floor(time*15+k*3)%FENRIR_INK_FRAMES,x,y,7+band*4,4+band*3,.83*alpha,a,0xe5f8ff,1.39);
   }
  }
 }
 freezeActor(p:any,time:number){
  const n=Math.floor(time*12)%FENRIR_INK_FRAMES,a=Math.min(1,p.fenrirFrozen*4);
  this.ink(3,n,p.x,p.y+3,36,15,a*.85,0,0xbdebff,1.24);
  for(const sign of [-1,1])this.paint('frost-ink-effects',1,p.x+sign*13,p.y-3,21,25,a*.92,sign*.14,2.24,0xc4f1ff);
 }
 private pullArt(g:G,e:any,time:number){
  const q=e.telegraph;if(q?.pattern!==PULL_PATTERN)return;
  const r=q.radius,n=Math.floor(time*12)%FENRIR_INK_FRAMES,p=cap(1-q.remaining/q.total);
  // Visible migrating frost marks flow from the rim toward the fixed core.
  // They are a preview/visual cue; the only hit occurs at circle detonation.
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3+time*.35,k=1-((time*.55+i/6)%1),d=r*(.20+.70*k);
   this.ink(2,n,q.x+Math.cos(a)*d,q.y+Math.sin(a)*d,r*.28,r*.13,.50,a+Math.PI,0xbfeeff,1.24);
  }
  this.ink(3,n,q.x,q.y,r*.45+r*.25*p,r*.45+r*.25*p,.48,0,0x8bd7ef,1.23);
 }
 warning(g:G,e:any){const q=e.telegraph;if(q){const p=1-q.remaining/q.total;for(const z of [q,...(q.extra||[])])drawZone(g,z,p,q.clawLocked===true||q.stompLocked===true||q.pursuitLocked===true||q.biteLocked===true);}for(const r of e.fenrirRocks||[])drawZone(g,r,1-r.remaining/r.total,true);for(const r of e.teamWarnings||[])drawZone(g,r,1-r.remaining/r.total,r.locked);for(const b of e.iceCover?.blocks||[])if(!b.landed)drawZone(g,b,1-b.remaining/b.total,true);}
 actor(g:G,e:any,time:number){
  if(e.hp<=0)return;
  this.coverArt(g,e,time);this.tornadoArt(g,e,time);this.pullArt(g,e,time);
  for(const field of e.teamFrostFields||[]){const n=Math.floor(time*10)%FENRIR_INK_FRAMES,r=field.radius,alpha=Math.min(.76,.25+field.remaining/field.total*.47);this.ink(3,n,field.x,field.y,r*1.92,r*1.92,alpha,0,0x9edbf4,1.19);g.lineStyle(2,0x8bd9ef,alpha).strokeCircle(field.x,field.y,r);}
  if(e.fenrirForm==='human'){
   if(e.fenrirAfterimage)this.paint('fenrir-boss-human',8,e.fenrirAfterimage.x,e.fenrirAfterimage.y-28,124,124,cap(e.fenrirAfterimage.ttl),0,1.9,0xaad6ed);
   const pose=fenrirHumanSmoothPose(e,window.matchMedia('(prefers-reduced-motion: reduce)').matches),i=fenrirHumanPose(e,time),cast=e.fenrirCast,q=e.telegraph,d=e.fenrirDash||e.fenrirReactiveDodge;
   const impact=cast?Math.sin(Math.PI*cap(1-cast.left/cast.total)):(d?1:0),wind=q?1-q.remaining/q.total:0;
   const flip=Math.cos(e.facing)<0,sign=flip?-1:1,sz=124*(1+impact*.075);
   g.fillStyle(0x253545,.24).fillEllipse(e.x,e.y+4,65,20);
   if(q&&wind>.12)this.ink(3,Math.floor(wind*8),e.x,e.y+4,82+wind*26,45+wind*8,.18+wind*.26,0,0xc4e3ef,1.2);
   if(d)for(const delay of [.05,.10]){const p=cap((d.age-delay)/d.total);this.paint('fenrir-boss-human',9,d.from.x+(d.to.x-d.from.x)*p,d.from.y+(d.to.y-d.from.y)*p-35,124,124,delay===.05?.32:.17,0,1.9,0x99d7f4,flip);}
   if(e.fenrirSiphon>0){g.lineStyle(3,0xf29fa9,.65).strokeEllipse(e.x,e.y+4,72,25);this.paint('fenrir-boss-ink',3*FENRIR_INK_FRAMES+Math.floor(time*12)%FENRIR_INK_FRAMES,e.x,e.y+8,115,115,.4,0,1.2,0xe397ad);}
   const ready=this.scene.textures.exists(pose.key);this.paint(ready?pose.key:'fenrir-boss-human',ready?pose.frame:i,e.x,e.y-35-(sz-124)*.29,sz,sz,1,sign*(impact*.07-wind*.035),2.4,e.hit>0?0xffacac:undefined,flip);
   return;
  }
  if(e.fenrirForm==='transform'){
   const p=1-e.fenrirTransition/FENRIR_TRANSFORM,i=Math.min(3,Math.floor(p*4)),size=135+125*p;
   this.paint('fenrir-boss-transform',i,e.x,e.y-size*.24,size,size,1,0,2.4);
   this.paint('fenrir-boss-ink',fenrirInkFrame(3,p),e.x,e.y+5,180+150*p,180+150*p,.8,0,1.2);return;
  }
  if(fenrirBossHidden(e)){
   const foot=fenrirStompFootPose(e);
   if(foot?.visible){
    // The contact shadow grounds the foreshortened paw at the strike point.
    g.fillStyle(0x253b4a,.08+.22*foot.reach).fillEllipse(foot.x,foot.contactY+5,145+85*foot.reach,46+38*foot.reach);
    this.paint('fenrir-stomp-paws',foot.frame,foot.x,foot.y,foot.size,foot.size,1,foot.angle,2.5);
   }
   return;
  }
  const cast=e.fenrirCast,q=e.telegraph,active=cast?.pattern,side=fenrirSideSign(e),breath=active===FENRIR_WOLF[1]||active===FENRIR_WOLF[3],breathe=breath||q?.pattern===FENRIR_WOLF[1]||q?.pattern===FENRIR_WOLF[3];
  const bite=q?.pattern===FENRIR_WOLF[5]||active===FENRIR_WOLF[5],howl=q?.pattern===FENRIR_WOLF[6]||!!e.fenrirHowl;
  const biteOffset=e.fenrirBiteAnchor?e.y-e.fenrirBiteAnchor.y:0;
  if(e.fenrirHowl){
   const z=fenrirHowlZone(e.fenrirHowl),n=Math.floor(time*12)%FENRIR_INK_FRAMES;
   // A continuous painted frost crest, with the same moving hollow ring
   // as the damage geometry. It is drawn below both boss and players.
   for(const v of wolfHowlArtSegments(z)){
    if(this.scene.textures.exists('fenrir-howl-wave'))this.paint('fenrir-howl-wave',0,v.x,v.y,v.w,v.h,.99,v.angle,1.23);
    else this.ink(2,n,v.x,v.y,v.w,v.h,.95,v.angle,0x8bc9ef,1.23);
   }
  }
  const guard=fenrirGuardAmount(e),guarded=fenrirGuardActive(e);
  const headFrame=(side?2:0)+(breathe||bite||howl?1:0),bob=(e.recovery>0?9:2*Math.sin(time*2))+guard*13;
  // Attackable center is the head, not the paws. The pale ring denotes the
  // head's only hitbox; projectiles and all class targeting reuse this point.
  const headSize=215;const headX=e.x+side*35,headY=e.y+(side?0:-34)+bob;
  // The pounce reveals a complete rigid wolf: body, hind legs and tail.
  // Blend only over the brief travel transition; the jaws remain aligned
  // with the actual attackable head throughout the recovery.
  const fullBite=!side&&this.scene.textures.exists('fenrir-bite-full')?wolfBiteArtPose(e):null;
  const oldAlpha=1-(fullBite?.alpha||0);
  if(fullBite){
   const v=fullBite;
   g.fillStyle(0x283b53,.14*v.alpha).fillEllipse(e.x,e.y+12,v.w*.88,46);
   this.paint('fenrir-bite-full',0,v.x,v.y,v.w,v.h,v.alpha,v.angle,2.53,e.hit>0?0xffb6c0:undefined);
   // Mark the same actual head target, not the new body, during openings.
   if(e.recovery>0){g.lineStyle(2,0xb5ffe0,.7*v.alpha).strokeEllipse(e.x,e.y+5,100,36);}
  }
  if(oldAlpha>0.001)this.paint('fenrir-boss-torso',0,side?480+side*465:e.x,side?e.y:25+biteOffset,570,246,oldAlpha,side*Math.PI/2,1.95);
  for(const paw of oldAlpha>.001?(side?[1]:[-1,1]):[]){
   const pose=fenrirPawPose(e,paw);
   this.paint('fenrir-boss-paws',pose.frame,pose.x,pose.y,pose.size,pose.size,oldAlpha,pose.angle,guard>0?2.57:2.1,undefined,side<0);
  }
  if(guard){
   const n=Math.floor(time*12)%FENRIR_INK_FRAMES;
   for(const sign of [-1,1])this.ink(1,n,e.x+sign*58,e.y+8,85,135,guard*.60,sign*Math.PI*.28,0x9be9ff,2.18);
   this.ink(3,n,e.x,e.y+40,220,75,guard*.65,0,0xc6f4ff,1.24);
  }
  // Ink-wash crest hugs the head, behind the wolf art rather than covering
  // it. Amber ice = physical resistance; violet ice = magical resistance;
  // a jade-white dispersing crest marks the ordinary +15% opening.
  const frost=fenrirFrostArmor(e),fracture=fenrirFrostBroken(e);
  if((frost||fracture)&&!guarded){
   const n=Math.floor(time*10)%FENRIR_INK_FRAMES,tint=fracture?0xa7edcf:frost.type==='physical'?0xf4cc85:0xb7a5ff;
   const fade=fracture?Math.min(.8,.35+fracture*.27):.84;
   this.ink(3,n,e.x,e.y+61,195,66,fade,0,tint,1.25);
   for(const sign of [-1,1])this.ink(1,n,e.x+sign*98,e.y+25,50,94,fade*.90,sign*.28,tint,2.2);
  }
  if(oldAlpha>.001){
   this.paint('fenrir-boss-head',headFrame,headX,headY,headSize+5,headSize+5,.88*oldAlpha,0,2.54,guarded?0x98eaff:fracture?0xb5ffe0:frost?frost.type==='physical'?0xf4cc85:0xb7a5ff:e.recovery>0?0xb5ffe0:0xffd789,side<0,true);
   this.paint('fenrir-boss-head',headFrame,headX,headY,headSize,headSize,oldAlpha,0,2.55,e.hit>0?0xffb6c0:undefined,side<0);
  }

 }
 effect(f:any){
  if(f.kind==='fenrirTransform')return;
  const p=cap(1-f.ttl/f.visualDuration),a=1-.65*p,n=fenrirInkFrame(0,p),pattern=f.pattern;
  if(pattern===FENRIR_ICE_DROP){this.paint('frost-ink-effects',3,f.x,f.y-f.radius*.16,f.radius*2,f.radius*2,a,0,1.25,0xd2f1ff);return;}
  if(pattern===TORNADO_PATTERN){this.ink(3,n,f.x,f.y,f.radius*1.8,f.radius*1.8,a*.70,0,0x91d5ef,1.23);return;}
  if(pattern===PULL_PATTERN){this.paint('frost-ink-effects',3,f.x,f.y-f.radius*.13,f.radius*2,f.radius*2,a,0,1.25,0xe1f7ff);this.ink(3,n,f.x,f.y,f.radius*1.94,f.radius*1.94,a*.74,0,0x7fc3e9,1.23);return;}
  if(pattern===TEAM_HUNT){this.humanImpact(f,5,p);return;}
  if(pattern===TEAM_FROST)return;
  if(pattern===FENRIR_ROCK){
   if(f.airborne){const x=f.fromX+(f.x-f.fromX)*p,y=f.fromY+(f.y-f.fromY)*p-Math.sin(Math.PI*p)*38;
    // Retain a solid, tumbling ice-coated fragment throughout flight;
    // the old burst frame faded almost entirely against the snow floor.
    const heading=Math.atan2(f.y-f.fromY,f.x-f.fromX);
    this.paint('fenrir-boss-ink',2*FENRIR_INK_FRAMES+n,x-Math.cos(heading)*18,y-Math.sin(heading)*18,54,30,.78,heading,1.24,0x8299af);
    if(this.scene.textures.exists('frost-ink-effects'))this.paint('frost-ink-effects',2,x,y,46,46,1,heading+p*3.5+(f.rockIndex||0)*.7,1.55,0x8396a5);
    else this.paint('fenrir-boss-ink',3*FENRIR_INK_FRAMES+n,x,y,53,53,1,p*2,1.55,0x718b9c);
   }else this.paint('fenrir-boss-ink',3*FENRIR_INK_FRAMES+n,f.x,f.y,f.radius*2,f.radius*2,a,0,1.25,0x8797a8);
   return;
  }
  if(pattern===FENRIR_WOLF[5]){
   // The jaws snap together over the same locked bite radius.
   const r=f.radius;
   this.ink(3,n,f.x,f.y,r*1.85,r*1.85,a,0,0x7db5d9,1.23);
   for(const sign of [-1,1])this.ink(1,n,f.x+sign*r*.36*(1-p),f.y,r*.85,r*1.68,a,sign===-1?0:Math.PI,0xe1f7ff,1.25);
   return;
  }
  if(pattern===FENRIR_WOLF[7]){
   // Physical, dark blue fractures and jagged crystalline surfaces occupy
   // only the actual dangerous strip. Preserve the untouched safe lane.
   for(const v of wolfCollapseArtTiles(f)){
    if(this.scene.textures.exists('fenrir-collapse-fissure'))this.paint('fenrir-collapse-fissure',0,v.x,v.y,v.w,v.h,Math.min(1,1.30*a),v.angle,1.22);
    else this.ink(3,n,v.x,v.y,v.w,v.h,a,v.angle,0x8ec6f3,1.22);
    // Short-lived flakes and powder blossom from the fissure, not a
    // second attack. These remain within the same lane and below actors.
    for(const offset of [-.27,.17]){
     const x=v.x+Math.cos(v.angle)*v.w*offset,y=v.y+Math.sin(v.angle)*v.w*offset;
     this.ink(3,n,x,y,Math.min(v.w*.31,v.h*.75),v.h*.70,a*.65,v.angle,0xcfeeff,1.24);
    }
   }
   return;
  }
  const humanIndex=pattern===FENRIR_REACTIVE_COUNTER?12:FENRIR_HUMAN.indexOf(pattern);
  if(humanIndex>=0){this.humanImpact(f,humanIndex,p);return;}
  if(f.shape==='strip'){
   if(pattern===FENRIR_WOLF[0]){
    // The icy claw streak travels through the entire real strip; the leg
    // remains rigid and attached to the shoulder.
    const d=f.radius*.5;
    this.paint('fenrir-boss-ink',n,f.x+Math.cos(f.angle)*d,f.y+Math.sin(f.angle)*d,f.radius*1.05,f.halfWidth*2.1,a,f.angle,1.25);
    // Strike burst stays at the frozen tracked point rather than the
    // far end of the long lane; it remains below the actors.
    const tx=Number.isFinite(f.aimX)?f.aimX:f.x+Math.cos(f.angle)*f.radius,ty=Number.isFinite(f.aimY)?f.aimY:f.y+Math.sin(f.angle)*f.radius;
    this.paint('fenrir-boss-ink',3*FENRIR_INK_FRAMES+n,tx,ty,f.halfWidth*2,f.halfWidth*2,a,0,1.25);return;}
   if(pattern===FENRIR_WOLF[3]){
    const d=f.radius*.5,theta=f.angle,x=f.x+Math.cos(theta)*d,y=f.y+Math.sin(theta)*d;
    this.ink(2,n,x,y,f.radius*.96,f.halfWidth*1.88,a,theta,0x98dcf9,1.23);
    return;
   }
   const breath=pattern===FENRIR_WOLF[3],row=breath?2*FENRIR_INK_FRAMES:0,d= f.radius*.5,angle=f.angle;
   this.paint('fenrir-boss-ink',row+n,f.x+Math.cos(angle)*d,f.y+Math.sin(angle)*d,f.radius*1.05,f.halfWidth*2.15,a,angle,1.25);return;
  }
  if(f.shape==='sector'){
   const breath=pattern===FENRIR_WOLF[1];
   if(breath){for(const spread of [-.58,0,.58]){const angle=f.angle+spread,d=f.radius*.50;this.paint('fenrir-boss-ink',2*FENRIR_INK_FRAMES+n,f.x+Math.cos(angle)*d,f.y+Math.sin(angle)*d,f.radius*.89,f.radius*.52,a*.95,angle,1.25);}return;}
   const d=f.radius*.45;this.paint('fenrir-boss-ink',FENRIR_INK_FRAMES+n,f.x+Math.cos(f.angle)*d,f.y+Math.sin(f.angle)*d,f.radius*1.1,f.radius*1.88,a,f.angle,1.25);return;
  }
  this.paint('fenrir-boss-ink',3*FENRIR_INK_FRAMES+n,f.x,f.y,f.radius*2.0,f.radius*2.0,a,0,1.25);
 }
}
