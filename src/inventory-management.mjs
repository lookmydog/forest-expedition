// One source of truth for protected items and the batch quote.
export const BAG_LIMIT=60;
export const salvageValue=i=>3+4*i.rarity+5*i.rank;
export function salvageReason(profile,item,batch=false){
 if(!item)return '裝備不存在';
 if(Object.values(profile.equipped||{}).includes(item.id))return '已裝備';
 if(item.locked===true)return '已鎖定';
 if(item.favorite===true)return '已收藏';
 if(batch&&(item.rarity>=3||item.rank>0||item.set||item.relic))return '珍貴裝備需個別確認';
 return '';
}
export function salvageQuote(profile,ids,batch=false){
 if(!Array.isArray(ids)||ids.length<1||ids.length>BAG_LIMIT||ids.some(id=>typeof id!=='string')||new Set(ids).size!==ids.length)return null;
 const items=ids.map(id=>profile.inventory.find(i=>i.id===id));
 if(items.some(i=>salvageReason(profile,i,batch)))return null;
 return {ids:[...ids],count:items.length,stones:items.reduce((n,i)=>n+salvageValue(i),0)};
}
export function applySalvage(profile,ids,batch=false){
 const q=salvageQuote(profile,ids,batch);if(!q)return false;
 const remove=new Set(q.ids);profile.inventory=profile.inventory.filter(i=>!remove.has(i.id));profile.materials+=q.stones;
 return true;
}
export function inventoryItems(profile,slot='all',filter='all',sort='power'){
 const items=profile.inventory.filter(i=>(slot==='all'||i.slot===slot)&&(
 filter==='all'||filter==='favorite'&&i.favorite===true||filter==='locked'&&i.locked===true||
 filter==='equipped'&&Object.values(profile.equipped).includes(i.id)||filter==='salvageable'&&!salvageReason(profile,i,true)||
 /^[0-3]$/.test(filter)&&i.rarity===Number(filter)));
 if(sort==='new')return items.reverse();
 return items.sort((a,b)=>Number(!!b.favorite)-Number(!!a.favorite)||(sort==='rarity'?b.rarity-a.rarity||b.power-a.power:b.power-a.power||b.rarity-a.rarity));
}
