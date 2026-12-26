import type Phaser from 'phaser';
import {numberLayout} from './ink-feedback.mjs';
export class InkFloats {
 private pool:Phaser.GameObjects.Text[]=[];
 private reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 private fontReady=false;private fontLoaded=false;
 constructor(private scene:Phaser.Scene,private quality:any){
  document.fonts?.load('italic 700 24px InkDamage').then(()=>{this.fontReady=true;}).catch(()=>{});
 }
 draw(events:any[]){
  const entries=numberLayout(events,{cheap:this.quality.cheap,reduced:this.reduced.matches});
  const changeFont=this.fontReady&&!this.fontLoaded;
  if(changeFont)this.fontLoaded=true;
  const family=this.fontLoaded?'InkDamage, system-ui':'system-ui';
  for(let i=0;i<entries.length;i++){
   const e=entries[i];let t=this.pool[i];if(!t){t=this.scene.add.text(0,0,'',{fontFamily:family,fontStyle:'bold italic',fontSize:e.size,color:e.color,stroke:'#211c1c',strokeThickness:4}).setOrigin(.5).setDepth(10.5);this.pool.push(t);}
   if(changeFont)t.setFontFamily(family);
   if(t.text!==e.text)t.setText(e.text);if(t.style.color!==e.color)t.setColor(e.color);
   if(t.style.fontSize!==e.size+'px')t.setFontSize(e.size);
   t.setPosition(e.x,e.y).setAlpha(e.alpha).setVisible(true);
  }
  for(let i=entries.length;i<this.pool.length;i++)this.pool[i].setVisible(false);
 }
}
