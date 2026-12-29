import {FOX_DOUBLE_POWER_COST} from './extra-evolutions.mjs';
// Battle buttons keep the resource requirement visible independently of
// transient cooldown, casting, summon and mana states.
export function skillButtonState({skill,player,index,cost,powerCost=skill.kind==='foxDouble'?FOX_DOUBLE_POWER_COST:0,cooldown=0,summonAvailable=true,comboLabel='',fold=null}){
 const fox=skill.kind==='foxRelease';
 const double=skill.kind==='foxDouble',resource=fox?'100 妖力':double?powerCost+' 妖力':cost+' MP';
 const make=(kind='',status='',detail=status)=>({resource,kind,status,detail});
 if(!player)return make();
 if(player.job==='summoner'&&!summonAvailable)return skill.kind==='summonResonance'||['dreamDeploy','dreamSwap','dreamProtect'].includes(skill.kind)?make('blocked','需召喚','需召喚獸'):make('summoned','已召喚');
 if(fox){
  if(player.foxRelease>0)return make('active',player.foxRelease.toFixed(1)+'s','解放 '+player.foxRelease.toFixed(1)+'s');
  if(player.foxPower>=100)return make('ready','就緒','解放就緒');
  return make('charge',Math.floor(player.foxPower||0)+'/100','目前妖力 '+Math.floor(player.foxPower||0)+'/100');
 }
 if(skill.kind==='foxClone'&&fold){if(fold.pending)return make('active','穿行中');if(fold.left>0)return make(fold.ready?'ready':'blocked','折返 '+fold.left.toFixed(1)+'s',fold.ready?'折返就緒，不耗 MP':'距離過遠或路徑受阻');}
 if(skill.kind==='lanceParry'&&player.lanceParry?.left>0)return make('active','架槍','精準反擊時間窗 '+player.lanceParry.left.toFixed(2)+' 秒');
 if(['charge','moonStep','fenrirPounce'].includes(skill.kind)&&player.chargeMotion)return make('active','衝刺中');
 if(player.cast&&cooldown>.035)return make('active','施放中');
 if(cooldown>.035)return make('cooldown',cooldown.toFixed(1)+'s','冷卻 '+cooldown.toFixed(1)+' 秒');
 if(double&&player.foxDouble?.hp>0&&player.foxDouble.ttl>0)return make('active','分身中');
 if(double&&(player.foxPower||0)<powerCost)return make('charge',Math.floor(player.foxPower||0)+'/'+powerCost,'妖力不足');
 if(player.mp<cost)return make('blocked','缺魔','魔力不足');
 if(comboLabel)return make('ready',comboLabel,'衍生連攜就緒');
 return make();
}
