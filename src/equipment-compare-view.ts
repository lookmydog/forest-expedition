import {compareEquipment} from './equipment-compare.mjs';
import {monsterCards,cardLabel,slotNames} from './engine.mjs';
function el<K extends keyof HTMLElementTagNameMap>(tag:K,text='',cls=''){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e;}
const fmt=(v:number,places:number)=>Number(v.toFixed(places)).toString();
type Metric=[string,string,string,number,boolean?];
const core:Metric[]=[
 ['hp','最大生命','',0],['mp','最大魔力','',0],['attack','單次普攻','',0],['critical','普攻暴擊','',0],
 ['dps','普攻理論 DPS','',1],['crit','暴擊率','%',1],['attackCd','普攻冷卻',' 秒',2,true],
 ['defense','滿血承傷降低','%',1],['effectiveHp','滿血有效生命','',0],['regen','MP 回復／秒','',2],
 ['move','正常移速','',1],['dashCd','閃避冷卻',' 秒',2,true],['potionHeal','藥水回復 HP','',0]
];
const situational:Metric[]=[
 ['lowDefense','低血（30% HP）減傷','%',1],['hazard','地形減傷','%',1],
 ['skill','中性技能通用傷害倍率','×',3],['opening','高血敵（90%）普攻倍率','×',3],
 ['execution','低血敵（20%）普攻倍率','×',3],['controlled','受控敵普攻倍率','×',3],['boss','首領普攻倍率','×',3],['healing','通用治癒倍率','×',3]
];
function matrix(rows:Metric[],a:any,b:any){
 const t=el('table','','gearCompareTable'),head=el('thead'),h=el('tr');
 for(const label of ['能力','目前','換裝後','差異'])h.append(el('th',label));head.append(h);t.append(head);
 const body=el('tbody');
 for(const [key,label,unit,d,lower] of rows){
  const old=Number(a[key]),next=Number(b[key]),delta=Number((next-old).toFixed(d)),sign=delta===0?'':(delta>0!==!!lower?'positive':'negative');
  const row=el('tr');row.append(el('th',label),el('td',fmt(old,d)+unit),el('td',fmt(next,d)+unit),el('td',delta===0?'—':(delta>0?'+':'')+fmt(delta,d)+(unit==='%'?' pp':unit),sign));body.append(row);
 }
 t.append(body);return t;
}
export function equipmentComparisonView(g:any,p:any,id:string,onEquip:()=>void,onClose:()=>void){
 const data=compareEquipment(g,p,id);if(!data)return null;
 const {item,current,before,after,sets}=data,host=el('section','','gearCompare');host.setAttribute('aria-label','換裝能力比較');
 host.append(el('h4',slotNames[item.slot]+' · 換裝能力比較'));
 const names=el('div','','gearCompareNames');
 for(const [name,q] of [['目前',current],['換裝後',item]] as const){const box=el('div');box.append(el('small',name),el('b',q?q.name+' +'+q.rank:'未裝備'));names.append(box);}
 host.append(names,el('p','以目前等級、天賦、卡槽與遠征加成重新計算；此預覽不會變更裝備。','muted'),matrix(core,before,after));
 const effects=el('div','','gearCompareEffects');
 effects.append(el('b','詞綴・秘寶・專屬效果'),el('p','目前：'+(data.beforeEffects.join('；')||'無')),el('p','換裝後：'+(data.afterEffects.join('；')||'無')));
 if(data.card){const card=monsterCards[data.card],rank=p.profile.cards?.[data.card]?.rank;if(card&&rank)effects.append(el('p','保留卡槽：'+card.name+' ★'+rank+'（'+cardLabel(data.card,rank)+'）'));}
 if(sets.length){effects.append(el('b','套裝件數與門檻'));for(const s of sets){effects.append(el('p',s.label+' '+s.before+' → '+s.after+' 件'));for(const e of s.gained)effects.append(el('p','啟用：'+e,'positive'));for(const e of s.lost)effects.append(el('p','失去：'+e,'negative'));}}
 if(!data.advanced)effects.append(el('p','區網模式不套用部分專屬、特殊詞綴與地牢秘寶效果。','muted'));
 host.append(effects);
 const extra=el('details','','gearCompareDetails');extra.append(el('summary','條件倍率與技能細節'),matrix(situational.filter(r=>r[0]!=='healing'||p.job==='flower'),before,after));
 for(let i=0;i<before.skills.length;i++){
  const a=before.skills[i],b=after.skills[i]; const box=el('div','','gearCompareSkill');box.append(el('b',a.name),matrix([['cost',a.resource+' 消耗','',0,true],['cd','冷卻',' 秒',2,true],['power','施法基礎威力','',1],['radius','基礎半徑','',0]],a,b));extra.append(box);
 }
 extra.append(el('p','技能威力為引擎基準值，不含多段命中、職業特殊機制及額外觸發。普攻 DPS 為中性目標期望值，不代表實戰或訓練場紀錄。pp 為百分點。','muted'));host.append(extra);
 const buttons=el('div','','gearCompareActions'),equip=el('button',data.equipped?'已裝備':data.blocked?'限營地／遠征結束換裝':'確認換裝','primary');equip.disabled=data.equipped||data.blocked;equip.onclick=onEquip;const close=el('button','關閉比較');close.onclick=onClose;buttons.append(equip,close);host.append(buttons);
 return host;
}
