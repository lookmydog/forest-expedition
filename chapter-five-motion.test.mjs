import {test} from 'node:test';import assert from 'node:assert/strict';
import {chapter5MobCel,chapter5BossCel,CHAPTER5_MOB_MOTION,CHAPTER5_BOSS_MOTION} from './src/chapter-five-motion.mjs';
import fs from 'node:fs';
const manifest=JSON.parse(fs.readFileSync(new URL('./src/chapter-five-art.json',import.meta.url),'utf8'));
test('Each mob has separate movement and cast frames inside its own 42-frame region',()=>{
 for(let s=21;s<=25;s++)for(let m=0;m<3;m++){
  const used=new Set();for(const [phase,[start,n]] of Object.entries(CHAPTER5_MOB_MOTION)){
   assert.equal(chapter5MobCel(s,m,phase,0).frame,42*m+start);
   assert.equal(chapter5MobCel(s,m,phase,1).frame,42*m+start+n-1);
   for(let j=0;j<n;j++){const f=chapter5MobCel(s,m,phase,(j+.5)/n).frame;assert(!used.has(f));used.add(f);}
  }assert.equal(used.size,42);
 }
});
test('Every boss form has five independent 22-frame casts plus locomotion/hurt/death',()=>{
 for(let s=21;s<=25;s++)for(let form=1;form<=(s===25?2:1);form++){
  const used=new Set();for(const [phase,[start,n]] of Object.entries(CHAPTER5_BOSS_MOTION)){
   for(let j=0;j<n;j++){const f=chapter5BossCel(s,form,phase,(j+.5)/n).frame;assert(!used.has(f));used.add(f);}
  }
  for(let skill=0;skill<5;skill++)for(const [phase,n] of [['windup',8],['contact',6],['recovery',8]]){
   for(let j=0;j<n;j++){const f=chapter5BossCel(s,form,phase,(j+.5)/n,skill).frame;assert(!used.has(f));used.add(f);}
  }assert.equal(used.size,142);assert.equal(Math.max(...used),141);
 }
});
test('All five stage mob sheets and six boss-form sheets match their asset contracts',()=>{
 assert.equal(Object.keys(manifest.mobs).length,5);assert.equal(Object.keys(manifest.bosses).length,6);
 for(const [stage,m] of Object.entries(manifest.mobs)){assert.equal(m.frames,126);assert.equal(m.names.length,3);assert.equal(m.authoredKeys,18);assert(fs.existsSync(m.file));assert.equal(chapter5MobCel(+stage,2,'recovery',1).key,m.key);}
 for(const [stage,b] of Object.entries(manifest.bosses)){assert.equal(b.frames,142);assert.equal(b.skills.length,5);assert.equal(b.authoredKeys,16);assert(fs.existsSync(b.file));assert.equal(chapter5BossCel(parseInt(stage),stage.endsWith('b')?2:1,'contact',1,4).key,b.key);}
 assert.equal(chapter5BossCel(25,3,'idle',0),null);assert.equal(chapter5MobCel(21,3,'idle',0),null);
});
