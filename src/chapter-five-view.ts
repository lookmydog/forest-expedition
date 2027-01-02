import {chapterEightStage} from './chapter-eight.mjs';
import {c8Props} from './chapter-eight-combat.mjs';
import {v3Props} from './chapter-seven-v3.mjs';
import {C7_FX,chapterSevenStage} from './chapter-seven.mjs';
import {c7ImpactInk,c7ShotInk,c7ActorInk} from './chapter-seven-fx.mjs';
import {C6_FX,chapterSixStage} from './chapter-six.mjs';
import {c6ImpactInk,c6ShotInk,c6PoolInk,c6ActorInk} from './chapter-six-fx.mjs';
import type Phaser from 'phaser';
import {attackOutline,attackZones,attackContains} from './attack-geometry.mjs';
import {c5Mob} from './chapter-five.mjs';
import {chapter5AttackEffect} from './chapter-five-attack-motion.mjs';
import {BRUSH,GROUND} from './world-ink-brush.mjs';
import {C5_BOSS_FX_KEY,C5_FX,c5ImpactInk,c5ShotInk,c5PoolInk,c5BossActorInk} from './chapter-five-boss-fx.mjs';
type G=Phaser.GameObjects.Graphics;
const cap=(n:number)=>Math.max(0,Math.min(1,n));
const palette=(pattern:string)=>/毒/.test(pattern)?0x91bd68:/冥|咒|蝕/.test(pattern)?0x9f82c2:/火|炎|日|陽|金|翼/.test(pattern)?0xffc05f:0xd5ae72;
export class Chapter5Art{
 private used=0;private sprites:Phaser.GameObjects.Image[]=[];private inkUsed=0;private ink:Phaser.GameObjects.Image[]=[];
 constructor(private scene:Phaser.Scene){}
 begin(){this.used=0;this.inkUsed=0}
 end(){for(let i=this.used;i<this.sprites.length;i++)this.sprites[i].setVisible(false);for(let i=this.inkUsed;i<this.ink.length;i++)this.ink[i].setVisible(false)}
 private drawInk(stamps:any[]){for(const t of stamps){if(this.inkUsed>=160||!this.scene.textures.exists(t.key||C5_BOSS_FX_KEY))break;let s=this.ink[this.inkUsed++];if(!s){s=this.scene.add.image(0,0,t.key||C5_BOSS_FX_KEY,t.frame).setDepth(1.14);this.ink.push(s)}s.setTexture(t.key||C5_BOSS_FX_KEY,t.frame).setOrigin(.5,.5).setPosition(t.x,t.y).setDisplaySize(t.w,t.h).setRotation(t.angle).setAlpha(t.alpha).setVisible(true);}}
 private mobEffect(e:any,c:any,t:number){
  const m=c5Mob(e.kind);if(!m)return;const a=m.stage>=26?{key:(m.stage>=36?'chapter8-mob-attack-':m.stage>=31?'chapter7-mob-attack-':'chapter6-mob-attack-')+m.stage,frame:m.index*18+Math.min(17,Math.floor(cap(t)*18)),width:320,height:192,origin:[48,100]}:chapter5AttackEffect(m.stage,m.index,t);if(!a||!this.scene.textures.exists(a.key))return;
  if(m.stage>=26){
   for(const z of attackZones(c.q||{})){let s=this.sprites[this.used++];if(!s){s=this.scene.add.image(0,0,a.key,a.frame);this.sprites.push(s)}
    const r=z.radius,angle=z.angle||0;let x=z.x,y=z.y,w=r*1.8,h=r*1.8;
    if(z.shape==='strip'){x+=Math.cos(angle)*r*.5;y+=Math.sin(angle)*r*.5;w=r;h=z.halfWidth*2;}
    if(z.shape==='sector'){const d=r*.55,k=Math.min(r-d,d*Math.sin(z.halfAngle))*.94;x+=Math.cos(angle)*d;y+=Math.sin(angle)*d;w=h=2*k;}
    s.setTexture(a.key,a.frame).setPosition(x,y).setOrigin(.5,.5).setDisplaySize(w,h).setRotation(angle).setDepth(1.14).setAlpha(.9).setVisible(true);
   }return;
  }
  let s=this.sprites[this.used++];if(!s){s=this.scene.add.image(0,0,a.key,a.frame);this.sprites.push(s)}
  const ratio=m.range&&m.shape==='circle'?Math.max(.40,(c.range||m.range)/m.range):1;
  s.setTexture(a.key,a.frame).setPosition(c.from.x,c.from.y).setOrigin(a.origin[0]/a.width,a.origin[1]/a.height).setDisplaySize(a.width*ratio,a.height).setRotation(c.angle||0).setDepth(1.16).setAlpha(.96).setVisible(true);
 }
 warning(g:G,over:G,z:any,p:number,harmless=false){
  const color=harmless?0xa697d5:0xd9685e;const edge=harmless?0xd5bdf7:0xffa69c;p=cap(p);
  if(z.shape){const pts=attackOutline(z);g.fillStyle(color,.15).fillPoints(pts,true);const a=attackOutline({...z,radius:z.radius*p});g.fillStyle(color,.22).fillPoints(a,true);over.lineStyle(2,edge,.92).strokePoints(pts,true);}
  else if(z.inner){g.lineStyle(z.radius-z.inner,color,.18).strokeCircle(z.x,z.y,(z.radius+z.inner)/2);over.lineStyle(2,edge,.95).strokeCircle(z.x,z.y,z.radius).strokeCircle(z.x,z.y,z.inner);}
  else{g.fillStyle(color,.16).fillCircle(z.x,z.y,z.radius);g.fillStyle(color,.22).fillCircle(z.x,z.y,z.radius*p);over.lineStyle(2,edge,.95).strokeCircle(z.x,z.y,z.radius);}
 }
 actor(g:G,over:G,e:any,paint:any,show:boolean,time:number){
  const q=e.telegraph,f=e.c7Field,v=e.c7Physical;
  if(v){if(show)for(const z of v.warnings||[])this.warning(g,over,z,1);
   for(const z of v.current||[]){if(z.shape)g.fillStyle(0xd7b584,.18).fillPoints(attackOutline(z),true);else g.fillStyle(0xc69e65,.17).fillCircle(z.x,z.y,z.radius);}
  }
  this.drawInk(chapterEightStage(e.c5Stage)?c8Props(e,time):v3Props(e));

  if(q&&show)for(const z of attackZones(q))this.warning(g,over,z,1-q.remaining/q.total,!!q.c7Harmless);
  // A distinct, continuously moving effect uses the same live geometry as damage.
  if(f){for(const z of f.current||f.zones){
    if(f.kind==='eye'){g.lineStyle(z.radius-z.inner,0x68839b,.19).strokeCircle(z.x,z.y,(z.radius+z.inner)/2);g.lineStyle(6,0xb0e6e5,.93).strokeCircle(z.x,z.y,z.inner);g.lineStyle(16,0x779bb8,.28).strokeCircle(z.x,z.y,z.inner+9);}
    else this.impact(g,{...z,pattern:f.pattern,active:true,ttl:.5,visualDuration:.52},paint,f.elapsed/f.total);
   }
   if(f.kind==='gravity'||f.kind==='wind'){
    const a=f.kind==='gravity'?(f.elapsed<f.total/2?0:Math.PI):f.forceAngle,dx=Math.cos(a),dy=Math.sin(a),z=f.current[0];
    for(let i=0;i<9;i++){const h=(time*120+i*108)%960,x=f.kind==='gravity'?(dx>0?h:960-h):e.x+dx*(80+i*35)-dy*Math.sin(i*2.4)*90,y=f.kind==='gravity'?80+(i%5)*110:e.y+dy*(80+i*35)+dx*Math.sin(i*2.4)*90;if(f.kind==='wind'&&!attackContains({x,y},z))continue;g.lineStyle(5,0xb8e0ed,.36).lineBetween(x-dx*38,y-dy*38,x+dx*38,y+dy*38);g.lineStyle(2,0xe6f7f5,.72).lineBetween(x-dx*25,y-dy*25,x+dx*40,y+dy*40);}
   }
  }
  if(q?.c7Active==='eye'){g.lineStyle(5,0xa8dedc,.95).strokeCircle(q.x,q.y,q.inner);}
  const props=q||e.c7Setpiece;
  if(props?.c7Mirrors)for(const o of props.c7Mirrors){g.fillStyle(0x796ca5,.30).fillEllipse(o.x,o.y,26,68);over.lineStyle(4,0xdfcef6,.85).strokeEllipse(o.x,o.y,26,68);}
  if(props?.c7Pillar){const o=props.c7Pillar;g.fillStyle(0xf4e9c2,.80).fillEllipse(o.x,o.y,32,68);over.lineStyle(3,0xd9b76b,.9).strokeEllipse(o.x,o.y,32,68);}
  if(props?.c7Nodes)for(const o of props.c7Nodes){g.lineStyle(3,0xdac08a,.80).strokeCircle(o.x,o.y,34);}
  if(e.c7Guard){const v=e.c7Guard,pts=attackOutline({x:e.x,y:e.y,shape:'sector',radius:90,angle:v.angle,halfAngle:v.halfAngle}).slice(1);g.fillStyle(0xd5bd81,.19).fillPoints([{x:e.x,y:e.y},...pts],true);over.lineStyle(6,0xffda87,.96).strokePoints(pts,false);over.lineStyle(2,0xfff0cb,.85).strokePoints(pts,false);}

  if(e.c5MobCast){const c=e.c5MobCast;this.mobEffect(e,c,.60*c.elapsed/c.total);}
  else if(c5Mob(e.kind)&&e.c5Visual&&!e.c6Part){const c=e.c5Visual;this.mobEffect(e,c,.60+.40*(1-c.left/c.total));}
  for(const s of e.c5Shots||[]){const m=c5Mob(e.kind);if(s.mobArt&&m?.stage>=26)this.drawInk([{key:(m.stage>=36?'chapter8-mob-attack-':m.stage>=31?'chapter7-mob-attack-':'chapter6-mob-attack-')+m.stage,frame:m.index*18+10,x:s.x,y:s.y,w:s.radius*3.0,h:s.radius*2.2,angle:s.angle||0,alpha:1}]);else if(!s.mobArt)this.drawInk(C7_FX[s.pattern]?c7ShotInk(s,time):C6_FX[s.pattern]?c6ShotInk(s,time):c5ShotInk(s,time));}
  for(const p of e.c5Pools||[]){if(p.inner)g.lineStyle(p.radius-p.inner,0xb85c2b,.15).strokeCircle(p.x,p.y,(p.radius+p.inner)/2);else if(p.pattern==='潮痕印記'){g.fillStyle(0x40b5df,.26).fillCircle(p.x,p.y,p.radius);g.lineStyle(3,0xaaf5ff,.88).strokeCircle(p.x,p.y,p.radius-2);}else if(p.pattern==='雷霆落海'){g.fillStyle(0x289ed8,.32).fillCircle(p.x,p.y,p.radius);g.lineStyle(3,0xc4f9ff,.88+.10*Math.sin(time*9)).strokeCircle(p.x,p.y,p.radius-2);}else if(p.pattern==='導電水窪'){g.fillStyle(0x4ad7ef,.28).fillCircle(p.x,p.y,p.radius);g.lineStyle(2.5,0xc8f8ff,.72+.24*Math.sin(time*7)).strokeCircle(p.x,p.y,p.radius-1.5);}else g.fillStyle(0x82aa58,.17).fillCircle(p.x,p.y,p.radius);this.drawInk(C6_FX[p.pattern]?c6PoolInk(p,time):c5PoolInk(p,time));}
  if(e.telegraph?.c7Mirror){g.lineStyle(3,0xf4d581,.90).strokeEllipse(e.x,e.y,108,38);}
  if(e.c5Resist){const col=e.c5Resist.type==='physical'?0xffdf87:0xbb96f5;g.lineStyle(3,col,.70).strokeEllipse(e.x,e.y,133,66);}

  if(e.c5Rotate)for(const z of e.c5Rotate.current||e.c5Rotate.zones)this.impact(g,{...z,pattern:e.c5Rotate.pattern,active:true,ttl:.5,visualDuration:.52},paint,e.c5Rotate.elapsed/e.c5Rotate.total);
  this.drawInk(chapterSevenStage(e.c5Stage)?c7ActorInk(e,time):chapterSixStage(e.c5Stage)?c6ActorInk(e,time):c5BossActorInk(e,time));
 }

