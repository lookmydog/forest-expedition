import Phaser from 'phaser';
import {frostBearPattern} from './frost-bear.mjs';
import {FX_ATLASES,atlasCellSize,sustainPose,projectilePose,fxFrame,fxLimits,claimFx,effectArt,projectileArt,effectPose,effectProgress,directionAware,lancerFxLayout,flowerFxLayout,playerFxLayout,rainPose} from './vfx.mjs';
type Layer='shot'|'ground'|'impact'|'windup';
export function loadPaintedVfx(scene:Phaser.Scene){
 for(let i=0;i<FX_ATLASES.length;i++)scene.load.spritesheet('vfx-'+i,'/art/battle/vfx-'+i+'.webp',{frameWidth:atlasCellSize(i),frameHeight:atlasCellSize(i)});
}
export class PaintedVfx {
 private pool:Record<Layer,Phaser.GameObjects.Image[]>={shot:[],ground:[],impact:[],windup:[]};
 private counts={shot:0,ground:0,impact:0,windup:0,total:0};private limits:any;private reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 constructor(private scene:Phaser.Scene,quality:any){this.limits=fxLimits(quality)}
 begin(){this.counts={shot:0,ground:0,impact:0,windup:0,total:0}}
 end(){for(const layer of Object.keys(this.pool) as Layer[])for(let i=this.counts[layer];i<this.pool[layer].length;i++)this.pool[layer][i].setVisible(false)}
 private draw(layer:Layer,art:string,x:number,y:number,size:number,alpha:number,angle=0,progress?:number,tint?:number,override?:any,aspect?:{width:number,height:number}){
  const a=override||(progress===undefined?null:effectPose(art,progress,this.reduced.matches)),ref=a?.frame||fxFrame(art);
  if(!ref||!this.scene.textures.exists('vfx-'+ref.atlas)||!claimFx(this.counts,this.limits,layer))return false;
  const i=this.counts[layer]-1,key='vfx-'+ref.atlas;let obj=this.pool[layer][i];if(!obj){obj=this.scene.add.image(0,0,key,ref.frame).setDepth(layer==='ground'?1.12:layer==='windup'?2.8:3.6);this.pool[layer].push(obj);}
  if(obj.texture.key!==key||String(obj.frame.name)!==String(ref.frame))obj.setTexture(key,ref.frame);
  obj.setPosition(x,y).setDisplaySize((aspect?.width??size)*(a?.size||1),(aspect?.height??size)*(a?.size||1)).setRotation(angle+(a?.angle||0)).setAlpha(alpha*(a?.alpha??1)).setVisible(true);
  if(tint!==undefined)obj.setTint(tint);else obj.clearTint();return true;
 }
 shot(q:any,job:string,t:number){
  if(q.delay>0)return false;const art=projectileArt(q,job);if(!art)return false;
  if(q.type==='rain')return this.draw('shot','archerRainA',q.x,q.y-q.radius*.23,q.radius*2.05,.90,0,undefined,undefined,rainPose(q,this.reduced.matches));
  const size=art==='vineA'?(q.type==='vineBolt'?87:56):q.type==='fire'?88:q.type==='foxfire'?59:q.type==='moonBlade'?66:q.type==='bolt'?53:q.type==='summonFeather'?68:q.kind==='backshot'?84:61,
    ang=Math.atan2(q.dy||0,q.dx||0),pulse=this.reduced.matches?1:.95+.06*Math.sin(t*.016);
  // The tip stays near the hit position; the brush trail extends behind it.
  return this.draw('shot',art,q.x-(q.dx||0)*size*.17,q.y-14-(q.dy||0)*size*.17,size*pulse,.96,ang,undefined,job==='summoner'?(q.type==='summonFeather'?0xe8dfff:0xdbb4ff):undefined,projectilePose(art,t,this.reduced.matches));
 }
 persistent(e:any,t:number){return this.draw(e.layer,e.art,e.x,e.y,e.size,e.opacity,e.angle,undefined,undefined,sustainPose(e.art,t,e.ttl,this.reduced.matches));}
 ground(art:string,x:number,y:number,r:number,t:number,opacity=.53,ttl=Infinity){
  return this.draw('ground',art,x,y,r*2.05,opacity,0,undefined,undefined,sustainPose(art,t,ttl,this.reduced.matches));
 }
 frostBear(f:any){
  const progress=effectProgress(f),a=f.angle||0,r=f.radius;
  if(f.shape==='sector')return this.draw('impact','frostBearMistA',f.x+Math.cos(a)*r*.5,f.y+Math.sin(a)*r*.5,r,.98,a,progress,undefined,undefined,{width:r,height:2*r*Math.sin(f.halfAngle)});
  if(f.shape==='strip'){
   let painted=0;const n=Math.min(6,Math.max(3,Math.ceil(r/75))),size=Math.min(118,f.halfWidth*2.35);
   for(let i=0;i<n;i++){const d=(i+.5)*r/n;if(this.draw('impact','frostBearPillarA',f.x+Math.cos(a)*d,f.y+Math.sin(a)*d-size*.30,size,.96,0,Math.max(0,progress-i*.025)))painted++;}
   return painted===n;
  }
  return this.draw('impact','frostBearIcicleA',f.x,f.y-36,Math.max(96,r*2.4),.98,0,.50+.49*progress);
 }
 cast(f:any,job:string,showHit=true){
  if(f.kind==='enemy'&&frostBearPattern(f.pattern))return showHit&&this.frostBear(f);
  const art=effectArt(f,job);if(!art||!showHit||f.kind==='moonField'||f.kind==='lightning'&&Number.isFinite(f.fromX)&&!Number.isFinite(f.toX)||f.kind==='enemy'&&f.inner)return false;
  if((f.kind==='hitSpark'||f.kind==='playerImpact')&&this.counts.impact>=Math.floor(this.limits.impact*.38))return false;
  const progress=effectProgress(f),r=Math.max(13,f.radius||22),direction=directionAware(art),angle=Number.isFinite(f.facing)?f.facing:Number.isFinite(f.fromX)?Math.atan2(f.y-f.fromY,f.x-f.fromX):0;
  const special=playerFxLayout(f,job);if(special)return this.draw(f.kind==='foxDoubleStrike'?'shot':'impact',art,special.x,special.y,special.size,special.opacity,special.angle,progress);
  const flower=flowerFxLayout(f);
  if(flower)return this.draw('impact',art,flower.x,flower.y,flower.size,flower.opacity,flower.angle,progress);
  const lance=lancerFxLayout(f);
  if(lance)return this.draw('impact',art,lance.x,lance.y,lance.size,.92,lance.angle,progress,f.text==='架槍反擊'?0xffe4b3:undefined);
  let x=f.x,y=f.y,size=Math.min(310,r*1.95),opacity=.84;
  if(f.kind==='slash'||f.kind==='attack'&&['warrior','cat'].includes(job)){x+=Math.cos(angle)*r*.40;y+=Math.sin(angle)*r*.40-12;size=r*1.53;}
  if(f.kind==='hitSpark'||f.kind==='playerImpact'){size=f.crit?47:Math.max(18,r*1.25);opacity=.72;}
  if(f.kind==='guard'){y-=15;size=Math.max(65,r*2.05)}
  if(f.kind==='lightning')y-=r*.48;
  if(f.kind==='ice')y-=r*.21;
  if(f.kind==='enemy'){size=r*1.85;opacity=.76;}
  if(f.kind==='moonBlade')size=65;
  if(f.kind==='foxOrbit')size=100;
  if(f.kind==='foxRelease')size=188;
  const tint=f.kind==='enemy'&&f.inner&&/火|熔/.test(f.pattern)?0xff9b68:undefined;
  return this.draw('impact',art,x,y,size,opacity,direction?angle:0,progress,tint);
 }
}
