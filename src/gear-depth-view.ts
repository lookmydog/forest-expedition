import {SET_VARIANTS,setVariant,FUNCTION_AFFIXES,affixFits} from './gear-variants.mjs';
import {SPECIAL_AFFIXES,MIXED_SETS,mixedSetCount,specialAffixAmount,mixedSetCraftReason,reforgeReason,SET_CRAFT_COST,REFORGE_COST} from './gear-depth.mjs';
const slots=['weapon','armor','accessory'],slotNames:Record<string,string>={weapon:'武器',armor:'防具',accessory:'飾品'};
function el<K extends keyof HTMLElementTagNameMap>(kind:K,text='',cls=''){const box=document.createElement(kind);if(text)box.textContent=text;if(cls)box.className=cls;return box}
function option(value:string,label:string){const o=el('option',label);o.value=value;return o}
function select(aria:string,options:[string,string][]){const s=el('select');s.setAttribute('aria-label',aria);s.append(...options.map(([k,v])=>option(k,v)));return s}
function confirmAction(button:HTMLButtonElement,reason:string,label:string,action:()=>void){
 button.textContent=reason||label;button.disabled=!!reason;
 button.onclick=()=>{if(button.textContent==='確認 '+label)action();else button.textContent='確認 '+label;};
}
// Render explanations and deterministic camp transactions with the same validators used by engine.
export function renderGearDepth(host:HTMLElement,p:any,g:any,mode:string,command:(cmd:any)=>void){
 const old=document.getElementById('gearDepth');const wasOpen=(old as HTMLDetailsElement|null)?.open||false;old?.remove();
 const section=el('details','','gearDepth');section.id='gearDepth';section.open=wasOpen;
 section.append(el('summary','裝備流派・混搭套裝與特殊詞綴'));
 section.append(el('p','通用套裝任意兩件啟用，可與專屬傳說武器混搭；三件無額外加成。特殊詞綴、套裝進階效果與專屬傳說目前在單人遠征生效；區網仍保留裝備與基礎套裝數值。','muted'));
 const grid=el('div','','gearDepthGrid');
 for(const [key,set] of Object.entries(MIXED_SETS)){
  const count=mixedSetCount(p,key),row=el('article','','gearDepthCard'+(count>=2?' active':''));
  row.append(el('b',set.name+'　'+count+'/2'+(count>=2?' ✓':'')),el('strong',setVariant(p,key)?SET_VARIANTS[key]?.description||set.two:set.two),el('small',set.desc));if(p.gearKit&&count>=2&&SET_VARIANTS[key]){row.append(el('small','替代：'+SET_VARIANTS[key].description));const b=el('button',setVariant(p,key)?'恢復原套裝效果':'切換 '+SET_VARIANTS[key].name);b.disabled=mode!=='camp'||g.wave!==0||!Object.keys(p.profile.clears||{}).some(k=>k==='temple'||k.startsWith('temple:'));b.onclick=()=>command({type:'setVariant',set:key,value:!setVariant(p,key)});row.append(b);}grid.append(row);
 }
 section.append(grid);
 const special=el('div','','gearDepthGrid');
 for(const [key,affix] of Object.entries(SPECIAL_AFFIXES)){
  const n=specialAffixAmount(p,key),row=el('article','','gearDepthCard'+(n?' active':''));
  row.append(el('b',affix.name+(n?'　+'+n+affix.unit:'')),el('small',affix.desc));special.append(row);
 }
 const affixList=el('details');affixList.append(el('summary','查看特殊與功能詞綴'),special);affixList.open=Object.keys(SPECIAL_AFFIXES).some(k=>specialAffixAmount(p,k)>0);section.append(affixList);
 const camp=mode==='camp'&&g?.camp===true&&g.wave===0;
 section.append(el('p','單人遠征的史詩／傳說裝備可能掉落特殊詞綴；幽光沼澤之後亦可掉落通用套裝。完成月蝕神殿後可在出發前工坊指定鍛造與重刻，不依賴隨機。','muted'));
 if(camp){
  const craft=el('div','','gearDepthWorkshop');craft.append(el('b','指定鍛造・通用傳說套裝'));
  const setSelect=select('選擇通用套裝',Object.entries(MIXED_SETS).map(([k,s])=>[k,s.name]));
  const slotSelect=select('選擇部位',slots.map(s=>[s,slotNames[s]]));const craftBtn=el('button');const craftHint=el('small');
  function updateCraft(){const key=setSelect.value,slot=slotSelect.value;craftHint.textContent=MIXED_SETS[key as keyof typeof MIXED_SETS].pieces[slot as keyof typeof slotNames]+' · 傳說 +0 · 不隨機附帶詞綴';confirmAction(craftBtn,mixedSetCraftReason(g,p,key,slot),'鍛造 '+SET_CRAFT_COST+' 石',()=>command({type:'craftMixedSet',set:key,slot}));}
  craft.append(setSelect,slotSelect,craftHint,craftBtn);setSelect.onchange=slotSelect.onchange=updateCraft;updateCraft();section.append(craft);
  const reforge=el('div','','gearDepthWorkshop');reforge.append(el('b','指定重刻・特殊詞綴（替換原詞綴）'));
  const eligible=p.profile.inventory.filter((i:any)=>i.rarity>=2);
  const itemSelect=select('選擇裝備重刻',eligible.map((i:any)=>[i.id,slotNames[i.slot]+' '+i.name+' +'+i.rank+(Object.values(p.profile.equipped).includes(i.id)?' · 已裝備':'')]));
  if(!eligible.length)itemSelect.append(option('','沒有史詩／傳說裝備'));
  const attr=select('選擇特殊詞綴',Object.entries(SPECIAL_AFFIXES).map(([k,v])=>[k,v.name]));const reforgeBtn=el('button'),reforgeHint=el('small');
  function updateReforge(){const item=eligible.find((i:any)=>i.id===itemSelect.value),key=attr.value;const a=SPECIAL_AFFIXES[key as keyof typeof SPECIAL_AFFIXES];reforgeHint.textContent=(item?'將以 '+a.name+('fixed' in a?'':' +'+a.base*(item.rarity+1)+a.unit)+' 取代原詞綴。':'')+a.desc;confirmAction(reforgeBtn,reforgeReason(g,p,item,key),'重刻 '+REFORGE_COST+' 石',()=>command({type:'reforgeSpecial',item:item.id,affix:key}));}
  reforge.append(itemSelect,attr,reforgeHint,reforgeBtn);itemSelect.onchange=attr.onchange=updateReforge;updateReforge();section.append(reforge);
 }else section.append(el('p','重刻與指定鍛造只在出發前工坊開放。','muted'));
 host.after(section);
}
