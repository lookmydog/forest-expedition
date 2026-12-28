import type Phaser from 'phaser';
import {groundBrushKind} from './world-ink-brush.mjs';
import {effectProgress} from './vfx.mjs';
type G=Phaser.GameObjects.Graphics;
type Sustain='moon'|'guard'|'fox'|'trap'|'poison'|'lava'|'clone'|'charm'|'frost'|'bloom';
const palette:Record<Sustain,[number,number]>={moon:[0x9487d7,0xf2dcff],guard:[0x75b8c8,0xcdf4eb],fox:[0xbc694e,0xffdf9b],trap:[0x9e8a52,0xf8e0a4],poison:[0x668e56,0xbfe6a3],lava:[0x9b3d2f,0xffb16e],clone:[0x9273bb,0xe1bcf4],charm:[0x9960a1,0xf9c6ed],frost:[0x649ab8,0xccecff],bloom:[0x61965a,0xf7cbce]};
const clamp=(n:number,a=0,b=1)=>Math.max(a,Math.min(b,n));
const tau=Math.PI*2;
const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
const reduced=()=>motion.matches;
// Bounded curves only: there are no extra textures, emitters or draw objects per tick.
// The underlying circle always describes the real simulation radius.
export function sustainedMotion(g:G,kind:Sustain,x:number,y:number,r:number,ttl:number,t:number,cheap:boolean,animate=true,paint?:(frame:number,x:number,y:number,w:number,h:number,alpha:number,angle?:number,ground?:boolean)=>boolean,showRange=true){
 const [base,light]=palette[kind],quiet=reduced(),fade=clamp(ttl/.5),time=quiet?0:t*.001,phase=time*(kind==='lava'?2.1:1.2);
 const pool=kind==='poison'||kind==='lava',a=fade*(pool?.24:.085);
 const n=cheap?3:5;
 const pulse=quiet?1:.95+.05*Math.sin(time*3.2+x*.018);
 if(paint?.(groundBrushKind(kind),x,y,r*2*pulse,r*2*pulse,fade*(pool?.94:.75)*pulse,quiet?0:.035*Math.sin(time*1.4+x*.01),true)){
  // Accurate boundary and timer still use the original radius, not the sprite edges.
  if(showRange)g.lineStyle(1.6,light,pool?.78:kind==='trap'?.72:.55*fade).strokeCircle(x,y,r);
  return;
 }
 g.fillStyle(base,a).fillCircle(x,y,r);
 if(showRange)g.lineStyle(1.6,light,pool?.65:(kind==='trap'?.62:.48*fade)).strokeCircle(x,y,r);
 if(!animate)return;
 for(let j=0;j<n;j++){
  const angle=phase+j*tau/n,rr=r*(.85+.10*Math.sin(time*2+j));
  if(pool){
   const p=(time*(kind==='lava'?.75:.5)+j/n)%1,xx=x+Math.cos(angle)*rr*.72,yy=y+Math.sin(angle)*rr*.72,alpha=fade*Math.sin(p*Math.PI)*.68;
   if(kind==='lava'){g.lineStyle(3,light,alpha).lineBetween(xx-3,yy+3,xx+Math.sin(angle)*4,yy-5-18*p);}
   else {g.fillStyle(light,alpha*.55).fillCircle(xx,yy-18*p,2+4*p);g.lineStyle(1,light,alpha*.65).strokeCircle(xx,yy-18*p,3+4*p);}
  }else if(kind==='bloom'){
   const xx=x+Math.cos(angle)*rr,yy=y+Math.sin(angle)*rr;
   g.lineStyle(1.7,0xb9dc91,fade*.72).beginPath().arc(x,y,rr,angle,angle+.5).strokePath();
   g.fillStyle(light,fade*.76).fillEllipse(xx,yy,8,5);g.fillStyle(0xffedc1,fade*.8).fillCircle(xx,yy,1.5);
   if(!quiet){const rise=(time*.46+j/n)%1;g.fillStyle(0xffefd4,Math.sin(rise*Math.PI)*fade*.65).fillCircle(xx,yy-12*rise,2);}
  }else{
   g.lineStyle(kind==='guard'?3:2.3,light,fade*.68).beginPath().arc(x,y,rr,angle,angle+.62).strokePath();
   const xx=x+Math.cos(angle+.62)*rr,yy=y+Math.sin(angle+.62)*rr;
   g.fillStyle(light,fade*.78).fillCircle(xx,yy,kind==='fox'?2.8:1.8);
  }
 }
 if(kind==='trap'){
  const pulse=.65+.35*Math.sin(time*4);g.lineStyle(2,light,fade*.74).strokeCircle(x,y,9);
  for(let j=0;j<4;j++){const a=j*Math.PI*.5,rr=12+3*pulse;g.lineStyle(2,base,fade).lineBetween(x+Math.cos(a)*6,y+Math.sin(a)*6,x+Math.cos(a)*rr,y+Math.sin(a)*rr);}
 }else if(kind==='moon'||kind==='guard'||kind==='bloom'){
  const p=quiet?.5:(time*.65)%1;g.lineStyle(1.4,light,fade*(1-p)*.42).strokeCircle(x,y,r*(.35+.63*p));
 }
}
// Cast energy follows the actual caster and aim; no effect before a combat event is
// mistaken for damage. Instant spells keep their existing instant resolution.
export function castPreparation(g:G,p:any,t:number){
 if(!p.cast||!p.pose||p.hp<=0)return;
 const q=p.cast,pr=p.pose,progress=clamp((pr.windup-q.remaining)/Math.max(.01,pr.windup)),a=p.facing||0,x=p.x+Math.cos(a)*19,y=p.y-23+Math.sin(a)*12;
 const col=p.job==='flower'?0xb9e4a0:p.job==='fox'?0xffbf81:p.job==='mage'?0xbec9f9:p.job==='archer'?0xe5eab2:0xffe5ad;
 if(p.job==='archer'){
  const pull=12+progress*10;g.lineStyle(1.8,col,.78).lineBetween(x-Math.cos(a)*pull,y-Math.sin(a)*pull,x+Math.cos(a)*10,y+Math.sin(a)*10);
 }else if(p.job==='mage'||p.job==='fox'||p.job==='flower'||p.job==='summoner'){
  const r=3+7*progress,phase=reduced()?0:t*.007;
  g.fillStyle(col,.18).fillCircle(x,y,r*2);g.fillStyle(col,.92).fillCircle(x,y,r*.6);
  for(let j=0;j<3;j++){const a=phase+j*tau/3;g.lineStyle(1.6,col,.75).beginPath().arc(x,y,r*1.4,a,a+.6).strokePath();}
 }
}
export function rainMotion(g:G,q:any,cheap:boolean){
 const p=clamp(1-q.left/.28),n=cheap?5:9;
 for(let i=0;i<n;i++){
  const a=i*2.39996,rr=q.radius*Math.sqrt((i+.5)/n)*.84,xx=q.x+Math.cos(a)*rr,yy=q.y+Math.sin(a)*rr;
  const progress=clamp((p-i*.035)*1.35),offset=(1-progress)*82,alpha=progress>=1?0:.85*Math.min(1,.25+progress*3);
  if(alpha<=0)continue;
  g.lineStyle(2,0xd8e8a5,alpha).lineBetween(xx-12,yy-offset-23,xx,yy-offset);
  g.fillStyle(0xf4efc7,alpha).fillTriangle(xx,yy-offset+4,xx-6,yy-offset-5,xx+2,yy-offset-7);
 }
}
// A branching bolt is actually connected to its target (or prior target for chain
// lightning), not an unrelated square thunderbolt image on the floor.
export function lightningMotion(g:G,f:any){
 const p=effectProgress(f),alpha=clamp(1-p)*.9;if(alpha<.02)return;
 const chain=Number.isFinite(f.fromX)&&!Number.isFinite(f.toX),x0=chain?f.fromX:f.x-9,y0=chain?f.fromY-18:f.y-85;
 const x1=f.x,y1=f.y-8,dx=x1-x0,dy=y1-y0,length=Math.hypot(dx,dy)||1,px=-dy/length,py=dx/length,step=reduced()?3:Math.floor(p*8);
 const points=[];for(let i=0;i<=5;i++){const factor=i/5,offset=i===0||i===5?0:Math.sin(i*5.1+step*.9)*Math.min(13,length*.12);points.push({x:x0+dx*factor+px*offset,y:y0+dy*factor+py*offset})}
 for(const [width,color,opacity] of [[11,0x9984e5,.32],[5,0xc8b3f4,.88],[2,0xfbf0ff,.98]]){
  g.lineStyle(width,color,alpha*opacity).beginPath().moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++)g.lineTo(points[i].x,points[i].y);g.strokePath();
 }
 for(let j=1;j<4;j++){const a=points[j],sign=j%2?1:-1,ex=a.x+px*sign*(12+7*j),ey=a.y+py*sign*(12+7*j);g.lineStyle(1.7,0xdac9ff,alpha*.72).beginPath().moveTo(a.x,a.y).lineTo((a.x+ex)*.5+dx*.04,(a.y+ey)*.5+dy*.04).lineTo(ex,ey).strokePath();}
 g.fillStyle(0xd2b4ff,alpha*.23).fillCircle(x1,y1,8+12*p);
 g.lineStyle(1.8,0xf3ddff,alpha*.78).strokeCircle(x1,y1,5+18*p);
}
export function animatedImpact(g:G,f:any,cheap:boolean){
 if(['healBloom','bloomField','bloomBurst','vineBolt','vineImpact'].includes(f.kind)){
  const p=effectProgress(f),a=1-p,r=f.radius||28,c=f.kind==='bloomBurst'?0xf3c1d5:0xb5e79d;
  g.fillStyle(c,a*.08).fillCircle(f.x,f.y,r*.9);g.lineStyle(2.2,c,a*.85).strokeCircle(f.x,f.y,r*(.35+.65*p));
  for(let j=0;j<(cheap?4:7);j++){const t=j*2.39996+p*.9,rr=r*(.2+.64*p),x=f.x+Math.cos(t)*rr,y=f.y+Math.sin(t)*rr-8*p;g.fillStyle(0xf5d0ca,a*.72).fillEllipse(x,y,7,4);g.fillStyle(0xffedbc,a*.9).fillCircle(x,y,1.4);}
  return true;
 }
 if(f.kind==='lightning'){lightningMotion(g,f);return true}
 if(f.kind==='foxOrbit'){const p=effectProgress(f),r=f.radius||35;g.lineStyle(2,0xf3be94,(1-p)*.72).strokeCircle(f.x,f.y,r*(.28+.55*p));return true;}
 if(f.kind==='guard'){
  const p=effectProgress(f),r=f.radius||30;g.fillStyle(0xb2e1e8,(1-p)*.09).fillCircle(f.x,f.y-12,r*.8);
  g.lineStyle(2.5,0xd7f6f1,(1-p)*.8).strokeCircle(f.x,f.y-12,r*(.4+.7*p));return true;
 }
 if(f.kind==='enemy'&&!f.text&&/荊棘刺擊|枯萎毒花|腐化藤環|枯花連爆|枯根侵蝕/.test(f.pattern||'')){
  const p=effectProgress(f),a=1-p,r=f.radius||40,c=/毒花|連爆/.test(f.pattern)?0xd2a5ca:0xc5d79a,n=cheap?5:8;
  if(f.inner){g.lineStyle(r-f.inner,0x63553a,a*.22).strokeCircle(f.x,f.y,(r+f.inner)*.5);g.lineStyle(2.5,c,a*.9).strokeCircle(f.x,f.y,r).strokeCircle(f.x,f.y,f.inner);}
  else{g.fillStyle(0x65583a,a*.18).fillCircle(f.x,f.y,r);g.lineStyle(2.2,c,a*.86).strokeCircle(f.x,f.y,r*(.5+.5*p));}
  for(let j=0;j<n;j++){const t=j*tau/n,rr=f.inner?(r+f.inner)*.5:r*(.3+.62*p),x=f.x+Math.cos(t)*rr,y=f.y+Math.sin(t)*rr,h=(12+9*Math.sin(j))*a;
   g.fillStyle(c,a*.75).fillTriangle(x-4,y+3,x+5,y+3,x+Math.cos(t)*8,y-h);if(/毒花|連爆/.test(f.pattern)){g.fillStyle(0xc68fac,a*.68).fillCircle(x,y-h*.4,5+4*p);g.fillStyle(0xf1d4ab,a*.7).fillCircle(x,y-h*.4,2);}
  }
  return true;
 }
 if(f.kind==='enemy'&&!f.text&&!f.inner&&(f.pattern==='彈跳撞擊'||f.monster==='slime')){
  const p=effectProgress(f),r=f.radius||35,a=1-p;g.lineStyle(3,0xc6b38a,a*.8).strokeCircle(f.x,f.y,r*(.35+.65*p));
  for(let j=0;j<(cheap?4:7);j++){const a0=j*2.4,xx=f.x+Math.cos(a0)*r*p,yy=f.y+Math.sin(a0)*r*p;g.fillStyle(0xcaaf84,a*.48).fillCircle(xx,yy-6*p,2+3*a);}return true;
 }
 if(f.kind==='enemy'&&!f.text&&!f.inner&&Number.isFinite(f.fromX)&&Math.hypot(f.x-f.fromX,f.y-f.fromY)>70&&/龍息|狐火|幻火|餘燼|鏡光|幽鎖/.test(f.pattern||'')){
  const p=effectProgress(f),a=(1-p)*.65,c=/鎖|鏡/.test(f.pattern)?0xccb2ee:0xffad79,dx=f.x-f.fromX,dy=f.y-f.fromY;
  g.lineStyle(5,c,a*.24).lineBetween(f.fromX,f.fromY-18,f.x,f.y);
  g.lineStyle(2.4,c,a).lineBetween(f.fromX+dx*p*.42,f.fromY-18+dy*p*.42,f.x,f.y);
 }
 if(f.kind==='moonField'){
  const p=effectProgress(f),r=f.radius||30;g.lineStyle(2,0xe4c7ff,(1-p)*.72).strokeCircle(f.x,f.y,r*(.25+.75*p));return true;
 }
 if(f.kind==='rain'){
  const p=effectProgress(f),r=f.radius||30;for(let i=0;i<(cheap?4:7);i++){const a=i*2.4,rr=r*Math.sqrt((i+.5)/(cheap?4:7))*.9,xx=f.x+Math.cos(a)*rr,yy=f.y+Math.sin(a)*rr;g.lineStyle(1.4,0xe7edb5,(1-p)*.65).strokeCircle(xx,yy,2+10*p);}return true;
 }
 return false;
}

