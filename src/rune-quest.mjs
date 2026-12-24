// Original A–Z script. Quest facts are expedition-local; learned letters survive
// in the existing character backup. Recognition, not English typing, is required.
export const ALPHABET='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const RUNE_WORDS={SUN:'太陽',MOON:'月亮',LEAF:'樹葉',STAR:'星辰',ROOT:'樹根',WIND:'風',FIRE:'火焰',WAVE:'水波',ICE:'冰晶',BLOOM:'花朵',CROWN:'王冠',WOLF:'狼',KEY:'鑰匙',GATE:'門扉',LIGHT:'光',DUSK:'黃昏',VINE:'藤蔓',QUIET:'寂靜',EXILE:'放逐'};
const groups=[['SUN','MOON','LEAF'],['STAR','ROOT','WIND'],['FIRE','WAVE','ICE'],['BLOOM','CROWN','WOLF'],['GATE','LIGHT','DUSK'],['VINE','QUIET','EXILE']];
export const cleanLetters=v=>[...ALPHABET].filter(c=>typeof v==='string'&&v.includes(c)).join('');
export const learnLetters=(profile,letters)=>profile.runeLetters=cleanLetters((profile.runeLetters||'')+letters);
export function runeQuest(index=0,roll=0,variant=0){
 const choices=groups[(index+variant)%groups.length],n=index<4?1:index<10?2:3;
 const start=Math.max(0,Math.min(2,Math.floor(roll*3)+variant)%3);
 const order=Array.from({length:n},(_,i)=>choices[(start+i)%3]);
 // Different later-stage permutations, no repeated word in a single sentence.
 if(n>1&&(index+variant)%2)order.reverse();
 return {choices:[...choices],order,seen:false,progress:0,solved:false,last:'',hold:0,notice:''};
}
export function readingLetters(index,quests){
 const extra=ALPHABET.slice((index*2)%26,(index*2)%26+2);
 return cleanLetters(extra+quests.map(q=>[...new Set(q.order.join(''))].slice(0,2).join('')).join(''));
}
export function altarObjects(q,positions=[{x:280,y:190},{x:480,y:260},{x:680,y:190}]){
 return q.choices.map((word,i)=>({...positions[i],id:word,label:RUNE_WORDS[word],kind:'altar'}));
}
export const RUNE_HOLD=.72;
export function holdRune(q,p,objects,dt,allowed=true){
 const o=allowed&&objects.find(o=>Math.hypot(p.x-o.x,p.y-o.y)<39);
 if(!o){q.last='';q.hold=0;return null;}
 if(q.last!==o.id){q.last=o.id;q.hold=0;}
 if(q.hold>=RUNE_HOLD)return null;
 q.hold=Math.min(RUNE_HOLD,q.hold+dt);
 return q.hold>=RUNE_HOLD?o:null;
}
export function activateRune(q,word,lexicon=true){
 if(q.solved)return false;
 if(!lexicon||!q.seen){q.notice='尚未讀取完整古文線索';return false;}
 if(q.order[q.progress]!==word){q.progress=0;q.notice='祭壇沒有共鳴，請重新解讀古文；不扣血';return false;}
 q.progress++;
 q.solved=q.progress===q.order.length;
 q.notice=q.solved?'古印共鳴・封印解除':`共鳴 ${q.progress}/${q.order.length} · 依古文繼續`;
 return q.solved;
}
export function transcript(word,known){return [...word].map(c=>known.includes(c)?c:'？').join('');}
