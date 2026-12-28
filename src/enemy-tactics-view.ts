import {chapterMob} from './chapter-one-mobs.mjs';
import {ENEMY_TACTICS,guardSource} from './enemy-tactics.mjs';
// Only a few cheap strokes and a pooled label per tactical enemy. The painted
// sprite underneath remains the original monster; roles are not new species.
export function enemyTacticsView(g:any,state:any,label:(x:number,y:number,text:string,color?:string,size?:string)=>void,showWarning=true){
 for(const e of state.enemies||[]){
  if(e.hp<=0)continue;
  const def=ENEMY_TACTICS[e.tactic],source=guardSource(state,e);
  if(source){
   g.lineStyle(2,0x9ec9e5,.42).lineBetween(source.x,source.y+10,e.x,e.y+10);
   g.lineStyle(2,0xbee4f1,.8).strokeEllipse(e.x,e.y+8,47,19);
  }
  if(e.summoned){if(e.rootOwner)label(e.x,e.y-78,e.rootSupport?'療癒花靈':'孢子靈','#d8f4b0','12px');else if(e.kind==='treantFlower')label(e.x,e.y-89,'食人花','#d6e9a2','13px');else if(e.mushroomChild)label(e.x,e.y-74,'腐蕈分身','#e4c7f7','13px');else label(e.x,e.y-66,'援軍','#e4c7f7','13px');continue;}
  if(!def){const m=chapterMob(state,e);if(m&&e.telegraph&&showWarning)label(e.x,Math.min(610,e.y+20),m.label,'#'+m.color.toString(16).padStart(6,'0'),'11px');continue;}
  const cast=e.tacticCast,disabled=e.frozen>0||e.foxCharm>0||(e.tactic==='protector'&&e.armor>0);
  g.lineStyle(2,def.color,disabled?.26:.88).strokeEllipse(e.x,e.y+8,49,19);
  label(e.x,e.y-(e.difficultyAffix?85:68),def.name,disabled?'#a7aea8':'#'+def.color.toString(16).padStart(6,'0'),'14px');
  if(cast&&showWarning){
   const progress=Math.max(0,Math.min(1,1-cast.left/cast.total));
   const y=e.y-48;
   g.fillStyle(0x252b2a,.9).fillRoundedRect(e.x-24,y,48,5,2);
   g.fillStyle(def.color,.93).fillRoundedRect(e.x-24,y,Math.max(1,48*progress),5,2);
   const dst=state.enemies.find((q:any)=>q.id===cast.target&&q.hp>0);
   if(dst){g.lineStyle(2,def.color,.8).lineBetween(e.x,e.y-10,dst.x,dst.y-10);g.lineStyle(2,def.color,.85).strokeEllipse(dst.x,dst.y+8,52,23);}
   else{g.lineStyle(2,def.color,.8).strokeCircle(e.x,e.y+5,25+progress*17);}
  }
 }
}
