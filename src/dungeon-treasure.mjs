import {refundMp} from './combat-balance.mjs';
// Fixed, per-dungeon boss spoils. All classes can use the fifteen pieces.
// Use existing set + slot fields; a separate stage marker is not required.
const piece=(stage,set,slot,name,shard,effect,stats={})=>({stage,set,slot,name,shard,effect,stats});
export const DUNGEON_TREASURES=Object.freeze(Object.fromEntries([
 piece('forest','forest_vow','weapon','暮林守衛刃','暮林木印','普攻傷害 +12%'),
 piece('marsh','forest_vow','armor','腐蕈菌甲','幽沼蕈晶','地面毒霧、熔岩與地形預警傷害 −25%'),
 piece('ruins','forest_vow','accessory','星晶引靈墜','星霜晶核','每秒額外回復 2 MP',{focus:2}),
 piece('temple','moonfire_vow','armor','月蝕護鎧','月蝕石印','承傷 −8%',{ward:8}),
 piece('shrine','moonfire_vow','accessory','狐火流光鈴','狐火靈印','對生命 ≥80% 敵人傷害 +10%'),
 piece('volcano','moonfire_vow','weapon','赤焰龍牙','赤焰龍晶','非普攻傷害 +10%'),
 piece('castle','phantom_frost','weapon','幻影斷鏡','幻鏡殘片','暴擊率 +8%',{critical:8}),
 piece('moonprison','phantom_frost','armor','鎖月暗紗','鎖月銀印','自身 HP ≤35% 時額外承傷 ×0.88'),
 piece('frost','phantom_frost','accessory','冰魄霜晶','冰魄碎晶','對凍結、減速、破甲或魅惑敵人傷害 +12%'),
 piece('astral','starbloom','accessory','星冕天儀','星冕核心','技能冷卻 −8%',{swift:8}),
 piece('bloom','starbloom','armor','森羅花衣','花神花種','治癒技能回復量 +15%、承傷 −3%',{ward:3}),
 piece('toxin','starbloom','weapon','紫毒花牙','幽毒花晶','技能實際命中附加毒傷 8，每 0.8 秒一次、3 秒；內部冷卻 4 秒'),
 piece('pollen','rose_covenant','accessory','琥珀聖核','琥珀聖晶','技能實際命中回復 4 MP；內部冷卻 3 秒'),
 piece('roots','rose_covenant','armor','深根古甲','古根木晶','HP <35% 自動獲得 1.2 秒護盾；內部冷卻 16 秒'),
 piece('rose','rose_covenant','weapon','黑薔薇龍刺','黑薔薇龍印','對首領傷害 +12%'),
 piece('clocktower','sky_vow','accessory','時輪引靈墜','時輪晶片','每秒額外回復1 MP',{focus:1}),
 piece('skytemple','sky_vow','armor','天光守甲','天光聖印','承傷 −4%',{ward:4}),
 piece('skythrone','sky_vow','weapon','天穹碎核','天穹星核','對首領可破壞護盾的傷害 +8%（僅護盾）')
].map(x=>[x.stage,x])));
const set=(key,name,two,three,effects2,effects3)=>({name,two,three,effects2,effects3,pieces:Object.fromEntries(Object.values(DUNGEON_TREASURES).filter(p=>p.set===key).map(p=>[p.slot,p.name]))});
export const DUNGEON_SETS=Object.freeze({
 forest_vow:set('forest_vow','暮森旅者','移速 +6%','傷害 +8%',{speed:6},{fierce:8}),
 moonfire_vow:set('moonfire_vow','月火誓契','冷卻 −6%','非普攻傷害再 +8%',{swift:6},{}),
 phantom_frost:set('phantom_frost','幻霜銀月','暴擊率 +5%','對受控敵人傷害再 +8%',{critical:5},{}),
 starbloom:set('starbloom','星花守護','承傷 −7%','治癒量再 +15%、MP/秒 +1',{ward:7},{focus:1}),
 rose_covenant:set('rose_covenant','薔薇盟約','MP/秒 +2','對首領傷害再 +8%、承傷 −5%',{focus:2},{ward:5}),
 sky_vow:set('sky_vow','天穹守望','移速 +3%','治癒量 +5%',{speed:3},{})
});
const slots=['weapon','armor','accessory'];
export const TREASURE_MARK_COST=4;
export const isDungeonSet=key=>typeof key==='string'&&Object.hasOwn(DUNGEON_SETS,key);
const bySlot=Object.fromEntries(Object.values(DUNGEON_TREASURES).map(t=>[t.set+':'+t.slot,t]));
export function treasureForItem(item){if(!item||item.rarity!==3||!isDungeonSet(item.set))return null;return bySlot[item.set+':'+item.slot]||null;}
export const treasureOwned=(profile,key)=>profile?.inventory?.find(i=>treasureForItem(i)?.stage===key)||null;
export const treasureMarks=(profile,key)=>Math.min(TREASURE_MARK_COST,Math.max(0,Math.floor(Number.isFinite(profile?.dungeonMarks?.[key])?profile.dungeonMarks[key]:0)));
export const treasureCount=(p,key)=>slots.filter(slot=>p.profile.inventory.some(i=>i.id===p.profile.equipped[slot]&&treasureForItem(i)?.set===key)).length;
const equipped=p=>slots.map(slot=>treasureForItem(p.profile.inventory.find(i=>i.id===p.profile.equipped[slot]))).filter(Boolean);
const has=(p,stage)=>equipped(p).some(t=>t.stage===stage);
const active=(p,key)=>treasureCount(p,key)>=3;
const enabled=p=>!!p?.talentsEnabled;
export function treasureStats(p){const out={};if(!enabled(p))return out;const merge=o=>{for(const [k,v] of Object.entries(o))out[k]=(out[k]||0)+v;};for(const t of equipped(p))merge(t.stats);for(const [key,s] of Object.entries(DUNGEON_SETS)){const n=treasureCount(p,key);if(n>=2)merge(s.effects2);if(n>=3)merge(s.effects3);}return out;}
const controlled=e=>e.frozen>0||e.slow>0||e.armor>0||e.foxCharm>0;
export function treasureDamage(p,e,kind){if(!enabled(p))return 1;const eq=equipped(p),owns=key=>eq.some(t=>t.stage===key),full=key=>eq.filter(t=>t.set===key).length>=3;let n=0;if(kind==='attack'&&owns('forest'))n+=12;if(kind!=='attack'&&owns('volcano'))n+=10;if(kind!=='attack'&&full('moonfire_vow'))n+=8;if(e.hp/e.maxHp>=.8&&owns('shrine'))n+=10;if(controlled(e)){if(owns('frost'))n+=12;if(full('phantom_frost'))n+=8;}if(e.kind==='boss'){if(e.c5Shield?.hp>0&&owns('skythrone'))n+=8;if(owns('rose'))n+=12;if(full('rose_covenant'))n+=8;}return 1+n/100;}
export const treasureDefense=p=>enabled(p)&&p.hp/p.maxHp<=.35&&has(p,'moonprison')?.88:1;
export const treasureHazard=p=>enabled(p)&&has(p,'marsh')?.75:1;
export const treasureHealing=p=>enabled(p)?(has(p,'bloom')?1.15:1)*(active(p,'starbloom')?1.15:1)*(active(p,'sky_vow')?1.05:1):1;
export function treasureOnHit(p,e,kind,flash){if(!enabled(p)||p.hp<=0||kind==='attack'||kind==='talent')return;
 if(has(p,'toxin')&&!p.procs.treasureToxin&&!e.ritualAnchor&&e.hp>0){e.dot=Math.max(e.dot||0,8);e.dotUntil=Math.max(e.dotUntil||0,3);e.dotTick=Math.min(e.dotTick||.8,.8);p.procs.treasureToxin=4;flash('combo',e.x,e.y,20,p.id,{ttl:.6,text:'紫毒花牙'});}
 if(has(p,'pollen')&&!p.procs.treasurePollen&&p.mp<p.maxMp){const before=p.mp;refundMp(p,4);p.procs.treasurePollen=3;flash('combo',p.x,p.y,20,p.id,{ttl:.6,text:'琥珀 +'+Math.round(p.mp-before)+' MP'});}
}
export function treasureTick(p,flash){if(enabled(p)&&p.hp>0&&p.hp/p.maxHp<.35&&has(p,'roots')&&!p.procs.treasureRoot){p.shield=Math.max(p.shield,1.2);p.procs.treasureRoot=16;flash('guard',p.x,p.y,30,p.id,{ttl:.7,text:'深根護持'});}}
export const treasureRates={normal:{marks:1,chance:.15},hard:{marks:2,chance:.25},nightmare:{marks:3,chance:.35},abyss:{marks:4,chance:.5}};
export function treasureClaimReason(g,p,key){if(!Object.hasOwn(DUNGEON_TREASURES,key)||!g?.expedition||g.party&&!g.partyKit||g.camp!==true||g.wave!==0||!p)return '出發前整備開放';if(treasureOwned(p.profile,key))return '已持有';if(p.profile.inventory.length>=60)return '背包已滿';if(treasureMarks(p.profile,key)<TREASURE_MARK_COST)return '碎片不足';return '';}
function grant(g,p,key){const t=DUNGEON_TREASURES[key],pr=p.profile;if(!t||treasureOwned(pr,key)||pr.inventory.length>=60)return null;const i={id:Date.now().toString(36)+'-'+g.serial+'-'+p.id+'-'+(++g.lootSerial),slot:t.slot,rarity:3,name:t.name,set:t.set,rank:0,affix:'',power:22};pr.inventory.push(i);pr.dungeonBook??={};pr.dungeonBook[key]=true;p.lastLoot='地牢秘寶・'+t.name;g.fx.push({kind:'loot',x:p.x,y:p.y-28,radius:28,ttl:2,owner:p.id,text:p.lastLoot,rarity:3});return i;}
export function claimDungeonTreasure(g,p,key){if(treasureClaimReason(g,p,key))return false;if(!grant(g,p,key))return false;p.profile.dungeonMarks[key]=0;return true;}
// Called only from the successful story-victory transition, not boss deaths in rush,
// hidden encounters, multiplayer, or defeat. A full bag never discards the guaranteed prize.
export function awardDungeonTreasure(g,p,random=Math.random){
 const key=g.stage,t=DUNGEON_TREASURES[key];if(!g.expedition||g.party&&!g.partyKit||g.endgameMode||g.phase!=='won'||p.hp<=0||!t)return null;
 const pr=p.profile;pr.dungeonMarks??={};pr.dungeonBook??={};const d=treasureRates[g.difficulty]||treasureRates[g.hard?'hard':'normal'];
 if(treasureOwned(pr,key)){pr.materials+=d.marks*5;return {converted:d.marks*5};}
 pr.dungeonMarks[key]=Math.min(TREASURE_MARK_COST,treasureMarks(pr,key)+d.marks);
 const found=random()<d.chance||(['clocktower','skytemple','skythrone'].includes(key)&&!pr.dungeonBook[key]);
 if(found||pr.dungeonMarks[key]>=TREASURE_MARK_COST){
  if(pr.inventory.length>=60){pr.dungeonMarks[key]=TREASURE_MARK_COST;p.lastLoot=t.name+'・兌換資格已保留';return {reserved:true};}
  const guaranteed=!found&&pr.dungeonMarks[key]>=TREASURE_MARK_COST;
  const item=grant(g,p,key);if(item&&guaranteed)pr.dungeonMarks[key]=0;
  if(item)return {item,guaranteed};
 }
 p.lastLoot=t.shard+' '+treasureMarks(pr,key)+'/'+TREASURE_MARK_COST;
 g.fx.push({kind:'loot',x:p.x,y:p.y-28,radius:20,ttl:1.8,owner:p.id,text:p.lastLoot,rarity:2});
 return {marks:treasureMarks(pr,key)};
}
