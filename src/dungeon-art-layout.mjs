// Visual layouts share the authoritative trap coordinates and shape sizes.
// No collision, damage area, phase timing, or interaction radius is changed.
export const TRAP_ART_CELL=144;
export const sealGateTexture=gate=>gate?.sealGate||gate?.locked?(gate.locked?'seal-gate-locked':'seal-gate-open'):null;
export const trapPhaseIndex=tr=>tr.active?2:tr.warning?1:0;
export function trapArtLayout(tr){
 const phase=trapPhaseIndex(tr);
 if(tr.kind==='beam'){
  const horizontal=tr.w>=tr.h,w=horizontal?tr.w:tr.h,h=horizontal?tr.h:tr.w;
  const ends=horizontal?[[tr.x-tr.w/2,tr.y],[tr.x+tr.w/2,tr.y]]:[[tr.x,tr.y-tr.h/2],[tr.x,tr.y+tr.h/2]];
  return [
   ...(tr.active?[{texture:'trap-beam',x:tr.x,y:tr.y,w,h,angle:horizontal?0:90,alpha:1}]:[]),
   ...ends.map(([x,y])=>({texture:'trap-props',frame:6+phase,x,y,w:38,h:38,angle:0,alpha:1}))
  ];
 }
 if(tr.kind!=='spikes'&&tr.kind!=='ring')return [];
 const diameter=tr.radius*2;
 return [{texture:'trap-props',frame:(tr.kind==='spikes'?0:3)+phase,x:tr.x,y:tr.y,w:diameter,h:diameter,angle:0,alpha:tr.active?1:tr.warning?.96:.69}];
}
export const sealArtLayout=seal=>({texture:'trap-props',frame:seal.lit?11:9,x:seal.x,y:seal.y,w:60,h:60,angle:0,alpha:1});
