import type Phaser from 'phaser';
import {attackOutline,attackZones} from './attack-geometry.mjs';
import {C4_EFFECTS} from './chapter-four-boss.mjs';
import {inkCircleWarning} from './ink-warning';
type G=Phaser.GameObjects.Graphics;
export function loadChapter4BossArt(scene:Phaser.Scene){scene.load.spritesheet('chapter4-boss-effects','/art/battle/chapter4-boss-effects.webp',{frameWidth:192,frameHeight:192});}
export class Chapter4BossArt{
 private used=0;private sprites:Phaser.GameObjects.Image[]=[];
 constructor(private scene:Phaser.Scene){}
 begin(){this.used=0;}
 end(){for(let i=this.used;i<this.sprites.length;i++)this.sprites[i].setVisible(false);}
 paint(frame:number,x:number,y:number,w:number,h:number,alpha=1,angle=0,depth=1.16){
  if(!this.scene.textures.exists('chapter4-boss-effects')||![x,y,w,h].every(Number.isFinite)||w<=0||h<=0||alpha<=0)return;
  const i=this.used++;let s=this.sprites[i];if(!s){s=this.scene.add.image(x,y,'chapter4-boss-effects',frame);this.sprites.push(s);}
  s.setTexture('chapter4-boss-effects',frame).setOrigin(.5).setPosition(x,y).setDisplaySize(w,h).setRotation(angle).setAlpha(alpha).setDepth(depth).setVisible(true);
 }
 warning(g:G,over:G,z:any,p:number){
  p=Math.max(0,Math.min(1,p));if(z.shape){const pts=attackOutline(z);
   g.fillStyle(0xda6a6e,.12).fillPoints(pts,true);const fill=attackOutline({...z,radius:z.radius*p});g.fillStyle(0xe47876,.30).fillPoints(fill,true);
   over.lineStyle(2.6,0xff9d9b,.98).strokePoints(pts,true);
  }else inkCircleWarning(g,over,z,p);
 }
 actor(g:G,over:G,e:any,show:boolean,time:number){
  if(e.telegraph&&show){const q=e.telegraph;for(const z of attackZones(q))this.warning(g,over,z,1-q.remaining/q.total);}
  if(e.iceCover){for(const b of e.iceCover.blocks||[]){
   if(!b.landed){if(show)this.warning(g,over,b,1-b.remaining/b.total);if(b.fallProgress>0)this.paint(9,b.x,b.y-120*(1-b.fallProgress)-35,110,125,.9,0,1.19);}
   else {const s=b.shadow;if(show){g.fillStyle(0x91e3e8,.15).fillRect(s.x,s.y,s.width,s.height);over.lineStyle(1.5,0xc3faf5,.75).strokeRect(s.x,s.y,s.width,s.height);}
    this.paint(9,b.x,b.y-26,b.radius*2.25,b.radius*2.25,1,0,1.19);}
  }}
  for(const f of e.c4Pools||[])this.paint(8,f.x,f.y,f.radius*2.10,f.radius*2.1,.72*Math.min(1,f.remaining/.4));
  for(const t of e.c4Tornadoes||[])this.paint(14,t.x,t.y-t.radius*.8,t.radius*2.5,t.radius*3.3,.92*Math.min(1,t.remaining/.2),Math.sin(time*7)*.12);
  if(e.c4Armor)this.paint(20,e.x,e.y-20,155,155,.8);
 }
 impact(g:G,f:any){
  const p=Math.max(0,Math.min(1,1-f.ttl/(f.visualDuration||.58))),alpha=Math.min(1,(1-p)*2),r=f.radius,frame=f.pattern==='巨冰落墜'?9:C4_EFFECTS[f.pattern];
  if(frame==null||r<=0)return;
  if(f.shape==='strip'){const a=f.angle||0;this.paint(frame,f.x+Math.cos(a)*r*.5,f.y+Math.sin(a)*r*.5,r,Math.max(12,f.halfWidth*2),alpha,a);}
  else if(f.shape==='sector'){const a=f.angle||0;this.paint(frame,f.x+Math.cos(a)*r*.48,f.y+Math.sin(a)*r*.48,r,r*2*Math.sin(f.halfAngle),alpha,a);}
  else{this.paint(frame,f.x,f.y-r*.08,r*2,r*2,alpha);if(f.inner)g.lineStyle(2,0xc7ecff,alpha*.75).strokeCircle(f.x,f.y,r).strokeCircle(f.x,f.y,f.inner);}
 }
}
