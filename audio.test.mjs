import test from 'node:test';
import assert from 'node:assert/strict';
import {CUES,THEMES,SAMPLE_RATE,synthesizeCue} from './src/audio-bank.mjs';
import {cueForFx,createAudioDirector} from './src/audio-events.mjs';
test('all procedural cues are bounded, finite, non-silent, short original mono PCM',()=>{
 for(const k of Object.keys(CUES)){
  const v=synthesizeCue(k);assert(v.length>0&&v.length<SAMPLE_RATE*2,k);
  let energy=0;for(const x of v){assert(Number.isFinite(x)&&Math.abs(x)<=.821,k);energy+=x*x;}
  assert(energy/v.length>.00002,k);assert(Math.abs(v[0])<.01,k);assert(Math.abs(v.at(-1))<.01,k);
 }
 assert.equal(synthesizeCue('nope'),null);
 assert.notDeepEqual(synthesizeCue('sword'),synthesizeCue('fire'));
 assert.deepEqual(synthesizeCue('dragonWarn'),synthesizeCue('dragonWarn'));
 assert.equal(Object.keys(THEMES).length,15);
 assert(new Set(Object.values(THEMES).map(t=>JSON.stringify(t))).size===15);
});
test('seven class basic attacks are distinct and hit, crit and loot are not confused',()=>{
 const jobs=['warrior','mage','archer','fox','cat','flower','summoner'];
 assert.equal(new Set(jobs.map(j=>cueForFx({kind:'attack'},j,'forest'))).size,7);
 assert.equal(cueForFx({kind:'hitSpark',crit:true},'warrior','forest'),'crit');
 assert.equal(cueForFx({kind:'damage'},'warrior','forest'),null);
 assert.equal(cueForFx({kind:'loot',rarity:3},'warrior','forest'),'rare');
 for(const [kind,cue] of [['fire','fire'],['ice','ice'],['lightning','lightning'],['foxRelease','foxRelease'],['moonBurst','moonBurst'],['bloomField','bloomField'],['summonResonance','summonResonance']])assert.equal(cueForFx({kind},'mage','forest'),cue);
});
const base=()=>({serial:1,stage:'rose',wave:1,phase:'playing',players:[{id:'p',job:'warrior',x:400,y:400}],enemies:[],fx:[]});
test('boss warning, awakening, ritual and clear play once per actual transition',()=>{
 const d=createAudioDirector(),s=base(),k=()=>d.collect(s,'p').map(x=>x.cue);
 assert.deepEqual(k(),[]);s.enemies=[{id:'b',kind:'boss',hp:100,telegraph:{remaining:.9}}];
 assert.deepEqual(k(),['bossEnter','dragonWarn']);s.enemies[0].telegraph.remaining=.6;assert.deepEqual(k(),[]);
 s.enemies[0].telegraph=null;assert.deepEqual(k(),[]);s.enemies[0].telegraph={remaining:.9};assert.deepEqual(k(),['dragonWarn']);
 s.enemies[0].phase2=true;s.enemies[0].ritual={};assert.deepEqual(k(),['bossPhase','ritual']);assert.deepEqual(k(),[]);
 s.enemies=[];s.phase='won';assert.deepEqual(k(),['victory']);assert.deepEqual(k(),[]);
});
test('solo object events and identical LAN snapshots never re-trigger lingering sounds',()=>{
 const d=createAudioDirector(),s=base();s.fx=[{kind:'hitSpark',owner:'p',x:400,y:400},{kind:'damage',owner:'p'}];
 assert.deepEqual(d.collect(s,'p').map(c=>c.cue),['hit']);assert.deepEqual(d.collect(s,'p'),[]);
 d.reset();s.fx=[{kind:'loot',owner:'p',rarity:3,audioId:1}];assert.equal(d.collect(structuredClone(s),'p',true)[0].cue,'rare');
 assert.deepEqual(d.collect(structuredClone(s),'p',true),[]);
 s.fx.push({kind:'hurt',owner:'other',audioId:2},{kind:'hurt',owner:'p',audioId:3});
 assert.deepEqual(d.collect(structuredClone(s),'p',true).map(c=>c.cue),['hurt']);
 d.reset();assert.equal(d.collect(structuredClone(s),'p',true).length,2);
});
test('danger warnings are ordered before ordinary impacts in the same frame',()=>{
 const d=createAudioDirector(),s=base();s.fx=[{kind:'slash',owner:'p'},{kind:'hitSpark',owner:'p'},{kind:'loot',rarity:3,owner:'p'}];
 s.enemies=[{id:'b',kind:'boss',hp:100,telegraph:{remaining:.95}}];
 assert.deepEqual(d.collect(s,'p').map(x=>x.cue),['bossEnter','dragonWarn','rare','sword','hit']);
});
test('Web Audio mixer respects gesture, priority cap, mute, background and saved volumes',async()=>{
 const storage=new Map(),listeners=new Map(),started=[],stopped=[];let interval;
 class Param{value=0;setTargetAtTime(v){this.value=v;}setValueAtTime(v){this.value=v;}exponentialRampToValueAtTime(v){this.value=v;}}
 class Source{frequency=new Param();gain=new Param();playbackRate=new Param();connect(){}disconnect(){}start(){started.push(this);}stop(){stopped.push(this);this.onended?.();}}
 class FakeContext{
  state='running';currentTime=1;destination=new Source();
  createGain(){return new Source();}
  createDynamicsCompressor(){const v=new Source();for(const k of ['threshold','knee','ratio','attack','release'])v[k]=new Param();return v;}
  createBuffer(){return {copyToChannel(){}};}
  createBufferSource(){return new Source();}
  createOscillator(){return new Source();}
 }
 const oldTimer=globalThis.setInterval;
 globalThis.setInterval=fn=>{interval=fn;return 1;};
 globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
 globalThis.window={AudioContext:FakeContext};globalThis.document={hidden:false,addEventListener:(k,fn)=>listeners.set(k,fn)};
 try{
  const a=await import('./src/audio.mjs');a.audioEffect('hit');assert.equal(started.length,0);
  a.audioStart();a.audioScene(true,'forest');interval();assert(started.length>0);
  const musicCount=started.length;
  for(const k of ['sword','bow','magic','foxBolt','moonSlash','vine','dreamBolt','hit','heavy','fire'])a.audioEffect(k);
  assert.equal(started.length-musicCount,8);
  a.audioEffect('bossWarn');assert.equal(started.length-musicCount,9);assert(stopped.length>0);
  a.audioVolume('sfx',.6);assert.equal(storage.get('forest-sfx-volume'),'0.6');
  a.audioSet(false);const count=started.length;a.audioEffect('dragonWarn');interval();assert.equal(started.length,count);
  a.audioSet(true);document.hidden=true;listeners.get('visibilitychange')();a.audioEffect('dragonWarn');interval();assert.equal(started.length,count);
  document.hidden=false;listeners.get('visibilitychange')();a.audioEffect('dragonWarn');assert.equal(started.length,count+1);
 }finally{globalThis.setInterval=oldTimer;delete globalThis.localStorage;delete globalThis.window;delete globalThis.document;}
});
test('advanced active skills, combo identities and precise defense have distinct real-event cues',()=>{
 for(const kind of ['magmaMark','iceWall','starShift','snipe','foxDouble','moonReturn','pureDew','dreamBurst','warriorRend'])assert(CUES[cueForFx({kind},'warrior','forest')],kind);
 const cues=['foxIgnite','catChase','flowerThorn','dreamMark'].map(kind=>cueForFx({kind},'warrior','forest'));
 assert.equal(new Set(cues).size,4);
 assert.equal(cueForFx({kind:'combo',text:'完美閃避 · CD−0.25s'}),'perfectDodge');
 assert.equal(cueForFx({kind:'combo',text:'精準格擋'}),'perfectGuard');
});
test('boss opening plays once and identical simultaneous impact sounds retain maximum level',()=>{
 const d=createAudioDirector(),s=base();
 s.enemies=[{id:'b',kind:'boss',hp:100,recovery:1,roseOpening:true}];
 s.fx=[{kind:'hitSpark',owner:'p',x:900,y:400},{kind:'hitSpark',owner:'p',x:400,y:400}];
 assert.deepEqual(d.collect(s,'p').map(c=>c.cue),['bossEnter','bossOpen','hit']);
 assert.deepEqual(d.collect(s,'p'),[]);
 s.enemies[0].recovery=0;d.collect(s,'p');s.enemies[0].recovery=1;assert.deepEqual(d.collect(s,'p').map(c=>c.cue),['bossOpen']);
});
