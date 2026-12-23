import {DUNGEON_TREASURES,DUNGEON_SETS,TREASURE_MARK_COST,treasureOwned,treasureMarks,treasureCount,treasureClaimReason,treasureForItem} from './dungeon-treasure.mjs';
const slotNames:Record<string,string>={weapon:'武器',armor:'防具',accessory:'飾品'};
const el=(tag:string,content='',cls='')=>{const e=document.createElement(tag);e.textContent=content;if(cls)e.className=cls;return e};
export function renderDungeonTreasures(host:HTMLElement,p:any,g:any,stages:any[],command:(cmd:any)=>void,onEquip:(item:any)=>boolean){
 const oldOpen=new Set(Array.from(host.querySelectorAll<HTMLDetailsElement>('details[open]')).map(x=>x.dataset.group));
 const first=!host.children.length;host.replaceChildren();
 for(const [setKey,set] of Object.entries(DUNGEON_SETS)){
  const chapter=document.createElement('details');chapter.dataset.group=setKey;chapter.className='treasureGroup';chapter.open=first?setKey==='forest_vow':oldOpen.has(setKey);
  const count=treasureCount(p,setKey),group=Object.values(DUNGEON_TREASURES).filter(t=>t.set===setKey);
  const discovered=group.filter(t=>p.profile.dungeonBook?.[t.stage]).length;
  chapter.append(el('summary',set.name+' · 收藏 '+discovered+'/3 · 裝備 '+count+'/3'));
  const perks=el('div','','treasurePerks');perks.append(el('small',(count>=2?'✓ ':'○ ')+'2 件：'+set.two,count>=2?'active':''),el('small',(count>=3?'✓ ':'○ ')+'3 件：'+set.three,count>=3?'active':''));chapter.append(perks);
  for(const t of group){const s=stages.find(s=>s.id===t.stage);if(!s)continue;const n=stages.indexOf(s)+1,item=treasureOwned(p.profile,t.stage),marks=treasureMarks(p.profile,t.stage),row=el('article','','treasureCard'+(item?' held':''));
   const img=document.createElement('img');img.src='/art/battle/'+s.id+'_boss.webp';img.alt=s.boss+'的首領徽記';img.loading='lazy';
   const body=el('div','','treasureBody'),title=el('b',t.name+(item?' +'+item.rank:'')+(item&&p.profile.equipped[item.slot]===item.id?' ✓ 裝備中':''));
   body.append(title,el('small','第 '+n+' 關 · '+s.name+'／'+s.boss+' · '+slotNames[t.slot]+' · 傳說'),el('strong',t.effect),el('small',item?'已持有':p.profile.dungeonBook?.[t.stage]?'曾收藏 · 未持有':'未收藏'));
   const prog=el('div','','treasureMarkProgress'),bar=el('i');bar.style.width=marks/TREASURE_MARK_COST*100+'%';prog.append(bar);body.append(el('small',t.shard+' '+marks+'/'+TREASURE_MARK_COST),prog);
   const btn=document.createElement('button');if(item){const active=p.profile.equipped[item.slot]===item.id;btn.textContent=active?'已裝備':onEquip(item)?'裝備':'營地更換';btn.disabled=active||!onEquip(item);btn.onclick=()=>command({type:'equip',item:item.id});}
   else{const reason=treasureClaimReason(g,p,t.stage);btn.textContent=reason||'兌換 '+TREASURE_MARK_COST+' 碎片';btn.disabled=!!reason;btn.onclick=()=>command({type:'claimDungeonTreasure',stage:t.stage});}body.append(btn);
   row.append(img,body);chapter.append(row);
  }
  host.append(chapter);
 }
}