 impact(g:G,z:any,paint:any,progress?:number){
  const alpha=cap(z.ttl/(z.visualDuration||.52)),col=C7_FX[z.pattern]?.color??C6_FX[z.pattern]?.color??C5_FX[z.pattern]?.color??palette(z.pattern||'');if(alpha<=0)return;
  // Soft watercolor wash only, under the bespoke ink layer; no repeated hard
  // outlines for damage. Red warning is separate and independently toggleable.
  if(z.pattern==='雷霆落海'&&!z.shape&&!z.inner){g.fillStyle(0xe8faff,alpha*.36).fillCircle(z.x,z.y,z.radius);g.lineStyle(3,0xd9faff,alpha*.95).strokeCircle(z.x,z.y,z.radius-2);}
  else if(z.shape){const pts=attackOutline(z);g.fillStyle(col,alpha*(z.pattern==='日蝕終焉'?.25:z.pattern==='光影交替'?.18:.10)).fillPoints(pts,true);}
  else if(z.inner){g.lineStyle(Math.max(1,z.radius-z.inner),col,alpha*.13).strokeCircle(z.x,z.y,(z.radius+z.inner)/2);}
  else g.fillStyle(col,alpha*.11).fillCircle(z.x,z.y,z.radius);
  this.drawInk(C7_FX[z.pattern]?c7ImpactInk(z,progress):C6_FX[z.pattern]?c6ImpactInk(z,progress):c5ImpactInk(z,progress));
 }
}
