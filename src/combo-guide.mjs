// Read-only teaching recipes for existing combat. Each action is sent to the
// real engine; only the isolated arena's starting conditions are arranged.
import {freshProfile,skillCatalog,step,setInput,addPlayer} from './engine.mjs';
import {createTrainingGame} from './training-room.mjs';
import {defaultKit,kitLoadout,kitSetTrial} from './class-kits.mjs';
import {talentNode,talentState} from './talents.mjs';
const cast=(at,kind,aim='enemy',label)=>({at,kind,aim,label});
const warn=(at,seconds)=>({at,fixture:'warning',seconds});
const make=(id,name,steps,effect,condition,result,opts={})=>({id,name,steps:[...new Set(steps.filter(s=>s.kind).map(s=>s.kind))],sequence:steps,effect,condition,result,...opts});
const c=cast;
const rows={
water:[
 make('tidalFreeze','霜潮凝結',[c(.3,'waterWave'),{...c(1.1,'ice'),partner:true}],'waterFreeze','浪湧命中疊水紋，隊友冰擊消耗一層。','附傷8基礎值；Boss既有破綻最多延長0.35秒。',{dist:110,partner:'mage',party:true}),
 make('tidalConduct','導電潮汐',[c(.3,'waterWave'),{...c(1.1,'lightning'),partner:true}],'waterConduct','浪湧命中疊水紋，隊友雷擊消耗一層。','附傷8基礎值；配對冷卻10秒。',{dist:110,partner:'mage',party:true}),
 make('tidalSpring','靈泉滋養',[c(.3,'waterWave'),{...c(1.1,'vineBolt'),partner:true}],'waterSpring','水紋有效期間，花神藤刺實際命中。','附傷8基礎值；同目標共用2秒保護。',{dist:110,partner:'flower',party:true}),
 make('dragon','沧溟引爆',[c(.3,'waterWave'),c(1.15,'waterCage'),c(2,'waterDragon')],'waterDragon','浪湧命中、水牢施加易傷，再施放水龍。','消耗本人水紋，單次爆發；不是強制破綻。',{dist:110})
],
fenrir:[
make('blood','血牙追獵',[c(.3,'fenrirClaw'),c(1.1,'fenrirBite')],'fenrirBloodCombo','裂爪命中造成自己的流血，4 秒內狼牙命中同一敵人。','基礎回復 8% 最大 HP；滿血不額外回血。',{dist:65}),
make('markClaw','刻痕裂爪',[c(.3,'fenrirMark'),c(1.1,'fenrirClaw')],'fenrirMarkClawCombo','追獵刻痕實際命中，4 秒內裂爪命中同一敵人。','消耗本人刻痕，原有 +12 基礎傷害一次。',{dist:65}),
make('markBite','刻痕狼牙',[c(.3,'fenrirMark'),c(1.1,'fenrirBite')],'fenrirMarkBiteCombo','追獵刻痕實際命中，4 秒內狼牙命中同一敵人。','消耗本人刻痕，原有 +12 基礎傷害一次；有流血才回血。',{dist:65}),
make('frostWolf','霜狼碎晶',[{...c(.3,'ice'),partner:true},c(1.25,'fenrirClaw')],'fenrirFrostLink','法師冰霜命中同一敵人，4 秒內芬里爾裂爪命中。','一次 +8 基礎傷害；隊伍冷卻 10 秒，共用附傷限制。',{dist:65,partner:'mage',party:true}),
make('huntArrow','獵印穿星',[c(.3,'fenrirMark'),{...c(1.15,'snipe'),partner:true}],'fenrirArrowLink','芬里爾追獵刻痕命中同一敵人，4 秒內弓箭手精準狙擊命中。','一次 +8 基礎傷害；隊伍冷卻 10 秒，共用附傷限制。',{dist:65,partner:'archer',party:true})
],
warrior:[
make('wound','裂傷連攜',[c(.3,'warriorRend'),c(1.1,'break'),c(1.9,'spin')],'combo','同一敵人裂刃命中，再破甲；裂傷與破甲有效期間旋風斬命中。','消耗裂傷，一次追加基礎傷害。',{dist:65,text:'裂傷連攜'}),
make('cleave','裂風斬',[c(.3,'warriorRend'),c(1.1,'break'),c(1.9,'spin')],'warriorCleave','同一敵人先裂傷、再破甲、再旋風斬。','終階追加 +6 基礎傷害；裂傷總附傷至多 18。',{dist:65,talent:'w_kit_blade'}),
make('riposte','強化反擊斬',[warn(.2,1.2),c(.45,'warriorBash'),c(1.25,'warriorRiposte')],'warriorRiposte','盾擊確實中斷普通敵人預警，或精準格擋；4 秒內施放反擊斬。','追加 22 基礎傷害並消耗反擊機會。',{dist:65,text:'強化反擊斬'}),
make('counter','守護反震',[warn(.2,.8),c(.95,'guard','self'),c(1.8,'warriorRiposte')],'warriorCounter','在敵人攻擊命中前精準格擋，或盾擊中斷；反擊機會內施放。','反擊變成周身斬擊，半徑 +22，最多四敵。',{dist:65,talent:'w_kit_guardian',related:['warriorBash']}),
make('rally','戰意連攜',[c(.3,'warriorRally','self'),c(1.05,'charge'),c(1.85,'spin')],'combo','站在戰意領域內突進命中，3 秒內仍在領域中施放旋風斬。','額外縮短旋風斬冷卻 0.6 秒（一次）。',{dist:65,talent:'w_kit_vanguard',text:'戰意連攜'})
],
archer:[
make('star','星墜狙擊',[c(.3,'eagleFocus','self'),c(1.1,'snipe')],'archerStar','鷹眼有效期間，距離達到狙擊門檻（基礎 250，獵眼會降低門檻），狙擊首次命中。','一次 +14 基礎傷害，鷹眼增傷仍有上限。',{dist:320,talent:'a_kit_star',startX:340}),
make('chase','追風連矢',[c(.3,'backshot'),c(1.2,'windPierce'),c(2,'triple')],'archerChase','後跳後風矢確實命中，窗口內接三連矢命中。','三連矢首次命中 +10 基礎傷害，不重置冷卻。',{dist:125,talent:'a_kit_chase',startX:450}),
make('briar','荊棘箭雨',[c(.3,'trap','self'),c(1.1,'thornVolley'),c(1.9,'rain')],'archerBriar','陷阱先命中，再由荊棘箭陣命中，最後箭雨命中同一敵人。','一次 +12 基礎傷害（每個符合條件的敵人）。',{dist:40,talent:'a_kit_rain'})
],
fox:[
make('ignite','狐焰引爆',[c(.3,'foxTail'),c(1.1,'foxSoul')],'foxIgnite','狐尾先命中，靈珠在印記有效期間命中同一敵人。','基礎附傷 +12；攝魂聚火可提高附傷，總上限 28。',{dist:75}),
make('nine','九曜狐焰',[c(.3,'foxRelease','self'),c(1.1,'foxTail'),c(1.9,'foxSoul')],'foxNine','100 妖力解放期間，狐尾命中後接靈珠。','印記額外 +6，總附傷至多 28。',{dist:75,talent:'f_kit_flame',power:100}),
make('duet','雙身狐舞',[c(.3,'foxDouble'),c(.95,'foxClone'),c(1.6,'foxTail'),c(2.35,'foxClone')],'foxDuet','分身存活，狐影穿行後狐尾須命中，再折返回楓印。','分身集火，下一次普攻 +8 基礎傷害，不生成額外分身。',{dist:155,startX:390,talent:'f_kit_dance',power:100}),
make('release','解放連攜',[c(.3,'foxRelease','self'),c(1.1,'foxTail')],'foxAwaken','裝配中沒有狐火追魂、狐影折返、魅惑之瞳；100 妖力解放後命中。','首次替代技能或普攻命中 +12 基礎傷害。',{dist:75,power:100,loadout:['foxRelease','foxTail','foxSoul','foxBind'],text:'解放連攜'}),
make('moon','九尾映月',[c(.3,'foxDouble'),...Array.from({length:5},(_,i)=>c(.9+i*.55,'attack')),c(4.1,'foxRelease','self')],'foxAwaken','分身需存活；召喚花費 30 妖力，演示以普攻補回至 100 再解放。','分身下一次普攻強化至 60% 本人普攻，不延長壽命。',{dist:75,talent:'f_kit_moon',power:100,text:'九尾映月'})
],
cat:[
make('reap','弦月破印',[c(.3,'moonTwin'),c(1.1,'moonReap')],'catReap','先以雙刃疊本人月印，再以弦月收割命中。','消耗本人月印；基礎每層 +18，月印附傷有共同上限。',{dist:60}),
make('soul','殘月斷魂',[c(.3,'moonTwin'),c(1.1,'moonReap')],'catReap','弦月收割須消耗本人至少兩層月印。','額外 +10 基礎傷害，納入原月印上限。',{dist:60,talent:'c_kit_soul'}),
make('burst','月印破裂',[c(.3,'moonTwin'),c(1.1,'moonBurst')],'catBurst','先疊本人月印，再進入月蝕破印範圍命中。','消耗月印追加傷害與回魔，皆受共同上限。',{dist:60,related:['attack','moonBlade','moonStep','moonField']}),
make('chase','幻月三斬',[c(.3,'moonStep'),c(1.1,'moonTwin'),c(1.9,'moonReturn')],'catChase','月影疾步命中、銀月雙刃命中、月影回身命中。','一次 +12 基礎傷害，不增加月印或重置疾步。',{dist:95,talent:'c_kit_slash'}),
make('ward','雙月庇護',[c(.3,'moonTwin'),c(1.1,'moonVeil','self'),c(1.85,'moonField','self'),c(2.6,'moonBurst')],'catWard','月紗仍有效、身處本人月華結界內，月蝕破印消耗有效月印。','一次 0.5 秒護盾，受共同護盾容量限制。',{dist:65,talent:'c_kit_moon'})
],
flower:[
make('seed','種子綻放',[c(.3,'thornSeed'),c(1.15,'spiritBloom')],'flowerSeed','在荊棘之種尚未消失時，於範圍內施放花靈綻放。','消耗種子，增加 14 基礎傷害並延長治癒花圃。',{dist:75}),
make('thorn','棘刺共鳴',[c(.3,'vineBolt'),c(1.1,'thornSeed'),c(1.9,'spiritBloom')],'flowerThorn','藤刺及種子皆實際命中同一敵人，再綻放消耗種子。','棘刺共鳴提高單次額外基礎傷害，受共同附傷上限。',{dist:75,talent:'b_kit_thorn',text:'棘刺共鳴'}),
make('boom','森羅花爆',[c(.3,'vineBolt'),c(1.1,'thornSeed'),c(1.9,'spiritBloom')],'flowerThorn','藤刺與荊棘之種實際命中，再施放綻放消耗種子。','終階追加每敵 +10 基礎傷害，最多四敵一次。',{dist:75,talent:'b_kit_boom',text:'森羅花爆'}),
make('life','生命盛放',[c(.3,'pureDew','self'),c(1.15,'healBloom','self')],'flowerLife','淨華花露實際淨化中毒或減速，4 秒內森羅治癒有效補血。','一次額外治癒 4% 目標最大 HP，受共同上限。',{dist:75,talent:'b_kit_life',poison:true}),
make('garden','四季花庭',[c(.3,'bloomField','self'),c(1.1,'springWard','self'),c(1.9,'spiritBloom','self')],'flowerGarden','站在自身百花結界內施放春芽護佑，再接花靈綻放。','多一次 4% HP 治癒脈衝，不需要種子。',{dist:75,talent:'b_kit_garden'})
],
summoner:[
make('mark','夢印引爆',[c(.3,'attack'),c(1.1,'summonWolf'),c(3,'dreamBurst')],'dreamMark','夢燈普攻留下夢印，召喚獸實際命中，3 秒內夢印爆裂。','基礎 +12；獸牙協同可提高附傷，一次。',{dist:65,related:['summonBird','summonGolem']}),
make('pack','雙影圍獵',[c(.3,'summonWolf'),c(4.8,'attack'),c(5.45,'summonWolf'),c(6.95,'dreamBurst')],'dreamPack','先召狼；普攻留夢印，重施幻夢狼發動突襲，命中後接夢印爆裂。','狼下一次普通攻擊 +10，不額外生成攻擊。',{dist:65,talent:'s_kit_pack'}),
make('star','星羽流光',[c(.3,'summonBird'),c(5.5,'dreamSwap','pet'),c(6.4,'summonBird'),c(7.9,'dreamBurst')],'dreamStar','先召鳥；與靈鳥換位，再次施放靈鳥指令羽刃命中，再接夢印爆裂。','追加每敵 +8 基礎傷害一次，無額外羽刃。',{dist:65,talent:'s_kit_star'}),
make('forest','古森守陣',[c(.3,'summonGolem'),c(6.6,'dreamDeploy','pet'),c(7.25,'summonGolem'),c(9.05,'dreamProtect','pet'),warn(9.25,.5)],'dreamForest','召樹靈後部署到達，重施樹靈震地命中，再以靈契護主實際承受可轉移攻擊。','主人下一次直接傷害減免 10%，3 秒內一次。',{dist:65,talent:'s_kit_forest'})
]
};
export const OTHER_COMBO_PREVIEWS=Object.freeze(rows);
export const matchesComboEffect=(combo,fx)=>fx.kind===combo.effect&&(!combo.text||fx.text===combo.text);
export function comboTalentProfile(job,id){
 const p=freshProfile();if(!id)return p;p.level=60;p.points=59;
 function buyAll(key){const n=talentNode(key);for(const req of [n.requires,n.requiresAlso].filter(Boolean))buyAll(req);while(talentState(p,job,key).canBuy){p.talents[key]=(p.talents[key]||0)+1;p.points--;}}
 buyAll(id);if(!p.talents[id])throw new Error('Cannot unlock demo talent '+id);return p;
}
export function otherComboPreviewArena(job,id){
 const combo=rows[job]?.find(x=>x.id===id);if(!combo)return null;
 const profile=job==='water'?{...freshProfile(),level:60,points:59,waterUnlocked:true}:job==='fenrir'?{...freshProfile(),level:60,points:59,fenrirUnlocked:true}:comboTalentProfile(job,combo.talent),loadout=combo.loadout||[...new Set([...combo.sequence.filter(s=>s.kind&&!s.partner&&s.kind!=='attack').map(s=>s.kind),...defaultKit(job)])].slice(0,4);
 const g=createTrainingGame(job,'dummy',profile,loadout),p=g.players[0],e=g.enemies[0];p.x=combo.startX||390;p.y=320;p.facing=0;
 Object.assign(e,{kind:'slime',x:p.x+combo.dist,y:320,hp:100000,maxHp:100000,cd:999,frozen:0});g.enemies=[e];
 let partner=null;
 if(combo.party){g.party=true;g.partyLinks=true;g.partyKit=true;
  const pp={...freshProfile(),level:60,points:59};partner=addPlayer(g,'guide-partner',combo.partner,pp);
  kitSetTrial(partner,[...new Set([...combo.sequence.filter(s=>s.partner).map(s=>s.kind),...defaultKit(combo.partner)])].slice(0,4));
  partner.x=combo.partner==='archer'?275:345;partner.y=351;partner.facing=0;
 }
 if(combo.power)p.foxPower=combo.power;if(combo.poison){p.cleansePoison=2;p.hp=Math.round(p.maxHp*.2);}
 return {g,p,e,partner,combo,sequence:combo.sequence.map(s=>({...s,action:s.kind==='attack'?'attack':s.kind?['skill','skill1','skill2','skill3'][(s.partner?kitLoadout(partner):loadout).indexOf(s.kind)]:null})),nextCast:0,elapsed:0,duration:Math.max(3.7,combo.sequence.at(-1).at+1.6),started:false,kind:combo.effect,activeStep:null,triggered:false};
}
export function tickOtherCombo(d,delta){
 const s=d.sequence[d.nextCast];let input={},actor=d.p;if(s&&d.elapsed+1e-6>=s.at){
  d.nextCast++;d.started=true;
  if(s.fixture==='warning'){Object.assign(d.e,{trainingDummy:false,frozen:0,cd:999,telegraph:{remaining:s.seconds,total:s.seconds,x:d.p.x,y:d.p.y,radius:75,pattern:'突襲'}});d.activeStep='敵人攻擊預警';}
  else if(s.move){d.moveUntil=d.elapsed+s.move;d.activeStep='靠近目標';}
  else {actor=s.partner?d.partner:d.p;const q=s.aim==='self'?actor:s.aim==='pet'?actor.summons.find(x=>x.hp>0)||d.e:d.e;input={action:s.action,aimX:q.x,aimY:q.y};d.activeStep=s.label||skillCatalog(actor.job).find(x=>x.kind===s.kind)?.name||'普攻';}
 }
 if(d.moveUntil>d.elapsed){const dx=d.e.x-d.p.x,dy=d.e.y-d.p.y,dist=Math.hypot(dx,dy);if(dist>58)Object.assign(input,{dx:dx/dist,dy:dy/dist});}
 setInput(d.g,actor.id,input);step(d.g,delta);setInput(d.g,actor.id,{});
 if(d.g.fx.some(f=>matchesComboEffect(d.combo,f)))d.triggered=true;
}
