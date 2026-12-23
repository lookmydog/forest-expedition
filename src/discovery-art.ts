import Phaser from 'phaser';
import {discoveries,HOLD_SECONDS,optionAffordability} from './exploration.mjs';
const key='discovery-props',cell=160;
const frames:Record<string,number>={wall:0,key:1,chest:2,merchant:3,traveler:4,altar:5,guardian:6,supply:7,seal:8};
export function loadDiscoveryArt(scene:Phaser.Scene){scene.load.spritesheet(key,'/art/battle/discovery-props.webp',{frameWidth:cell,frameHeight:cell});}
type G=Phaser.GameObjects.Graphics;
type Label=(x:number,y:number,text:string,color?:string,size?:string)=>void;
export class DiscoveryArt{
 private pool:Phaser.GameObjects.Image[]=[];private used=0;private patrolSprite?:Phaser.GameObjects.Image;
 constructor(private scene:Phaser.Scene){}
 begin(){this.used=0;this.patrolSprite?.setVisible(false)}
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
  const clue=graph.eventClue;if(clue){this.item(g,'wall',clue.x,clue.y,88);g.fillStyle(0xffd9a5,.64).fillCircle(clue.x,clue.y-25,3);label(clue.x,clue.y+32,'微弱鈴聲 · 靠近探查','#ecd9a6','14px');if(p&&Math.hypot(p.x-clue.x,p.y-clue.y)<115)this.hold(g,clue.x,clue.y+47,clue.hold);}
 const crack=graph.crack;if(crack){this.item(g,'wall',crack.x,crack.y,95);if(p&&Math.hypot(p.x-crack.x,p.y-crack.y)<120){label(crack.x,crack.y+34,'停留探查裂縫','#f5dfac','14px');this.hold(g,crack.x,crack.y+46,graph.secretHold);}}
 }
 render(g:G,state:any,p:any,t:number,label:Label){
  const d=state.discovery;if(d){const def=discoveries[d.kind];if(!def)return;
   const art=d.revealed?(d.kind==='secret'?'seal':def.art):'wall',size=d.kind==='secret'?95:81;
   this.item(g,art,d.x,d.y,size);
   if(d.revealed){g.lineStyle(1.6,0xe7ce95,.72).strokeEllipse(d.x,d.y+5,63,24);label(d.x,d.y+30,d.kind==='secret'?'密道已開啟':def.label,'#f5dfac','15px');}
   else {const near=p&&Math.hypot(p.x-d.x,p.y-d.y)<110;g.fillStyle(0xffd697,.30+.15*Math.sin(t*.003)).fillCircle(d.x+3,d.y-27,3);if(near){label(d.x,d.y+31,'停留探查裂縫','#f5dfac','14px');this.hold(g,d.x,d.y+42,d.hold);}}
  }
  const escort=state.escort;
  if(escort&&!state.detour&&state.graph?.current===escort.room){
   const n=escort.npc;this.item(g,'traveler',n.x,n.y,78,escort.completed?.8:1);
   g.lineStyle(2,0x9ce4d2,.8).strokeEllipse(n.x,n.y+7,44,15);
   label(n.x,n.y-60,escort.completed?'旅人・已安全抵達':escort.waiting?'旅人・等我一下！':'旅人・護送中','#c9f7de','15px');
   if(escort.safe&&escort.room===escort.target){const o=escort.safe;this.item(g,'seal',o.x,o.y,78,escort.completed?.65:1);g.lineStyle(3,0x9ce4d2,.9).strokeCircle(o.x,o.y,54);g.fillStyle(0x9ce4d2,.13).fillCircle(o.x,o.y,54);label(o.x,o.y+62,escort.completed?'✓ 護送完成':'安全撤離點 · 等旅人抵達','#b9ffe3','15px');}
  }
  const r=state.room;if(r?.type!=='discovery')return;
  if(r.npc&&!r.rescue?.started){this.item(g,r.npc.art,r.npc.x,r.npc.y,r.rescue?94:112,r.claimed?.72:1);label(r.npc.x,r.npc.y-(r.rescue?69:79),r.rescue?'停留救助旅人':r.name,'#f4d9ac','16px');}
  if(r.rescue&&!r.rescue.started)this.hold(g,r.npc.x,r.npc.y+21,r.hold);
  if(r.puzzle){const q=r.puzzle;for(const o of q.stones){const done=q.order.indexOf(o.id)<q.progress,active=q.order[q.progress]===o.id;this.item(g,'seal',o.x,o.y,80,done?.65:1);g.lineStyle(active?3:1.5,done?0x87d6a6:active?0xf9d993:0xa394cd,.85).strokeEllipse(o.x,o.y+6,90,30);label(o.x,o.y+30,(done?'✓ ': '')+o.label,'#f2e3bb','16px');}}
  if(r.patrol&&!r.patrol.engaged&&!r.claimed){const q=r.patrol,key='actor-'+q.kind;
   if(this.scene.textures.exists(key)){let a=this.patrolSprite;if(!a){a=this.scene.add.image(0,0,key).setDepth(1.56).setOrigin(.5,.94);this.patrolSprite=a;}if(a.texture.key!==key)a.setTexture(key);const h=54,w=Math.min(58,h*a.width/a.height);a.setPosition(q.x,q.y+9).setDisplaySize(w,h).setVisible(true);g.fillStyle(0x17241b,.55).fillEllipse(q.x,q.y+7,40,13);}else this.item(g,'guardian',q.x,q.y,88);g.fillStyle(0xe7b48b,.10).fillCircle(q.x,q.y,q.radius);g.lineStyle(2,0xe7b48b,.72).strokeCircle(q.x,q.y,q.radius);label(q.x,q.y-68,'巡邏守衛','#ffe4bd','15px');}

  if(r.key&&!r.key.found){this.item(g,'key',r.key.x,r.key.y,53);label(r.key.x,r.key.y+28,'古銅鑰匙','#f3ddb1','15px');}
  if(r.chest&&!r.chest.opened){this.item(g,'chest',r.chest.x,r.chest.y,108);label(r.chest.x,r.chest.y+35,(r.key?.found||(r.puzzle&&r.puzzle.progress===r.puzzle.order.length))?'靠近解鎖寶箱':'上鎖的寶箱','#f3ddb1','15px');}
  for(const o of r.options||[]){
   const reason=p?optionAffordability(p,o.id,state):'',enabled=!r.claimed&&!reason,c=enabled?0xe9cf92:0x9baba3;this.item(g,o.art,o.x,o.y,81,enabled?1:.45);
   g.lineStyle(1.7,c,.65).strokeEllipse(o.x,o.y+7,80,27);label(o.x,o.y+32,o.label,'#f1e1be','15px');label(o.x,o.y+50,r.claimed?'本次已選擇':reason||o.detail,enabled?'#ddc99b':'#aebdb4',o.id==='curseTrial'?'11px':'13px');
   if(r.selected===o.id&&!r.claimed)this.hold(g,o.x,o.y+63,r.hold);
  }
  if(r.notice&&r.event!=='secret'&&r.graphEvent!==true)label(480,365,r.notice,'#d7edc2','16px');
 }
}
