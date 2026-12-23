import Phaser from 'phaser';
import {FX_ATLASES,fxFrame,fxLimits,claimFx,effectArt,projectileArt,effectPose,effectProgress,directionAware,enemyArt} from './vfx.mjs';
type Layer='shot'|'ground'|'impact'|'windup';
export function loadPaintedVfx(scene:Phaser.Scene){
 for(let i=0;i<FX_ATLASES.length;i++)scene.load.spritesheet('vfx-'+i,'/art/battle/vfx-'+i+'.webp',{frameWidth:192,frameHeight:192});
}
export class PaintedVfx {
 private pool:Record<Layer,Phaser.GameObjects.Image[]>={shot:[],ground:[],impact:[],windup:[]};
 private counts={shot:0,ground:0,impact:0,windup:0,total:0};private limits:any;private reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 constructor(private scene:Phaser.Scene,quality:any){this.limits=fxLimits(quality)}
 begin(){this.counts={shot:0,ground:0,impact:0,windup:0,total:0}}
 end(){for(const layer of Object.keys(this.pool) as Layer[])for(let i=this.counts[layer];i<this.pool[layer].length;i++)this.pool[layer][i].setVisible(false)}
 private draw(layer:Layer,art:string,x:number,y:number,size:number,alpha:number,angle=0,progress?:number,tint?:number){
  const a=progress===undefined?null:effectPose(art,progress,this.reduced.matches),ref=a?.frame||fxFrame(art);
  if(!ref||!this.scene.textures.exists('vfx-'+ref.atlas)||!claimFx(this.counts,this.limits,layer))return false;
  const i=this.counts[layer]-1,key='vfx-'+ref.atlas;let obj=this.pool[layer][i];if(!obj){obj=this.scene.add.image(0,0,key,ref.frame).setDepth(layer==='ground'?1.12:layer==='windup'?2.8:3.6);this.pool[layer].push(obj);}
  if(obj.texture.key!==key||String(obj.frame.name)!==String(ref.frame))obj.setTexture(key,ref.frame);
  obj.setPosition(x,y).setDisplaySize(size*(a?.size||1),size*(a?.size||1)).setRotation(angle+(a?.angle||0)).setAlpha(alpha*(a?.alpha??1)).setVisible(true);
  if(tint!==undefined)obj.setTint(tint);else obj.clearTint();return true;
 }
 shot(q:any,job:string,t:number){
  if(q.delay>0)return false;const art=projectileArt(q,job);if(!art)return false;
  if(q.type==='rain'){const p=Math.max(0,Math.min(1,1-q.left/.28));return this.draw('shot',art,q.x,q.y-44*(1-p),q.radius*2.25,.86,0,p*.62);}
  const size=q.type==='fire'?88:q.type==='foxfire'?59:q.type==='moonBlade'?66:q.type==='bolt'?53:61,
    ang=Math.atan2(q.dy||0,q.dx||0),pulse=this.reduced.matches?1:.95+.06*Math.sin(t*.016);
  // The tip stays near the hit position; the brush trail extends behind it.
  return this.draw('shot',art,q.x-(q.dx||0)*size*.17,q.y-14-(q.dy||0)*size*.17,size*pulse,.96,ang);
 }
 ground(art:string,x:number,y:number,r:number,t:number,opacity=.53){
  return this.draw('ground',art,x,y,r*2.18,opacity,this.reduced.matches?0:Math.sin(t*.001)*.085);
 }
 cast(f:any,job:string,showHit=true){
  const art=effectArt(f,job);if(!art||!showHit)return false;
  if((f.kind==='hitSpark'||f.kind==='playerImpact')&&this.counts.impact>=Math.floor(this.limits.impact*.38))return false;
  const progress=effectProgress(f),r=Math.max(13,f.radius||22),direction=directionAware(art),angle=Number.isFinite(f.facing)?f.facing:Number.isFinite(f.fromX)?Math.atan2(f.y-f.fromY,f.x-f.fromX):0;
  let x=f.x,y=f.y,size=Math.min(380,r*2.22),opacity=1;
  if(f.kind==='slash'||f.kind==='attack'&&['warrior','cat'].includes(job)){x+=Math.cos(angle)*r*.40;y+=Math.sin(angle)*r*.40-12;size=r*1.53;}
  if(f.kind==='hitSpark'||f.kind==='playerImpact'){size=f.crit?68:Math.max(32,r*1.7);opacity=.84;}
  if(f.kind==='guard'){y-=15;size=Math.max(65,r*2.05)}
  if(f.kind==='lightning')y-=r*.48;
  if(f.kind==='ice')y-=r*.21;
  if(f.kind==='enemy'){size=r*2.1;opacity=.83;if(f.inner&&(art==='enemyRing'||art==='enemyChain'))size=r*2.28;}
  if(f.kind==='moonBlade')size=65;
  if(f.kind==='foxOrbit')size=100;
  if(f.kind==='foxRelease')size=188;
  const tint=f.kind==='enemy'&&f.inner&&/火|熔/.test(f.pattern)?0xff9b68:undefined;
  return this.draw('impact',art,x,y,size,opacity,direction?angle:0,progress,tint);
 }
 windup(e:any){
  const q=e.telegraph;if(!q||q.remaining>.32||q.remaining<=0)return false;
  const art=enemyArt(q.pattern,e.kind,!!q.inner),p=Math.max(0,Math.min(1,1-q.remaining/.32)),ang=Math.atan2(q.y-e.y,q.x-e.x);
  return this.draw('windup',art,e.x+Math.cos(ang)*14,e.y-26+Math.sin(ang)*14,e.kind==='boss'?73:39,.33+p*.28,directionAware(art)?ang:0);
 }
}
