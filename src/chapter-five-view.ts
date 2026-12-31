import type Phaser from 'phaser';
import {attackOutline,attackZones,attackContains} from './attack-geometry.mjs';
import {c5Mob} from './chapter-five.mjs';
import {chapter5AttackEffect} from './chapter-five-attack-motion.mjs';
import {BRUSH,GROUND} from './world-ink-brush.mjs';
type G=Phaser.GameObjects.Graphics;
const cap=(n:number)=>Math.max(0,Math.min(1,n));
const palette=(pattern:string)=>/毒/.test(pattern)?0x91bd68:/冥|咒|蝕/.test(pattern)?0x9f82c2:/火|炎|日|陽|金|翼/.test(pattern)?0xffc05f:0xd5ae72;
export class Chapter5Art{
 private used=0;private sprites:Phaser.GameObjects.Image[]=[];
 constructor(private scene:Phaser.Scene){}
 begin(){this.used=0}
 end(){for(let i=this.used;i<this.sprites.length;i++)this.sprites[i].setVisible(false)}
 private mobEffect(e:any,c:any,t:number){
  const m=c5Mob(e.kind);if(!m)return;const a=chapter5AttackEffect(m.stage,m.index,t);if(!a||!this.scene.textures.exists(a.key))return;
  let s=this.sprites[this.used++];if(!s){s=this.scene.add.image(0,0,a.key,a.frame);this.sprites.push(s)}
  const ratio=m.range&&m.shape==='circle'?Math.max(.40,(c.range||m.range)/m.range):1;
  s.setTexture(a.key,a.frame).setPosition(c.from.x,c.from.y).setOrigin(a.origin[0]/a.width,a.origin[1]/a.height).setDisplaySize(a.width*ratio,a.height).setRotation(c.angle||0).setDepth(1.16).setAlpha(.96).setVisible(true);
 }
 warning(g:G,over:G,z:any,p:number){
  const color=0xd9685e;p=cap(p);
  if(z.shape){const pts=attackOutline(z);g.fillStyle(color,.15).fillPoints(pts,true);const a=attackOutline({...z,radius:z.radius*p});g.fillStyle(color,.22).fillPoints(a,true);over.lineStyle(2,0xffa69c,.92).strokePoints(pts,true);}
  else if(z.inner){g.lineStyle(z.radius-z.inner,color,.18).strokeCircle(z.x,z.y,(z.radius+z.inner)/2);over.lineStyle(2,0xffa69c,.95).strokeCircle(z.x,z.y,z.radius).strokeCircle(z.x,z.y,z.inner);}
  else{g.fillStyle(color,.16).fillCircle(z.x,z.y,z.radius);g.fillStyle(color,.22).fillCircle(z.x,z.y,z.radius*p);over.lineStyle(2,0xffa69c,.95).strokeCircle(z.x,z.y,z.radius);}
 }
 actor(g:G,over:G,e:any,paint:any,show:boolean,time:number){
  if(e.telegraph&&show)for(const z of attackZones(e.telegraph))this.warning(g,over,z,1-e.telegraph.remaining/e.telegraph.total);
  if(e.c5MobCast){const c=e.c5MobCast;this.mobEffect(e,c,.60*c.elapsed/c.total);}
  else if(c5Mob(e.kind)&&e.c5Visual){const c=e.c5Visual;this.mobEffect(e,c,.60+.40*(1-c.left/c.total));}
  for(const s of e.c5Shots||[]){if(s.mobArt)continue;const col=palette(s.pattern);paint.worldBrush(/毒/.test(s.pattern)?BRUSH.toxic:/光刃/.test(s.pattern)?BRUSH.crescent:/冥/.test(s.pattern)?BRUSH.fog:BRUSH.flame,s.x,s.y,s.radius*3.1,s.radius*2.7,.93,s.angle,false);g.lineStyle(2,col,.6).lineBetween(s.x-Math.cos(s.angle)*20,s.y-Math.sin(s.angle)*20,s.x,s.y);}
  for(const p of e.c5Pools||[]){if(p.inner){g.lineStyle(p.radius-p.inner,0xc25523,.20).strokeCircle(p.x,p.y,(p.radius+p.inner)/2);g.lineStyle(2,0xec9c4e,.68).strokeCircle(p.x,p.y,p.radius);}else paint.worldBrush(/毒/.test(p.pattern)?GROUND.poison:GROUND.lava,p.x,p.y,p.radius*2,p.radius*2,.70,0,true);}
  if(e.c5Rotate)for(const z of e.c5Rotate.current||e.c5Rotate.zones)this.impact(g,{...z,pattern:e.c5Rotate.pattern,ttl:.5,visualDuration:.52},paint);
  if(e.c5Shield||e.c5Resist){const c=e.c5Shield?0xe5ad60:e.c5Resist.type==='physical'?0xc5a05b:0x9f82c2;g.lineStyle(4,c,.75).strokeEllipse(e.x,e.y-15,165,80);paint.worldBrush(GROUND.amber,e.x,e.y,145,120,.55,0,true);}
  if(e.c5Transform>0){const alpha=cap(e.c5Transform/1.45);paint.worldBrush(BRUSH.fireRing,e.x,e.y,180+100*(1-alpha),140+65*(1-alpha),.85,0,true);}
 }
 impact(g:G,z:any,paint:any){
  const alpha=cap(z.ttl/(z.visualDuration||.52)),col=palette(z.pattern||'');if(alpha<=0)return;
  if(z.shape==='strip'){
   const angle=z.angle||0;const r=z.radius,w=z.halfWidth*2,x=z.x+Math.cos(angle)*r*.5,y=z.y+Math.sin(angle)*r*.5;
   paint.worldBrush(/冥|蝕/.test(z.pattern)?BRUSH.fog:/光|日/.test(z.pattern)?BRUSH.starBeam:BRUSH.crescent,x,y,r,w,alpha*.94,angle,true);
   const pts=attackOutline(z);g.fillStyle(col,alpha*.17).fillPoints(pts,true);g.lineStyle(1.8,col,alpha*.85).strokePoints(pts,true);
  }else if(z.shape==='sector'){
   const pts=attackOutline(z);g.fillStyle(col,alpha*.16).fillPoints(pts,true);
   for(let i=0;i<9;i++){const a=z.angle+z.halfAngle*(i/4-1)*.92,r=z.radius*(.48+.46*((i*7)%9)/8);g.lineStyle(3,col,alpha*.52).lineBetween(z.x+Math.cos(a)*r*.5,z.y+Math.sin(a)*r*.5,z.x+Math.cos(a)*r,z.y+Math.sin(a)*r);}
   g.lineStyle(2,col,alpha*.7).strokePoints(pts,true);
  }else if(z.inner){
   g.lineStyle(Math.max(1,z.radius-z.inner),col,alpha*.19).strokeCircle(z.x,z.y,(z.radius+z.inner)/2);for(let i=0;i<2;i++)g.lineStyle(3,col,alpha*.83).strokeCircle(z.x,z.y,z.inner+(z.radius-z.inner)*(i+1)/3);
  }else{
   paint.worldBrush(/毒/.test(z.pattern)?GROUND.poison:/炎|火|陽|日/.test(z.pattern)?GROUND.lava:/冥|蝕/.test(z.pattern)?GROUND.moon:BRUSH.slam,z.x,z.y,z.radius*2,z.radius*2,alpha*.84,0,true);
   g.lineStyle(2,col,alpha*.6).strokeCircle(z.x,z.y,z.radius);
  }
 }
}
