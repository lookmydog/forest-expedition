import {CLASS_PRESETS,classHasKit,defaultKit,kitIds,kitSwap,validKitLoadout,kitLearned,kitUnlock} from './class-kits.mjs';
import {skillCatalog} from './engine.mjs';
import {WARRIOR_DEFAULT,WARRIOR_IDS,slotSwap,validWarriorLoadout,warriorSkillLearned,warriorSkillUnlock} from './warrior-kit.mjs';
const presets=[
 {name:'攻擊流',ids:['spin','charge','break','warriorRend']},
 {name:'守護流',ids:['guard','warriorBash','warriorRiposte','spin']},
 {name:'戰意流',ids:['warriorRally','charge','spin','break']}
];
const fenrirDetails:Record<string,string>={fenrirClaw:'雙爪連擊，最多四敵並施加流血。',fenrirPounce:'飛撲向目標，獸化時可貫穿敵人。',fenrirBite:'咬擊單一敵人，命中自身流血標記回復生命。',fenrirTransform:'消耗100獵意，變身銀狼，提升機動與續航。'};
const details:Record<string,string>={spin:'近身範圍斬擊；消耗裂傷。',charge:'位移與追擊。',break:'施加破甲易傷。',guard:'減傷與精準格擋；提供反擊機會。'};
export function renderWarriorSlots(root:HTMLElement,profile:any,selected:string[],trial:boolean,editable:boolean,change:(ids:string[])=>void,preview?:(index:number)=>void,job='warrior'){
 root.replaceChildren();
 const jobName=({warrior:'劍士',mage:'法師',archer:'弓箭手',fox:'九尾狐',cat:'月影貓靈',flower:'森羅花神',summoner:'御靈召喚師',fenrir:'芬里爾',lancer:'長槍手'} as Record<string,string>)[job]||job;const title=document.createElement('h3');title.textContent=jobName+(trial?'技能試配 · 八選四':'出戰技能 · 八選四');
 const hint=document.createElement('p');hint.className='muted';hint.textContent=trial?'訓練可試用全部八招，不解鎖、不寫入角色存檔。':'四個戰鬥按鈕不變；技能習得後可在營地任意替換，戰鬥中不可換招。';
 const grid=document.createElement('div');grid.className='warriorSlotGrid';
 const cat=skillCatalog(job);let picked='';const placements=document.createElement('div');placements.className='warriorPickSlots';placements.hidden=true;
 for(let i=0;i<4;i++){
  const label=document.createElement('label');label.textContent=['Q','E','R','F'][i]+'　技能 '+(i+1);
  const select=document.createElement('select');select.setAttribute('aria-label',jobName+'技能 '+['Q','E','R','F'][i]);select.disabled=!editable;
  for(const s of cat){const o=document.createElement('option');o.value=s.kind;o.textContent=s.name+(trial||kitLearned(profile,job,s.kind)?'':' 🔒');o.disabled=!trial&&!kitLearned(profile,job,s.kind);select.append(o);}
  select.value=selected[i];select.onchange=()=>{const copy=kitSwap(selected,i,select.value,job,profile,trial);if(copy)change(copy);else select.value=selected[i];};label.append(select);grid.append(label);
 }
 const quick=document.createElement('div');quick.className='warriorPresets';
 for(const p of [...(job==='warrior'?presets:CLASS_PRESETS[job]||[]),{name:'原始配置',ids:[...defaultKit(job)]}]){const b=document.createElement('button');b.type='button';b.textContent=p.name;b.disabled=!editable||!validKitLoadout(p.ids,profile,job,trial);b.onclick=()=>change([...p.ids]);quick.append(b);}
 const cards=document.createElement('div');cards.className='warriorSkillCards';
 for(const s of cat){const learned=trial||kitLearned(profile,job,s.kind),at=selected.indexOf(s.kind),card=document.createElement('article');card.className='warriorSkillCard'+(at>=0?' selected':'')+(learned?'':' locked');
  const icon=document.createElement('span');icon.className='warriorSkillBadge';if(job==='fenrir'){const im=document.createElement('img');im.src='/art/fenrir-player/skill-'+kitIds(job).indexOf(s.kind)+'.webp';im.alt='';icon.append(im);}else if(kitIds(job).indexOf(s.kind)>=4){const im=document.createElement('img');im.src='/art/battle/'+(job==='warrior'?'warrior-kit-':'class-kit-')+s.kind+'.svg';im.alt='';icon.append(im);}else icon.textContent=s.icon;
  const content=document.createElement('div'),name=document.createElement('b'),desc=document.createElement('small'),meta=document.createElement('small');
  name.textContent=s.name+(at>=0?'　'+['Q','E','R','F'][at]:'');desc.textContent=(job==='warrior'?details[s.kind]:job==='fenrir'?fenrirDetails[s.kind]:null)||s.description||'原有技能，保留基礎進化與天賦。';meta.textContent=learned?(s.kind==='foxRelease'?'100 妖力':s.kind==='fenrirTransform'?'100 獵意':s.cost+' MP')+' · '+s.cd+' 秒': '🔒 '+kitUnlock(job,s.kind);content.append(name,desc,meta);card.append(icon,content);
  const actions=document.createElement('div');actions.className='warriorCardActions';
  const choose=document.createElement('button');choose.type='button';choose.textContent=at>=0?'移至其他格':'選擇配置';choose.disabled=!learned||!editable;choose.onclick=()=>{picked=s.kind;placements.hidden=false;placements.replaceChildren();const msg=document.createElement('b');msg.textContent='將 '+s.name+' 放入：';placements.append(msg);for(let i=0;i<4;i++){const b=document.createElement('button');b.textContent=['Q','E','R','F'][i];b.onclick=()=>{const next=kitSwap(selected,i,picked,job,profile,trial);if(next)change(next);else msg.textContent='召喚師必須保留至少一種召喚技能';};placements.append(b);}const cancel=document.createElement('button');cancel.textContent='取消';cancel.onclick=()=>{picked='';placements.hidden=true;};placements.append(cancel);placements.scrollIntoView({block:'nearest'});};actions.append(choose);
  if(preview){const b=document.createElement('button');b.type='button';b.textContent='技能演示';b.onclick=()=>preview(kitIds(job).indexOf(s.kind));actions.append(b);}
  content.append(actions);cards.append(card);
 }
 root.append(title,hint,grid,quick,placements,cards);
}
