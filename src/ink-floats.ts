import type Phaser from 'phaser';
import {numberLayout} from './ink-feedback.mjs';
const FONT='ink-brush-digits';
export function loadInkFloats(scene:Phaser.Scene){
 scene.load.bitmapFont(FONT,'/art/battle/ink-digits.png','/art/battle/ink-digits.xml');
}
export class InkFloats {
 private pool:Phaser.GameObjects.BitmapText[]=[];
 private hidden=new Set<string>();
 private placements=new Map<string,number[]>();
 private scope='';
 private accents!:Phaser.GameObjects.Graphics;
 private reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 constructor(private scene:Phaser.Scene,private quality:any){
  this.accents=scene.add.graphics().setDepth(10.4);
 }
 draw(events:any[],bosses:any[]=[],time=0,scope='menu'){
  if(this.scope!==scope){this.scope=scope;this.hidden.clear();this.placements.clear();}
  this.accents.clear();
  const entries=numberLayout(events,{cheap:this.quality.cheap,reduced:this.reduced.matches,bosses,time,hidden:this.hidden,placements:this.placements});
  for(let i=0;i<entries.length;i++){
   const e=entries[i];let t=this.pool[i];
   if(!t){t=this.scene.add.bitmapText(0,0,FONT,'',e.size).setOrigin(.5).setDepth(10.5);this.pool.push(t);}
   if(t.text!==e.text)t.setText(e.text);
   if(t.fontSize!==e.size)t.setFontSize(e.size);
   t.setDepth(10.5+i*.001).setTint(parseInt(e.color.slice(1),16)).setScale(e.scale).setRotation(e.rotation)
    .setPosition(e.x,e.y).setAlpha(e.alpha).setVisible(true);
   // Short dry-brush flicks at the point of launch, especially for critical hits.
   if(e.burst>0&&(e.style==='critical'||e.style==='normal')&&(!this.quality.cheap||e.style==='critical')){
    const g=this.accents,c=e.style==='critical'?0xffbf4d:0xffdfae,a=e.burst*e.alpha,x=e.x-e.size*.37,y=e.y+e.size*.22;
    for(let j=0;j<(e.style==='critical'?3:2);j++){
     const dx=7+j*6,dy=11+j*5;
     g.fillStyle(0x261e18,a*.85).fillTriangle(x-dx-7,y+dy+3,x-dx+2,y+dy-2,x+dx,y-dy);
     g.fillStyle(c,a*.9).fillTriangle(x-dx-5,y+dy,x-dx+1,y+dy-2,x+dx,y-dy);
    }
   }
  }
  for(let i=entries.length;i<this.pool.length;i++)this.pool[i].setVisible(false);
 }
}
