// Chapter 5 boss effects. Each move owns one hand-painted cell; the exact same
// render commands drive the Phaser scene and the engine-review GIF. Damage and
// telegraphs stay in chapter-five-boss/attack-geometry, not in this module.
import {C5_PATTERNS} from './chapter-five-boss.mjs';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2;
const OVERVIEW=[
 ['claw',0xd45e37],['landing',0xcba269],['roar',0xe49147],['wheel',0xe05a38],['afterimage',0xa86c47],
 ['venom',0x85bf63],['spikes',0xb58c54],['tail',0xc2a46a],['vortex',0x916f44],['shedding',0x83aa82],
 ['beam',0xffd772],['pillar',0xffbc54],['seal',0xf4d58c],['shadow',0xb49a99],['eclipse',0xc49baf],
 ['wraith',0xb69cdc],['summon',0xd2b370],['curse',0xb387c8],['coffin',0xe5bd76],['judgement',0x9f87c9],
 ['feather',0xffdb82],['comet',0xffbb55],['crossbeam',0xfff1bd],['scepter',0xe6b461],['sunshield',0xfce5a6],
 ['wings',0xf8d492],['meteor',0xffaa57],['prominence',0xfebc68],['eruption',0xffd48a],['blackSun',0xca9cd6],
];
export const C5_BOSS_FX_KEY='chapter5-boss-ink-v2';
export const C5_BOSS_FX_CELL=192;
export const C5_FX=Object.freeze(Object.fromEntries(Object.values(C5_PATTERNS).flat().map((name,frame)=>[name,{frame,style:OVERVIEW[frame][0],color:OVERVIEW[frame][1]}])));
const polar=(z,r,a)=>[z.x+Math.cos(a)*r,z.y+Math.sin(a)*r];
const wave=(x)=>Math.sin(Math.PI*clamp(x));
function stamp(out,profile,x,y,w,h,alpha,angle=0){
 if(w>0&&h>0&&alpha>.015&&[x,y,w,h,angle,alpha].every(Number.isFinite))
  out.push({frame:profile.frame,x,y,w,h,alpha:clamp(alpha),angle});
}
function rate(z){return clamp(1-z.ttl/(z.visualDuration||.52));}
// The shape is authoritative: circular stamps remain inside circular regions;
// strip art stays inside the lane; sectors are a fan of inscribed brush stamps.
// No texture is placed in the safe center of an annulus or the safe wedge.
export function c5ImpactInk(z,progress=rate(z)){
 const o=z.pattern==='蛻皮毒霧'?{frame:35,style:'poisonCloud',color:0x7eb55b}:C5_FX[z.pattern];if(!o)return [];
 const out=[],u=clamp(progress),alpha=z.active?1:clamp(Math.min(1,(1-u)*2.1)),r=z.radius;
 if(!(r>0))return out;
 const s=(x,y,w,h,a,rot=0)=>stamp(out,o,x,y,w,h,a*alpha,rot);
 const style=o.style,heading=z.angle||0;
 if(z.shape==='strip'){
  const w=2*z.halfWidth;
  if(style==='beam'||style==='crossbeam'||style==='shadow'){
   // Running beam core, with pulses travelling down its own lane.
   const [x,y]=polar(z,r*.5,heading);
   s(x,y,r,w,.95,heading);
   const pulse=style==='crossbeam'?.22:.34;
   for(let i=0;i<3;i++){const f=.14+((u*pulse+i*.29)% .72),p=polar(z,r*f,heading);s(...p,Math.min(r*.25,r*2*Math.min(f,1-f)),w*.76,.68,heading);}
  }else{
   const f=.32+u*.36,[x,y]=polar(z,r*f,heading);s(x,y,Math.min(r*.55,2*r*Math.min(f,1-f)),w,.94,heading);
   const p=polar(z,r*.18,heading);s(...p,r*.28,w*.65,.35,heading);
  }return out;
 }
 if(z.shape==='sector'){
  const h=z.halfAngle;
  // Wide attacks sweep through a fan without entering the neighboring safe area.
  const eclipse=['eclipse','blackSun'].includes(style);
  if(eclipse&&(Math.abs(h-Math.PI/4)<1e-6||style==='blackSun'&&Math.abs(h-5*Math.PI/18)<1e-6)){
   // One eclipsed sun sliced into the three real quarter-circle danger sectors.
   // The fourth sector is transparent and stays completely safe.
   const frame=style==='blackSun'?(Math.abs(h-Math.PI/4)<1e-6?33:34):32,[x,y]=polar(z,r*.5,heading);
   stamp(out,{frame},x,y,r,2*Math.sin(h)*r,alpha*.97,heading);return out;
  }
  if(eclipse){
   // Global eclipse is a threatening continuous field, not tiny copies beyond
   // the map edge. In each actual danger sector, place ink across visible radii.
   const radii=r>400?[r*.12,Math.min(r*.29,315),Math.min(r*.45,460)]:[r*.49,r*.78];
   for(const dist of radii)for(const t of [-.56,0,.56]){
    const a=heading+t*h,rad=Math.min(r-dist,dist*Math.sin(h-Math.abs(a-heading)))*.96;
    s(...polar(z,dist,a),rad*2,rad*2,.88,a+u*.4);
   }
  }else{
   const dist=r*(style==='roar'?.42+.12*u:.53),rad=Math.min(r-dist,dist*Math.sin(h))*.98;
   s(...polar(z,dist,heading),rad*2,rad*2,.99,style==='tail'?heading+Math.PI/2:heading);
   // Thin echoes accent the sweep instead of cloning the full-size cast.
   for(const t of [-.60,.60]){
    const a=heading+t*h,dist=r*.76,rr=Math.min(r-dist,dist*Math.sin(h-Math.abs(a-heading)))*.86;
    s(...polar(z,dist,a),rr*2,rr*2,.43,a);
   }
  }
  return out;
 }
 if(z.inner>0){
  if(style==='prominence'){
   // Two radially remapped versions keep the original central safe band empty.
   const frame=z.inner/r>.62?31:30;
   stamp(out,{frame},z.x,z.y,r*2,r*2,alpha*.98,u*.38);return out;
  }
  const mid=(r+z.inner)/2,half=(r-z.inner)/2,n=clamp(Math.ceil(TAU*mid/(half*2.8)),6,18);
  for(let i=0;i<n;i++){const a=i*TAU/n+u*.45,p=polar(z,mid,a);s(...p,half*1.94,half*1.94,.9,a+Math.PI/2);}
  return out;
 }
 // Individual circular choreography: different motion and painted silhouettes.
 const scale=.55+.35*wave(Math.min(1,u*1.38+.18));
 if(style==='poisonCloud'){
  s(z.x,z.y,r*1.92,r*1.92,.98,u*.5);
  for(let i=0;i<4;i++){const a=i*TAU/4+u;const d=r*(.25+.32*u);s(...polar(z,d,a),r*.6,r*.6,.70,a);}
 }else if(['landing','spikes','meteor'].includes(style)){
  s(z.x,z.y,r*2*scale,r*2*scale,.96,0);
  for(let i=0;i<5;i++){const a=i*TAU/5+u*.23,dist=r*(.45+.25*u);s(...polar(z,dist,a),r*.38,r*.38,.56,a);}
 }else if(['wheel','vortex','prominence','blackSun'].includes(style)){
  s(z.x,z.y,r*1.80,r*1.80,.98,u*(style==='vortex'?2.1:1.1));
  for(let i=0;i<5;i++){const a=i*TAU/5-u*1.0;s(...polar(z,r*.69,a),r*.47,r*.47,.46,a+Math.PI/2);}
 }else if(['pillar','eruption','scepter','judgement'].includes(style)){
  s(z.x,z.y,r*1.63,r*1.89,.98,0);
  for(let i=0;i<4;i++){const a=i*TAU/4+.4;const d=r*(.32+.22*u);s(...polar(z,d,a),r*.51,r*.66,.55,a);}
 }else if(['seal','curse','summon','shedding'].includes(style)){
  s(z.x,z.y,r*1.68,r*1.68,.98,style==='seal'?u*.4:0);
  for(let i=0;i<3;i++){const a=i*TAU/3+u*.65;s(...polar(z,r*.65,a),r*.44,r*.44,.75,a);}
 }else{
  s(z.x,z.y,r*1.83,r*1.83,.95,u*.35);
 }
 return out;
}
export function c5ShotInk(q,time=0){
 const o=C5_FX[q.pattern];if(!o)return [];
 const out=[],a=q.angle||0,r=q.radius;
 // These are projectile silhouettes, not a trail with a damage hitbox.
 const long=['feather','comet','wraith'].includes(o.style),w=r*(long?2.7:2.15),h=r*1.83;
 stamp(out,o,q.x,q.y,w,h,.99,a);
 for(let i=1;i<=2;i++)stamp(out,o,q.x-Math.cos(a)*r*i*1.4,q.y-Math.sin(a)*r*i*1.4,w*(1-i*.22),h*(1-i*.24),.27/i,a);
 return out;
}
export function c5BossActorInk(e,time=0){
 const out=[];
 if(e.c5Shield||e.shield){const o=C5_FX['黃金封棺'];stamp(out,o,e.x,e.y-55,210,210,.92,0);}
 if(e.c5Resist||e.resist){const o=C5_FX['日曜護體'];stamp(out,o,e.x,e.y-33,211,180,.86,0);}
 const q=e.telegraph;
 if(q?.pattern==='日蝕終焉'){
  for(const z of [q,...(q.extra||[])]){const effects=c5ImpactInk({...z,pattern:q.pattern,active:true},0);
   for(const effect of effects)out.push({...effect,alpha:effect.alpha*.28});}
 }
 if(e.c5Decoy&&q?.pattern==='蛻皮毒霧'){
  const t=clamp(1-q.remaining/q.total),o={frame:35};
  stamp(out,o,e.x,e.y,45+95*t,45+95*t,.2+.36*t,time*.45);
 }
 if(q?.pull){const o=C5_FX[q.pattern];if(o)stamp(out,o,q.x,q.y,q.radius*1.82,q.radius*1.82,.34+.24*clamp(1-q.remaining/q.total),time*1.5);}
 if(q?.burrow){const o=C5_FX[q.pattern];if(o)stamp(out,o,q.x,q.y,q.radius*1.4,q.radius*1.4,.5,0);}
 if(q?.pattern==='日曜印記'){const o=C5_FX[q.pattern];stamp(out,o,q.x,q.y,q.radius*1.65,q.radius*1.65,.56,time*.6);}
 if(e.c5Dash?.q?.evade){const o=C5_FX['荒王反獵'],d=e.c5Dash;stamp(out,o,d.from.x,d.from.y,98,85,.58*(1-d.elapsed/d.total),e.facing||0);}
 const t=e.c5Transform??e.transform;
 if(t>0){const o=C5_FX['日蝕終焉'],u=clamp(1-t/1.45);stamp(out,o,e.x,e.y,170+u*100,170+u*100,.84,time*.8);}
 return out;
}
export function c5PoolInk(p,time=0){
 const o=C5_FX[p.pattern==='蝕砂毒潭'?'毒牙噴射':p.pattern==='炎鬃火痕'?'炎鬃旋斬':p.pattern];if(!o)return [];
 const out=[],r=p.radius;
 if(p.inner>0){const h=(r-p.inner)/2,mid=(r+p.inner)/2;for(let i=0;i<12;i++){const a=i*TAU/12+time*.3;stamp(out,o,...polar(p,mid,a),h*1.85,h*1.85,.55,a);}}
 else stamp(out,o,p.x,p.y,r*1.75,r*1.75,.62,time*.1);
 return out;
}
