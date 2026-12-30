import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fenrirMotionFrame as frame,FENRIR_MOTION_SEQUENCES as sequences,FENRIR_MOTION_COUNT as count} from './src/fenrir-motion.mjs';
import {fenrirSpriteFrame} from './src/fenrir.mjs';
import {skillPreviewArena,tickSkillPreview} from './src/skill-guide.mjs';
import {skillCatalog,freshProfile} from './src/engine.mjs';
const player={job:'fenrir',hp:100,walk:0,facing:0};
test('both forms cover eight actions, movement and hurt without changing battle state',()=>{
 for(const fenrirForm of [0,7]){
  const p={...player,fenrirForm};
  for(const [kind,[offset,n]] of Object.entries(sequences)){
   if(['idle','walk','dodge','hurt','fenrirPounce'].includes(kind))continue;
   const seen=new Set();
   for(let i=0;i<=60;i++){
    const state={...p,pose:{kind,duration:.32,left:.32*(1-i/60),facing:Math.PI}};
    const f=frame(state,0);assert.equal(f.atlas,fenrirForm?'wolf':'human');assert.equal(f.flip,true);
    seen.add(f.index);
   }
   assert.equal(seen.size,n,kind);if(kind==='fenrirTornado')assert.deepEqual([...seen],fenrirForm?[52,53,41,43,45,58]:[52,54,65,66,58,0]);else {assert.equal(Math.min(...seen),offset);assert.equal(Math.max(...seen),offset+n-1);}
  }
  const walking={...p,walk:1};const distance=fenrirForm?104:88;
  assert.equal(new Set(Array.from({length:8},(_,i)=>frame(walking,0,{moving:true,distance:distance*(i+.1)/8}).index)).size,8);
  assert.equal(frame(walking,10,{moving:false,distance:25}).kind,'idle');
  assert.equal(new Set(Array.from({length:6},(_,i)=>frame({...p,dodge:{elapsed:(i+.1)/6,duration:1}},0).index)).size,6);
  const before=JSON.stringify(p);frame(p,8);assert.equal(JSON.stringify(p),before);
 }
});
test('pounce movement and landing use continuous sequence; transform and revert share timed atlas',()=>{
 const p={...player};
 const seq=Array.from({length:12},(_,i)=>frame({...p,chargeMotion:{kind:'fenrirPounce',elapsed:i/11,duration:1}},0).index);
 assert.equal(seq[0],32);assert.equal(seq.at(-1),38);assert(seq.every((n,i)=>i===0||n>=seq[i-1]));
 assert.equal(frame({...p,pose:{kind:'fenrirPounce',duration:.4,left:.01}},0).index,39);
 const trans=Array.from({length:8},(_,i)=>frame({...p,fenrirForm:7,fenrirTransition:.32*(1-(i+.1)/8)}));
 assert.equal(new Set(trans.map(x=>x.index)).size,8);assert(trans.every(x=>x.atlas==='transition'));
 assert.equal(frame({...p,fenrirRevert:.24}).index,7);assert.equal(frame({...p,fenrirRevert:.001}).index,0);
 assert.equal(fenrirSpriteFrame({...p,fenrirTransition:.32,fenrirForm:7}).index,1); // legacy lab unchanged
});
test('all actual eight skill previews select bounded production cels and preserve engine outcomes',()=>{
 for(const wolf of [false,true])for(const [i,s] of skillCatalog('fenrir').entries()){
  if(wolf&&i===3)continue;
  const d=skillPreviewArena('fenrir',i,{...freshProfile(),level:60,fenrirUnlocked:true});
  if(wolf){d.p.fenrirForm=7;d.p.fenrirFormMax=7;}
  let used=new Set(),active=false;
  for(let n=0;n<180;n++){
   tickSkillPreview(d,1/60);const f=frame(d.p,d.g.time);
   assert(f.index>=0&&f.index<(f.atlas==='transition'?8:count));
   if(f.kind===s.kind||i===3&&f.kind==='transform'){used.add(f.index);active=true;}
  }
  assert(active,s.kind);assert(used.size>=4,s.kind+' insufficient frames '+used.size);
  if(i!==3)assert(d.e.hp<d.e.maxHp,s.kind);
 }
});
test('production sprite atlases exist',()=>{
 for(const a of ['human-motion','wolf-motion','transition-motion','claw-motion'])assert(readFileSync(new URL('./public/art/fenrir-player/'+a+'.webp',import.meta.url)).length>1000);
});
