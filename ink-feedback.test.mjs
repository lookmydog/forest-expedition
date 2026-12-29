import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync,existsSync} from 'node:fs';
import {combatFloat,numberLayout,floatBounds,inkFrame,INK_FX_COUNT,INK_FX_CELL} from './src/ink-feedback.mjs';
import {MOTION_SHEETS,motionCell} from './src/actor-motion.mjs';
import {PATROL_ATLASES,PATROL_CELL} from './src/patrol-motion.mjs';
const base={x:100,y:200,ttl:.6,visualDuration:.7};
test('ink damage labels derive from reported actual events, including old LAN critical text',()=>{
 for(const [kind,text,detail,style,shown] of [
  ['damage','126',{},'normal','126'],['damage','爆擊 248',{},'critical','248 ★'],
  ['damage','12',{dot:true},'dot','12'],['hurt','−37',{},'hurt','−37'],
  ['hurt','中毒 −3',{},'dotHurt','−3'],['heal','花神 +85',{},'heal','+85'],
  ['combo','MISS',{},'miss','MISS']]){
  const f=combatFloat({...base,kind,text,...detail});assert.equal(f.style,style);assert.equal(f.text,shown);
 }
 assert.equal(combatFloat({...base,kind:'combo',text:'完美閃避'}),null);
 assert.equal(combatFloat({...base,kind:'enemy',text:'攻擊'}),null);
});
test('floats drift and fade without modifying hit events; reduced motion stays still',()=>{
 const f={...base,kind:'damage',text:'126'},before=structuredClone(f);
 const first=combatFloat(f),late=combatFloat({...f,ttl:.05});assert(late.rise>first.rise);assert(late.alpha<first.alpha);
 assert.equal(combatFloat(f,true).rise,0);assert.deepEqual(f,before);
 const rows=numberLayout(Array.from({length:90},(_,i)=>({...f,x:i*40,kind:i===50?'hurt':'damage',text:i===50?'−8':'1'})),{cheap:true});
 assert(rows.length<=18);assert(rows.some(e=>e.style==='hurt'));
 const crowded=numberLayout(Array(80).fill(f));assert.equal(crowded.length,1);assert.equal(crowded[0].x,numberLayout([f])[0].x);
});
test('ink frame IDs preserve bounds; critical and incoming hit have separate artwork',()=>{
 assert.equal(inkFrame('hit','hitSpark',{crit:true}),5);assert.equal(inkFrame('hit','playerImpact'),8);
 assert.equal(inkFrame('moonBlade'),19);assert.equal(inkFrame('magePhoenixFlareA'),null);
 for(const art of ['slash','spin','fireShot','ice','lightning','arrow','foxFire','vineA','heal','enemyClaw','frostBearMistA','frostBearPillarA','frostBearIcicleA'])assert(inkFrame(art)>=0&&inkFrame(art)<INK_FX_COUNT);
});
const art='public/art/battle/';
function webp(name){const b=readFileSync(art+name+'.webp');assert(b.length>100);assert.equal(b.toString('ascii',8,12),'WEBP');if(b.toString('ascii',12,16)==='VP8X')return [b.readUIntLE(24,3)+1,b.readUIntLE(27,3)+1];if(b.toString('ascii',12,16)==='VP8 ')return [b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff];throw Error(name+' header');}
test('all 16 floors and approved atlas assets are offline-compatible and maintain published frame grids',()=>{
 for(const name of ['forest','marsh','ruins','temple','shrine','volcano','castle','moonprison','frost','astral','bloom','toxin','pollen','roots','rose','training'])assert.deepEqual(webp('floor-'+name),[768,512]);
 assert.deepEqual(webp('ink-vfx'),[6*INK_FX_CELL,6*INK_FX_CELL]);assert.deepEqual(webp('treant-flower-motion'),[576,144]);
 for(let i=0;i<MOTION_SHEETS.length;i++)assert.deepEqual(webp('actor-motion-'+i),[4*motionCell(i),4*motionCell(i)]);
 for(let i=0;i<PATROL_ATLASES.length;i++)assert.deepEqual(webp('patrol-'+i),[4*PATROL_CELL,PATROL_ATLASES[i].length*PATROL_CELL]);
 assert(existsSync('public/fonts/ink-damage.ttf'));assert(existsSync('public/fonts/ink-damage-LICENSE.txt'));
});
test('V2 brush numbers have a quick launch, overshoot, settle, late fade, and stable base size',()=>{
 const f={...base,kind:'damage',text:'爆擊 248',visualDuration:.7};
 const at=p=>combatFloat({...f,ttl:.7*(1-p)});
 const start=at(0),pop=at(.15),apex=at(.46),late=at(.9);
 assert(pop.scale>start.scale);assert(pop.scale>apex.scale);assert(apex.rise>pop.rise);assert(late.rise<apex.rise);assert.equal(pop.alpha,1);assert(late.alpha<1);assert.equal(pop.size,start.size);assert.equal(combatFloat({...f,ttl:.4},true).scale,1);
 assert(existsSync('public/art/battle/ink-digits.png'));assert(existsSync('public/art/battle/ink-digits.xml'));
});

