// Mechanics are expedition-local. No answer is awarded by merely walking near a prop.
export const RUNE_MECHANISM_NAMES={mural:'殘缺壁畫',beam:'精靈導光陣',resonance:'元素共鳴陣'};
const TOP=['SUN','MOON','STAR'],BOTTOM=['WAVE','ROOT','ICE','VINE'];
const SETS=[['SUN','MOON','WAVE','LEAF'],['FIRE','ICE','DUSK','LIGHT'],['STAR','MOON','WIND','ROOT'],['BLOOM','WOLF','VINE','CROWN']];
const BEAM_GATES=[TOP,['FIRE','ICE','STAR'],['BLOOM','CROWN','ROOT'],['WOLF','LEAF','WIND'],['DUSK','LIGHT','WAVE']];
const MIRRORS=[[1,2],[1,0],[0,0],[0,1],[1,4]],GATES=[0,1,4];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const hash=(value)=>{let x=value|0;x=Math.imul(x^(x>>>16),0x45d9f3b);x=Math.imul(x^(x>>>16),0x45d9f3b);return (x^(x>>>16))>>>0;};
function random(seed){let n=seed;return ()=>{n=hash(n+0x9e3779b9);return n/4294967296;};}
function shuffle(a,r){const out=[...a];for(let i=out.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
const choice=(a,r)=>a[Math.floor(r()*a.length)];
// Grid ray tracing: a real path from the left edge. A slash and a backslash
// reflect both axes; every destination is reachable, loops stop safely.
export function traceRuneBeam(orient,gateWords){
 let x=-1,y=2,dx=1,dy=0;const points=[[-.5,2.5]],visited=new Set();
 for(let step=0;step<60;step++){
  x+=dx;y+=dy;
  if(x<0||x>=5||y<0||y>=5){
   points.push([clamp(x+.5,0,5),clamp(y+.5,0,5)]);
   return {points,hit:x===5?gateWords[GATES.indexOf(y)]||null:null};
  }
  points.push([x+.5,y+.5]);
  const k=x+','+y+','+dx+','+dy;if(visited.has(k))return {points,hit:null};visited.add(k);
  const i=MIRRORS.findIndex(([mx,my])=>mx===x&&my===y);
  if(i>=0){[dx,dy]=orient[i]?[dy,dx]:[-dy,-dx];}
 }
 return {points,hit:null};
}
export function makeRuneMechanism(index=0,roll=0,variant=0){
 const seed=hash(Math.floor(clamp(Number(roll)||0,0,.999999999)*1e9)+index*239+variant*821),r=random(seed),kind=index<4?(variant===0?'mural':choice(['mural','beam'],r)):index<10?choice(['beam','resonance'],r):choice(['mural','beam','resonance'],r);
 let m;
 if(kind==='mural'){
  const solution=[choice(TOP,r),choice(BOTTOM,r)],options=shuffle([...solution,...shuffle([...TOP,...BOTTOM].filter(w=>!solution.includes(w)),r).slice(0,index<4?2:3)],r);
  m={kind,solution,options,slots:[null,null],clues:[[solution[0],'→','LEAF'],[solution[1],'→','ROOT']]};
 }else if(kind==='beam'){
  const gates=shuffle(index===4?TOP:choice(BEAM_GATES,r),r),target=choice(gates,r),orient=MIRRORS.map(()=>Math.floor(r()*2));
  if(traceRuneBeam(orient,gates).hit===target)orient[0]^=1;
  m={kind,target,gates,orient,mirrors:MIRRORS.map(v=>[...v]),gateRows:[...GATES],clues:[['LIGHT','→',target]]};
 }else{
  const words=choice(SETS,r),anchor=choice([words[0],words[1]],r),options=shuffle(words,r),solution=[anchor,anchor===words[0]?words[3]:words[2]];
  m={kind,options,anchor,solution,active:[],clues:[[words[0],'≠',words[1]],[words[1],'=',words[2]],[words[0],'=',words[3]],[anchor,'ON']]};
 }
 // Third-chapter vaults require two tablets, plus a restored word before
 // the board unlocks. Side rooms can be solved with their own local tablet.
 if(index>=10&&variant===0){
  const word=kind==='beam'?m.target:kind==='mural'?m.solution[0]:m.anchor,at=Math.floor(r()*word.length),letter=word[at],others=shuffle([...new Set(word+'ABCDEFGHIJKLMNOPQRSTUVWXYZ')].filter(c=>c!==letter),r).slice(0,3);
  m.fragment={word,at,choices:shuffle([letter,...others],r),selected:null,restored:false};
 }
 return m;
}
export function mechanismWords(m){
 if(!m)return [];
 return [...new Set([...m.clues.flat().filter(w=>/^[A-Z]{2,}$/.test(w)&&w!=='ON'),...(m.options||[]),...(m.gates||[]),...(m.fragment?[m.fragment.word]:[])])];
}
export function mechanismReady(q,lexicon=true){return !!(q?.mechanism&&q.seen&&lexicon);}
export function mechanismComplete(m){
 if(m.fragment&&!m.fragment.restored)return false;
 if(m.kind==='mural')return m.slots.every((w,i)=>w===m.solution[i]);
 if(m.kind==='beam')return traceRuneBeam(m.orient,m.gates).hit===m.target;
 if(m.kind==='resonance')return m.active.length===m.solution.length&&m.solution.every(w=>m.active.includes(w));
 return false;
}
export function manipulateRune(q,action,lexicon=true){
 if(!mechanismReady(q,lexicon)||q.solved||!action||typeof action!=='object')return false;
 const m=q.mechanism,f=m.fragment;
 const {type,value,index}=action;
 if(f&&!f.restored){
  if(type==='fragment'&&typeof value==='string'&&f.choices.includes(value)){f.selected=value;q.notice='';return true;}
  if(type==='confirm'&&f.selected){if(f.selected===f.word[f.at]){f.restored=true;q.notice='刻文已復原 · 解讀新線索，操作機關';}else q.notice='殘片不符 · 可重新選擇';return true;}
  if(type==='reset'){f.selected=null;q.notice='已重置殘片';return true;}
  return false;
 }
 if(type==='slot'&&m.kind==='mural'&&Number.isInteger(index)&&index>=0&&index<2&&(value===null||m.options.includes(value))){m.slots[index]=value;if(value!==null&&m.slots[1-index]===value)m.slots[1-index]=null;}
 else if(type==='rotate'&&m.kind==='beam'&&Number.isInteger(index)&&index>=0&&index<m.orient.length)m.orient[index]^=1;
 else if(type==='toggle'&&m.kind==='resonance'&&m.options.includes(value)){if(m.active.includes(value))m.active=m.active.filter(w=>w!==value);else m.active.push(value);}
 else if(type==='reset'){if(m.kind==='mural')m.slots=[null,null];if(m.kind==='beam')m.orient=[...m.initial];if(m.kind==='resonance')m.active=[];}
 else if(type==='confirm'){
  if(mechanismComplete(m)){q.solved=true;q.notice='古印共鳴・封印解除';}
  else q.notice=m.kind==='beam'?'光路尚未抵達古文指定的門扉':m.kind==='mural'?'符石與壁畫的刻文不符':'共鳴狀態與刻文規則不符';
  return true;
 }else return false;
 q.notice='';return true;
}
// Saved state never shares the initial orientation array with mutable state.
export function initializeRuneMechanism(m){if(m.kind==='beam')m.initial=[...m.orient];return m;}
