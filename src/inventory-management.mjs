// One source of truth for protected items and the batch quote.
export const BAG_LIMIT=60;
export const salvageValue=i=>3+4*i.rarity+5*i.rank;
export const valuableSalvageItem=i=>!!i&&(i.rarity>=3||i.rank>0||!!i.set||!!i.relic||!!i.elementRune);
export function salvageReason(profile,item,batch=false){
 if(!item)return '裝備不存在';
 if(Object.values(profile.equipped||{}).includes(item.id))return '已裝備';
 if(item.locked===true)return '已鎖定';
 if(item.favorite===true)return '已收藏';
 if(batch&&valuableSalvageItem(item))return '珍貴裝備需手動選取';
 return '';
}
// Automatic batch keeps its original conservative rules. Precious equipment
// can join a batch only with an exact explicit manual-ID acknowledgement.
// Locked, favorite, equipped, unknown or duplicated IDs always reject the
// entire transaction. No partial salvage or implicit allow-all flag.
export function salvageQuote(profile,ids,batch=false,valuableIds=[]){
 if(!Array.isArray(ids)||ids.length<1||ids.length>BAG_LIMIT||ids.some(id=>typeof id!=='string')||new Set(ids).size!==ids.length)return null;
 if(!Array.isArray(valuableIds)||valuableIds.length>BAG_LIMIT||valuableIds.some(id=>typeof id!=='string')||new Set(valuableIds).size!==valuableIds.length||(!batch&&valuableIds.length))return null;
 const manual=new Set(valuableIds),items=ids.map(id=>profile.inventory.find(i=>i.id===id));
 if(items.some(i=>salvageReason(profile,i,false)))return null;
 const precious=batch?items.filter(valuableSalvageItem).map(i=>i.id):[];
 if(precious.length!==manual.size||precious.some(id=>!manual.has(id)))return null;
 return {ids:[...ids],count:items.length,stones:items.reduce((n,i)=>n+salvageValue(i),0),...(precious.length?{valuableIds:precious}:{})};
}
export function applySalvage(profile,ids,batch=false,valuableIds=[]){
 const q=salvageQuote(profile,ids,batch,valuableIds);if(!q)return false;
 const remove=new Set(q.ids);profile.inventory=profile.inventory.filter(i=>!remove.has(i.id));profile.materials+=q.stones;
 return true;
}
export function inventoryItems(profile,slot='all',filter='all',sort='power'){
 const items=profile.inventory.filter(i=>(slot==='all'||i.slot===slot)&&(
 filter==='all'||filter==='favorite'&&i.favorite===true||filter==='locked'&&i.locked===true||
 filter==='equipped'&&Object.values(profile.equipped).includes(i.id)||filter==='salvageable'&&!salvageReason(profile,i,true)||filter==='manualSalvage'&&!salvageReason(profile,i,false)||
 /^[0-3]$/.test(filter)&&i.rarity===Number(filter)));
 if(sort==='new')return items.reverse();
 return items.sort((a,b)=>Number(!!b.favorite)-Number(!!a.favorite)||(sort==='rarity'?b.rarity-a.rarity||b.power-a.power:b.power-a.power||b.rarity-a.rarity));
}
