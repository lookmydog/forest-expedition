// World-space overlap fills transparent seams without a colored rectangle.
// The last tile ends exactly at the wall bounds; collision geometry isn't changed.
export function wallTileLayout(w,h){
 const cols=Math.max(1,Math.round(w/95)),rows=Math.max(1,Math.round(h/70));
 const ox=.12,oy=.24,tw=w/(cols-(cols-1)*ox),th=h/(rows-(rows-1)*oy);
 return {cols,rows,tw,th,dx:tw*(1-ox),dy:th*(1-oy)};
}
