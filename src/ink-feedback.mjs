// All values are presentation-only, driven by the existing authoritative FX events.
// Do not synthesize a hit, dodge, heal or critical hit that the engine did not report.
export const INK_WARNING={fill:0xC43231,progress:0xED5544,edge:0xFF7560,dark:0x662422};
export const INK_FX_CELL=160;
export const INK_FX_COUNT=36;
export const INK_FX_ATLAS='ink-vfx';
// New brush sprites cover shared primary attacks. Profession-specific skills,
// combos and evolutions not listed here retain their own distinct painted frames.
const common={slash:0,spin:2,charge:3,fireShot:12,ice:13,enemyIce:13,lightning:14,bolt:14,arrow:16,foxFire:18,moonBlade:19,moonStep:19,vineA:20,healBloomA:21,heal:10,enemyPoison:26,enemyHeavy:27,enemyClaw:1,enemyWing:23,enemyFire:12,guardWarrior:9,guardMage:15,moonBurst:35,summonFade:22,break:1,frostBearMistA:32,frostBearPillarA:33,frostBearIcicleA:34};
export function inkFrame(art,kind,detail){
 if(kind==='hitSpark')return detail?.crit?5:detail?.kindOfHit==='ice'?7:/moon/i.test(detail?.kindOfHit||'')?6:4;
 if(kind==='playerImpact')return 8;
 if(kind==='guard')return 15;
 if(kind==='charge')return 3;
 if(kind==='foxDoubleImpact')return 6;
 if(kind==='foxDoubleStrike')return 18;
 if(kind==='summonFade')return 22;
 return Object.hasOwn(common,art)?common[art]:null;
}
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export function combatFloat(f,reduced=false){
 if(!f||typeof f.text!=='string')return null;
 let value,style;
 if(f.kind==='damage'){
  const shield=f.text.match(/^護盾\s*[−-](\d+)$/);
  const m=f.text.match(/^(?:爆擊\s*|流血\s*|中毒\s*|燃燒\s*|感電\s*)?(\d+)$/);
  if(shield){value='−'+shield[1];style='shield';}
  else{if(!m)return null;value=m[1];style=f.crit||f.text.startsWith('爆擊')?'critical':f.dot||/流血|中毒|燃燒|感電/.test(f.text)?'dot':'normal';}
 }else if(f.kind==='hurt'){
  const m=f.text.match(/^(?:中毒\s*|流血\s*|燃燒\s*)?[−-](\d+)$/);
  if(!m)return null; value='−'+m[1];style=f.shielded?'shieldHurt':/中毒|流血|燃燒/.test(f.text)?'dotHurt':'hurt';
 }else if(f.kind==='heal'){
  const m=f.text.match(/\+(\d+)$/);if(!m)return null;value='+'+m[1];style='heal';
 }else if(f.text==='MISS'){value='MISS';style='miss';}
 else return null;
 const presets={normal:[48,'#ffe8bc'],critical:[66,'#ffc34d'],hurt:[51,'#ef644b'],shield:[43,'#9ce5f4'],shieldHurt:[48,'#9ce5f4'],dot:[38,'#d4b1ff'],dotHurt:[39,'#ff9cdb'],heal:[50,'#a8ed9b'],miss:[38,'#d8e3e7']};
 const [size,baseColor]=presets[style],color=style==='dot'&&f.text.startsWith('燃燒')?'#ffb168':style==='dot'&&f.text.startsWith('感電')?'#b8e7ff':baseColor,ttl=Math.max(0,Number(f.ttl)||0),duration=Math.max(.01,Number(f.visualDuration)||.7),progress=clamp(1-ttl/duration);
 // Fast upward impulse, slight rebound, then hang/fade. The brush glyph itself
 // stays crisp: scale the bitmap rather than rerasterizing a system font.
 const launch=1-Math.pow(1-clamp(progress/.46),3);
 const settle=clamp((progress-.46)/.54);
 const pop=progress<.15?(.78+.52*Math.sin(progress/.15*Math.PI/2)):1+.30*Math.exp(-(progress-.15)*9)*Math.cos((progress-.15)*Math.PI*7);
 const rise=style==='critical'?22+64*launch-9*settle:17+47*launch-6*settle;
 const alpha=progress<.66?1:1-Math.pow(clamp((progress-.66)/.34),1.3);
 return {text:value+(style==='critical'?' ★':''),style,color,size,scale:reduced?1:pop,alpha:reduced?1:alpha,rise:reduced?0:rise,drift:reduced?0:launch*(style==='critical'?20:12),rotation:reduced?0:(style==='critical'?-.13:-.09)+.035*settle,burst:reduced?0:Math.max(0,1-progress/.34),priority:style==='critical'||style==='hurt'?0:style==='heal'||style==='dotHurt'||style.startsWith('shield')?1:2};
}
// Width uses the authoritative bitmap font's 104px design and actual advance;
// reserve a small margin for rotation, pop-scale and separated adjacent targets.
export function floatBounds(p,x=p.x,y=p.y){
 const advance=c=>c===' '?24:c==='1'?46:c==='★'?49:61;
 const size=p.size*p.scale,raw=([...p.text].reduce((n,c)=>n+advance(c),0)+14)/104*size;
 const a=Math.abs(p.rotation||0),width=raw*Math.cos(a)+size*Math.sin(a)+12,height=size*Math.cos(a)+raw*Math.sin(a)+8;
 return {left:x-width/2,right:x+width/2,top:y-height/2,bottom:y+height/2,width,height};
}
const overlaps=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
// Nearby numbers can fan out a little; never move a glyph more than this
// compact envelope away from its own hit. Newer numbers may layer over old
// ones after 200ms. No synthetic hits, accumulated damage or long lanes.
export const FLOAT_MIN_HOLD=.2;
export const FLOAT_OFFSETS=Object.freeze([[0,0],[-24,0],[24,0],[-18,-18],[18,-18],[-18,18],[18,18],[0,-24],[0,24]]);
const overlapRatio=(a,b)=>Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top))/Math.max(1,Math.min(a.width*a.height,b.width*b.height));
export function numberLayout(events,{cheap=false,reduced=false,bosses=[],time=0,hidden,placements}={}){
 const limit=cheap?18:32,freshLimit=cheap?3:4,clusterLimit=cheap?5:6,out=[],reserved=[];
 for(const f of events){
  if(typeof f.text!=='string'||combatFloat(f,reduced)||!(/^(combo|archerStar|archerChase|archerBriar|mage|fox|cat|flower|dream|warrior)/.test(f.kind)))continue;
  const w=Math.min(180,Math.max(48,[...f.text].length*16+10));reserved.push({left:f.x-w/2,right:f.x+w/2,top:f.y-36,bottom:f.y-14});
 }
 for(const b of bosses)if(b.telegraph)reserved.push({left:b.x-77,right:b.x+77,top:b.y-133,bottom:b.y-67});
 const items=[];
 for(let i=0;i<events.length;i++){
  const f=events[i],p=combatFloat(f,reduced);if(!p||!(f.ttl>0))continue;
  const born=Math.round((time-Math.max(0,(Number(f.visualDuration)||.7)-f.ttl))*1000);
  const originX=f.floatOriginX??f.x,originY=f.floatOriginY??f.y;
  const key=JSON.stringify([born,f.kind,f.owner,f.target,f.text,Math.round(originX*10),Math.round(originY*10)]);
  const dir=(Math.round(originX)+Math.round(originY)*3+born)%2===0?1:-1;
  const vital=f.kind==='hurt'||f.kind==='heal';
  items.push({f,p,born,key,vital,i,originX,originY,dir,amount:Number(p.text.match(/\d+/)?.[0]||0)});
 }
 const keys=new Set(items.map(a=>a.key));
 if(hidden)for(const key of hidden)if(!keys.has(key))hidden.delete(key);
 if(placements)for(const key of placements.keys())if(!keys.has(key))placements.delete(key);
 const hide=a=>{hidden?.add(a.key);placements?.delete(a.key);};
 items.sort((a,b)=>a.born-b.born||Number(b.vital)-Number(a.vital)||a.p.priority-b.p.priority||b.amount-a.amount||a.i-b.i);
 function positioned(a,offset){
  const {f,p,dir}=a,[dx,dy]=offset,dim=floatBounds(p,0,0);
  const x=clamp(f.x+dir*p.drift+dx,dim.width/2,960-dim.width/2),y=clamp(f.y-p.rise-17+dy,dim.height/2+4,640-dim.height/2-4);
  const entry={...p,x,y,target:f.target};
  // Compare fixed peak extents rather than chasing the live jumping glyphs.
  const anchor=floatBounds({...p,scale:reduced?1:1.18},a.originX+dx,a.originY-17+dy);
  return {...a,entry,box:floatBounds(entry),anchor,offset};
 }
 const recent=(a,b)=>a.born-b.born<FLOAT_MIN_HOLD*1000;
 const near=(a,b)=>Math.abs(a.originX-b.originX)<100&&Math.abs(a.originY-b.originY)<78;
 for(const a of items){
  if(hidden?.has(a.key)||out.some(b=>b.key===a.key))continue;
  const local=out.filter(b=>near(a,b)),fresh=local.filter(b=>recent(a,b)&&!(a.vital&&!b.vital));
  if(fresh.length>=freshLimit&&!a.vital){hide(a);continue;}
  // Leave partial overlap among equally new numbers if necessary, but don't
  // cover most of a fresh glyph; mature glyphs are intentionally NOT blockers.
  // Keep the chosen position for the entire lifetime to prevent sideways jumps.
  const saved=placements?.get(a.key),options=saved?[saved]:FLOAT_OFFSETS;
  let chosen=null;
  for(const offset of options){
   const q=positioned(a,offset);
   if(!a.vital&&reserved.some(b=>overlaps(q.box,b)))continue;
   if(!saved&&fresh.some(b=>overlapRatio(q.anchor,b.anchor)>.40||overlapRatio(q.box,b.box)>.52))continue;
   chosen=q;break;
  }
  if(!chosen){hide(a);continue;}
  // Incoming HP / healing always wins. Otherwise erase a mature glyph only
  // when nearly entirely covered or when a local pool is full; smaller
  // overlaps remain visible underneath the new glyph.
  const replaceable=b=>a.vital&&!b.vital||(!b.vital||a.vital)&&!recent(a,b);
  const victims=out.filter(b=>replaceable(b)&&overlapRatio(chosen.box,b.box)>.84);
  while(local.length-local.filter(b=>victims.includes(b)).length>=clusterLimit||out.length-victims.length>=limit){
   const b=out.find(b=>!victims.includes(b)&&replaceable(b)&&(near(a,b)||out.length-victims.length>=limit));
   if(!b)break;victims.push(b);
  }
  if(local.length-local.filter(b=>victims.includes(b)).length>=clusterLimit||out.length-victims.length>=limit){hide(a);continue;}
  for(const b of victims){out.splice(out.indexOf(b),1);hide(b);}
  placements?.set(a.key,chosen.offset);out.push(chosen);
 }
 // Paint older first, newer above them; simultaneous vital/critical glyphs
 // win the topmost layer. Nothing here mutates HP or the original FX events.
 return out.sort((a,b)=>a.born-b.born||Number(a.vital)-Number(b.vital)||b.p.priority-a.p.priority||a.i-b.i).map(a=>a.entry);
}
