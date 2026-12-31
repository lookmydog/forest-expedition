import {weaponRune,canManageRunes,WEAPON_RUNES} from './element-runes.mjs';
import {RELIC_VARIANTS,setVariant,SET_VARIANTS} from './gear-variants.mjs';
// Read-only comparison using the same equip transaction and combat calculations
// as the game. Never mutate the live profile or persist a simulated loadout.
import {changeLoadout,characterEngineStats,combatBonuses,skillRuntime,attackMultiplier,skills,classSets,setCount,affixLabel} from './engine.mjs';
import {MIXED_SETS,mixedSetCount,conditionalGearDamage} from './gear-depth.mjs';
import {DUNGEON_SETS,treasureCount,treasureDamage,treasureForItem} from './dungeon-treasure.mjs';
import {RELICS,activeRelic,itemRelic,safeRelicEquip} from './relics.mjs';
import {rule} from './advanced-expedition.mjs';
const pct=n=>100*n;
function metrics(g,p){
 const c=characterEngineStats(g,p),full=() => combatBonuses({...p,hp:p.maxHp}),low=()=>combatBonuses({...p,hp:p.maxHp*.3});
 const neutral={kind:'slime',hp:50,maxHp:100};
 const multiplier=(target,kind)=>attackMultiplier(g,p,target,kind);
 return {
  hp:p.maxHp,mp:p.maxMp,attack:c.attack,critical:c.critical,dps:c.dps,crit:pct(c.b.crit),attackCd:c.cd,
  defense:pct(1-full().defense),lowDefense:pct(1-low().defense),effectiveHp:p.maxHp/full().defense,
  regen:c.regen,potionHeal:c.potionHeal,move:c.move,dashCd:c.dashCd,hazard:pct(1-c.hazard),
  skill:multiplier(neutral,'skill'),opening:multiplier({...neutral,hp:90},'attack'),
  execution:multiplier({...neutral,hp:20},'attack'),controlled:multiplier({...neutral,slow:1},'attack'),
  boss:multiplier({...neutral,kind:'boss'},'attack'),healing:c.healing,
  skills:skills[p.job].map((_,i)=>{const s=skillRuntime(g,p,i);return {name:s.base.name,resource:s.base.kind==='foxRelease'?'妖力':'MP',cost:s.base.kind==='foxRelease'?100:s.cost,cd:s.cd,power:s.damage,radius:s.r};})
 };
}
function sets(p){
 const c=classSets[p.job];
 return [
  {key:p.job,label:c.name,count:setCount(p),two:c.two,three:c.three},
  ...Object.entries(MIXED_SETS).map(([key,s])=>({key,label:s.name,count:mixedSetCount(p,key),two:setVariant(p,key)?SET_VARIANTS[key].description:s.two,three:''})),
  ...Object.entries(DUNGEON_SETS).map(([key,s])=>({key,label:s.name,count:treasureCount(p,key),two:s.two,three:s.three}))
 ];
}
const changedSets=(a,b)=>a.map((s,i)=>({...s,before:s.count,after:b[i].count,gained:[...(s.count<2&&b[i].count>=2?[s.two]:[]),...(s.three&&s.count<3&&b[i].count>=3?[s.three]:[])],lost:[...(s.count>=2&&b[i].count<2?[s.two]:[]),...(s.three&&s.count>=3&&b[i].count<3?[s.three]:[])]})).filter(s=>s.before!==s.after);
function itemEffects(item,p){
 if(!item)return [];
 const t=treasureForItem(item),r=RELICS[itemRelic(item,p.job)],rune=WEAPON_RUNES[weaponRune(p.profile,item)];
 return [item.affix?affixLabel(item):'',t?t.effect:'',r?(item.variantUnlocked&&item.variantMode&&RELIC_VARIANTS[item.relic]?RELIC_VARIANTS[item.relic].name+'：'+RELIC_VARIANTS[item.relic].description:r.title+'：'+r.desc):'',rune?rune.name+'：'+rune.effect:''].filter(Boolean);
}
export function compareEquipment(g,p,id){
 if(!p?.profile||!skills[p.job]||!classSets[p.job])return null;
 const item=p.profile.inventory.find(i=>i.id===id);
 if(!item)return null;
 const current=p.profile.inventory.find(i=>i.id===p.profile.equipped[item.slot]);
 const runeLocked=item.slot==='weapon'&&(weaponRune(p.profile,item)||weaponRune(p.profile,current))&&!canManageRunes(g);
 const blocked=!!runeLocked||!!(((item.slot==='weapon'&&(itemRelic(item,p.job)||activeRelic(p)))||treasureForItem(item)||treasureForItem(current))&&!safeRelicEquip(g));
 // Only the equipped map and the player's cached HP/MP are changed by equip.
 const projected={...p,profile:{...p.profile,equipped:{...p.profile.equipped}}};
 // Allow a hypothetical preview of a relic/treasure even if it cannot be equipped here.
 // The live game still validates the actual equip after explicit confirmation.
 const simulation={...g,players:[projected],camp:true,...(runeLocked?{wave:0,party:false,partyLobby:true,training:null,fenrirBossPreview:false,iceMobPreview:false,chapter4DevPreview:false}: {})};
 if(!changeLoadout(simulation,projected.id,{type:'equip',item:id}))return null;
 const before=metrics(g,p),after=metrics(g,projected);
 return {item,current,before,after,blocked,equipped:current?.id===id,
  sets:changedSets(sets(p),sets(projected)),beforeEffects:itemEffects(current,p),afterEffects:itemEffects(item,p),
  card:p.profile.cardSlots?.[item.slot]||'',advanced:!!p.talentsEnabled};
}
