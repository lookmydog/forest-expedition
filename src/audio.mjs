import {CUES,THEMES,SAMPLE_RATE,synthesizeCue} from './audio-bank.mjs';
import {cuePriority} from './audio-events.mjs';
let ctx=null,master=null,sfxBus=null,musicBus=null,enabled=true,active=false,theme='forest',boss=false,beat=0,nextBeat=0;
const buffers=new Map(),voices=new Set(),musicVoices=new Set(),lastCue=new Map();
const MAX_EFFECTS=8,MAX_MUSIC=6,MAX_BUFFERS=48;
const read=(k,fallback)=>{try{const s=localStorage.getItem(k);return s===null?fallback:s;}catch{return fallback;}};
const write=(k,v)=>{try{localStorage.setItem(k,String(v));}catch{}};
enabled=read('forest-audio','on')!=='off';
const volume=v=>Math.max(0,Math.min(1,Number.isFinite(+v)?+v:0));
let sfxVolume=volume(read('forest-sfx-volume',.8)),musicVolume=volume(read('forest-music-volume',.45));
export const audioEnabled=()=>enabled;
export const audioVolumes=()=>({sfx:sfxVolume,music:musicVolume});
const hidden=()=>typeof document!=='undefined'&&document.hidden;
function running(){return ctx&&ctx.state==='running'&&enabled&&!hidden();}
function gain(node,value){if(node&&ctx)node.gain.setTargetAtTime(value,ctx.currentTime,.025);}
function stop(v){try{v.node.stop();}catch{}}
function stopAll(set){for(const v of [...set])stop(v);}
export function audioSet(on){
 enabled=!!on;write('forest-audio',enabled?'on':'off');gain(master,enabled&&!hidden() ? .52 : 0);
 if(on)audioStart();else{stopAll(voices);stopAll(musicVoices);}
}
export function audioVolume(channel,value){
 if(channel==='sfx'){sfxVolume=volume(value);write('forest-sfx-volume',sfxVolume);gain(sfxBus,sfxVolume);if(!sfxVolume)stopAll(voices);}
 if(channel==='music'){musicVolume=volume(value);write('forest-music-volume',musicVolume);gain(musicBus,musicVolume);if(!musicVolume)stopAll(musicVoices);}
}
export function audioStart(){
 if(!enabled)return;
 try{
  if(!ctx){
   const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
   ctx=new C();master=ctx.createGain();sfxBus=ctx.createGain();musicBus=ctx.createGain();
   master.gain.value=hidden()?0:.52;sfxBus.gain.value=sfxVolume;musicBus.gain.value=musicVolume;
   sfxBus.connect(master);musicBus.connect(master);
   // Limit combined peaks on phone speakers and headphones.
   const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-12;limiter.knee.value=10;limiter.ratio.value=5;limiter.attack.value=.006;limiter.release.value=.18;master.connect(limiter);limiter.connect(ctx.destination);
   document.addEventListener('visibilitychange',()=>{
    gain(master,enabled&&!hidden() ? .52 : 0);if(hidden()){stopAll(voices);stopAll(musicVoices);}else{nextBeat=0;}
   });
   setInterval(musicTick,160);
   warmCombatSounds();
  }
  if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{});
 }catch{}
}
export function audioScene(on,stage,bossFight=false){
 const next=stage||'forest',b=!!bossFight;
 if(active!==!!on||next!==theme||b!==boss){stopAll(musicVoices);beat=0;nextBeat=0;}
 active=!!on;theme=next;boss=b;
}
export function audioReset(){lastCue.clear();stopAll(voices);}
// Build commonly used melee samples during the entry countdown, not during
// the first hit. One buffer at a time; no sound plays while warming.
function warmCombatSounds(){
 const list=['sword','hit','heavy','crit','hurt','dodge','charge','spin','break','guard','enemyWarn','enemyStrike'];
 const schedule=fn=>typeof window.requestIdleCallback==='function'?window.requestIdleCallback(fn,{timeout:250}):typeof window.setTimeout==='function'?window.setTimeout(fn,40):null;
 const next=()=>{if(!ctx||!enabled||hidden()||!list.length)return;try{bufferFor(list.shift());}catch{}if(list.length)schedule(next);};
 schedule(next);
}
function bufferFor(kind){
 if(buffers.has(kind))return buffers.get(kind);
 const pcm=synthesizeCue(kind);if(!pcm)return null;
 const b=ctx.createBuffer(1,pcm.length,SAMPLE_RATE);if(b.copyToChannel)b.copyToChannel(pcm,0);else b.getChannelData(0).set(pcm);
 if(buffers.size>=MAX_BUFFERS)buffers.delete(buffers.keys().next().value);buffers.set(kind,b);return b;
}
function track(node,g,set,priority){
 const v={node,priority};set.add(v);
 node.onended=()=>{set.delete(v);try{node.disconnect();g.disconnect();}catch{}};
 return v;
}
function makeRoom(set,cap,priority){
 if(set.size<cap)return true;
 const low=[...set].sort((a,b)=>a.priority-b.priority)[0];if(low.priority>=priority)return false;
 set.delete(low);stop(low);return true;
}
function sample(kind,bus,set,cap,priority,level=1){
 if(!makeRoom(set,cap,priority))return false;
 const b=bufferFor(kind);if(!b)return false;
 const source=ctx.createBufferSource(),g=ctx.createGain();source.buffer=b;g.gain.value=level;
 source.connect(g);g.connect(bus);track(source,g,set,priority);
 // Small deterministic-by-time variation avoids machine-gun identical hits.
 if(['sword','bow','hit','heavy','enemyStrike'].includes(kind))source.playbackRate.value=.96+.08*Math.random();
 source.start();return true;
}
const cooldown={perfectDodge:300,perfectGuard:300,bossOpen:600,foxCombo:240,catCombo:240,flowerCombo:240,dreamCombo:240,hit:90,heavy:110,crit:150,hurt:180,enemyWarn:340,bossWarn:200,dragonWarn:250,enemyStrike:180,dragonStrike:220,heal:230,loot:150,rare:300,combo:170};
export function audioEffect(kind,level=1){
 if(!running()||!sfxVolume||!CUES[kind])return;
 const now=ctx.currentTime*1000;if(now-(lastCue.get(kind)??-Infinity)<(cooldown[kind]||95))return;
 try{if(sample(kind,sfxBus,voices,MAX_EFFECTS,cuePriority(kind),Math.max(.12,Math.min(1,level))*.64))lastCue.set(kind,now);}catch{}
}
function note(f,d,gainValue,type='sine',when=ctx.currentTime){
 if(musicVoices.size>=MAX_MUSIC)return;
 const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=f;
 g.gain.setValueAtTime(.0001,when);g.gain.exponentialRampToValueAtTime(gainValue,when+.035);g.gain.exponentialRampToValueAtTime(.0001,when+d);
 o.connect(g);g.connect(musicBus);track(o,g,musicVoices,1);o.start(when);o.stop(when+d+.03);
}
function musicTick(){
 if(!running()||!active||!musicVolume)return;
 try{
  const now=ctx.currentTime;if(nextBeat>now+.07)return;
  const [root,notes,ambience]=THEMES[theme]||(['frostwood','glacier','blizzard','permafrost'].includes(theme)?THEMES.frost:THEMES.forest);
  const interval=boss ? .48 : .86,n=beat++,step=notes[n%notes.length],f=root*2**(step/12);
  const when=now+.025;nextBeat=now+interval;
  note(f,boss ? .36 : .68,boss ? .075 : .10,'sine',when);
  if(n%2===0)note(root/2*(n%8<4?1:1.5),boss ? .40 : 1.15,boss ? .13 : .085,'triangle',when);
  if(n%4===0)note(f*1.5,.48,.042,'sine',when+.08);
  if(n%8===0&&!boss)sample(ambience,musicBus,musicVoices,MAX_MUSIC,1,.14);
  if(boss&&n%2===0)sample('heavy',musicBus,musicVoices,MAX_MUSIC,1,.09);
 }catch{}
}
