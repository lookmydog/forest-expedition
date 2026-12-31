// Render-only horizontal map composition. Keep physics, world width and
// coordinates independent from camera tiles. Alternate mirroring produces a
// matching source edge at every join, with one shared texture in memory.
export function visibleWorldTiles(width,viewWidth,centerX,tileWidth=960,padding=64){
 if(![width,viewWidth,centerX,tileWidth,padding].every(Number.isFinite)||width<=0||viewWidth<=0||tileWidth<=0)return [];
 const half=Math.min(width,viewWidth)/2,center=Math.max(half,Math.min(width-half,centerX));
 const left=Math.max(0,center-half-Math.max(0,padding)),right=Math.min(width,center+half+Math.max(0,padding));
 const first=Math.floor(left/tileWidth),last=Math.min(Math.ceil(width/tileWidth)-1,Math.ceil(right/tileWidth)-1);
 return Array.from({length:Math.max(0,last-first+1)},(_,n)=>{const i=first+n,start=i*tileWidth,w=Math.min(tileWidth,width-start);return {index:i,x:start+w/2,width:w,flip:i%2===1};});
}
