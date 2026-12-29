import type Phaser from 'phaser';
type G=Phaser.GameObjects.Graphics;
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
export const chargeMotionReduced=()=>reduced.matches;
type Visual=ReturnType<typeof import('./basic-charge-visual.mjs').basicChargeVisual>;
type Active=NonNullable<Visual>;
const diamond=(g:G,x:number,y:number,r:number,c:number,a:number,filled:boolean)=>{
 g.beginPath().moveTo(x,y-r).lineTo(x+r*.8,y).lineTo(x,y+r).lineTo(x-r*.8,y).closePath();
 if(filled)g.fillStyle(c,a).fillPath();else g.lineStyle(1.6,c,a).strokePath();
};
// Floor uses brush strokes tucked under feet, deliberately NOT an attack range.
export function basicChargeFloor(g:G,v:Active){
 const x=v.x,y=v.y+7,w=v.haloWidth,h=v.haloHeight;
 g.fillStyle(v.color,.11+v.energy*.1).fillEllipse(x,y,w,h);
 // Interrupted ink-like arcs instead of an opaque disc or red danger telegraph.
 for(const side of [-1,1]){
  g.lineStyle(5,v.color,.24+v.energy*.15).lineBetween(x+side*w*.15,y+h*.39,x+side*w*.45,y+h*.08);
  g.lineStyle(2.5,v.core,.82).lineBetween(x+side*w*.17,y+h*.35,x+side*w*.43,y+h*.08);
 }
 if(v.pulse>.01){
  const k=1-v.pulse;g.lineStyle(2.4,v.core,v.pulse*.82).strokeEllipse(x,y,w+16*k,h+8*k);
 }
}
// Sparse bright foreground marks survive low detail and an exhausted texture
// pool. Keep them at the hand or below the feet, not over the hero's head.
export function basicChargeForeground(g:G,v:Active,painted:boolean){
 const x=v.focusX,y=v.focusY,n=v.focusSize;
 // Each weapon is read differently: a heated sword edge, a drawn arrow,
 // or a breathing lantern orb. The same state drives colour and intensity.
 if(v.kind==='blade'){
  const ax=Math.cos(v.weaponAngle),ay=Math.sin(v.weaponAngle),len=11+v.energy*5;
  g.lineStyle(10,v.color,.25+v.energy*.12).lineBetween(x-ax*len,y-ay*len,x+ax*len,y+ay*len);
  g.lineStyle(4.5,v.color,.92).lineBetween(x-ax*len,y-ay*len,x+ax*len,y+ay*len);
  g.lineStyle(1.8,v.core,.98).lineBetween(x-ax*len,y-ay*len,x+ax*len,y+ay*len);
 }else if(v.kind==='moon'){
  // Two small crescents gather at the hand, with no opaque magic circle.
  const r=9+v.energy*4,a=v.facing;
  g.lineStyle(5,v.color,.38).beginPath().arc(x,y,r,a-.98,a+.98).strokePath();
  g.lineStyle(2.1,v.core,.96).beginPath().arc(x,y,r,a-1.08,a+1.08).strokePath();
  if(v.tier===2)g.lineStyle(2,v.core,.72).beginPath().arc(x-4*v.sign,y+3,r+6,a-1,a+.78).strokePath();
 }else if(v.kind==='feather'){
  const ax=Math.cos(v.weaponAngle),ay=Math.sin(v.weaponAngle),len=12+v.energy*5,tx=x+ax*len,ty=y+ay*len;
  g.lineStyle(7,v.color,.24+v.energy*.13).lineBetween(x-ax*len,y-ay*len,tx,ty);
  g.lineStyle(3,v.core,.94).lineBetween(x-ax*len,y-ay*len,tx,ty);
  g.fillStyle(v.core,.96).fillTriangle(tx+ax*4,ty+ay*4,tx-ax*4-ay*4,ty-ay*4+ax*4,tx-ax*4+ay*4,ty-ay*4-ax*4);
 }else{
  g.fillStyle(v.color,painted?.22:.36).fillCircle(x,y,n*.46);
  g.fillStyle(v.color,.72).fillCircle(x,y,6+v.energy*2);
  g.fillStyle(v.core,.94).fillCircle(x,y,3+v.energy*2);
 }
 for(const p of v.particles){
  if(v.kind==='spirit'){
   diamond(g,p.x,p.y,p.size,v.core,p.alpha,true);
   g.fillStyle(v.color,p.alpha*.30).fillCircle(p.x,p.y,p.size*2);
  }else if(v.kind==='blade'||v.kind==='moon'){
   g.lineStyle(3.4,v.color,p.alpha*.63).lineBetween(p.x+p.dx*10,p.y+p.dy*10,p.x,p.y);
   g.lineStyle(1.6,v.core,p.alpha).lineBetween(p.x+p.dx*6,p.y+p.dy*6,p.x,p.y);
  }else{
   // Short paired feather streaks point toward the actual weapon focus.
   g.lineStyle(2.5,v.core,p.alpha).lineBetween(p.x+p.dx*9,p.y+p.dy*9,p.x,p.y);
   g.lineStyle(1.7,v.color,p.alpha).lineBetween(p.x+p.dx*6-p.dy*4,p.y+p.dy*6+p.dx*4,p.x,p.y);
  }
 }
 if(v.pulse>.01){
  const k=1-v.pulse,r=n*.40+k*13;
  if(v.kind==='spirit')g.lineStyle(2.6,v.core,v.pulse*.94).beginPath().arc(x,y,r,.18,Math.PI*1.79).strokePath();
  else for(let i=0;i<4;i++){const a=v.weaponAngle+Math.PI/4+i*Math.PI/2;g.lineStyle(2.8,v.core,v.pulse*.94).lineBetween(x+Math.cos(a)*r*.45,y+Math.sin(a)*r*.45,x+Math.cos(a)*r,y+Math.sin(a)*r);}
 }

 // Non-colour-only two stage pips. Empty next pip indicates work in progress;
 // both solid pips remain visible even once the second stage has stayed ready.
 for(let i=0;i<2;i++){
  const px=v.x+(i===0?-7:7),py=v.y+24,lit=v.tier>i,c=i===0?v.first:v.second;
  diamond(g,px,py,5,0x172b29,.94,true);
  if(lit){diamond(g,px,py,4.6,c,.97,true);diamond(g,px,py,1.8,0xfff7e0,.94,true);}
  else diamond(g,px,py,4.2,c,.80,false);
 }
}
