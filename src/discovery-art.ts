import Phaser from 'phaser';
import {discoveries,HOLD_SECONDS,optionAffordability} from './exploration.mjs';
const key='discovery-props',cell=160;
const frames:Record<string,number>={wall:0,key:1,chest:2,merchant:3,traveler:4,altar:5,guardian:6,supply:7,seal:8};
export function loadDiscoveryArt(scene:Phaser.Scene){scene.load.spritesheet(key,'/art/battle/discovery-props.webp',{frameWidth:cell,frameHeight:cell});}
type G=Phaser.GameObjects.Graphics;
type Label=(x:number,y:number,text:string,color?:string,size?:string)=>void;
export class DiscoveryArt{
 private pool:Phaser.GameObjects.Image[]=[];private used=0;
 constructor(private scene:Phaser.Scene){}
 begin(){this.used=0}
 end(){for(let i=this.used;i<this.pool.length;i++)this.pool[i].setVisible(false)}
 private item(g:G,art:string,x:number,y:number,size:number,alpha=1){
  const frame=frames[art];if(frame===undefined||!this.scene.textures.exists(key)){g.fillStyle(0x5b5145,.8).fillRoundedRect(x-size*.24,y-size*.45,size*.48,size*.45,4);return;}
  let s=this.pool[this.used++];if(!s){s=this.scene.add.image(x,y,key,frame).setOrigin(.5,.84).setDepth(1.56);this.pool.push(s);}
  s.setFrame(frame).setPosition(x,y+7).setDisplaySize(size,size).setAlpha(alpha).setVisible(true);
  g.fillStyle(0x15221e,.32).fillEllipse(x,y+6,size*.55,12);
 }
 private hold(g:G,x:number,y:number,value:number){
  const p=Math.max(0,Math.min(1,value/HOLD_SECONDS));
  if(!p)return;g.fillStyle(0x15201d,.9).fillRoundedRect(x-28,y,56,5,2);g.fillStyle(0xe8ce96,.94).fillRoundedRect(x-27,y+1,54*p,3,1);
 }
 renderGraph(g:G,graph:any,graphKey:any,p:any,t:number,label:Label){
  if(graphKey){this.item(g,'key',graphKey.x,graphKey.y,54);g.lineStyle(2,0xe6c380,.8).strokeEllipse(graphKey.x,graphKey.y+6,52,20);label(graphKey.x,graphKey.y+30,'古銅鑰匙','#f5d9a1','15px');}
  const crack=graph.crack;if(crack){this.item(g,'wall',crack.x,crack.y,95);if(p&&Math.hypot(p.x-crack.x,p.y-crack.y)<120){label(crack.x,crack.y+34,'停留探查裂縫','#f5dfac','14px');this.hold(g,crack.x,crack.y+46,graph.secretHold);}}
 }
 render(g:G,state:any,p:any,t:number,label:Label){
  const d=state.discovery;if(d){const def=discoveries[d.kind];if(!def)return;
   const art=d.revealed?(d.kind==='secret'?'seal':def.art):'wall',size=d.kind==='secret'?95:81;
   this.item(g,art,d.x,d.y,size);
   if(d.revealed){g.lineStyle(1.6,0xe7ce95,.72).strokeEllipse(d.x,d.y+5,63,24);label(d.x,d.y+30,d.kind==='secret'?'密道已開啟':def.label,'#f5dfac','15px');}
   else {const near=p&&Math.hypot(p.x-d.x,p.y-d.y)<110;g.fillStyle(0xffd697,.30+.15*Math.sin(t*.003)).fillCircle(d.x+3,d.y-27,3);if(near){label(d.x,d.y+31,'停留探查裂縫','#f5dfac','14px');this.hold(g,d.x,d.y+42,d.hold);}}
  }
  const r=state.room;if(r?.type!=='discovery')return;
  if(r.npc){this.item(g,r.npc.art,r.npc.x,r.npc.y,112,r.claimed?.72:1);label(r.npc.x,r.npc.y-79,r.name,'#f4d9ac','18px');}
  if(r.key&&!r.key.found){this.item(g,'key',r.key.x,r.key.y,53);label(r.key.x,r.key.y+28,'古銅鑰匙','#f3ddb1','15px');}
  if(r.chest&&!r.chest.opened){this.item(g,'chest',r.chest.x,r.chest.y,108);label(r.chest.x,r.chest.y+35,r.key?.found?'靠近解鎖寶箱':'上鎖的寶箱','#f3ddb1','15px');}
  for(const o of r.options||[]){
   const reason=p?optionAffordability(p,o.id):'',enabled=!r.claimed&&!reason,c=enabled?0xe9cf92:0x9baba3;this.item(g,o.art,o.x,o.y,81,enabled?1:.45);
   g.lineStyle(1.7,c,.65).strokeEllipse(o.x,o.y+7,80,27);label(o.x,o.y+32,o.label,'#f1e1be','15px');label(o.x,o.y+50,r.claimed?'本次已選擇':reason||o.detail,enabled?'#ddc99b':'#aebdb4','13px');
   if(r.selected===o.id&&!r.claimed)this.hold(g,o.x,o.y+63,r.hold);
  }
  if(r.notice&&r.event!=='secret')label(480,365,r.notice,'#d7edc2','16px');
 }
}
