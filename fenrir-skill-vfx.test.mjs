import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fenrirSkillFx,fenrirSkillGeometry,fenrirMarkVisual,fenrirPounceShadow,fenrirBloodParticles,FENRIR_SKILL_FX_ROWS} from './src/fenrir-skill-vfx.mjs';
import {skillPreviewArena,tickSkillPreview} from './src/skill-guide.mjs';
import {skillCatalog,step,setInput,freshProfile} from './src/engine.mjs';
import {kitSetTrial} from './src/class-kits.mjs';
test('eight active skills have independent effect identity in actual guide, both forms',()=>{
 for(const wolf of [false,true]){
  const art=new Set();for(const [i,s] of skillCatalog('fenrir').entries()){
   if(wolf&&i===3)continue;
   const d=skillPreviewArena('fenrir',i,{...freshProfile(),level:60,fenrirUnlocked:true});if(wolf){d.p.fenrirForm=7;d.p.fenrirFormMax=7;}
   for(let t=0;t<160;t++){tickSkillPreview(d,.025);for(const q of d.g.projectiles)if(q.type==='fenrirTornado'&&i===5)art.add('tornado');
    for(const f of d.g.fx.filter(z=>z.kind===s.kind)){const l=fenrirSkillFx(f,.4);if(l)art.add(l.row);}
   }
  }
  assert.equal(art.size,wolf?7:8);
 }
 assert.equal(new Set(Object.values(FENRIR_SKILL_FX_ROWS)).size,8);assert.equal(FENRIR_SKILL_FX_ROWS.slash,0);
 const a=readFileSync(new URL('./public/art/fenrir-player/skill-fx.webp',import.meta.url));assert(a.length>10000);
});
test('effect cells stay in independent row and geometry stays on actual hit range',()=>{
 for(const [kind,row] of Object.entries(FENRIR_SKILL_FX_ROWS)){
  const f={kind,x:200,y:200,radius:112,facing:0,toX:245,toY:200,markApplied:true};
  const seen=new Set();for(let i=0;i<8;i++){const k=fenrirSkillFx(f,(i+.1)/8);assert(k.frame>=row*8&&k.frame<row*8+8);seen.add(k.frame);}
  if(kind!=='fenrirMarkBurst')assert.equal(seen.size,8);
  const z=fenrirSkillGeometry(f);if(z)assert.equal(z.radius,112);
 }
 const f={kind:'fenrirFang',x:200,y:200,radius:210,facing:0},l=fenrirSkillFx(f,.5);
 assert.equal(l.x,305);assert.equal(l.width,210);assert.equal(fenrirSkillGeometry(f).halfWidth,32);
 assert.equal(fenrirSkillFx({...f,kind:'fenrirSweep'},.5).layer,'ground');
});
test('mark visible only on a real living owner and actual mark; consumption removes mark and triggers burst',()=>{
 const d=skillPreviewArena('fenrir',6,{...freshProfile(),level:60,fenrirUnlocked:true});const {g,p,e}=d;
 for(let i=0;i<16;i++)tickSkillPreview(d,.05);
 assert(e.fenrirMark?.until>g.time);assert(fenrirMarkVisual(e,[p],g.time));assert(!fenrirMarkVisual(e,[{...p,hp:0}],g.time));assert(!fenrirMarkVisual(e,[p],e.fenrirMark.until));
 kitSetTrial(p,['fenrirClaw','fenrirPounce','fenrirBite','fenrirTransform']);p.skillFloorUntil={};p.cooldowns.skill=0;p.mp=p.maxMp;
 setInput(g,p.id,{action:'skill',aimX:e.x,aimY:e.y});step(g,.05);setInput(g,p.id,{});
 assert(!e.fenrirMark);assert(g.fx.some(f=>f.kind==='fenrirMarkClawCombo'));
});
test('pounce afterimage and blood return are driven by actual engine movement and healing',()=>{
 const leap=skillPreviewArena('fenrir',1);let shadow=false;
 for(let i=0;i<35;i++){tickSkillPreview(leap,.05);shadow||=leap.g.fx.some(f=>fenrirPounceShadow(f));}
 assert(shadow);
 const bite=skillPreviewArena('fenrir',2);let blood=false;
 for(let i=0;i<35;i++){tickSkillPreview(bite,.05);blood||=bite.g.fx.some(f=>fenrirBloodParticles(f,.5).length>0);}
 assert(blood);
});
