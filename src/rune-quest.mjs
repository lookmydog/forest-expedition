import {makeRuneMechanism,initializeRuneMechanism,mechanismWords} from './rune-mechanism.mjs';
// Original A–Z script. Quest facts are expedition-local; learned letters survive
// in the existing character backup. Recognition, not English typing, is required.
export const ALPHABET='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const RUNE_WORDS={SUN:'太陽',MOON:'月亮',LEAF:'樹葉',STAR:'星辰',ROOT:'樹根',WIND:'風',FIRE:'火焰',WAVE:'水波',ICE:'冰晶',BLOOM:'花朵',CROWN:'王冠',WOLF:'狼',KEY:'鑰匙',GATE:'門扉',LIGHT:'光',DUSK:'黃昏',VINE:'藤蔓',QUIET:'寂靜',EXILE:'放逐'};
export const cleanLetters=v=>[...ALPHABET].filter(c=>typeof v==='string'&&v.includes(c)).join('');
export const learnLetters=(profile,letters)=>profile.runeLetters=cleanLetters((profile.runeLetters||'')+letters);
export function runeQuest(index=0,roll=0,variant=0){
 return {mechanism:initializeRuneMechanism(makeRuneMechanism(index,roll,variant)),seen:false,solved:false,last:'',hold:0,notice:''};
}
export function readingLetters(index,quests){
 const extra=ALPHABET.slice((index*2)%26,(index*2)%26+2);
 return cleanLetters(extra+quests.map(q=>[...new Set(mechanismWords(q.mechanism).join(''))].slice(0,2).join('')).join(''));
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
export function transcript(word,known){return [...word].map(c=>known.includes(c)?c:'？').join('');}

export {mechanismWords,RUNE_MECHANISM_NAMES} from './rune-mechanism.mjs';
