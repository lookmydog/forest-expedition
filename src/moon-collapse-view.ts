import type Phaser from 'phaser';
import {WORLD_BRUSH_ATTACK,BRUSH} from './world-ink-brush.mjs';
import {moonContains,moonOutline,MOON_PATTERNS,MOON_COLLAPSE_RETURN} from './moon-knight.mjs';
import {moonCollapseMesh,moonCollapseRim,moonMeteorPose,moonCollapseBladePath,meteorImpactMotion,moonLensReveal,moonCrescentReveal,moonLightning,moonDust,moonCollapseWindup} from './moon-collapse-art.mjs';
type G=Phaser.GameObjects.Graphics;
type P={x:number,y:number};
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const METEOR='collapse-purple-moon',SLASH='collapse-lunar-slash',GROUND='collapse-fractured-slate',WAVE='collapse-violet-shockwave',DUST='collapse-black-dust';
export function loadMoonCollapseArt(scene:Phaser.Scene){scene.load.image(METEOR,'/art/battle/collapse-purple-moon.webp');scene.load.image(SLASH,'/art/battle/collapse-lunar-slash.webp');scene.load.image(GROUND,'/art/battle/collapse-fractured-slate.webp');scene.load.image(WAVE,'/art/battle/collapse-violet-shockwave.webp');scene.load.image(DUST,'/art/battle/collapse-black-dust.webp');}
function poly(g:G,pts:P[],c:number,a:number){if(pts.length<3||a<=0)return;g.fillStyle(c,a).beginPath();pts.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.closePath().fillPath();}
function stroke(g:G,pts:P[],c:number,w:number,a:number,close=false){if(pts.length<2||a<=0)return;g.lineStyle(w,c,a).beginPath();pts.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));if(close)g.closePath();g.strokePath();}
export class MoonCollapseArt{
 private pool:Phaser.GameObjects.Image[]=[];private used=0;private crescents:Phaser.GameObjects.Image[]=[];private crescentUsed=0;private blades:Phaser.GameObjects.Rope[]=[];private bladeUsed=0;private groundUsed=0;private grounds:{image:Phaser.GameObjects.Image,mask:G}[]=[];private burstUsed=0;private bursts:{mask:G,maskObject:Phaser.Display.Masks.GeometryMask,waves:Phaser.GameObjects.Image[],dust:Phaser.GameObjects.Image[]}[]=[];
 constructor(private scene:Phaser.Scene){}
 begin(){this.used=0;this.crescentUsed=0;for(const o of this.crescents)o.setVisible(false);this.bladeUsed=0;this.groundUsed=0;this.burstUsed=0;for(const b of this.bursts)for(const o of [...b.waves,...b.dust])o?.setVisible(false);for(const v of this.grounds)v.image.setVisible(false);for(const o of this.pool)o.setVisible(false);for(const o of this.blades)o.setVisible(false);}
 // Moon Knight's preparation and real waves share the same bounded pool.
 // Reserve these few sprites independently of player/terrain FX congestion.
 crescent=(frame:number,x:number,y:number,w:number,h:number,alpha:number,angle=0,_ground=true)=>{
  if(![frame,x,y,w,h,alpha,angle].every(Number.isFinite)||frame<BRUSH.crescentReveal||frame>BRUSH.crescentReveal+3||alpha<=.01||w<=0||h<=0||this.crescentUsed>=12||!this.scene.textures.exists(WORLD_BRUSH_ATTACK))return false;
  const cell=frame-32;if(!this.scene.textures.get(WORLD_BRUSH_ATTACK).has(cell))return false;
  const i=this.crescentUsed++;let o=this.crescents[i];if(!o){o=this.scene.add.image(0,0,WORLD_BRUSH_ATTACK,cell).setDepth(1.13);this.crescents.push(o);}
  if(String(o.frame.name)!==String(cell))o.setFrame(cell);
  o.setOrigin(.5).setPosition(x,y).setDisplaySize(w,h).setRotation(angle).setAlpha(Math.min(1,alpha)).setVisible(true);return true;
 };
 draw(z:any,p:number,alpha:number,pulse=1,preview=false){
  if(!this.scene.textures.exists(METEOR)||this.used>=3||alpha<=.02)return false;
  const i=this.used++;let o=this.pool[i];if(!o){o=this.scene.add.image(0,0,METEOR).setDepth(3.65);this.pool.push(o);}
  const pose=moonMeteorPose(z,p);
  o.setDepth(preview?1.16:3.65).setPosition(pose.x,pose.y).setDisplaySize(pose.width*pulse,pose.height*pulse).setAlpha(alpha).setVisible(true);return true;
 }
 fracture(z:any,alpha:number,first:boolean,progress=1){
  if(!this.scene.textures.exists(GROUND)||this.groundUsed>=3||alpha<.015)return false;
  const i=this.groundUsed++;let v=this.grounds[i];
  if(!v){
   const image=this.scene.add.image(0,0,GROUND).setDepth(1.15),mask=this.scene.make.graphics({x:0,y:0,add:false});
   image.setMask(mask.createGeometryMask());v={image,mask};this.grounds.push(v);
  }
  v.mask.clear();poly(v.mask,first?moonLensReveal(z,progress):moonCrescentReveal(z,progress),0xffffff,1);
  v.image.setPosition(z.x,z.y).setDisplaySize(z.radius*2,z.radius*2).setAlpha(alpha).setVisible(true);
  if(first)v.image.clearTint();else v.image.setTint(0x9781a6);
  return true;
 }
 meteorBurst(z:any,p:number,cheap:boolean){
  if(this.burstUsed>=2)return false;
  const i=this.burstUsed++;let b=this.bursts[i];
  if(!b){const mask=this.scene.make.graphics({x:0,y:0,add:false});b={mask,maskObject:mask.createGeometryMask(),waves:[],dust:[]};this.bursts.push(b);}
  b.mask.clear();poly(b.mask,moonOutline(z,64),0xffffff,1);
  const m=meteorImpactMotion(p),c=moonCollapseMesh(z,cheap).center;
  const get=(pool:Phaser.GameObjects.Image[],idx:number,key:string,depth:number,additive=false)=>{
   let o=pool[idx];if(!o){o=this.scene.add.image(0,0,key).setDepth(depth);o.setMask(b.maskObject);if(additive)o.setBlendMode(1);pool[idx]=o;}return o;
  };
  if(this.scene.textures.exists(DUST))for(const [j,d] of moonDust(z,m.smoke,cheap).entries()){
   get(b.dust,j,DUST,1.19).setPosition(d.x,d.y).setDisplaySize(d.size,d.size*.83).setRotation(d.rotation).setAlpha(d.alpha).setVisible(true);
  }
  if(!this.scene.textures.exists(WAVE))return false;
  for(const [j,w] of [m.firstWave,m.secondWave].entries()){
   if(w.alpha<=.015)continue;const o=get(b.waves,j,WAVE,1.24,true),size=z.radius*2*w.size;
   o.setPosition(c.x,c.y).setDisplaySize(size,size).setRotation(z.angle+j*.83+p*.21).setAlpha(w.alpha).setVisible(true);
  }return true;
 }
 blade(z:any,progress:number,alpha:number){
  if(!this.scene.textures.exists(SLASH)||this.scene.game.renderer.type!==2||this.bladeUsed>=3||alpha<.015)return false;
  const points=moonCollapseBladePath(z,progress),i=this.bladeUsed++,frame=this.scene.textures.getFrame(SLASH);
  const scale=60/frame.height,local=points.map((q:P)=>({x:(q.x-z.x)/scale,y:(q.y-z.y)/scale}));
  let rope=this.blades[i];if(!rope){rope=this.scene.add.rope(0,0,SLASH,undefined,local,true).setDepth(3.7);this.blades.push(rope);}
  rope.setPosition(z.x,z.y).setScale(scale).setPoints(local).setAlpha(alpha).setVisible(true);return true;
 }
}
const palette=[0x382544,0x49315f,0x563b74,0x32243e,0x6e4894,0x473050];
function rubble(g:G,z:any,p:number,alpha:number,cheap:boolean,first:boolean,painted=false){
 const m=moonCollapseMesh(z,cheap),pts=moonOutline(z,cheap?28:48);
 if(painted)return m;
 // The field is deliberately translucent, beneath the hero and above the map.
 poly(g,pts,first?0x58308b:0x2e223e,alpha*(first?.54:.35));
 for(const plate of m.plates){
  const a=clamp((p+.06-plate.delay)*11)*alpha,raw=plate.pts,c=palette[Math.floor(plate.shade*palette.length)];
  poly(g,raw,0x21182d,a*.7);
  const inner=raw.map((q:P)=>({x:plate.p.x+(q.x-plate.p.x)*.9,y:plate.p.y+(q.y-plate.p.y)*.9}));
  poly(g,inner,c,a*.90);
  poly(g,[plate.p,inner[0],inner[1],inner[2]],first?0x9567bd:0x77628b,a*.39);
  poly(g,[plate.p,inner[3],inner[4],inner[5]],0x241831,a*.52);
  stroke(g,inner.slice(0,3),first?0xd59ff5:0x927da5,1.2,a*.72);
 }
 for(const line of m.cracks){
  const n=Math.max(2,Math.ceil(line.length*clamp(p*4+.18))),shown=line.slice(0,n);
  stroke(g,shown,0x1c122a,8,alpha*.83);
  stroke(g,shown,first?0x9d48ef:0x8d5ca8,4,alpha*.57);
  stroke(g,shown,first?0xf7d7ff:0xdbbbff,1.5,alpha*(first?.93:.6));
 }
 return m;
}
function shards(g:G,z:any,m:any,p:number,a:number,first:boolean){
 for(const s of m.shards){
  const theta=Math.acos(z.shift/(2*z.radius)),a0=(Math.atan2(s.p.y-z.y,s.p.x-z.x)-z.angle+Math.PI*4)%(Math.PI*2);
  const sweepDelay=first?0:Math.max(0,(a0-theta)/(Math.PI*2-2*theta)-.1)/3.7;
  const t=clamp((p-s.delay-sweepDelay)*1.3);if(t<=0||t>=1)continue;
  const ground={x:s.p.x+Math.cos(s.angle)*s.flight*t,y:s.p.y+Math.sin(s.angle)*s.flight*t};
  if(!moonContains(ground,z,-2))continue;
  g.fillStyle(0x171226,a*.25).fillEllipse(ground.x,ground.y,s.size*1.5,s.size*.48);
  const x=ground.x,y=ground.y-(first?1:.6)*s.height*Math.sin(Math.PI*t),rot=s.rot+t*2,sz=s.size*(1-.18*t);
  const at=(ang:number,r:number)=>({x:x+Math.cos(rot+ang)*r,y:y+Math.sin(rot+ang)*r});
  const q=[at(-1.4,sz*.95),at(-.25,sz*.7),at(.8,sz),at(2.35,sz*.65),at(3.4,sz*.55)];
  poly(g,q,0x21152f,a*.9);poly(g,[q[0],q[1],q[2],{x,y}],0x69458f,a*.85);poly(g,[q[0],{x,y},q[3],q[4]],0x39244f,a*.94);stroke(g,[q[4],q[0],q[1]],0xc69df6,1.1,a*.74);
 }
}
function violetBolts(g:G,z:any,p:number,alpha:number,cheap:boolean,impact=false){
 if(alpha<=.01)return;
 const {paths}=moonLightning(z,p,cheap,impact);
 for(const path of paths){
  stroke(g,path,0x9952f4,12,alpha*.16);stroke(g,path,0xc47dff,5,alpha*.46);
  stroke(g,path,0xffe9ff,1.8,alpha*.94);
 }
}
function coreFlare(g:G,c:P,r:number,alpha:number,p:number,cheap:boolean){
 if(alpha<=.01)return;
 const count=cheap?6:9;
 // Curved, irregular energy filaments converge on the white-hot point,
 // rather than drawing a symmetrical star icon.
 for(let i=0;i<count;i++){
  const a=p*2+i*Math.PI*2/count+(i%3-.5)*.14,len=r*(.55+(i%5)*.085);
  const trail=PArray(c,a,len,i,p);
  stroke(g,trail,0xad4bff,11,alpha*.15);stroke(g,trail,0xe39eff,4.5,alpha*.58);
  stroke(g,trail,0xffeaff,1.7,alpha*.94);
 }
 for(let i=4;i>=1;i--)g.fillStyle(0xdba4ff,alpha*.09).fillCircle(c.x,c.y,r*.08+i*4);
 g.fillStyle(0xfff3ff,alpha*.95).fillCircle(c.x,c.y,r*.10);
}
function PArray(c:P,a:number,len:number,i:number,p:number):P[]{
 return Array.from({length:8},(_,j)=>{
  const t=j/7,b=a+Math.sin(t*Math.PI*1.6+i*.72+p*4)*(.18+t*.53);
  return {x:c.x+Math.cos(b)*len*t,y:c.y+Math.sin(b)*len*t};
 });
}
export function collapseWarningArt(over:G,z:any,p:number,art?:MoonCollapseArt){
 if(z.pattern!==MOON_PATTERNS[3])return;
 const w=moonCollapseWindup(p);
 violetBolts(over,z,w.progress,w.boltAlpha,false);
 art?.draw(z,w.progress,w.alpha,w.pulse,true);
}
export function collapseImpact(ground:G,over:G,f:any,p:number,cheap:boolean,art?:MoonCollapseArt){
 const first=f.pattern===MOON_PATTERNS[3],r=f.radius;
 if(!first&&f.pattern!==MOON_COLLAPSE_RETURN)return false;
 const a=clamp((1-p)*(first?1.65:1.35)),energy=clamp(1-p*1.32);
 const motion=meteorImpactMotion(p),run=clamp(p*3.7+.10);
 const texture=art?.fracture(f,a*(first?.94:.72),first,first?motion.fracture:run);
 const mesh=rubble(ground,f,p,a,cheap,first,texture);
 // Red outer ring is maintained across the reversal; no expanding damage zone.
 over.lineStyle(6,0xe74976,.18*a).strokeCircle(f.x,f.y,r);
 over.lineStyle(2,0xff8585,.72*a).strokeCircle(f.x,f.y,r);
 if(first){
  const c=mesh.center,shock=clamp(p*3+.10),burst=art?.meteorBurst(f,p,cheap);
  if(motion.moonAlpha>.02)violetBolts(over,f,p,motion.moonAlpha*.8,cheap,true);
  coreFlare(over,c,r*(.24+.15*motion.burst),Math.max(.15*energy,motion.burst),p,cheap);
  for(let i=0;i<(burst?0:cheap?12:22);i++){
   const angle=f.angle+Math.PI*2*i/(cheap?12:22),max=r*(.23+.59*shock);
   const points:P[]=[c];for(let j=1;j<=4;j++){const d=max*j/4,q={x:c.x+Math.cos(angle+j*.06)*d,y:c.y+Math.sin(angle+j*.06)*d};if(!moonContains(q,f,-5))break;points.push(q);}
   stroke(ground,points,0xb875ff,7,energy*.27);stroke(ground,points,0xf5dbff,2.2,energy*.85);
  }
  // A falling textured moon, rising violet plume and broken rocks; the actual
  // damage is already resolved by engine.mjs, never by the visual sprite.
  const meteorAlpha=motion.moonAlpha;
  if(!art?.draw(f,1,meteorAlpha,motion.moonPulse)){
   const rr=r*.24,y=c.y-rr*.83;
   for(let i=6;i>=1;i--)over.fillStyle(0xb578ff,meteorAlpha*.08).fillCircle(c.x,y,rr+i*3);
   over.fillStyle(0x655099,meteorAlpha).fillCircle(c.x,y,rr);
   over.lineStyle(3,0xf4dfff,meteorAlpha).strokeCircle(c.x,y,rr);
  }
 }else{
  // Second hit: a curved blade travels along the former safe crescent, leaving
  // ruptured slate behind; the already-cleared lens remains free of the effect.
  const rim=moonCollapseRim(f,run,cheap?28:58),hot=rim.slice(Math.max(0,rim.length-(cheap?12:21)));
  const painted=art?.blade(f,run,energy);
  for(const [w,c,opacity] of [[35,0x6f347f,.22],[23,0xb875ef,.34],[12,0xcaa2ff,.73],[4,0xffeaff,.98]] as const)stroke(painted?ground:over,rim,c,w,energy*opacity*(painted?.42:1));
  if(!painted)stroke(over,hot,0xfff2ff,6,energy*.97);
  // Broad tapered painted edge and two tapered streaks, not a uniform pipe.
  const path=moonCollapseBladePath(f,run,cheap?22:42);
  const ribbon=(offset:number,width:number,c:number,alpha:number)=>{
   const side=(sign:number)=>path.map((q:P,i:number)=>{
    const t=i/(path.length-1),w=width*Math.pow(Math.sin(t*Math.PI),.68);
    const dx=(q.x-f.x)/(r-29),dy=(q.y-f.y)/(r-29);
    return {x:q.x+dx*(offset+sign*w),y:q.y+dy*(offset+sign*w)};
   });poly(over,[...side(1),...side(-1).reverse()],c,alpha);
  };
  ribbon(5,22,0xbc70ff,energy*.38);ribbon(8,12,0xd4acff,energy*.70);ribbon(10,6.5,0xfff0ff,energy);
  ribbon(-7,2.8,0xf0d1ff,energy*.63);
  // Energy filaments curl inward along the same crescent before splitting off.
  // Their points are checked against the actual active region.
  for(let j=3;j<path.length-4;j+=cheap?7:4){
   const q=path[j],trail:P[]=[q];
   for(let k=1;k<=7;k++){
    const v=path[Math.max(0,j-k)],dx=(v.x-f.x)/(r-29),dy=(v.y-f.y)/(r-29),d=(12+k*5)*Math.sin(k/8*Math.PI/2);
    const tip={x:v.x-dx*d,y:v.y-dy*d};if(!moonContains(tip,f,-5))break;trail.push(tip);
   }
   stroke(over,trail,0xc37bff,9,energy*.21);stroke(over,trail,0xffcfff,2,energy*.73);
  }
  for(let i=2;i<rim.length;i+=cheap?4:3){
   const q=rim[i],dx=(f.x-q.x)/r,dy=(f.y-q.y)/r,len=17+(i%5)*6,tip={x:q.x+dx*len,y:q.y+dy*len};
   if(moonContains(tip,f,-3))poly(over,[q,tip,{x:q.x+dx*7-dy*8,y:q.y+dy*7+dx*8}],0xf0caff,energy*.55);
  }
 }
 shards(over,f,mesh,p,a,first);
 return true;
}
