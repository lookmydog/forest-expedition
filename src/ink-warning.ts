import type Phaser from 'phaser';
import {INK_WARNING} from './ink-feedback.mjs';
type G=Phaser.GameObjects.Graphics;
/** Fixed authoritative circle/annulus. Progress fills inside the existing hit
 * geometry, never expands the hit radius or colors the safe inner hole. */
export function inkCircleWarning(g:G,over:G,z:any,progress:number){
 const {x,y,radius:r}=z,p=Math.min(1,Math.max(0,progress)),inner=Math.max(0,Math.min(r,z.inner||0)),edge=INK_WARNING.edge;
 if(inner){
  g.lineStyle(r-inner,INK_WARNING.fill,.14).strokeCircle(x,y,(r+inner)/2);
  const outer=inner+(r-inner)*p;if(outer>inner)g.lineStyle(outer-inner,INK_WARNING.progress,.34).strokeCircle(x,y,(outer+inner)/2);
  over.lineStyle(2.7,edge,.96).strokeCircle(x,y,inner).strokeCircle(x,y,r);
 }else{
  g.fillStyle(INK_WARNING.fill,.10).fillCircle(x,y,r);
  if(p>0)g.fillStyle(INK_WARNING.progress,.35).fillCircle(x,y,r*p);
  else g.fillStyle(INK_WARNING.progress,.9).fillCircle(x,y,2.4);
  over.lineStyle(3,edge,.97).strokeCircle(x,y,r);
 }
}
