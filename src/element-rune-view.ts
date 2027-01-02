import {WEAPON_RUNES,canManageRunes,ownsWeaponRune,runeChoicePending,runeSocketItem,weaponRune} from './element-runes.mjs';
import {ELEMENTS,effectiveHitElement,skillElement} from './native-elements.mjs';
import {monsterCards,skillCatalog} from './engine.mjs';
const node=<K extends keyof HTMLElementTagNameMap>(tag:K,text='',cls='')=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e;};
const button=(text:string,cb:()=>void,disabled=false)=>{const b=node('button',text);b.type='button';b.disabled=disabled;b.onclick=cb;return b;};
const names=Object.keys(WEAPON_RUNES);
let context='',selectedItem='',selectedRune='fire';
export function renderElementRunes(host:HTMLElement,p:any,g:any,command:(c:any)=>void){
 const pr=p.profile,weapons=pr.inventory.filter((i:any)=>i.slot==='weapon'),can=canManageRunes(g);
 const id=p.job+':'+p.id;
 if(context!==id){context=id;selectedItem='';selectedRune='fire';}
 if(!weapons.some((i:any)=>i.id===selectedItem))selectedItem=pr.equipped.weapon||weapons[0]?.id||'';
 const item=weapons.find((i:any)=>i.id===selectedItem),socket=weaponRune(pr,item),choice=runeChoicePending(pr,selectedRune),owned=ownsWeaponRune(pr,selectedRune),other=runeSocketItem(pr,selectedRune);
 const rerender=()=>renderElementRunes(host,p,g,command);
 host.replaceChildren(node('h3','元素符文鑲嵌'),node('p','選擇武器 → 選擇符文 → 確認。免費拆卸、更換；卡片、詞條、強化與攻防數值保留。','muted'));
 const weapon=node('section','','runeUiPanel'),label=node('label','① 選擇武器'),list=node('select');
 list.setAttribute('aria-label','選擇鑲嵌武器');
 for(const w of weapons){const option=node('option',w.name+' +'+w.rank+(w.id===pr.equipped.weapon?' · 已裝備':'')+(w.elementRune?' · '+WEAPON_RUNES[w.elementRune]?.name:''));option.value=w.id;list.append(option);}
 if(!item){const o=node('option','尚無可鑲嵌的武器');o.value='';list.append(o);list.disabled=true;}
 list.value=selectedItem;list.onchange=()=>{selectedItem=list.value;rerender();};label.append(list);weapon.append(label);
 const slots=node('div','','runeUiSlots');
 const card=node('div','','runeUiSlot'),rune=node('div','','runeUiSlot');
 const existing=pr.cardSlots?.weapon;card.append(node('b','怪物卡片'),node('small',existing&&monsterCards[existing]?monsterCards[existing].name+'（不影響）':'未鑲嵌・獨立卡槽'));
 rune.append(node('b','元素符文槽'),node('small',socket?WEAPON_RUNES[socket].name:'目前空置'));
 if(socket)rune.append(button('免費拆卸',()=>command({type:'elementRuneRemove',item:item.id}),!can));
 slots.append(card,rune);weapon.append(slots);host.append(weapon);
 const picks=node('section','','runeUiPanel');picks.append(node('b',choice?'② 首次通關獎勵・自選一種':'② 選擇元素符文'));
 const options=node('div','','runeUiChoices');
 for(const key of names){const def=WEAPON_RUNES[key],has=ownsWeaponRune(pr,key),attached=runeSocketItem(pr,key),btn=button('',()=>{selectedRune=key;rerender();});btn.className='runeUiChoice';btn.setAttribute('aria-pressed',String(selectedRune===key));
  const im=node('img');im.src='/art/battle/element-rune-'+key+'.svg';im.alt='';const info=node('div');info.append(node('b',def.name),node('small',has?attached?'持有 1・已鑲嵌':'持有 1・可鑲嵌':runeChoicePending(pr,key)?'可領取':'尚未取得・可預覽'));btn.append(im,info);options.append(btn);}
 picks.append(options,node('p','第21／22關取得炎、岩；第26／27關取得霜、雷；第31／32關取得曜、影，各章首通二選一，下一關取得另一種。','muted'));
 if(choice)picks.append(button('領取'+WEAPON_RUNES[selectedRune].name,()=>command({type:'elementRuneClaim',rune:selectedRune}),!can));
 host.append(picks);
 const preview=node('section','','runeUiPanel');preview.append(node('b','③ 鑲嵌效果預覽'));
 const before=node('div','','runeUiCompare');
 const initial=node('div'),next=node('div');const job=p.job,defaultBasic=ELEMENTS[skillElement(job,'attack')];
 initial.append(node('small',item?.id===pr.equipped.weapon?'目前普攻':'所選武器普攻'),node('strong',socket?WEAPON_RUNES[socket].element+'屬性':defaultBasic));
 next.append(node('small','鑲嵌並裝備後'),node('strong',WEAPON_RUNES[selectedRune].element+'屬性'));
 before.append(initial,node('span','→'),next);preview.append(before,node('p',WEAPON_RUNES[selectedRune].effect,'runeUiEffect'),node('p','原生屬性、治療、護盾、召喚獸與原有聯攜效果保留；附加效果不重複疊加。','muted'));
 const affected=skillCatalog(job).filter(s=>effectiveHitElement({...p,trialElementRune:selectedRune},s.kind)!==skillElement(job,s.kind)).map(s=>s.name);
 if(affected.length)preview.append(node('p','可繼承符文的技能：'+affected.join('、'),'muted'));
 if(other&&other.id!==item?.id)preview.append(node('p','確認後將免費從「'+other.name+'」移轉符文。','runeUiEffect'));
 if(socket&&socket!==selectedRune)preview.append(node('p','原有「'+WEAPON_RUNES[socket].name+'」將回到收藏，不會消失。','muted'));
 for(const [a,b] of [['基礎攻擊、裝備詞條','不變'],['卡片與強化','保留'],['鑲嵌與拆卸','免費']]){const row=node('div','','runeUiLine');row.append(node('span',a),node('b',b));preview.append(row);}
 const confirm=button(!item?'需先取得武器':!can?'僅限營地整備':!owned?'尚未持有符文':socket===selectedRune?'已鑲嵌':(other&&other.id!==item.id?'確認移轉':'確認鑲嵌')+WEAPON_RUNES[selectedRune].name,()=>command({type:'elementRuneSocket',item:item.id,rune:selectedRune,from:other?.id||'',previous:socket}),!can||!item||!owned||socket===selectedRune);
 confirm.className='primary runeUiConfirm';preview.append(confirm);host.append(preview);
}
