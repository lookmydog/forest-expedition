import type Phaser from 'phaser';
import {attackOutline} from './attack-geometry.mjs';
import {FENRIR_HUMAN,FENRIR_WOLF,FENRIR_TRANSFORM,fenrirPawPose,fenrirBossHidden,fenrirStompFootPose} from './fenrir-boss.mjs';
export const FENRIR_PREVIEW=import.meta.env.DEV||import.meta.env.MODE==='fenrir-boss-lab';
export function loadFenrirBossArt(scene:Phaser.Scene){
 scene.load.image('fenrir-boss-torso','/art/fenrir-boss/torso.webp');
 for(const [key,path,cell] of [['fenrir-boss-human','/art/fenrir-boss/human-atlas.webp',192],['fenrir-boss-transform','/art/fenrir-boss/wolf-atlas.webp',192],['fenrir-boss-head','/art/fenrir-boss/head.webp',384],['fenrir-boss-paws','/art/fenrir-boss/paws.webp',320],['fenrir-stomp-paws','/art/fenrir-boss/stomp-paws.webp',320],['fenrir-boss-ink','/art/fenrir-boss/ink.webp',224]] as const)scene.load.spritesheet(key,path,{frameWidth:cell,frameHeight:cell});
}
type G=Phaser.GameObjects.Graphics;
const cap=(x:number)=>Math.max(0,Math.min(1,x));
function drawZone(g:G,z:any,p:number,locked=false){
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
  const actualFrame=key==='fenrir-boss-torso'?undefined:frame;let obj=this.sprites[this.used++];if(!obj){obj=this.scene.add.image(0,0,key,actualFrame);this.sprites.push(obj);}
  obj.setTexture(key,actualFrame).setOrigin(.5).setDisplaySize(w,h).setPosition(x,y).setRotation(angle).setDepth(depth).setAlpha(alpha).setFlipX(flip).clearTint().setVisible(true);if(tint){if(fill)obj.setTintFill(tint);else obj.setTint(tint);}
 }
 warning(g:G,e:any){const q=e.telegraph;if(!q)return;const p=1-q.remaining/q.total;for(const z of [q,...(q.extra||[])])drawZone(g,z,p,q.clawLocked===true);}
 actor(g:G,e:any,time:number){
  if(e.hp<=0)return;
  if(e.fenrirForm==='human'){
   if(e.fenrirAfterimage)this.paint('fenrir-boss-human',8,e.fenrirAfterimage.x,e.fenrirAfterimage.y-28,124,124,cap(e.fenrirAfterimage.ttl),0,1.9,0xaad6ed);
   const q=e.telegraph,cast=e.fenrirCast?.pattern,i=e.fenrirDash?9:q? q.pattern===FENRIR_HUMAN[3]?8:q.pattern===FENRIR_HUMAN[4]?14:4:cast?cast===FENRIR_HUMAN[2]?6:7:0;
   g.fillStyle(0x253545,.24).fillEllipse(e.x,e.y+4,65,20);
   if(e.fenrirSiphon>0){g.lineStyle(3,0xf29fa9,.65).strokeEllipse(e.x,e.y+4,72,25);this.paint('fenrir-boss-ink',12+Math.floor(time*6)%4,e.x,e.y+8,115,115,.4,0,1.2,0xe397ad);}
   this.paint('fenrir-boss-human',i,e.x,e.y-35,124,124,1,0,2.4,e.hit>0?0xffacac:undefined,Math.cos(e.facing)<0);
   return;
  }
  if(e.fenrirForm==='transform'){
   const p=1-e.fenrirTransition/FENRIR_TRANSFORM,i=Math.min(3,Math.floor(p*4)),size=135+125*p;
   this.paint('fenrir-boss-transform',i,e.x,e.y-size*.24,size,size,1,0,2.4);
   this.paint('fenrir-boss-ink',12+Math.min(3,Math.floor(p*4)),e.x,e.y+5,180+150*p,180+150*p,.8,0,1.2);return;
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
  const cast=e.fenrirCast,q=e.telegraph,active=cast?.pattern,side=e.fenrirSide==='right',breath=active===FENRIR_WOLF[1]||active===FENRIR_WOLF[3],breathe=breath||q?.pattern===FENRIR_WOLF[1]||q?.pattern===FENRIR_WOLF[3];
  const headFrame=(side?2:0)+(breathe?1:0),bob=e.recovery>0?9:2*Math.sin(time*2);
  // Attackable center is the head, not the paws. The pale ring denotes the
  // head's only hitbox; projectiles and all class targeting reuse this point.
  const headSize=215;const headX=e.x+(side?35:0),headY=e.y+(side?0:-34)+bob;
  this.paint('fenrir-boss-torso',0,side?945:e.x,side?e.y:25,570,246,1,side?Math.PI/2:0,1.95);
  for(const paw of [-1,1]){
   const pose=fenrirPawPose(e,paw);
   this.paint('fenrir-boss-paws',pose.frame,pose.x,pose.y,pose.size,pose.size,1,pose.angle,2.1);
  }
  this.paint('fenrir-boss-head',headFrame,headX,headY,headSize+5,headSize+5,.88,0,2.54,e.recovery>0?0xb5ffe0:0xffd789,false,true);
  this.paint('fenrir-boss-head',headFrame,headX,headY,headSize,headSize,1,0,2.55,e.hit>0?0xffb6c0:undefined);

 }
 effect(f:any){
  if(f.kind==='fenrirTransform')return;
  const p=cap(1-f.ttl/f.visualDuration),a=1-.65*p,n=Math.min(3,Math.floor(p*4)),pattern=f.pattern;
  if(f.shape==='strip'){
   if(pattern===FENRIR_WOLF[0]){
    // The icy claw streak travels through the entire real strip; the leg
    // remains rigid and attached to the shoulder.
    const d=f.radius*.5;
    this.paint('fenrir-boss-ink',n,f.x+Math.cos(f.angle)*d,f.y+Math.sin(f.angle)*d,f.radius*1.05,f.halfWidth*2.1,a,f.angle,1.25);
    // Strike burst stays at the frozen tracked point rather than the
    // far end of the long lane; it remains below the actors.
    const tx=Number.isFinite(f.aimX)?f.aimX:f.x+Math.cos(f.angle)*f.radius,ty=Number.isFinite(f.aimY)?f.aimY:f.y+Math.sin(f.angle)*f.radius;
    this.paint('fenrir-boss-ink',12+n,tx,ty,f.halfWidth*2,f.halfWidth*2,a,0,1.25);return;}
   const breath=pattern===FENRIR_WOLF[3],row=breath?8:0,d= f.radius*.5,angle=f.angle;
   this.paint('fenrir-boss-ink',row+n,f.x+Math.cos(angle)*d,f.y+Math.sin(angle)*d,f.radius*1.05,f.halfWidth*2.15,a,angle,1.25);return;
  }
  if(f.shape==='sector'){
   const breath=pattern===FENRIR_WOLF[1];
   if(breath){for(const spread of [-.58,0,.58]){const angle=f.angle+spread,d=f.radius*.50;this.paint('fenrir-boss-ink',8+n,f.x+Math.cos(angle)*d,f.y+Math.sin(angle)*d,f.radius*.89,f.radius*.52,a*.95,angle,1.25);}return;}
   const d=f.radius*.45;this.paint('fenrir-boss-ink',4+n,f.x+Math.cos(f.angle)*d,f.y+Math.sin(f.angle)*d,f.radius*1.1,f.radius*1.88,a,f.angle,1.25);return;
  }
  this.paint('fenrir-boss-ink',12+n,f.x,f.y,f.radius*2.0,f.radius*2.0,a,0,1.25);
 }
}
