// Functional sidegrades: neither extra hits nor extra damage multipliers.
// Stable catalog index, never the currently equipped button slot. Each option
// changes the same original mechanic and includes a cost or scope tradeoff.
export const FOX_DOUBLE_POWER_COST=30;
const option=(id,name,desc,mods)=>Object.freeze({id:'e2_'+id,name,desc,mods:Object.freeze(mods)});
const pair=(...a)=>Object.freeze(a);
export const EXTRA_EVOLUTIONS=Object.freeze({
 warrior:[
  pair(option('rend_long','血痕留刃','裂傷標記延長 1.5 秒；直接傷害 −15%。流血不變。',{markTime:1.5,damage:.85}),option('rend_wide','橫掠裂刃','斬擊寬度 +20；直接傷害 −20%，仍最多 3 敵。',{width:20,damage:.8})),
  pair(option('bash_reach','遠勢盾擊','盾擊距離 +25；直接傷害 −15%。',{r:25,damage:.85}),option('bash_counter','持勢盾擊','成功中斷後反擊窗口 +1.5 秒；直接傷害 −15%。',{counterTime:1.5,damage:.85})),
  pair(option('riposte_wide','展刃反擊','斬擊距離 +25；基礎傷害 −15%，反擊附傷不變。',{r:25,damage:.85}),option('riposte_light','輕刃反擊','耗魔 −3，斬擊距離 −20。',{cost:-3,r:-20})),
  pair(option('rally_wide','廣域戰旗','領域半徑 +35；持續 −1 秒，減傷不變。',{r:35,duration:-1}),option('rally_long','堅陣戰旗','領域持續 +1 秒；半徑 −35，減傷不變。',{r:-35,duration:1}))
 ],
 mage:[
  pair(option('magma_long','長燃熔印','熔印維持 +1.5 秒；直接傷害 −20%，引爆上限不變。',{markTime:1.5,damage:.8}),option('magma_far','遠星熔印','施印選取距離 +60；直接傷害 −20%，仍只標記一敵。',{reach:60,damage:.8})),
  pair(option('wall_wide','霜界屏障','冰牆半徑 +24；存在時間 −1 秒。',{r:24,duration:-1}),option('wall_slow','凝霜屏障','減速延長 0.6 秒；半徑 −20。',{slow:.6,r:-20})),
  pair(option('mist_wide','漫霧','暗霧半徑 +25；致盲 −0.3 秒。',{r:25,blind:-.3}),option('mist_dense','濃霧','致盲 +0.4 秒；半徑 −24，首領免疫不變。',{r:-24,blind:.4})),
  pair(option('shift_far','遠星移','安全移動距離 +35；耗魔 +3。',{reach:35,cost:3}),option('shift_light','微星移','耗魔 −4；安全移動距離 −35。',{reach:-35,cost:-4}))
 ],
 archer:[
  pair(option('snipe_far','遠望狙擊','射程 +70；傷害 −12%。',{r:70,damage:.88}),option('snipe_near','近弦狙擊','全傷距離門檻 −40；傷害 −12%。',{threshold:-40,damage:.88})),
  pair(option('focus_long','長息專注','持續 +1 秒；自身增傷由 12% 降至 9%。',{duration:1,focus:.09}),option('focus_short','瞬息專注','自身增傷 14%；持續 −1 秒，仍受增傷上限。',{duration:-1,focus:.14})),
  pair(option('wind_wide','廣翼風矢','箭道寬度 +12；傷害 −12%，仍最多 3 敵。',{width:12,damage:.88}),option('wind_far','長風穿矢','射程 +60；傷害 −10%。',{reach:60,damage:.9})),
  pair(option('volley_wide','廣域棘羽','箭陣半徑 +28；每波傷害 −15%。',{r:28,damage:.85}),option('volley_slow','纏足棘羽','減速 +0.6 秒；半徑 −20。',{r:-20,slow:.6}))
 ],
 fox:[
  pair(option('tail_wide','扇舞狐焰','狐焰寬度 +20；直接傷害 −15%，最多 3 敵。',{width:20,damage:.85}),option('tail_long','餘燼狐焰','狐焰印記 +1.5 秒；直接傷害 −20%，引爆上限不變。',{markTime:1.5,damage:.8})),
  pair(option('bind_wide','漫楓妖縛','妖縛半徑 +25；區域持續 −1 秒，普通敵人減速不變。',{r:25,duration:-1}),option('bind_slow','纏楓妖縛','減速 +0.6 秒；半徑 −20。',{r:-20,slow:.6})),
  pair(option('soul_far','遙魂靈珠','選取距離 +60；直接傷害 −15%。',{reach:60,damage:.85}),option('soul_light','省魂靈珠','耗魔 −4；選取距離 −60。',{cost:-4,reach:-60})),
  pair(option('double_roam','追獵狐影','追隨範圍 +100；妖力消耗 +3，分身仍為自身 50% 數據、6 秒。',{follow:100,powerCost:3}),option('double_near','護身狐影','妖力消耗 −4；追隨範圍 −100，分身屬性與數量不變。',{follow:-100,powerCost:-4}))
 ],
 cat:[
  pair(option('twin_wide','廣月雙刃','斬擊寬度 +20；傷害 −15%，月印上限不變。',{width:20,damage:.85}),option('twin_far','遠月雙刃','斬擊距離 +25；傷害 −15%。',{r:25,damage:.85})),
  pair(option('return_far','遠影回身','後退距離 +35；傷害 −15%。',{back:35,damage:.85}),option('return_near','寸影回身','耗魔 −3；後退距離 −35。',{back:-35,cost:-3})),
  pair(option('reap_far','遙月收割','破印距離 +25；直接傷害 −15%，月印附傷上限不變。',{r:25,damage:.85}),option('reap_light','輕月收割','耗魔 −4；破印距離 −25。',{r:-25,cost:-4})),
  pair(option('veil_long','長夜月紗','持續 +1 秒；減傷 7%、移速 +8%。',{duration:1,defense:.07,speed:.08}),option('veil_fast','疾影月紗','移速 +18%；減傷降為 5%，持續不變。',{defense:.05,speed:.18}))
 ],
 flower:[
  pair(option('seed_wide','廣播花種','種子半徑 +15；存在時間 −1 秒、傷害 −15%。',{r:15,duration:-1,damage:.85}),option('seed_slow','深根花種','減速 +0.6 秒；半徑 −20。',{r:-20,slow:.6})),
  pair(option('spring_long','長春護佑','移速增益持續 +1 秒；護盾由 0.8 降至 0.5 秒。',{duration:1,guard:-.3}),option('spring_guard','春芽護盾','護盾 +0.3 秒；移速持續 −1 秒，仍受護盾預算。',{duration:-1,guard:.3})),
  pair(option('dew_wide','普照花露','治癒半徑 +25；治癒量 −25%，仍只解除選定者一種狀態。',{r:25,heal:.75}),option('dew_far','遙送花露','選取隊友距離 +70；耗魔 +2。',{reach:70,cost:2})),
  pair(option('bloom_wide','漫野花圃','花圃半徑 +15；傷害 −25%、治癒量 −20%。',{r:15,damage:.75,heal:.8}),option('bloom_focus','凝心花圃','治癒量 +10%；半徑 −25、傷害 −15%，脈衝次數不變。',{r:-25,damage:.85,heal:1.1}))
 ],
 summoner:[
  pair(option('deploy_hold','固守夢陣','守陣時間 +1 秒；陣半徑 −20。',{duration:1,r:-20}),option('deploy_far','遠徵夢陣','部署距離 +60；守陣時間 −0.75 秒，仍正常移動。',{reach:60,duration:-.75})),
  pair(option('swap_far','遠夢換位','安全換位距離 +45；耗魔 +3。',{reach:45,cost:3}),option('swap_light','輕夢換位','耗魔 −4；安全換位距離 −50。',{reach:-50,cost:-4})),
  pair(option('protect_long','長契護主','護主窗口 +1 秒；耗魔 +3，仍僅轉移一次直接傷害。',{duration:1,cost:3}),option('protect_light','瞬契護主','耗魔 −4；護主窗口 −1 秒，仍僅生效一次。',{duration:-1,cost:-4})),
  pair(option('burst_wide','廣域夢爆','範圍 +25；基礎傷害 −15%，最多 4 敵。',{r:25,damage:.85}),option('burst_focus','聚夢爆裂','耗魔 −4；範圍 −25，夢印附傷不變。',{r:-25,cost:-4}))
 ]
});
