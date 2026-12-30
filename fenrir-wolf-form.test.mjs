import test from 'node:test';
import assert from 'node:assert/strict';
import {freshProfile,step,setInput,skillRuntime,skillCatalog} from './src/engine.mjs';
import {createTrainingGame} from './src/training-room.mjs';
import {fenrirWolfPreview,tickSkillPreview} from './src/skill-guide.mjs';
import {fenrirMotionFrame} from './src/fenrir-motion.mjs';
import {fenrirSkillFx,fenrirSkillGeometry,FENRIR_WOLF_FX_ROWS,fenrirPounceShadow} from './src/fenrir-skill-vfx.mjs';
import {FENRIR_HUMAN_SIZE,FENRIR_WOLF_SIZE,FENRIR_CHARGE,FENRIR_WOLF_NAMES} from './src/fenrir-wolf-form.mjs';
import {basicChargeVisual} from './src/basic-charge-visual.mjs';
import {readFileSync} from 'node:fs';
const pr={...freshProfile(),level:60,fenrirUnlocked:true};
test('wolf form is exactly 150% human render size; reversible interpolation and afterimage match',()=>{
 const p={job:'fenrir',hp:100,fenrirForm:0};assert.equal(fenrirMotionFrame(p).size,FENRIR_HUMAN_SIZE);
 p.fenrirForm=7;assert.equal(fenrirMotionFrame(p).size,FENRIR_HUMAN_SIZE*1.5);
 assert.equal(FENRIR_WOLF_SIZE/FENRIR_HUMAN_SIZE,1.5);
 assert.equal(fenrirMotionFrame({...p,fenrirTransition:.32}).size,FENRIR_HUMAN_SIZE);
 assert.equal(fenrirMotionFrame({...p,fenrirRevert:.24}).size,FENRIR_WOLF_SIZE);
 assert.equal(fenrirPounceShadow({kind:'chargeTrail',fenrirPounce:true,wolf:true,ttl:.2}).size,FENRIR_WOLF_SIZE);
});
test('eight distinct wolf atlas rows used by real engine attacks, human not routed to wolf asset',()=>{
 const art=new Set();
 for(const i of [-1,0,1,2,4,5,6,7])for(const wolf of [false,true]){
  const d=fenrirWolfPreview(i,wolf);let found=null;const before=d.e.hp;
  while(tickSkillPreview(d,.05)){for(const e of d.g.fx.filter(f=>f.kind===d.kind||i===-1&&f.kind==='slash')){
   const l=fenrirSkillFx(e,.45);if(l){found=l;assert.equal(l.atlas,wolf?'wolf':'human');if(wolf)art.add(l.row);}
  }}
  assert(d.e.hp<before,d.kind);
  if(wolf||i!==5)assert(found,d.kind);
 }
 assert.equal(art.size,8);assert.equal(Object.keys(FENRIR_WOLF_NAMES).length,9);
 assert(readFileSync(new URL('./public/art/fenrir-player/wolf-skill-fx.webp',import.meta.url)).length>10000);
});
const advance=(g,p,s,input={})=>{setInput(g,p.id,input);for(let i=0;i<Math.round(s/.025);i++)step(g,.025);setInput(g,p.id,{});};
function arena(wolf=false){
 const g=createTrainingGame('fenrir','dummy',pr),p=g.players[0],e=g.enemies[0],other=g.enemies[1];
 Object.assign(p,{x:400,y:320,facing:0,mp:p.maxMp,fenrirForm:wolf?7:0,fenrirPower:0});Object.assign(e,{x:465,y:320});Object.assign(other,{x:480,y:322});g.enemies=[e,other];return {g,p,e,other};
}
for(const wolf of [false,true])for(const tier of [1,2])test('actual hold '+(wolf?'wolf':'human')+' tier '+tier+' is bounded single hit and does not spend MP or grant extra procs',()=>{
 const {g,p,e,other}=arena(wolf);if(tier===2){e.x=505;other.x=515;}const start=p.x,mp=p.mp,hp=p.hp,initial=e.hp,otherHP=other.hp;
 setInput(g,p.id,{action:'basicStart'});step(g,.025);setInput(g,p.id,{});
 advance(g,p,tier+.10);assert.equal(e.hp,initial);assert.equal(basicChargeVisual(p,100).tier,tier);
 advance(g,p,.025,{action:'basicRelease',aimX:e.x,aimY:e.y});advance(g,p,.24);
 assert(e.hp<initial);assert.equal(other.hp,otherHP);assert.equal(p.mp,mp);assert.equal(p.hp,hp);assert.equal(p.fenrirPower,0);assert(!e.fenrirBleed&&!e.fenrirMark);assert.equal(p.inv,0);
 assert(Math.abs(p.x-start-(tier===2?(wolf?84:72):0))<.01);
 const evt=g.fx.find(f=>f.kind==='fenrirChargeRelease');assert(evt&&evt.wolfCast===wolf&&evt.tier===tier);assert.equal(fenrirSkillGeometry(evt).radius,tier===2?FENRIR_CHARGE.pounceRadius:evt.radius);
 assert(!p.basicCharge);assert(p.cooldowns.attack>=0);
});
test('hold canceled by dodge or form expiry; no early fake damage; real skill cooldown not reset',()=>{
 const {g,p,e}=arena(true);p.fenrirForm=1.25;p.cooldowns.skill=3;const before=e.hp;
 advance(g,p,.025,{action:'basicStart'});advance(g,p,1.35);assert(!p.basicCharge);assert.equal(e.hp,before);assert(p.cooldowns.skill>1);
 advance(g,p,.025,{action:'basicStart'});advance(g,p,.6);advance(g,p,.025,{action:'dash'});assert(!p.basicCharge);assert.equal(e.hp,before);
});
test('second charge stops at arena boundary without invulnerability, even with no target',()=>{
 const {g,p,e}=arena();p.x=900;e.x=700;const hp=e.hp;advance(g,p,.025,{action:'basicStart'});advance(g,p,2.1);advance(g,p,.025,{action:'basicRelease',aimX:980,aimY:320});advance(g,p,.3);assert(p.x<=922&&p.x>=900);assert.equal(e.hp,hp);assert.equal(p.inv,0);
});
import {comboPreviews,comboPreviewArena} from './src/skill-guide.mjs';
import {fenrirComboFx} from './src/fenrir-skill-vfx.mjs';
test('all five existing combos genuinely trigger while in beast form, with beast atlas for Fenrir-originated events',()=>{
 for(const c of comboPreviews('fenrir')){const d=comboPreviewArena('fenrir',c.id);d.p.fenrirForm=7;d.p.fenrirFormMax=7;let fx;
  while(tickSkillPreview(d,.05))fx??=d.g.fx.find(f=>f.kind===c.effect);
  assert(d.triggered&&fx,c.name);const layers=fenrirComboFx(fx,.4);assert(layers.length>0);
  if(c.id!=='huntArrow')assert(layers.every(l=>l.atlas==='wolf'),c.name);
 }
});