export function enemyPreparation(g:G,e:any,t:number){
 const q=e.telegraph;if(!q||q.remaining<=0)return;
 const p=clamp(1-q.remaining/Math.max(.1,q.total||1)),angle=Number.isFinite(q.angle)?q.angle:Math.atan2(q.y-e.y,q.x-e.x),boss=e.kind==='boss';
 const melee=['wolf','slime','sentry','lava_lizard','haunted','shadowbat','locksentinel','frost_wolf','star_knight','thornling','poisoncap','amber_beetle','root_wolf','rose_knight'].includes(e.kind);
 const dragon=/黑薔薇|花龍/.test(q.pattern||'')&&boss;
 const x=e.x+Math.cos(angle)*(dragon?42:boss?24:14),y=e.y-(dragon?88:boss?40:24)+Math.sin(angle)*10;
 const color=dragon?0xf7abd6:/冰|霜/.test(q.pattern)?0xc4e6ff:/毒|孢/.test(q.pattern)?0xc0e2a0:/藤|花|刺|根/.test(q.pattern)?0xbcd993:/月|幻|鏡|鎖/.test(q.pattern)?0xd0b7ed:0xffb18c;
 const a=.25+p*.58;
 if(melee){
  g.lineStyle(2,color,a).beginPath().arc(x,y,6+9*p,angle-.85,angle+.85).strokePath();
 }else{
  const r=4+(dragon?22:boss?11:6)*p,phase=reduced()?0:t*.005;g.fillStyle(color,.16+p*.14).fillCircle(x,y,r*1.75);g.fillStyle(color,a).fillCircle(x,y,r*.57);
  for(let i=0;i<2;i++){const a=phase+i*Math.PI;g.lineStyle(1.7,color,.60*p).beginPath().arc(x,y,r*1.3,a,a+.9).strokePath();}
 }
}
export function projectileTrail(g:G,q:any,t:number){
 if(q.type==='rain'||!Number.isFinite(q.dx)||!Number.isFinite(q.dy))return;
 const dx=q.dx,dy=q.dy,len=q.type==='arrow'?24:q.type==='moonBlade'?29:20,x=q.x,y=q.y-14;
 const color=q.type==='vineBolt'||q.type==='vine'?0xaee49b:q.type==='fire'?0xffad68:q.type==='foxfire'?0xf4b7a2:q.type==='moonBlade'?0xdad1ff:q.type==='arrow'?0xf0db9e:0xc4ccfa;
 const pulse=reduced()?1:.82+.18*Math.sin(t*.015);
 g.lineStyle(q.type==='arrow'?1.5:3,color,.36*pulse).lineBetween(x-dx*len,y-dy*len,x-dx*4,y-dy*4);
 g.lineStyle(1,color,.70*pulse).lineBetween(x-dx*len*.6,y-dy*len*.6,x,y);
}
