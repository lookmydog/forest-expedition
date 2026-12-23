// Move stone toward a distinct, brighter mineral palette while retaining painted
// light, cracks, vegetation and the source's exact transparency.
const palette={
 forest:[211,194,155],marsh:[197,183,150],ruins:[237,207,159],temple:[238,194,160],
 shrine:[205,220,213],volcano:[201,213,214],castle:[224,204,166],moonprison:[217,211,187],
 frost:[238,210,166],astral:[225,207,169],bloom:[223,199,176],toxin:[197,218,187],
 pollen:[204,220,226],roots:[225,197,157],rose:[215,216,200]
};
const byte=n=>Math.max(0,Math.min(255,Math.round(n)));
export function enhanceWallPixels(data,stage){
 const tone=palette[stage]||palette.forest;
 for(let i=0;i<data.length;i+=4){
  if(!data[i+3])continue;
  const r=data[i],g=data[i+1],b=data[i+2],l=.2126*r+.7152*g+.0722*b;
  // Keep shadows and surface relief; lift the broad stone midtones above floors.
  const lum=35+1.16*l,grade=Math.max(.38,Math.min(1.18,lum/185));
  for(let c=0;c<3;c++)data[i+c]=byte((data[i+c]*.60+tone[c]*grade*.40)*1.13+8);
 }
 return data;
}
export function wallEdgeColor(stage){const p=palette[stage]||palette.forest;return (p[0]<<16)|(p[1]<<8)|p[2];}
const eps=1e-5;
function subtract(ranges,a,b){
 if(!(b>a))return ranges;
 return ranges.flatMap(([l,r])=>b<=l||a>=r?[[l,r]]:[[l,Math.min(a,r)],[Math.max(b,l),r]].filter(([x,y])=>y-x>eps));
}
// Draw only exposed footprint edges. Shared boundaries inside a continuous
// obstacle are not marked, and secret walls never reveal their presence.
export function visibleWallEdges(walls){
 const solid=walls.filter(w=>!w.secret),out=[];
 for(const w of solid){
  const sides=[['h',w.y,w.x,w.x+w.w,-1],['h',w.y+w.h,w.x,w.x+w.w,1],['v',w.x,w.y,w.y+w.h,-1],['v',w.x+w.w,w.y,w.y+w.h,1]];
  for(const [axis,fixed,lo,hi,dir] of sides){
   let spans=[[lo,hi]];
   for(const other of solid){
    if(other===w)continue;
    const min=axis==='h'?other.y:other.x,max=min+(axis==='h'?other.h:other.w);
    if((dir<0?min<fixed-eps&&max>=fixed-eps:min<=fixed+eps&&max>fixed+eps)){
     const a=axis==='h'?other.x:other.y,b=a+(axis==='h'?other.w:other.h);spans=subtract(spans,a,b);
    }
   }
   for(const [a,b] of spans)out.push(axis==='h'?[a,fixed,b,fixed]:[fixed,a,fixed,b]);
  }
 }
 return out;
}
// Include exact geometry to catch LAN wave changes and any removed obstruction;
// a static texture is rebuilt only when geometry changes, never when actors move.
export function roomVisualKey(state){
 const room=state.room;
 return [state.stage,state.serial,state.wave,state.rooms?.length||0,room?.type||'',room?.variant||0,(state.walls||[]).filter(w=>!w.secret).map(w=>[w.x,w.y,w.w,w.h].join(',')).join(';')].join(':');
}
