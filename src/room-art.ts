import Phaser from 'phaser';
import {wallArt} from './art';
const stages=['forest','marsh','ruins','temple','shrine','volcano','castle','moonprison'];
const key='room-props-v1',cell=160;
export function loadRoomArt(scene:Phaser.Scene){scene.load.spritesheet(key,'/art/battle/room-props-v1.webp',{frameWidth:cell,frameHeight:cell});}
const propPositions=[[{x:140,y:300},{x:820,y:300}],[{x:200,y:180},{x:760,y:440}],[{x:240,y:440},{x:720,y:180}]];
export class RoomArt{
 private items:(Phaser.GameObjects.Image|Phaser.GameObjects.TileSprite)[]=[];
 constructor(private scene:Phaser.Scene){}
 clear(){for(const i of this.items)i.destroy();this.items=[]}
 render(g:Phaser.GameObjects.Graphics,stage:string,room:any,walls:any[]){
  this.clear();const index=Math.max(0,stages.indexOf(stage==='frost'?'ruins':stage==='astral'?'temple':['bloom','roots'].includes(stage)?'forest':stage==='toxin'?'marsh':stage==='pollen'?'ruins':stage==='rose'?'shrine':stage)),loaded=this.scene.textures.exists(key),tint=stage==='frost'?0xc4eaff:stage==='astral'?0xd5c5ad:stage==='bloom'?0xd2cab3:stage==='toxin'?0xc1b0d9:stage==='pollen'?0xe6cd97:stage==='roots'?0xaec89c:stage==='rose'?0xd6a2bb:0xffffff;
  for(const w of walls){
   if(w.secret)continue;
   if(!loaded){wallArt(g,w,stage);continue;}
   // Hitbox is unchanged. The opaque shadow and painted top remain entirely inside or next to the same rectangle.
   g.fillStyle(0x10191b,.40).fillRoundedRect(w.x-3,w.y+5,w.w+6,w.h+8,5);
   g.fillStyle(0x292d35,.94).fillRoundedRect(w.x,w.y,w.w,w.h,4);
   const cols=Math.max(1,Math.round(w.w/95)),rows=Math.max(1,Math.round(w.h/70));
   const tile=this.scene.add.tileSprite(w.x,w.y,w.w,w.h,key,index).setOrigin(0,0).setTileScale(w.w/(cols*cell),w.h/(rows*cell)).setDepth(-.4).setTint(tint);this.items.push(tile);
  }
  if(room&&room.type!=='corridor')for(const p of propPositions[(room.variant||0)%3]){
   if(loaded){const img=this.scene.add.image(p.x,p.y-8,key,index+8).setDisplaySize(43,43).setDepth(-.3).setTint(tint);this.items.push(img)}
   else {g.fillStyle(0x26332e,.85).fillEllipse(p.x,p.y+4,34,16);g.fillStyle(0x9b926b,.8).fillCircle(p.x,p.y-15,6)}
  }
 }
}
export function drawMechanism(g:Phaser.GameObjects.Graphics,tr:any,t:number,paint:any){
 const color=tr.active?0xff765f:tr.warning?0xffc078:0x9c8cb9;
 if(tr.kind==='beam'){
  if(tr.warning||tr.active){
   const x=tr.x-tr.w/2,y=tr.y-tr.h/2,a=tr.active?.42:.13+tr.progress*.16;
   g.fillStyle(color,a).fillRect(x,y,tr.w,tr.h);g.lineStyle(tr.active?3:2,color,.90).strokeRect(x,y,tr.w,tr.h);
   const horizontal=tr.w>tr.h;g.lineStyle(tr.active?8:2,tr.active?0xffe2c8:color,tr.active?.82:.7);
   if(horizontal)g.lineBetween(x,tr.y,x+tr.w,tr.y);else g.lineBetween(tr.x,y,tr.x,y+tr.h);
   if(tr.active){g.lineStyle(2,0xffffff,.8);if(horizontal)g.lineBetween(x,tr.y,x+tr.w,tr.y);else g.lineBetween(tr.x,y,tr.x,y+tr.h);}
  }
  const horizontal=tr.w>tr.h,ends=horizontal?[[tr.x-tr.w/2,tr.y],[tr.x+tr.w/2,tr.y]]:[[tr.x,tr.y-tr.h/2],[tr.x,tr.y+tr.h/2]];
  for(const [x,y] of ends){g.fillStyle(0x241f36,.7).fillCircle(x,y,11);g.lineStyle(2,color,.9).strokeCircle(x,y,9);g.fillStyle(color,.72).fillCircle(x,y,4);}
  return;
 }
 const r=tr.radius,inner=tr.kind==='ring'?tr.inner:0;
 if(tr.active||tr.warning){
  if(inner){g.lineStyle(r-inner,color,tr.active?.34:.14+tr.progress*.14).strokeCircle(tr.x,tr.y,(r+inner)/2);g.lineStyle(2,color,.9).strokeCircle(tr.x,tr.y,inner)}
  else g.fillStyle(color,tr.active?.3:.1+tr.progress*.16).fillCircle(tr.x,tr.y,r);
  g.lineStyle(tr.active?3:2,color,.92).strokeCircle(tr.x,tr.y,r);
  if(tr.active)paint.ground(tr.kind==='ring'?'enemyRing':'enemyHeavy',tr.x,tr.y,r,t,.8);
 }
 // Inactive traps show an engraved rune rather than a large faint danger circle.
 const rr=tr.active||tr.warning?r-6:24;
 g.lineStyle(1.5,color,tr.active?.9:.57).strokeCircle(tr.x,tr.y,rr);
 for(let i=0;i<8;i++){const a=i*Math.PI/4,x=tr.x+Math.cos(a)*rr,y=tr.y+Math.sin(a)*rr;g.lineStyle(1.5,color,.76).beginPath().moveTo(x-4,y).lineTo(x,y-4).lineTo(x+4,y).lineTo(x,y+4).closePath().strokePath();}
 if(!(tr.active||tr.warning))g.lineStyle(1,color,.7).strokeCircle(tr.x,tr.y,12);
}
export function drawSeal(g:Phaser.GameObjects.Graphics,seal:any,t:number,paint:any){
 const c=seal.lit?0x9ee8c6:0xe6bb79;
 g.fillStyle(0x222938,.87).fillCircle(seal.x,seal.y,25);g.lineStyle(2,c,.85).strokeCircle(seal.x,seal.y,23);g.lineStyle(1,c,.55).strokeCircle(seal.x,seal.y,17);
 g.lineStyle(2,c,.85).beginPath().moveTo(seal.x,seal.y-14).lineTo(seal.x+12,seal.y).lineTo(seal.x,seal.y+14).lineTo(seal.x-12,seal.y).closePath().strokePath();
 if(seal.lit)paint.ground('heal',seal.x,seal.y,26,t,.38);else g.fillStyle(c,.5).fillCircle(seal.x,seal.y,5);
}
