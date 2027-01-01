import {C6_FX} from './chapter-six.mjs';
const cap=x=>Math.max(0,Math.min(1,x)),key='chapter6-boss-ink';
const leviathanKey='chapter6-leviathan-vfx';
const leviathanDeepKey='chapter6-leviathan-deep-vfx';
const polar=(z,r,a)=>[z.x+r*Math.cos(a),z.y+r*Math.sin(a)];
export function c6ImpactInk(z,t=cap(1-z.ttl/(z.visualDuration||.52))){
 const v=C6_FX[z.pattern];if(!v||!(z.radius>0))return [];
 const r=z.radius,head=z.angle||0,u=cap(t),a=z.active?1:cap((1-u)*2),out=[];
 const stamp=(x,y,w,h,angle=0,alpha=1,frame=v.frame)=>{if(w>0&&h>0&&a>0)out.push({key,frame,x,y,w,h,angle,alpha:alpha*a});};
 if(z.shape==='strip'){
  // Tiles follow the exact axis; long, broad sweep art fills the lane
  // rather than rotating a single vertically stretched brush image.
  const w=2*z.halfWidth,wide=w>120,dir=z.visualDirection===-1?-1:1,heading=head+(dir<0?Math.PI:0);
  // Actual claws extend along both marked lanes, not repeated wave tiles.
  if(z.pattern==='雙鉗夾擊'){
   const reach=r*(.90+.095*Math.sin(Math.PI*cap(u*1.5))),f=reach/(2*r);
   stamp(...polar(z,r*f,head),reach*.99,w*.98,head,.98);return out;
  }
  // The rotating tide is a two broad adjoining sweeping water crests, not three
  // tiny copies of a circular glyph. It follows the actual moving lane.
  if(z.pattern==='潮汐法輪'){
   for(const f of [.25,.75])stamp(...polar(z,r*f,head),r*.495,w*.985,heading,.99);return out;
  }
  // One continuous crest per authoritative strip. The horizontal art breaks
  // toward local +Y; turn each crest toward the arena centre. Animate the
  // surge within the strip instead of tiling or rotating whirlpools.
  if(z.pattern==='深淵祭儀'){
   const [cx,cy]=polar(z,r*.5,head),nx=-Math.sin(head),ny=Math.cos(head);
   const inward=(480-cx)*nx+(320-cy)*ny>=0?1:-1;
   const advance=cap(u*2.3),height=w*(.58+.40*advance),shift=inward*(advance-.5)*(w-height);
   out.push({key:'chapter6-ritual-wave',frame:Math.min(5,Math.floor(u*6)),x:cx+nx*shift,y:cy+ny*shift,w:r*.99,h:height,angle:head+(inward<0?Math.PI:0),alpha:a});
   return out;
  }
  // Two continuous currents, one per real lane, with flow along the
  // push direction. The crest runs across the lane in one uninterrupted image.
  if(z.pattern==='潮流逆轉'){
   const reach=r*(.82+.17*cap(u*2)),at=reach/(2*r)+(1-reach/r)*u,f=dir>0?at:1-at;
   const [cx,cy]=polar(z,r*f,head);out.push({key:leviathanKey,frame:5,x:cx,y:cy,w:reach,h:w*.98,angle:heading,alpha:a});return out;
  }
  // One huge wave on each half; its white crest faces the actual safe gap.
  if(z.pattern==='海域裁決'){
   const [cx,cy]=polar(z,r*.5,head),nx=-Math.sin(head),ny=Math.cos(head);
   const inward=(480-cx)*nx+(320-cy)*ny>=0?1:-1,advance=cap(u*2.3),height=w*(.76+.22*advance),shift=inward*(advance-.5)*(w-height);
   out.push({key:leviathanKey,frame:3,x:cx+nx*shift,y:cy+ny*shift,w:r*.99,h:height,angle:head+(inward>0?Math.PI:0),alpha:a});return out;
  }
  // Dragon form: each real rotating arm is one uninterrupted electrified
  // seawater ribbon. Its tip and width match the moving danger lane.
  if(z.pattern==='雷海環流'){
   const [cx,cy]=polar(z,r*.5,head),pulse=.90+.08*Math.sin(u*30);
   out.push({key:leviathanDeepKey,frame:0,x:cx,y:cy,w:r*.99,h:w*.98,angle:head,alpha:a*pulse});return out;
  }
  // One wall of water per actual danger strip. Resize within the strip;
  // crest faces into the safe corridor, not past it.
  if(z.pattern==='海嘯'||z.pattern==='終末沉潮'){
   const [cx,cy]=polar(z,r*.5,head),nx=-Math.sin(head),ny=Math.cos(head);
   const inward=(480-cx)*nx+(320-cy)*ny>=0?1:-1;
   const advance=cap(u*3),height=w*(.84+.145*advance);
   const shift=inward*(advance-.5)*(w-height);
   out.push({key:leviathanDeepKey,frame:z.pattern==='海嘯'?1:3,x:cx+nx*shift,y:cy+ny*shift,w:r*.99,h:height,angle:head+(inward>0?Math.PI:0),alpha:a});return out;
  }
  // Lightning storm uses only two large branches per band, with the
  // original full-map danger zones and center escape corridor untouched.
  if(z.pattern==='深海雷暴'){
   const parts=Math.max(1,Math.min(2,Math.ceil(r/300)));
   for(let i=0;i<parts;i++)stamp(...polar(z,r*(i+.5)/parts,head),r/parts*.96,Math.min(w*.98,r/parts*.96),head,.92);
   return out;
  }
  const parts=Math.max(1,Math.min(8,Math.ceil(r/(wide?145:170)))),rows=wide?Math.max(1,Math.min(4,Math.ceil(w/145))):1;
  for(let i=0;i<parts;i++){
   const f=(i+.5)/parts,phase=(dir>0?f:1-f),pulse=.72+.25*Math.sin(Math.PI*cap(1-Math.abs(phase-u)*1.6));
   const [cx,cy]=polar(z,r*f,head);for(let j=0;j<rows;j++){const side=(j+.5)/rows*w-w/2;stamp(cx-Math.sin(head)*side,cy+Math.cos(head)*side,r/parts*.985,w/rows*.985,heading,pulse);}
  }
  if(!wide&&[2,9,15,22,26].includes(v.style)){
   const f=.16+.68*u,p=dir>0?f:1-f;
   stamp(...polar(z,r*p,head),Math.min(r*.27,r*2*Math.min(p,1-p))*.96,w*.68,heading,.96);
  }
 }else if(z.shape==='sector'){
  // Fit the entire rotated square inside each real fan. Sample along the
  // radial sweep, keeping the safe side and neighboring lanes clear.
  for(const frac of [.44,.76])for(const off of [-.57,0,.57]){
   const angle=head+off*z.halfAngle,dist=r*frac,rr=Math.min(r-dist,dist*Math.sin(z.halfAngle-Math.abs(angle-head)))*.96;
   const side=Math.SQRT2*rr;
   stamp(...polar(z,dist,angle),side,side,angle,.5+.45*(1-Math.abs(off)));
  }
 }else if(z.inner){
  const m=(r+z.inner)/2,w=(r-z.inner)*.68,count=Math.max(6,Math.min(24,Math.ceil(Math.PI*2*m/(w*1.4))));
  for(let i=0;i<count;i++){const angle=i/count*Math.PI*2+u*.35;stamp(...polar(z,m,angle),w,w,angle+Math.PI/2,.9);}
 }else {
  if(z.pattern==='雷霆落海'){
   const side=r*Math.SQRT2*.985;out.push({key:leviathanKey,frame:4,x:z.x,y:z.y,w:side,h:side,angle:0,alpha:a});
   // Lightning is elevated air art: ground strike remains the radius-83 circle.
   out.push({key:leviathanKey,frame:1,x:z.x,y:z.y-r*.90,w:r*1.65,h:r*2.75,angle:0,alpha:a,elevated:true,groundX:z.x,groundY:z.y});return out;
  }
  if(z.pattern==='終末沉潮'){
   // Circular implosion: a single large whirlpool, never tiled. Its
   // transparent circular alpha occupies the disk; outer corners stay clear.
   const side=r*(1.85+.13*Math.sin(Math.PI*u));
   out.push({key:leviathanDeepKey,frame:2,x:z.x,y:z.y,w:side,h:side,angle:-u*1.3,alpha:a,disk:true});return out;
  }
  if(z.pattern==='潮痕印記'){
   const side=r*Math.SQRT2*.985;stamp(z.x,z.y,side,side,u*.85,1);return out;
  }
  const side=r*Math.SQRT2*(.76+.20*Math.sin(Math.PI*cap(u)));
  stamp(z.x,z.y,side,side,[8,15,27].includes(v.style)?u*1.7:0,.98);
  if(r>125)for(let i=0;i<5;i++){const angle=i*Math.PI*2/5+u*.5,dist=r*.65;stamp(...polar(z,dist,angle),r*.44,r*.44,angle,.58);}
 }
 return out;
}
export function c6ShotInk(q,time=0){const v=C6_FX[q.pattern];if(!v)return [];const a=q.angle||0,r=q.radius;
 if(q.pattern==='海皇五叉')return [{key:leviathanKey,frame:0,x:q.x,y:q.y,w:r*3.5,h:r*1.9,alpha:1,angle:a}];
 if(q.pattern==='雷珠追獵')return [{key,frame:v.frame,x:q.x,y:q.y,w:2*r,h:2*r,alpha:1,angle:a+time*2.5}];
 return [{key,frame:v.frame,x:q.x,y:q.y,w:r*2.35,h:r*1.8,alpha:.98,angle:a},{key,frame:v.frame,x:q.x-Math.cos(a)*r*1.6,y:q.y-Math.sin(a)*r*1.6,w:r*1.8,h:r*1.4,alpha:.35,angle:a}];}
