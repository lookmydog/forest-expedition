import {BRUSH} from './world-ink-brush.mjs';
type WorldPaint=(frame:number,x:number,y:number,w:number,h:number,alpha:number,angle?:number,ground?:boolean)=>boolean;
import {forestHand,forestBossFrame} from './forest-showcase.mjs';
import type Phaser from 'phaser';
import {attackOutline,attackZones} from './attack-geometry.mjs';
import {TREANT_PATTERNS,TREANT_BITE,TREANT_SPIKES,TREANT_PELLET,treantVineSweep} from './treant-boss.mjs';
import {effectProgress} from './vfx.mjs';
import {treantVineGrowth,treantVinePath} from './treant-vine-visual.mjs';
type G=Phaser.GameObjects.Graphics;
type P={x:number,y:number};
const cap=(n:number)=>Math.max(0,Math.min(1,n));
function poly(g:G,points:P[],color:number,alpha:number,stroke=0){
 g.beginPath();points.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.closePath();if(stroke)g.lineStyle(stroke,color,alpha).strokePath();else g.fillStyle(color,alpha).fillPath();
}
function line(g:G,points:P[],c:number,w:number,a:number){g.lineStyle(w,c,a).beginPath();points.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.strokePath();}
function leaf(g:G,x:number,y:number,angle:number,len:number,width:number,alpha=1){
 const at=(a:number,b:number)=>({x:x+Math.cos(angle)*a-Math.sin(angle)*b,y:y+Math.sin(angle)*a+Math.cos(angle)*b});
 poly(g,[at(0,0),at(len*.38,width),at(len,0),at(len*.5,-width)],0x294d29,alpha);
 poly(g,[at(0,0),at(len*.38,width*.65),at(len*.94,0),at(len*.5,-width*.63)],0x6c9e47,alpha);
 poly(g,[at(0,0),at(len*.38,width*.42),at(len*.94,0)],0xa6c35e,alpha*.8);
 line(g,[at(0,0),at(len*.85,0)],0xc7d88b,1.2,alpha*.8);
}
function seed(g:G,x:number,y:number,r:number,angle=0,a=1){
 g.fillStyle(0x392819,a).fillEllipse(x,y,r*2.2,r*1.7);
 g.fillStyle(0x9e632f,a).fillEllipse(x-1,y-1,r*1.95,r*1.43);
 g.fillStyle(0xe9b970,a*.9).fillEllipse(x-r*.35,y-r*.35,r*.72,r*.45);
 g.lineStyle(2,0x5f4028,a).lineBetween(x-r*.75,y+r*.2,x+r*.7,y-r*.28);
 leaf(g,x,y-r*.45,angle-1.3,r*1.4,r*.38,a);
}
const VINE_TEXTURE='painted-treant-vine';
export function loadTreantVineArt(scene:Phaser.Scene){
 scene.load.image('treant-ground-spikes','/art/battle/treant-ground-spikes.webp');
 scene.load.image(VINE_TEXTURE,'/art/battle/treant-vine-bundle.webp');
 scene.load.image('forest-showcase-vine','/art/battle/forest-showcase-vine.webp');
}
// The painted braid is a deformable, root-to-tip ribbon. It grows from the
// hands rather than appearing as a stretched, detached log. The warning
// remains the authoritative lane, including during the outward sweep.
export class TreantVineArt {
 private ropes:Phaser.GameObjects.Rope[]=[];private used=0;private seeds:Phaser.GameObjects.Image[]=[];private seedUsed=0;private spikes:Phaser.GameObjects.Image[]=[];private spikeUsed=0;showcase=false;
 constructor(private scene:Phaser.Scene){}
 begin(){this.used=0;this.seedUsed=0;this.spikeUsed=0;for(const spike of this.spikes)spike.setVisible(false);for(const rope of this.ropes)rope.setVisible(false);for(const seed of this.seeds)seed.setVisible(false);}
 seed(x:number,y:number,size:number,angle:number){if(!this.showcase||!this.scene.textures.exists('forest-showcase-effects')||this.seedUsed>=8)return false;let s=this.seeds[this.seedUsed++];if(!s){s=this.scene.add.image(0,0,'forest-showcase-effects',2).setDepth(4.2);this.seeds.push(s);}s.setPosition(x,y).setDisplaySize(size,size).setRotation(angle).setAlpha(1).setVisible(true);return true;}
 spike(x:number,y:number,width:number,height:number,alpha:number,flip:boolean){if(!this.scene.textures.exists('treant-ground-spikes')||this.spikeUsed>=28)return false;let s=this.spikes[this.spikeUsed++];if(!s){s=this.scene.add.image(0,0,'treant-ground-spikes').setDepth(3.25);this.spikes.push(s);}s.setPosition(x,y).setOrigin(.5,.94).setDisplaySize(width,height).setAlpha(alpha).setFlipX(flip).setVisible(true);return true;}
 draw(z:any,origin:P,side:number,baseAngle:number,progress:number,alpha:number,phase:number,hand?:P){
  const key=this.showcase&&this.scene.textures.exists('forest-showcase-vine')?'forest-showcase-vine':VINE_TEXTURE;
  if(!this.scene.textures.exists(key)||this.used>=8||!Number.isFinite(z.angle)||this.scene.game.renderer.type!==2)return false;
  if(progress<.016)return true;
  const width=z.halfWidth*(this.showcase?1.08:.94),scale=width/(key==='forest-showcase-vine'?200:220);
  const points=treantVinePath(z,origin,side,baseAngle,progress,phase,20,hand);
  const i=this.used++;let rope=this.ropes[i];
  if(!rope){rope=this.scene.add.rope(0,0,key,undefined,points,false).setDepth(1.55);this.ropes.push(rope);}
  if(rope.texture.key!==key)rope.setTexture(key);
  rope.setPosition(origin.x,origin.y).setScale(scale).setPoints(points.map(p=>({x:(p.x-origin.x)/scale,y:(p.y-origin.y)/scale})))
   .setFlipY(true).setFlipX(side<0).setAlpha(cap(alpha)).setVisible(true);
  return true;
 }
}
function connectedVine(g:G,z:any,origin:P,side:number,baseAngle:number,progress:number,alpha:number,phase:number,cheap:boolean,art?:TreantVineArt,hand?:P){
 if(art?.draw(z,origin,side,baseAngle,progress,alpha,phase,hand))return;
 const points=treantVinePath(z,origin,side,baseAngle,progress,phase,cheap?12:20,hand),w=z.halfWidth;
 if(progress<.016)return;
 const stem=(shift:number,color:number,size:number)=>line(g,points.map((p,i)=>({x:p.x+Math.sin(i*.55)*shift,y:p.y+Math.cos(i*.55)*shift})),color,size,alpha);
 stem(0,0x29271c,w*.31);stem(w*.11,0x665234,w*.13);stem(-w*.11,0x87784c,w*.13);
 stem(w*.09,0xbca46e,w*.035);stem(-w*.09,0xc7b77c,w*.035);
 for(let i=3;i<points.length-1;i+=3){const p=points[i];leaf(g,p.x,p.y,z.angle+(i%2?1:-1)*1.1,15,4,alpha);}
}
export function treantWarning(g:G,over:G,e:any,q:any,progress:number,cheap:boolean,art?:TreantVineArt){
 const p=cap(progress),zones=attackZones(q);
 for(const [i,z] of zones.entries()){
  const planting=q.pattern===TREANT_PATTERNS[0];
  if(z.shape==='strip'&&q.pattern===TREANT_SPIKES){
   const outline=attackOutline(z);poly(g,outline,0xbc3232,.20+.22*p);poly(over,outline,0xff6961,.97,2.6);const dx=Math.cos(z.angle),dy=Math.sin(z.angle);
   for(let j=26;j<z.radius;j+=48){const x=z.x+dx*j,y=z.y+dy*j;line(g,[{x:x-13,y:y-7},{x:x+3,y:y+2},{x:x-6,y:y+12},{x:x+15,y:y+17}],0x38291c,3,.55+.4*p);}
   continue;
  }
  if(z.shape==='strip'){
   const outline=attackOutline(z);poly(g,outline,0xa52825,.12+.20*p);poly(over,outline,0x9f2020,.95,2);
   const side=i===0?-1:1,moving=treantVineSweep(z,side,p),growth=treantVineGrowth(p);
   if(art?.showcase&&p<.96){const hint=attackOutline(moving);poly(g,hint,0xb64332,.13*(1-p));poly(over,hint,0xb13f32,.60*(1-p),1.5);}
   // The outer animated braid is a visual cue, not an extra damage region.
   // Only the true final lane receives the persistent red fill and edge.
   const hand=art?.showcase?forestHand(e,side,z.angle,forestBossFrame(e)):undefined;
   connectedVine(g,moving,e,side,z.angle,growth,.96,side*1.1+p*3,cheap,art,hand);
   continue;
  }
  g.fillStyle(planting?0xa2c85b:0xc75b36,.13+.18*p).fillCircle(z.x,z.y,z.radius);
  over.lineStyle(3,planting?0xe3d887:0xff7560,.97).strokeCircle(z.x,z.y,z.radius);
  if(planting){if(!art?.seed(z.x,z.y,32,0))seed(g,z.x,z.y,11,0,.96);continue;}
  over.fillStyle(0xff785a,.20).fillCircle(z.x,z.y,z.radius*p);
 }
 if(q.pattern===TREANT_PATTERNS[1]){
  const dx=q.x-e.x,dy=q.y-e.y,flight=cap(p*1.1),x=e.x+dx*flight,y=e.y+dy*flight-65*Math.sin(flight*Math.PI)-28*(1-flight);
  const trail=(u:number)=>({x:e.x+dx*u,y:e.y+dy*u-65*Math.sin(u*Math.PI)-28*(1-u)});
  line(over,[trail(Math.max(0,flight-.22)),trail(Math.max(0,flight-.12)),{x,y}],0xffd48e,3,.55);
  if(!art?.seed(x,y,45,Math.atan2(dy,dx)*.18))seed(over,x,y,13,Math.atan2(dy,dx),1);
 }
}
export function treantImpact(g:G,f:any,cheap:boolean,art?:TreantVineArt,boss?:any){
 const p=effectProgress(f),a=cap(1-p);
 if(f.pattern===TREANT_SPIKES){
  const emergence=cap(p*9),height=1-Math.pow(1-emergence,2);poly(g,attackOutline(f),0x8d4b25,.27*a);
  const n=Math.max(2,Math.ceil(f.radius/48));for(let i=0;i<n;i++){const d=(i+.5)*f.radius/n,x=f.x+Math.cos(f.angle)*d,y=f.y+Math.sin(f.angle)*d;
   g.fillStyle(0x322b21,.30*a).fillEllipse(x,y,100,25);
   if(!art?.spike(x,y,100,100*Math.max(.01,height),Math.min(1,a*2.5),i%2===0)){
    for(const j of [-1,0,1]){const xx=x+j*23;poly(g,[{x:xx-17,y:y+3},{x:xx+5,y:y-(65-Math.abs(j)*20)*height},{x:xx+18,y:y+4}],0x714a29,a);}
   }
  }return;
 }
 if(f.pattern===TREANT_PELLET){seed(g,f.x,f.y-4,4,0,a);g.lineStyle(2,0xffd89b,.75*a).strokeCircle(f.x,f.y,9*p);return;}
 if(f.shape==='strip'){
  const origin={x:f.fromX,y:f.fromY},side=((f.x-f.fromX)*(-Math.sin(f.angle))+(f.y-f.fromY)*Math.cos(f.angle))<0?-1:1;
  const retract=1-Math.pow(cap(p),.86);
  poly(g,attackOutline(f),0xcf4b36,.23*Math.max(0,1-p*4));
  const hand=art?.showcase?forestHand(boss||origin,side,f.angle,boss?forestBossFrame(boss):2):undefined;
  connectedVine(g,f,origin,side,f.angle,retract,Math.min(1,a*1.8),side*1.1+3+p*6,cheap,art,hand);
  if(p<.38)for(let j=0;j<(cheap?4:8);j++){
   const dist=f.radius*(.14+j*.10),theta=f.angle,offset=Math.sin(j*2.2)*f.halfWidth*.27;
   const x=f.x+Math.cos(theta)*dist-Math.sin(theta)*offset,y=f.y+Math.sin(theta)*dist+Math.cos(theta)*offset;
   leaf(g,x,y,theta+side*.8+j*.2,12+p*18,4,(1-p/.38)*.85);
  }
  return;
 }
 if(f.pattern===TREANT_PATTERNS[0]){for(let i=0;i<6;i++){const angle=i*Math.PI/3;leaf(g,f.x+Math.cos(angle)*10,f.y+Math.sin(angle)*10,angle,18+16*p,5,a);}return;}
 const r=f.radius,pulse=Math.sin(Math.PI*Math.min(1,p+.12));
 g.fillStyle(0xf7c773,.24*a).fillCircle(f.x,f.y,r*Math.min(1,.25+p*2));
 g.lineStyle(6,0xdca35c,.72*a).strokeEllipse(f.x,f.y,r*1.9*(.5+.5*p),r*1.9*(.5+.5*p));
 for(let i=0;i<(cheap?8:14);i++){const angle=i*2.399,dist=r*(.2+.74*p),x=f.x+Math.cos(angle)*dist,y=f.y+Math.sin(angle)*dist-30*pulse;seed(g,x,y,3+(i%3),angle,a);if(!cheap)leaf(g,x,y,angle,10,3,a*.7);}
}
// Rooted, tooth-bearing flower. Fixed roots; only head, jaw, and leaves animate.
export function treantFlower(g:G,e:any,t:number){
 const x=e.x,y=e.y,age=Math.min(1,(e.plantAge??1)/.42),wind=e.telegraph?cap(1-e.telegraph.remaining/e.telegraph.total):0,bite=e.attackPose>0;
 const sway=Math.sin(t*.004+x*.031)*2.5,side=Math.cos(e.facing||0)>=0?1:-1,h=48*age,cy=y-h,headX=x+sway+side*(bite?8:wind*4),open=4+wind*9+(bite?7:0);
 g.fillStyle(0x18261b,.65).fillEllipse(x,y+5,47,15);
 for(let j=0;j<5;j++){const a=j*Math.PI*2/5;leaf(g,x,y,a,21,5,age);}
 line(g,[{x,y:y+4},{x:x-5,y:y-h*.35},{x:headX-4*side,y:cy+9}],0x243c24,12,age);
 line(g,[{x,y:y+3},{x:x-4,y:y-h*.35},{x:headX-4*side,y:cy+9}],0x6e9b40,6,age);
 leaf(g,x,y-h*.35,-2.85,24,7,age);leaf(g,x,y-h*.6,-.22,22,7,age);
 g.fillStyle(0x352327,age).fillEllipse(headX,cy,48,35+open);
 const petal=(cx:number,yy:number,w:number,h:number,c:number)=>g.fillStyle(c,age).fillEllipse(cx,yy,w,h);
 petal(headX-side*5,cy-9-open*.2,45,26,0x792c39);petal(headX-side*4,cy-12-open*.2,39,19,0xb54e4c);petal(headX-side*8,cy-17-open*.2,22,6,0xe99c72);
 petal(headX,cy+7+open*.22,43,21,0x783e43);petal(headX+side*2,cy+9+open*.2,36,13,0xad6754);
 petal(headX+side*7,cy,31,open+8,0x392022);
 for(let i=0;i<5;i++){const tx=headX-9+i*6;g.fillStyle(0xffe7b3,age).fillTriangle(tx-2.5,cy-open*.45-4,tx+2.5,cy-open*.45-4,tx,cy-open*.45+4);g.fillTriangle(tx-2.5,cy+open*.45+4,tx+2.5,cy+open*.45+4,tx,cy+open*.45-3);}
 g.fillStyle(0xffd392,.95*age).fillEllipse(headX-side*10,cy-13,4,3);
 if(e.hit>0)g.fillStyle(0xffe0ac,.25).fillEllipse(headX,cy,48,35);
}

export function treantPelletView(g:G,h:any,paint?:WorldPaint){const x=h.x,y=h.y-12;if(paint?.(BRUSH.seed,x-h.dx*12,y-h.dy*12,44,20,.98,h.angle,true))return;line(g,[{x:x-h.dx*19,y:y-h.dy*19},{x,y}],0xf9c77d,3,.78);seed(g,x,y,7,h.angle,.98);}