test('crowded hits retain a few short-distance bounces; incoming damage and critical stay visible',()=>{
 for(const reduced of [false,true])for(const cheap of [false,true]){
  const events=[...Array.from({length:4},(_,i)=>({...base,x:460,y:250,kind:'damage',text:i===1?'爆擊 123':'32',target:'a'})),...Array.from({length:4},(_,i)=>({...base,x:480,y:255,kind:'damage',text:i===0?'護盾 −42':'108',target:'b'})),{...base,x:480,y:263,kind:'hurt',text:'−6',shielded:true,target:'p'}];
  const out=numberLayout(events,{reduced,cheap});assert(out.length<=4);assert(out.some(e=>e.style==='shieldHurt'));
  const only=numberLayout(events.slice(0,8),{reduced,cheap});assert(only.length>=1&&only.length<=4);assert(only.some(e=>e.style==='critical'));
 }
});
test('each new hit must wait a full 200ms before replacing an overlapping displayed hit',()=>{
 const hit=(text,born,x=460,target='a',now=1)=>({kind:'damage',text,x,y:250,target,ttl:.7-(now-born),visualDuration:.7});
 const old=hit('21',.7),early=hit('99',.899),next=hit('33',.9);
 assert.deepEqual(numberLayout([old,early],{time:1}).map(e=>e.text),['21']);
 assert.deepEqual(numberLayout([old,next],{time:1}).map(e=>e.text),['33']);
 const distant=hit('77',.899,720,'b');
 assert.equal(numberLayout([old,distant],{time:1}).length,2);
 const layered=numberLayout([old,hit('88',.9,480,'b')],{time:1});assert.deepEqual(layered.map(e=>e.text),['21','88']);
 const [a,b]=layered.map(e=>floatBounds(e));assert(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top,'new glyph overlaps older glyph');
});
test('hidden hits never reappear late, even when earlier hits expire; timestamps stay stable',()=>{
 const hidden=new Set(),hit=(text,born,now)=>({kind:'damage',text,x:460,y:250,target:'a',ttl:.7-now+born,visualDuration:.7});
 const draw=(time,hits)=>numberLayout(hits.map(([text,born])=>hit(text,born,time)),{time,hidden}).map(e=>e.text);
 assert.deepEqual(draw(1,[['12',.9],['24',.99]]),['12']);
 assert.deepEqual(draw(1.38,[['12',.9],['24',.99],['36',1.2]]),['36']);
 assert.deepEqual(draw(1.62,[['24',.99],['36',1.2]]),['36']);
 assert.deepEqual(draw(1.91,[]),[]);assert.equal(hidden.size,0);
});
test('dense area spell yields fewer visible numbers independently of motion and preserves original events',()=>{
 const events=Array.from({length:25},(_,i)=>({...base,x:400+i%5*15,y:300+Math.floor(i/5)*12,kind:'damage',text:String(10+i),target:'mob'+i}));
 const before=structuredClone(events);
 for(const reduced of [false,true]){
  const out=numberLayout(events,{reduced});assert(out.length>=2&&out.length<7);
  for(const n of out){const f=events.find(e=>e.target===n.target);const [solo]=numberLayout([f],{reduced});assert(Math.hypot(n.x-solo.x,n.y-solo.y)<=26);}
 }
 assert.deepEqual(events,before);
});

test('chosen short offsets are stable when surrounding glyphs disappear or new hits arrive',()=>{
 const placements=new Map(),hidden=new Set(),hit=(text,born,now,x)=>({kind:'damage',text,x,y:250,target:text,ttl:.7-now+born,visualDuration:.7});
 const draw=(time,events)=>numberLayout(events,{time,hidden,placements});
 const events=(t)=>[hit('10',.9,t,460),hit('20',.9,t,485),hit('30',.9,t,510)];
 const first=draw(1,events(1));assert(first.length>=2);const offsets=new Map(placements);
 draw(1.1,events(1.1).slice(1));
 for(const [k,v] of placements)assert.deepEqual(v,offsets.get(k));
 assert.deepEqual(draw(1.8,[]),[]);assert.equal(placements.size,0);
});
