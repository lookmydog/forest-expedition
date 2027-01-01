import fs from 'node:fs';
import {skillPreviewArena,waterChargePreview,comboPreviewArena,tickSkillPreview,guideEntry} from '../src/skill-guide.mjs';
import {waterPose,waterInk} from '../src/water-visual.mjs';
const clips=[],p=process.argv[2]||'/tmp/water-replay.json';
function capture(d,name,t){
 const a=d.p,e=d.e;
 const frames=[];
 for(let i=0;i<Math.ceil(t*60);i++){
  tickSkillPreview(d,1/60);
  if(i%3===0){
   const art=waterPose(a,null,false,d.g.time),fx=d.g.fx.filter(f=>f.water&&(f.kind!=='waterShield'||a.waterShield)).flatMap(f=>{const x=waterInk(f,d.g.time);return x?[x]:[]});
   for(const q of d.g.projectiles){if(q.type==='waterOrb'&&q.delay<=0)fx.push(waterInk(q,d.g.time));}
   const mark=e.waterMarks?.[a.id];const damage=d.g.fx.filter(f=>f.kind==='damage'&&f.ttl>.35).map(f=>({x:f.x,y:f.y,text:f.text}));
   frames.push({time:d.g.time,player:{x:a.x,y:a.y,hp:a.hp,maxHp:a.maxHp,mp:a.mp,maxMp:a.maxMp,frame:art.frame,facing:a.facing,charge:a.basicCharge?.elapsed||0,shield:a.waterShield?.hp||0},enemy:{x:e.x,y:e.y,hp:e.hp,maxHp:e.maxHp,mark:mark?.until>d.g.time?mark.layers:0},fx,damage,partner:d.partner?{x:d.partner.x,y:d.partner.y,job:d.partner.job}:null});
  }
 }
 clips.push({name,frames});
}
for(const tier of [0,1,2])capture(waterChargePreview(-1,tier),['水靈彈・普攻','凝露彈・蓄力1秒','流泉彈・蓄力2秒'][tier],tier===2?4.6:tier===1?3.6:2.5);
for(let i=0;i<8;i++){const d=skillPreviewArena('water',i);capture(d,guideEntry('water',i).name,[1,2,3,5].includes(i)?5.5:2.8);}
for(const id of ['tidalFreeze','tidalConduct','tidalSpring','dragon']){const d=comboPreviewArena('water',id);capture(d,d.combo.name,3.5);}
fs.writeFileSync(p,JSON.stringify(clips));console.log(clips.map(c=>[c.name,c.frames.length]));
