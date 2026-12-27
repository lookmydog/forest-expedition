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
  const m=f.text.match(/^(?:爆擊\s*|流血\s*|中毒\s*)?(\d+)$/);
  if(!m)return null;
  value=m[1];style=f.crit||f.text.startsWith('爆擊')?'critical':f.dot||/流血|中毒/.test(f.text)?'dot':'normal';
 }else if(f.kind==='hurt'){
  const m=f.text.match(/^(?:中毒\s*|流血\s*|燃燒\s*)?[−-](\d+)$/);
  if(!m)return null; value='−'+m[1];style=/中毒|流血|燃燒/.test(f.text)?'dotHurt':'hurt';
 }else if(f.kind==='heal'){
  const m=f.text.match(/\+(\d+)$/);if(!m)return null;value='+'+m[1];style='heal';
 }else if(f.text==='MISS'){value='MISS';style='miss';}
 else return null;
 const presets={normal:[48,'#ffe8bc'],critical:[66,'#ffc34d'],hurt:[51,'#ef644b'],dot:[38,'#d4b1ff'],dotHurt:[39,'#ff9cdb'],heal:[50,'#a8ed9b'],miss:[38,'#d8e3e7']};
 const [size,color]=presets[style],ttl=Math.max(0,Number(f.ttl)||0),duration=Math.max(.01,Number(f.visualDuration)||.7),progress=clamp(1-ttl/duration);
 // Fast upward impulse, slight rebound, then hang/fade. The brush glyph itself
 // stays crisp: scale the bitmap rather than rerasterizing a system font.
 const launch=1-Math.pow(1-clamp(progress/.46),3);
 const settle=clamp((progress-.46)/.54);
 const pop=progress<.15?(.78+.52*Math.sin(progress/.15*Math.PI/2)):1+.30*Math.exp(-(progress-.15)*9)*Math.cos((progress-.15)*Math.PI*7);
 const rise=style==='critical'?22+64*launch-9*settle:17+47*launch-6*settle;
 const alpha=progress<.66?1:1-Math.pow(clamp((progress-.66)/.34),1.3);
 return {text:value+(style==='critical'?' ★':''),style,color,size,scale:reduced?1:pop,alpha:reduced?1:alpha,rise:reduced?0:rise,drift:reduced?0:launch*(style==='critical'?20:12),rotation:reduced?0:(style==='critical'?-.13:-.09)+.035*settle,burst:reduced?0:Math.max(0,1-progress/.34),priority:style==='critical'||style==='hurt'?0:style==='heal'||style==='dotHurt'?1:2};
}
// Per-target lanes are deterministic, bounded, and never consume extra combat events.
export function numberLayout(events,{cheap=false,reduced=false}={}){
 const limit=cheap?18:32,positions=new Map(),out=[];
 const items=events.map(f=>({f,p:combatFloat(f,reduced)})).filter(x=>x.p).sort((a,b)=>a.p.priority-b.p.priority||a.f.ttl-b.f.ttl);
 for(const {f,p} of items){
  if(out.length>=limit)break;
  const key=Math.round(f.x/36)+':'+Math.round(f.y/36),n=positions.get(key)||0;
  if(n>=4)continue;
  positions.set(key,n+1);
  out.push({...p,x:f.x+(n===0?p.drift:(n%2?1:-1)*(Math.ceil(n/2)*29+p.drift)),y:Math.max(32,f.y-p.rise-17-n*19)});
 }
 return out;
}
