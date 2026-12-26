import Phaser from 'phaser';
import {TRAP_ART_CELL,trapArtLayout,sealArtLayout} from './dungeon-art-layout.mjs';
import {wallArt} from './art';
import {wallTileLayout} from './wall-tiles.mjs';
import {enhanceWallPixels,visibleWallEdges,wallEdgeColor} from './wall-readability.mjs';
const stages=['forest','marsh','ruins','temple','shrine','volcano','castle','moonprison'];
const key='room-props-v1',cell=160;
let wallTextureSerial=0;
export function loadRoomArt(scene:Phaser.Scene){scene.load.spritesheet(key,'/art/battle/room-props-v1.webp',{frameWidth:cell,frameHeight:cell});scene.load.spritesheet('trap-props','/art/battle/trap-props.webp',{frameWidth:TRAP_ART_CELL,frameHeight:TRAP_ART_CELL});scene.load.image('trap-beam','/art/battle/trap-beam.webp');}
const propPositions=[[{x:140,y:300},{x:820,y:300}],[{x:200,y:180},{x:760,y:440}],[{x:240,y:440},{x:720,y:180}]];
export class RoomArt{
 private items:Phaser.GameObjects.Image[]=[];
 private wallTextures:string[]=[];
 private outline?:Phaser.GameObjects.Graphics;
 constructor(private scene:Phaser.Scene){}
 clear(){this.outline?.clear();for(const i of this.items)i.destroy();this.items=[];for(const k of this.wallTextures)this.scene.textures.remove(k);this.wallTextures=[]}
 render(g:Phaser.GameObjects.Graphics,stage:string,room:any,walls:any[]){
  this.clear();const index=Math.max(0,stages.indexOf(stage==='frost'?'ruins':stage==='astral'?'temple':['bloom','roots'].includes(stage)?'forest':stage==='toxin'?'marsh':stage==='pollen'?'ruins':stage==='rose'?'shrine':stage)),loaded=this.scene.textures.exists(key),tint=stage==='frost'?0xc4eaff:stage==='astral'?0xd5c5ad:stage==='bloom'?0xd2cab3:stage==='toxin'?0xc1b0d9:stage==='pollen'?0xe6cd97:stage==='roots'?0xaec89c:stage==='rose'?0xd6a2bb:0xffffff;
  // Recolor the source tile once per stage; alpha is preserved exactly. The
  // original decorative props stay subdued, so the collision footprint stands out.
  const contrastKey='wall-contrast-'+stage;
  if(walls.length&&loaded&&!this.scene.textures.exists(contrastKey)){
   const f=this.scene.textures.getFrame(key,index),tex=this.scene.textures.createCanvas(contrastKey,cell,cell);
   if(f&&tex){const c=tex.getContext();c.drawImage(f.source.image as CanvasImageSource,f.cutX,f.cutY,f.cutWidth,f.cutHeight,0,0,cell,cell);const data=c.getImageData(0,0,cell,cell);enhanceWallPixels(data.data,stage);c.putImageData(data,0,0);tex.refresh();}
   else if(tex)this.scene.textures.remove(contrastKey);
  }
  const wallKey=this.scene.textures.exists(contrastKey)?contrastKey:key,wallFrame=wallKey===key?index:undefined;
  for(const w of walls){
   if(w.secret)continue;
   if(!loaded){wallArt(g,w,stage);continue;}
   // The atlas already contains the hand-painted stone/shading with RGBA edges.
   // Do not paint a rectangular backing or enlarged dark shadow: transparent
   // pixels (especially between repeated wall tiles) must reveal the real floor.
   // Bake overlapping painted tiles only when entering a room, in one image
   // per collision rectangle. This covers interior seams while retaining the
   // art's irregular transparent exterior, with no extra per-frame sprites.
   const {cols,rows,tw,th,dx,dy}=wallTileLayout(w.w,w.h);
   if(cols===1&&rows===1){const img=this.scene.add.image(w.x,w.y,wallKey,wallFrame).setOrigin(0,0).setDisplaySize(w.w,w.h).setDepth(-.4);this.items.push(img);continue;}
   const f=this.scene.textures.getFrame(wallKey,wallFrame),name='painted-wall-'+(++wallTextureSerial);
   const texture=this.scene.textures.createCanvas(name,Math.ceil(w.w),Math.ceil(w.h));
   if(!f||!texture){wallArt(g,w,stage);if(texture)this.scene.textures.remove(name);continue;}
   const ctx=texture.getContext();ctx.clearRect(0,0,texture.width,texture.height);
   // Draw from bottom to top so the front face in the upper row obscures
   // the next row's top edge; horizontally overlap the carved pillars.
   for(let row=rows-1;row>=0;row--)for(let col=0;col<cols;col++)ctx.drawImage(f.source.image as CanvasImageSource,f.cutX,f.cutY,f.cutWidth,f.cutHeight,col*dx,row*dy,tw,th);
   texture.refresh();this.wallTextures.push(name);
   const img=this.scene.add.image(w.x,w.y,name).setOrigin(0,0).setDisplaySize(w.w,w.h).setDepth(-.4);this.items.push(img);
  }
  // A thin inlaid contact line marks exactly the non-walkable footprint.
  // No rectangular backing, no opaque black frame and no outline at hidden seams.
  const lines=this.outline??(this.outline=this.scene.add.graphics().setDepth(-.28));
  lines.clear();lines.lineStyle(2.4,wallEdgeColor(stage),.82);
  for(const [x1,y1,x2,y2] of visibleWallEdges(walls))lines.lineBetween(x1,y1,x2,y2);
  if(walls.length&&room&&room.type!=='corridor'&&!room.openArena)for(const p of propPositions[(room.variant||0)%3]){
   if(loaded){const img=this.scene.add.image(p.x,p.y-8,key,index+8).setDisplaySize(43,43).setDepth(-.3).setTint(tint).setAlpha(.78);this.items.push(img)}
   else {g.fillStyle(0x26332e,.85).fillEllipse(p.x,p.y+4,34,16);g.fillStyle(0x9b926b,.8).fillCircle(p.x,p.y-15,6)}
  }
 }
}
// One reusable pool independent of combat particles. Trap art lies below the
// exact warning outlines and character sprites; all geometry stays readable.
export class MechanismArt{
 private pool:Phaser.GameObjects.Image[]=[];private used=0;
 constructor(private scene:Phaser.Scene){}
 props(){return this.pool.slice(0,this.used).filter(s=>s.texture.key==='trap-props'&&[9,11].includes(Number(s.frame.name)));}
 begin(){this.used=0}
 end(){for(let i=this.used;i<this.pool.length;i++)this.pool[i].setVisible(false);}
 private draw(parts:any[]){
  if(!parts.length||parts.some(p=>!this.scene.textures.exists(p.texture)))return false;
  for(const p of parts){
   let s=this.pool[this.used++];if(!s){s=this.scene.add.image(0,0,p.texture,p.frame).setDepth(.8);this.pool.push(s);}
   s.setTexture(p.texture,p.frame).setPosition(p.x,p.y).setDisplaySize(p.w,p.h).setAngle(p.angle).setAlpha(p.alpha).setVisible(true);
  }
  return true;
 }
 trap(tr:any){return this.draw(trapArtLayout(tr))}
 seal(seal:any){return this.draw([sealArtLayout(seal)])}
}
export function drawMechanism(g:Phaser.GameObjects.Graphics,tr:any,t:number,paint:any,art?:MechanismArt){
 const painted=art?.trap(tr)===true;
 const color=tr.active?0xff765f:tr.warning?0xffc078:0x9c8cb9;
 if(tr.kind==='beam'){
  if(tr.warning||tr.active){
   const x=tr.x-tr.w/2,y=tr.y-tr.h/2,a=tr.active?(painted?.17:.42):.13+tr.progress*.16;
   g.fillStyle(color,a).fillRect(x,y,tr.w,tr.h);g.lineStyle(tr.active?3:2,color,.90).strokeRect(x,y,tr.w,tr.h);
   const horizontal=tr.w>tr.h;g.lineStyle(tr.active?8:2,tr.active?0xffe2c8:color,tr.active?.82:.7);
   if(!painted||tr.warning){if(horizontal)g.lineBetween(x,tr.y,x+tr.w,tr.y);else g.lineBetween(tr.x,y,tr.x,y+tr.h);}
   if(tr.active&&!painted){g.lineStyle(2,0xffffff,.8);if(horizontal)g.lineBetween(x,tr.y,x+tr.w,tr.y);else g.lineBetween(tr.x,y,tr.x,y+tr.h);}
  }
  const horizontal=tr.w>tr.h,ends=horizontal?[[tr.x-tr.w/2,tr.y],[tr.x+tr.w/2,tr.y]]:[[tr.x,tr.y-tr.h/2],[tr.x,tr.y+tr.h/2]];
  if(!painted)for(const [x,y] of ends){g.fillStyle(0x241f36,.7).fillCircle(x,y,11);g.lineStyle(2,color,.9).strokeCircle(x,y,9);g.fillStyle(color,.72).fillCircle(x,y,4);}
  return;
 }
 const r=tr.radius,inner=tr.kind==='ring'?tr.inner:0;
 if(tr.active||tr.warning){
  if(inner){g.lineStyle(r-inner,color,tr.active?.34:.14+tr.progress*.14).strokeCircle(tr.x,tr.y,(r+inner)/2);g.lineStyle(2,color,.9).strokeCircle(tr.x,tr.y,inner)}
  else g.fillStyle(color,tr.active?.3:.1+tr.progress*.16).fillCircle(tr.x,tr.y,r);
  g.lineStyle(tr.active?3:2,color,.92).strokeCircle(tr.x,tr.y,r);
  if(tr.active&&!painted)paint.ground(tr.kind==='ring'?'enemyRing':'enemyHeavy',tr.x,tr.y,r,t,.8);
 }
 if(painted)return;
 // Inactive traps show an engraved rune rather than a large faint danger circle.
 const rr=tr.active||tr.warning?r-6:24;
 g.lineStyle(1.5,color,tr.active?.9:.57).strokeCircle(tr.x,tr.y,rr);
 for(let i=0;i<8;i++){const a=i*Math.PI/4,x=tr.x+Math.cos(a)*rr,y=tr.y+Math.sin(a)*rr;g.lineStyle(1.5,color,.76).beginPath().moveTo(x-4,y).lineTo(x,y-4).lineTo(x+4,y).lineTo(x,y+4).closePath().strokePath();}
 if(!(tr.active||tr.warning))g.lineStyle(1,color,.7).strokeCircle(tr.x,tr.y,12);
}
export function drawSeal(g:Phaser.GameObjects.Graphics,seal:any,t:number,paint:any,art?:MechanismArt){
 if(art?.seal(seal))return;
 const c=seal.lit?0x9ee8c6:0xe6bb79;
 g.fillStyle(0x222938,.87).fillCircle(seal.x,seal.y,25);g.lineStyle(2,c,.85).strokeCircle(seal.x,seal.y,23);g.lineStyle(1,c,.55).strokeCircle(seal.x,seal.y,17);
 g.lineStyle(2,c,.85).beginPath().moveTo(seal.x,seal.y-14).lineTo(seal.x+12,seal.y).lineTo(seal.x,seal.y+14).lineTo(seal.x-12,seal.y).closePath().strokePath();
 if(seal.lit)paint.ground('heal',seal.x,seal.y,26,t,.38);else g.fillStyle(c,.5).fillCircle(seal.x,seal.y,5);
}