export function c6PoolInk(p,time=0){
 if(p.pattern==='雷霆落海'){const d=p.radius*Math.SQRT2*.985;return [{key:leviathanKey,frame:4,x:p.x,y:p.y,w:d,h:d,angle:time*.35,alpha:.79+.19*Math.sin(time*10)}];}
 if(p.pattern==='潮痕印記')return c6ImpactInk({...p,active:true},(time*.36)%1).map(s=>({...s,alpha:.94}));
 if(p.pattern==='導電水窪'){
  const r=p.radius,frame=C6_FX[p.pattern].frame,glow=.88+.12*Math.sin(time*6);
  return [{key,frame,x:p.x,y:p.y,w:r*1.84,h:r*.76,angle:0,alpha:glow},
   ...[-1,1].map(sign=>({key,frame,x:p.x,y:p.y+sign*r*.42,w:r*1.28,h:r*.55,angle:0,alpha:.76}))];
 }
 return c6ImpactInk({...p,active:true},.2+.15*Math.sin(time*1.8)).map(x=>({...x,alpha:.52*x.alpha}));}
export function c6ActorInk(e,time=0){const p=e.c5Shield?.pattern,q=e.telegraph,out=[];
 if(p&&C6_FX[p]){
  if(p==='潮甲防禦'){const pulse=1+.035*Math.sin(time*5);out.push({key,frame:C6_FX[p].frame,x:e.x,y:e.y-26,w:246*pulse,h:206*pulse,angle:time*.10,alpha:1});}
  else if(p==='深海護壁'){const pulse=1+.035*Math.sin(time*5);out.push({key:leviathanKey,frame:2,x:e.x,y:e.y-65,w:252*pulse,h:236*pulse,angle:time*.12,alpha:1});}
  else out.push({key,frame:C6_FX[p].frame,x:e.x,y:e.y-6,w:181,h:135,angle:0,alpha:.58});
 }
 if(q?.pull||q?.push)for(const z of [q,...(q.extra||[])])out.push(...c6ImpactInk({...z,pattern:q.pattern,active:true,visualDirection:q.push},.2+Math.sin(time*1.7)*.15).map(t=>({...t,alpha:.36*t.alpha})));
 if(e.c5Transform>0)out.push({key,frame:C6_FX['終末沉潮'].frame,x:e.x,y:e.y,w:230,h:200,angle:time*.22,alpha:.62});
 return out;
}
