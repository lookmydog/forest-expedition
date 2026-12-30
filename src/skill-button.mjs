import {FOX_DOUBLE_POWER_COST} from './extra-evolutions.mjs';
// Battle buttons keep the resource requirement visible independently of
// transient cooldown, casting, summon and mana states.
export function skillButtonState({skill,player,index,cost,powerCost=skill.kind==='foxDouble'?FOX_DOUBLE_POWER_COST:0,cooldown=0,summonAvailable=true,comboLabel='',fold=null}){
 const fox=skill.kind==='foxRelease';
 const fenrir=skill.kind==='fenrirTransform';
 const double=skill.kind==='foxDouble',resource=fenrir?'100 獵意':fox?'100 妖力':double?powerCost+' 妖力':cost+' MP';
 const make=(kind='',status='',detail=status)=>({resource,kind,status,detail});
 if(!player)return make();
 if(player.job==='summoner'&&!summonAvailable)return skill.kind==='summonResonance'||['dreamDeploy','dreamSwap','dreamProtect'].includes(skill.kind)?make('blocked','需召喚','需召喚獸'):make('summoned','已召喚');
 if(fenrir){if(player.fenrirForm>0)return make('active',player.fenrirForm.toFixed(1)+'s','獸化 '+player.fenrirForm.toFixed(1)+'s');if(player.fenrirPower>=100)return make('ready','就緒','獸化就緒');return make('charge',Math.floor(player.fenrirPower||0)+'/100','獵意不足');}
 if(fox){
  if(player.foxRelease>0)return make('active',player.foxRelease.toFixed(1)+'s','解放 '+player.foxRelease.toFixed(1)+'s');
  if(player.foxPower>=100)return make('ready','就緒','解放就緒');
  return make('charge',Math.floor(player.foxPower||0)+'/100','目前妖力 '+Math.floor(player.foxPower||0)+'/100');
 }
 if(skill.kind==='foxClone'&&fold){
  if(fold.returning)return {...make('active','歸返中'),resource:'0 MP',foldState:'returning'};
  if(fold.pending)return {...make('active','穿行中'),foldState:'outbound'};
  if(fold.left>0){
   const [short,detail]=({ready:['可歸返','可歸返，不耗 MP'],distance:['超距','已超出歸返距離，走近楓印可重新歸返'],path:['受阻','歸返路徑受阻'],bound:['受控','控制狀態結束後才能歸返'],origin:['原位','已在楓印原位'],busy:['動作中','目前動作結束後才能歸返'],inactive:['不可用','目前無法行動']})[fold.reason]|| (fold.ready?['可歸返','可歸返，不耗 MP']:['不可用','暫時無法歸返']);
   const time=(Math.ceil(fold.left*10)/10).toFixed(1)+'s';
   const distance=Number.isFinite(fold.distance)&&Number.isFinite(fold.limit)?' · 距離 '+Math.round(fold.distance)+' / '+fold.limit:'';
   return {...make(fold.ready?'ready':'blocked',short,detail+' · 剩餘 '+time+distance),resource:time,foldState:fold.ready?'ready':'blocked'};
  }
 }
 if(skill.kind==='lanceParry'&&player.lanceParry?.left>0)return make('active','架槍','精準反擊時間窗 '+player.lanceParry.left.toFixed(2)+' 秒');
 if(['charge','moonStep','fenrirPounce'].includes(skill.kind)&&player.chargeMotion&&!player.chargeMotion.fenrirBasicPounce)return make('active','衝刺中');
 if(player.cast&&cooldown>.035)return make('active','施放中');
 if(cooldown>.035)return make('cooldown',cooldown.toFixed(1)+'s','冷卻 '+cooldown.toFixed(1)+' 秒');
 if(double&&player.foxDouble?.hp>0&&player.foxDouble.ttl>0)return make('active','分身中');
 if(double&&(player.foxPower||0)<powerCost)return make('charge',Math.floor(player.foxPower||0)+'/'+powerCost,'妖力不足');
 if(player.mp<cost)return make('blocked','缺魔','魔力不足');
 if(comboLabel)return make('ready',comboLabel,'衍生連攜就緒');
 return make();
}
