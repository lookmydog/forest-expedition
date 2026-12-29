// Authoritative events -> presentation; no combat calculation or extra damage.
const size=(art,x,y,w,h=w,layer='ground',angle=0,opacity=.90,outline=false)=>({art,x,y,width:w,height:h,layer,angle,opacity,outline});
export function foxVisualLayout(f,job){
 if(job!=='fox'||!f)return null;
 const r=Math.max(16,f.radius||40),a=f.facing||0;
 // The old ground paint filled 2.03 × radius. Make just the dense flame
 // core 70% of that diameter; the renderer still uses the real hit contour.
 if(f.kind==='foxfire'&&f.impact)return size('foxFire',f.x,f.y,r*2.03*.70,r*2.03*.70,'ground',0,.78,true);
 if(['foxFoldOut','foxFoldReturn'].includes(f.kind)){const dx=f.toX-f.x,dy=f.toY-f.y;return {...size('foxShadowStreakA',f.x+dx/2,f.y+dy/2-8,Math.max(28,Math.hypot(dx,dy)),33,'ground',Math.atan2(dy,dx),.84),tint:f.kind==='foxFoldOut'?0xd3a2ff:0xffd88b};}
 if(f.kind==='foxFoldArrive')return {...size('foxBindV2A',f.x,f.y,70,62,'ground',0,.85),tint:0xffd078};
 if(f.kind==='foxChargeAppear'||f.kind==='foxChargeFade')return {...size('foxDoubleA',f.x,f.y-6,73,68,'ground',0,.75),tint:f.tier===2?0xffc37a:0xcbb2ff};
 if(f.kind==='foxChargeBurst')return {...size('foxCloneBurstA',f.x,f.y,r*2.04,r*2.04,'ground',0,.97,true),tint:0xffc37a};
 if(f.kind==='foxClone')return f.impact?size('foxCloneBurstA',f.x,f.y,r*2.04,r*2.04,'ground',0,.97,true):size('foxClone',f.x,f.y-9,64,58,'ground',0,.56);
 if(f.kind==='foxCharm'){
  if(Number.isFinite(f.fromX)&&Number.isFinite(f.fromY))return {...size('hit',f.x,f.y-12,42,36,'impact',0,.86),tint:0xeab1ff};
  return size('foxCharmEyeA',f.x,f.y,r*2.04,r*2.04,'ground',0,.92,true);
 }
 if(f.kind==='foxRelease')return size('foxReleaseRingA',f.x,f.y-20,142,142,'ground',0,.93);
 if(f.kind==='foxBind')return size('foxBindV2A',f.x,f.y,r*2.04,r*2.04,'ground',0,.87,true);
 if(f.kind==='foxSoul'&&!f.miss&&f.target)return size('foxSoulPearlA',f.x,f.y-14,78,78,'impact',0,.96);
 if(f.kind==='foxDouble')return size('foxDoubleA',f.x,f.y-10,65,65,'ground',0,.62);
 if(f.kind==='foxDoubleStrike'&&Number.isFinite(f.fromX)&&Number.isFinite(f.fromY)){
  const dx=f.x-f.fromX,dy=f.y-f.fromY,len=Math.hypot(dx,dy);
  // The engine already applied the hit. A narrow afterimage spans only the
  // real source-to-target path at contact, not an artificial travelling hit.
  return size('foxShadowStreakA',f.fromX+dx/2,f.fromY+dy/2-19,Math.max(28,len/.96),34,'impact',len?Math.atan2(dy,dx):a,.94);
 }
 if(f.kind==='foxDoubleImpact')return size('foxShadowHitA',f.x,f.y-13,64,64,'impact',a,.88);
 return null;
}
export const foxPostCastOutline=f=>f.kind!=='foxTail'&&!(f.kind==='foxCharm'&&Number.isFinite(f.fromX));
export function foxCaption(c,owner,shadow=false){
 const dx=c.x-owner.x,dy=c.y-owner.y,close=Math.hypot(dx,dy)<68;
 // Text belongs below the actor and shifts only when their true positions
 // overlap. The clone's sprite and contact position are never moved.
 const side=dx>=0?1:-1;
 return {x:Math.max(62,Math.min(898,c.x+(close?side*42:0))),y:Math.max(18,Math.min(616,close&&dy<0&&Math.abs(dx)<55?c.y-65:c.y+23+(close?10:0))),font:close?'11px':'12px',text:shadow?'影分身 '+Math.ceil(c.hp/c.maxHp*100)+'% · '+c.ttl.toFixed(1)+'s':(c.chargeTier===2?'爆裂幻影':'誘敵幻影')+' '+c.ttl.toFixed(1)+'s',close};
}

// Six light embers reach the outer hit area, without a second opaque disc.
// Stable angles and bounded displacement prevent visual noise or false reach.
export function foxImpactEmbers(f,progress,cheap=false,reduced=false){
 if(f?.kind!=='foxfire'||!f.impact||!(f.radius>0))return [];
 const p=Math.max(0,Math.min(1,progress)),r=f.radius,n=cheap||reduced?3:6,seed=(f.x*.037+f.y*.021)%6.283;
 return Array.from({length:n},(_,i)=>{
  const a=seed+i*2*Math.PI/n,dist=r*(reduced?.82:.72+.22*p);
  return {x:f.x+Math.cos(a)*dist,y:f.y+Math.sin(a)*dist,radius:Math.min(2.4,Math.max(1,r*.025)),alpha:.42*(1-p)};
 });
}
