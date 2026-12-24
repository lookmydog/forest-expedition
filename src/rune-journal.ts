import glyphData from './rune-glyphs.json';
import {ALPHABET,RUNE_WORDS,mechanismWords,RUNE_MECHANISM_NAMES} from './rune-quest.mjs';
const ns='http://www.w3.org/2000/svg';
function element(tag:string,cls:string,text?:string){const e=document.createElement(tag);e.className=cls;if(text!==undefined)e.textContent=text;return e;}
function glyph(c:string){const data=(glyphData.glyphs as any)[c],svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('aria-hidden','true');
 const path=document.createElementNS(ns,'path');path.setAttribute('d',data.d);path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','5.6');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');svg.append(path);
 for(const d of data.dots){const circle=document.createElementNS(ns,'circle');for(const k of ['cx','cy','r'])circle.setAttribute(k,String(d[k]));circle.setAttribute('fill','currentColor');svg.append(circle);}return svg;}
// Keep the original vector paths exact; the painted stone is only the backing.
export function runeStone(c?:string){
 const face=element('span','runeStone'+(c?'':' runeStoneUnknown'));
 face.append(c?glyph(c):element('span','runeUnknown','？'));
 return face;
}
export function runeWord(word:string,known:string){const row=element('div','runeWord');for(const c of word){const tile=element('span','runeLetter');tile.append(runeStone(c==='?'?undefined:c),element('small','',known.includes(c)?c:'？'));row.append(tile);}return row;}
export function clueRows(rows:string[][],known:string){
 const wrap=element('div','runeClueRows');
 for(const row of rows){const line=element('div','runeSentence');for(const w of row){if(w==='ON'||['→','=','≠'].includes(w))line.append(element('span','runeArrow',w==='ON'?'點亮':w));else line.append(runeWord(w,known));}wrap.append(line);}return wrap;
}
export function runeGlossary(words:string[],known:string){
 const glossary=element('div','runeGlossary');for(const word of words){if(!RUNE_WORDS[word])continue;const option=element('div','runeMeaning');option.append(element('b','',RUNE_WORDS[word]),runeWord(word,known));glossary.append(option);}return glossary;
}
function questCard(title:string,q:any,known:string,lexicon:boolean,source:string,target:string){
 const m=q.mechanism,card=element('section','runeCard');card.append(element('h3','',title+' · '+RUNE_MECHANISM_NAMES[m.kind]),element('p','runeStatus',q.solved?'✓ 封印已解除':!lexicon?'前往回廊閱讀精靈古籍':!q.seen?source:target));
 if(m.fragment&&!m.fragment.restored){
  const f=m.fragment,line=element('div','runeFragmentClues');
  if(q.partSeen)line.append(element('p','runeStatus','首段石碑 · 缺字'),runeWord(f.word.slice(0,f.at)+'?'+f.word.slice(f.at+1),known));
  if(q.endSeen)line.append(element('p','runeStatus','後段石碑 · 殘片'),runeWord(f.word[f.at],known));
  if(q.partSeen||q.endSeen)card.append(line);
  if(q.seen)card.append(element('p','runeStatus','回到精靈機關，先嵌回殘片，再操作封印。'));
 }else if(q.seen)card.append(clueRows(m.clues,known),element('p','runeStatus',q.notice||'刻文提供位置、光路或共鳴規則；靠近精靈機關進入操作畫面。'));
 if(lexicon){card.append(element('h4','','古籍詞彙對照'),runeGlossary(mechanismWords(m),known));}
 return card;
}
export function renderRuneJournal(root:HTMLElement,known:string,state:any){
 const nodes:HTMLElement[]=[element('p','muted','森語刻文由 26 個符號構成。靠近古籍或石碑停留閱讀；找到的字母永久保留，問號代表尚未辨識；可比對古籍中的完整字形與中文詞義，不必一次學會所有字母。')];
 const m=state?.graph;
 if(m){nodes.push(questCard('委託・失落的精靈密庫',m.runeVault,known,m.runeLexicon,m.runeVault.mechanism.fragment&&!m.runeVault.partSeen?'第一間魔物廳閱讀首段石碑，再找第二間後段':'清除第二間魔物廳，閱讀密庫石碑','返回第一間魔物廳，調查精靈機關'));
  if(m.runeEvent)nodes.push(questCard('支線・精靈星印殿',m.runeEvent,known,m.runeLexicon,'在星印殿外側魔物廳閱讀星印石碑','進入精靈星印殿，調查精靈機關'));}
 if(!m&&!state?.room?.puzzle){const intro=element('section','runeCard');intro.append(element('h3','','學者委託・失落精靈密庫'),element('p','runeStatus','學者在古森發現封印門。進入任一劇情地牢後，讀回廊的古籍、尋找魔物廳石碑，解讀古文並操作精靈機關，可開啟隱藏密庫。每次遠征重新生成線索，已學字母可跨職業保留。選擇性支線，不影響首領通關。'));nodes.push(intro);}
 if(state?.room?.event==='secret'&&state.room.puzzle)nodes.push(questCard('奇遇・精靈密室',state.room.puzzle,known,state.room.puzzle.seen,'閱讀密室石碑','調查精靈機關'));
 nodes.push(element('h3','',`古文字母收藏 ${known.length}/26`));
 const grid=element('div','runeGrid');for(const c of ALPHABET){const tile=element('div','runeTile'+(known.includes(c)?' learned':''));if(known.includes(c))tile.append(runeStone(c),element('b','',c));else tile.append(runeStone(),element('b','','未發現'));grid.append(tile);}nodes.push(grid);root.replaceChildren(...nodes);
}
