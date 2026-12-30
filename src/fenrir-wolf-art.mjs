// Visual poses only. This module never mutates the boss, attack geometry,
// damage, timing, or player state.
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
export const WOLF_BITE_ART_ASPECT=494/960;
export function wolfBiteArtPose(e){
 const origin=e.fenrirBiteAnchor;
 if(!origin)return null;
 const dx=e.x-origin.x,dy=e.y-origin.y,d=Math.hypot(dx,dy);
 if(d<1e-4)return null;
 const alpha=clamp(d/45,0,1);
 // Rigid full-body artwork, with the open jaws anchored on the real target.
 // Rotate around that fixed contact point rather than the image centre.
 const angle=clamp(-Math.atan2(dx,Math.max(32,dy)),-.34,.34);
 const h=550,w=h*WOLF_BITE_ART_ASPECT,jawOffset=h*.36;
 return {x:e.x+Math.sin(angle)*jawOffset,y:e.y-Math.cos(angle)*jawOffset,w,h,angle,alpha};
}
export function wolfHowlArtSegments(z){
 const r=(z.radius+z.inner)/2,w=z.radius-z.inner;
 if(!(r>0&&w>0))return [];
 const count=clamp(Math.ceil(2*Math.PI*r/92),14,80),out=[];
 for(let k=0;k<count;k++){
  const theta=k*Math.PI*2/count,x=z.x+Math.cos(theta)*r,y=z.y+Math.sin(theta)*r;
  // Cull entirely off-arena segments. Overlap the dry-brush ends so the
  // frost crest reads as one continuous moving ring, not isolated stickers.
  if(x<-140||x>1100||y<-140||y>780)continue;
  out.push({x,y,w:2*Math.PI*r/count*1.36,h:w*.98,angle:theta-Math.PI/2});
 }
 return out;
}
export function wolfCollapseArtTiles(f){
 const w=f.halfWidth*2,c=Math.cos(f.angle),s=Math.sin(f.angle);
 // Preserve the painted texture's broad aspect ratio. Tiles are constrained
 // to the authoritative danger lane and never spill into the safe lane.
 const count=Math.max(1,Math.round(f.radius/(w*2.85))),len=f.radius/count;
 return Array.from({length:count},(_,k)=>({x:f.x+c*(k+.5)*len,y:f.y+s*(k+.5)*len,w:len*.998,h:w*.98,angle:f.angle+(k%2?Math.PI:0)}));
}
