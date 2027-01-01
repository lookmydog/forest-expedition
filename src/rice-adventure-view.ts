import Phaser from 'phaser';
import {visibleWorldTiles} from './world-map-tiles.mjs';
import {RICE_REST_WIDTH,RICE_WIDTH,RICE_FINISH,riceFamilyIdle,riceFamilyChase} from './rice-adventure.mjs';
const root='/art/battle/';
export function loadRiceAdventureArt(scene:Phaser.Scene){
 scene.load.spritesheet('riceTruck',root+'rice-truck-quest.webp',{frameWidth:256,frameHeight:208});
 scene.load.spritesheet('riceNPC',root+'rice-npc-quest.webp',{frameWidth:128,frameHeight:160});
 scene.load.spritesheet('riceChase',root+'rice-family-chase.webp',{frameWidth:128,frameHeight:160});
 scene.load.spritesheet('riceMeal',root+'rice-meal-quest.webp',{frameWidth:128,frameHeight:128});
 scene.load.image('riceRoad',root+'rice-road.webp');scene.load.image('riceRest',root+'rice-rest.webp');scene.load.image('riceClosed',root+'rice-truck-closed.webp');scene.load.spritesheet('ricePhone',root+'rice-father-phone.webp',{frameWidth:128,frameHeight:128});scene.load.image('riceMenuSet',root+'rice-menu-set.webp');
}
export class RiceAdventureArt {
 private pool:Phaser.GameObjects.Image[]=[]; private labels:Phaser.GameObjects.Text[]=[];private i=0;private j=0;private chaseStart:number|null=null;
 constructor(private scene:Phaser.Scene){}
 begin(){this.i=0;this.j=0;}
 end(){for(let i=this.i;i<this.pool.length;i++)this.pool[i].setVisible(false);for(let j=this.j;j<this.labels.length;j++)this.labels[j].setVisible(false);}
 private put(key:string,frame:number,x:number,y:number,w:number,h:number,depth=1.7,flip=false,ground=true){
  if(!this.scene.textures.exists(key))return;
  const n=this.i++;const o=this.pool[n]??(this.pool[n]=this.scene.add.image(x,y,key,['riceRoad','riceRest','riceClosed','riceMenuSet'].includes(key)?undefined:frame));o.setTexture(key,['riceRoad','riceRest','riceClosed','riceMenuSet'].includes(key)?undefined:frame).setPosition(x,y).setOrigin(.5,ground?.92:.5).setDisplaySize(w,h).setDepth(depth).setFlipX(flip).setVisible(true).setAlpha(1);
 }
 private label(x:number,y:number,str:string,color='#f5dfad',size='12px'){
  const n=this.j++;const o=this.labels[n]??(this.labels[n]=this.scene.add.text(x,y,str,{fontFamily:'sans-serif',fontSize:'12px',color,stroke:'#242a29',strokeThickness:3}).setOrigin(.5,0).setDepth(3.6));
  o.setText(str).setPosition(x,y).setColor(color).setFontSize(size).setVisible(true);
 }
 private map(key:string,width:number,tileWidth:number,state:any){
  const camera=this.scene.cameras.main,player=state.players?.[0];
  for(const tile of visibleWorldTiles(width,camera.width,player?.x??width/2,tileWidth))this.put(key,0,tile.x,320,tile.width,640,-.6,tile.flip,false);
 }
 private npc(frame:number,x:number,y:number,h=62){this.put('riceNPC',frame,x,y,h*.8,h,1.72);}
 private family(role:string,x:number,y:number,time:number,h=62){const idle=riceFamilyIdle(role,time);this.put('riceNPC',idle.frame,x,y,h*.8,h*idle.scale,1.72);}
 render(g:Phaser.GameObjects.Graphics,state:any,time:number){
  const q=state.specialQuest,rest=state.room?.riceRest;
  if(!rest||!state.room.rest?.choice)this.chaseStart=null;
  if(!q&&!rest)return;
  if(rest){
   const sold=!!state.room.rest?.choice;
   const width=state.arenaWidth||RICE_REST_WIDTH;this.map('riceRest',width,width>960?864:960,state);
   this.put(sold?'riceClosed':'riceTruck',sold?0:1,305,313,200,162);
   if(sold){
    this.put('ricePhone',[0,1,0,2,0,3][Math.floor(time/320)%6],416,355,61,61,1.72);
    if(this.chaseStart===null||time<this.chaseStart)this.chaseStart=time;
    const chase=riceFamilyChase(time-this.chaseStart);
    for(const [role,h] of [['mother',62],['child',44]] as const){
     const actor=chase[role],key=this.scene.textures.exists('riceChase')?'riceChase':'riceNPC',frame=key==='riceChase'?actor.frame:riceFamilyIdle(role,time).frame;
     this.put(key,frame,actor.x,actor.y-actor.bob,h*.8,h,1.72,actor.flip);
    }
   }else{this.npc(3,416,349);this.family('mother',267,377,time);this.family('child',359,391,time,44);}
   if(!sold){this.put('riceMenuSet',0,470,386,68,68,1.8);this.label(470,393,'飯香菜單');}
   else {this.label(470,393,'今日售完・下次再見');}
   return;
  }
  if(q.room===2){const repaired=q.status==='gate';this.put('riceTruck',repaired?2:0,480,344,190,154,1.72,repaired);
   if(!repaired){const frame=q.status==='defend'?12+Math.floor(time/230)%3:0;this.npc(frame,375,360,65);this.family('mother',585,357,time);this.family('child',640,373,time,45);this.label(480,350,q.status==='defend'?'修理中 · '+q.wave+'/3':'故障的胖卡');}return;}
  if(q.room!==3)return;
  this.map('riceRoad',RICE_WIDTH,960,state);
  const v=q.vehicle;if(!v)return;
  const rolling=v.walk?Math.floor(v.distance/10)%8:0;
  this.put('riceTruck',2+rolling,v.x,v.y+17,184,150,1.75,true);
  if(v.walk)for(let i=0;i<3;i++){const k=(time*.002+i*.31)%1;g.fillStyle(0xd4c7a6,.24*(1-k)).fillCircle(v.x-77-k*40,v.y+3+Math.sin(i)*10,4+k*8);}
  const ratio=Math.max(0,v.hp/v.maxHp);g.fillStyle(0x202922,.92).fillRoundedRect(v.x-50,v.y-117,100,7,3);g.fillStyle(ratio>.3?0x8dce9d:0xd17b75,1).fillRoundedRect(v.x-49,v.y-116,98*ratio,5,2);
  this.label(v.x,v.y+23,'護送胖卡');
  // Large, readable checkpoint: the truck's true completion line is at RICE_FINISH.
  const done=q.status==='thanks'||q.status==='done',gx=RICE_FINISH,pulse=.65+.2*Math.sin(time/280);
  g.fillStyle(0x85d7a3,.18).fillRoundedRect(gx-75,180,145,280,14);g.lineStyle(3,0xe9d6a3,pulse).strokeRoundedRect(gx-75,180,145,280,14);
  g.lineStyle(6,0x8bbc95,.92).lineBetween(gx,180,gx,460);
  for(let y=190;y<450;y+=24)g.fillStyle(0xf9e9b2,.94).fillRect(gx-7,y,14,12);
  for(const y of [180,460]){g.fillStyle(0x4c5a36,1).fillRoundedRect(gx-11,y-16,22,32,5);g.fillStyle(0xf2d782,1).fillCircle(gx,y-16,8);}
  g.fillStyle(0x20392b,.95).fillRoundedRect(gx-79,143,158,33,8);g.lineStyle(2,0xe7cf93,1).strokeRoundedRect(gx-79,143,158,33,8);
  this.label(gx,148,done?'✓ 安全抵達':'撤離終點','#fff2bd','18px');
  if(!done){g.fillStyle(0xffe0a0,pulse).fillTriangle(gx-88,320,gx-115,304,gx-115,336);} 
 }
}
