import {runeStone,runeWord,clueRows,runeGlossary} from './rune-journal';
import {RUNE_WORDS,mechanismWords} from './rune-quest.mjs';
import {traceRuneBeam,RUNE_MECHANISM_NAMES} from './rune-mechanism.mjs';
const el=(tag:string,cls='',text='')=>{const e=document.createElement(tag);e.className=cls;if(text)e.textContent=text;return e;};
const button=(text:string,cls:string,click:()=>void)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=text;b.onclick=click;return b;};
const symbols:Record<string,string>={SUN:'☀',MOON:'☾',STAR:'✦',WAVE:'≋',ROOT:'♧',ICE:'❄',VINE:'❧',LEAF:'❧',FIRE:'♨',LIGHT:'✧',DUSK:'◐',WIND:'∿',BLOOM:'✿',WOLF:'◇',CROWN:'♛'};
const info:Record<string,string>={mural:'刻文箭頭指出符石與壁畫的關係。先選上方或下方的缺口，再選符石；可更換，最後確認。',beam:'點擊晶石旋轉 90°，觀察實際光路。將光束導向刻文指定的門，再確認。',resonance:'點擊符石切換亮起／熄滅。＝為相同狀態，≠為相反狀態；點亮表示該符石必須亮起。'};
const svgNS='http://www.w3.org/2000/svg';
function svg(tag:string,attrs:Record<string,string|number>){const e=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));return e;}
export function createRuneMechanismView(panel:HTMLElement,read:()=>any,dispatch:(scope:string,a:any)=>boolean,known:()=>string,close:()=>void){
 const body=panel.querySelector<HTMLElement>('#mechanismBody')!,title=panel.querySelector<HTMLElement>('#mechanismTitle')!,closeButton=panel.querySelector<HTMLButtonElement>('#mechanismClose')!;
 let scope='',slot=0,glossaryOpen=false;
 const go=(a:any)=>{if(dispatch(scope,a))render();};
 const render=()=>{
  const c=read();if(!c||c.scope!==scope){close();return;}
  const q=c.q,m=q.mechanism,k=known(),f=m.fragment;
  title.textContent=RUNE_MECHANISM_NAMES[m.kind]+(f&&!f.restored?' · 復原刻文':'');
  const content=el('div','mechanismContent');
  if(q.solved){const success=el('div','mechanismSuccess');success.append(el('div','mechanismSeal','✓'),el('h3','','古印共鳴・封印解除'),el('p','','解謎成功，返回地圖領取密庫獎勵。'));content.append(success,button('返回地圖','primary',close));body.replaceChildren(content);return;}
  if(f&&!f.restored){
   content.append(el('p','mechanismHint','已找到兩處刻文殘片。比對古籍詞彙，選取缺少的字形，復原石板後才能解讀機關。'));
   const parts=el('div','mechanismFragments');const a=el('div','fragmentPiece');a.append(el('b','','首段石碑'),runeWord(f.word.slice(0,f.at)+(f.selected||'?')+f.word.slice(f.at+1),k));const b=el('div','fragmentPiece');b.append(el('b','','後段殘片'),runeStone(f.word[f.at]));parts.append(a,b);content.append(parts);
   const options=el('div','mechanismOptions fragmentOptions');for(const v of f.choices){const b=button('','runeChoice',()=>go({type:'fragment',value:v}));b.setAttribute('aria-label','刻文 '+(k.includes(v)?v:'候選符石 '+(f.choices.indexOf(v)+1)));b.dataset.glyph=v;b.setAttribute('aria-pressed',String(f.selected===v));b.append(runeStone(v));options.append(b);}content.append(options);
  }else{
   content.append(el('p','mechanismHint',info[m.kind]),clueRows(m.clues,k));
   if(m.kind==='mural'){
    const stage=el('div','muralStage'),art=el('div','muralArtwork');
    for(let i=0;i<2;i++){const b=button('','muralSlot '+(i===0?'upper':'lower'),()=>{slot=i;render();});b.setAttribute('aria-label',(i===0?'上方・樹葉':'下方・樹根')+' 缺口'+(m.slots[i]?' '+RUNE_WORDS[m.slots[i]]:' 未放置'));b.setAttribute('aria-pressed',String(slot===i));b.dataset.slot=String(i);b.append(el('span','slotSymbol',m.slots[i]?symbols[m.slots[i]]||'◇':'＋'),el('small','',i===0?'葉':'根'));art.append(b);}stage.append(art);
    const options=el('div','mechanismOptions');for(const w of m.options){const b=button('','runeChoice',()=>{const index=slot;if(!m.slots[1-index])slot=1-index;go({type:'slot',index,value:w});});b.dataset.word=w;b.setAttribute('aria-label','嵌入'+RUNE_WORDS[w]);b.setAttribute('aria-pressed',String(m.slots.includes(w)));b.append(el('span','elementSymbol',symbols[w]||'◇'),runeWord(w,k));options.append(b);}stage.append(options);content.append(stage);
   }else if(m.kind==='beam'){
    const stage=el('div','beamLayout'),grid=el('div','beamGrid'),gates=el('div','beamGates'),trace=traceRuneBeam(m.orient,m.gates),s=svg('svg',{viewBox:'0 0 5 5','aria-hidden':'true',class:'beamRay'});
    for(let i=0;i<=5;i++){s.append(svg('path',{d:'M '+i+' 0 V 5 M 0 '+i+' H 5',stroke:'#bca97955','stroke-width':.022,fill:'none'}));}
    const pts=trace.points.map((a:number[])=>a.join(',')).join(' ');s.append(svg('polyline',{points:pts,stroke:'#e1b25e','stroke-width':.15,'stroke-linejoin':'round',fill:'none',opacity:.52}),svg('polyline',{points:pts,stroke:'#fff0ba','stroke-width':.045,'stroke-linejoin':'round',fill:'none'}));grid.append(s,el('span','beamSource','✦'));
    for(const [i,[x,y]] of m.mirrors.entries()){const b=button('','beamMirror',()=>go({type:'rotate',index:i}));b.dataset.mirror=String(i);b.style.left=(20*x)+'%';b.style.top=(20*y)+'%';b.setAttribute('aria-label','晶石 '+(i+1)+' 旋轉90度 '+(m.orient[i]?'反斜':'斜向'));const cr=el('span','mirrorCrystal'+(m.orient[i]?' reflected':''));b.append(cr);grid.append(b);}
    for(const [i,w] of m.gates.entries()){const gate=el('div','beamGate'+(trace.hit===w?' lit':''));gate.style.top=(20*m.gateRows[i])+'%';gate.append(el('span','elementSymbol',symbols[w]||'◇'),runeWord(w,k));gate.setAttribute('aria-label',RUNE_WORDS[w]+'門'+(trace.hit===w?' 已照亮':''));gates.append(gate);}
    stage.append(grid,gates);content.append(stage,el('p','mechanismFeedback',trace.hit?'光束抵達：'+RUNE_WORDS[trace.hit]+'門':'光束尚未接通門扉'));
   }else{
    const stage=el('div','resonanceBoard');for(const w of m.options){const b=button('','resonanceStone'+(m.active.includes(w)?' active':''),()=>go({type:'toggle',value:w}));b.dataset.word=w;b.setAttribute('aria-label',RUNE_WORDS[w]+(m.active.includes(w)?' 已點亮':' 已熄滅'));b.setAttribute('aria-pressed',String(m.active.includes(w)));b.append(el('span','elementSymbol',symbols[w]||'◇'),runeWord(w,k),el('small','',m.active.includes(w)?'已點亮':'已熄滅'));stage.append(b);}content.append(stage);
   }
  }
  const details=document.createElement('details');details.className='mechanismGlossary';details.open=glossaryOpen;details.ontoggle=()=>{glossaryOpen=details.open;};details.append(el('summary','','古籍詞彙對照（協助解讀）'),runeGlossary(mechanismWords(m),k));content.append(details);
  const feedback=el('p','mechanismFeedback',q.notice||'可自由調整，錯誤不扣血。');feedback.setAttribute('role','status');content.append(feedback);
  const controls=el('div','mechanismControls');controls.append(button('重置','camp',()=>go({type:'reset'})),button(f&&!f.restored?'嵌回殘片':'確認機關','primary',()=>go({type:'confirm'})));content.append(controls);
  body.replaceChildren(content);
 };
 closeButton.onclick=close;
 panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close();}if(e.key==='Tab'){const buttons=[...panel.querySelectorAll<HTMLElement>('button:not([disabled]),summary')];if(!buttons.length)return;if(e.shiftKey&&document.activeElement===buttons[0]){e.preventDefault();buttons.at(-1)?.focus();}else if(!e.shiftKey&&document.activeElement===buttons.at(-1)){e.preventDefault();buttons[0].focus();}}});
 return {open(c:any){scope=c.scope;slot=0;glossaryOpen=false;panel.hidden=false;render();panel.querySelector('.panel')?.scrollTo({top:0});closeButton.focus();},render};
}
