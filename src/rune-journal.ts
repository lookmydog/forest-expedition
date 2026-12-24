import glyphData from './rune-glyphs.json';
import {ALPHABET,RUNE_WORDS} from './rune-quest.mjs';
const ns='http://www.w3.org/2000/svg';
function element(tag:string,cls:string,text?:string){const e=document.createElement(tag);e.className=cls;if(text!==undefined)e.textContent=text;return e;}
function glyph(c:string){const data=(glyphData.glyphs as any)[c],svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('aria-hidden','true');
 const path=document.createElementNS(ns,'path');path.setAttribute('d',data.d);path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','5.6');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');svg.append(path);
 for(const d of data.dots){const circle=document.createElementNS(ns,'circle');for(const k of ['cx','cy','r'])circle.setAttribute(k,String(d[k]));circle.setAttribute('fill','currentColor');svg.append(circle);}return svg;}
// Keep the original vector paths exact; the painted stone is only the backing.
function runeStone(c?:string){
 const face=element('span','runeStone'+(c?'':' runeStoneUnknown'));
 face.append(c?glyph(c):element('span','runeUnknown','？'));
 return face;
}
function runeWord(word:string,known:string){const row=element('div','runeWord');for(const c of word){const tile=element('span','runeLetter');tile.append(runeStone(c),element('small','',known.includes(c)?c:'？'));row.append(tile);}return row;}
function questCard(title:string,q:any,known:string,lexicon:boolean,source:string,target:string){
 const card=element('section','runeCard');card.append(element('h3','',title),element('p','runeStatus',q.solved?'✓ 封印已解除':!lexicon?'前往回廊閱讀精靈古籍':!q.seen?source:target));
 if(q.seen||q.partSeen||q.endSeen){const line=element('div','runeSentence');for(const [i,word] of q.order.entries()){if(i)line.append(element('span','runeArrow','→'));if(q.seen||(i===0&&q.partSeen)||(i>0&&q.endSeen))line.append(runeWord(word,known));else line.append(element('span','runeUnknownWord','未發現'));}card.append(line,element('p','runeStatus',q.notice||(q.seen?'依左至右解讀；祭壇附近停留啟動，錯誤可重試。':'尚有未發現的石碑片段。')));}
 if(lexicon){const glossary=element('div','runeGlossary');for(const word of q.choices){const option=element('div','runeMeaning');option.append(element('b','',RUNE_WORDS[word]),runeWord(word,known));glossary.append(option);}card.append(element('h4','','古籍詞彙對照'),glossary);}
 return card;
}
export function renderRuneJournal(root:HTMLElement,known:string,state:any){
 const nodes:HTMLElement[]=[element('p','muted','森語刻文由 26 個符號構成。靠近古籍或石碑停留閱讀；找到的字母永久保留，問號代表尚未辨識；可比對古籍中的完整字形與中文詞義，不必一次學會所有字母。')];
 const m=state?.graph;
 if(m){nodes.push(questCard('委託・失落的精靈密庫',m.runeVault,known,m.runeLexicon,m.runeVault.order.length===3&&!m.runeVault.partSeen?'第一間魔物廳閱讀首段石碑，再找第二間後段':'清除第二間魔物廳，閱讀密庫石碑','返回第一間魔物廳，依古文啟動祭壇'));
  if(m.runeEvent)nodes.push(questCard('支線・精靈星印殿',m.runeEvent,known,m.runeLexicon,'在星印殿外側魔物廳閱讀星印石碑','進入精靈星印殿，依序啟動祭壇'));}
 if(!m&&!state?.room?.puzzle){const intro=element('section','runeCard');intro.append(element('h3','','學者委託・失落精靈密庫'),element('p','runeStatus','學者在古森發現封印門。進入任一劇情地牢後，讀回廊的古籍、尋找魔物廳石碑，解讀古文並啟動祭壇，可開啟隱藏密庫。每次遠征重新生成線索，已學字母可跨職業保留。選擇性支線，不影響首領通關。'));nodes.push(intro);}
 if(state?.room?.event==='secret'&&state.room.puzzle)nodes.push(questCard('奇遇・精靈密室',state.room.puzzle,known,state.room.puzzle.seen,'閱讀密室石碑','依古文啟動祭壇'));
 nodes.push(element('h3','',`古文字母收藏 ${known.length}/26`));
 const grid=element('div','runeGrid');for(const c of ALPHABET){const tile=element('div','runeTile'+(known.includes(c)?' learned':''));if(known.includes(c))tile.append(runeStone(c),element('b','',c));else tile.append(runeStone(),element('b','','未發現'));grid.append(tile);}nodes.push(grid);root.replaceChildren(...nodes);
}
