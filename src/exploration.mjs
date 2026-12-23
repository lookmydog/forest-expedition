// Optional encounters are per expedition, never part of the persisted save schema.
export const discoveries={
 secret:{name:'隱密寶庫',hint:'牆面隱約有一道裂縫',label:'裂縫石門',art:'wall'},
 merchant:{name:'旅商的歇腳處',hint:'聽見微弱的鈴聲',label:'旅商小徑',art:'merchant'},
 traveler:{name:'迷途旅人',hint:'遠處傳來求助聲',label:'求助聲',art:'traveler'},
 altar:{name:'遺忘的祭壇',hint:'地面浮現微光',label:'神秘刻印',art:'altar'}
};
export const HOLD_SECONDS=.72;
export function discoveryPlan(random=Math.random,waves=3){
 const r=random();if(!Number.isFinite(r)||r>=.76)return null;
 const kind=r<.24?'secret':r<.42?'merchant':r<.60?'traveler':'altar';
 const at=1+Math.floor(Math.max(0,Math.min(.999999,random()))*Math.max(1,waves-1));
 return {kind,at};
}
export function discoveryRoom(kind){
 const def=discoveries[kind],base={type:'discovery',event:kind,name:def.name,variant:0,clock:0,claimed:false,hold:0,selected:'',notice:'',object:null};
 if(kind==='secret')return {...base,key:{x:225,y:190,found:false},chest:{x:735,y:190,opened:false},options:[]};
 if(kind==='merchant')return {...base,npc:{x:480,y:110,art:'merchant'},options:[
  {id:'merchantGear',x:260,y:245,art:'chest',label:'史詩裝備',detail:'18 鍛造石 · 1 件'},
  {id:'merchantPotion',x:700,y:245,art:'supply',label:'藥水補給',detail:'6 鍛造石 · 補至 3 瓶'}]};
 if(kind==='traveler')return {...base,npc:{x:480,y:110,art:'traveler'},options:[
  {id:'travelerPotion',x:260,y:245,art:'supply',label:'分享藥水',detail:'消耗 1 瓶 · 稀有裝備＋鍛造石'},
  {id:'travelerGuide',x:700,y:245,art:'key',label:'指引出口',detail:'無消耗 · 6 鍛造石'}]};
 return {...base,npc:{x:480,y:110,art:'altar'},options:[
  {id:'altarBless',x:260,y:245,art:'seal',label:'接受庇護',detail:'本次承傷 −15%'},
  {id:'altarBoss',x:700,y:245,art:'wall',label:'解除古老封印',detail:'隱藏首領 · 傳說裝備'}]};
}
export function canRetreat(g,id){return !!(g?.expedition&&g.players?.length===1&&g.players[0].id===id&&g.players[0].hp>0&&['passage','explore'].includes(g.phase)&&!g.enemies?.some(e=>e.hp>0)&&g.portal?.kind!=='victory');}
export function nearby(p,o,r=44){return !!o&&Math.hypot(p.x-o.x,p.y-o.y)<r}
export function optionAffordability(p,id){
 if(id==='merchantGear'&&p.profile.materials<18)return '鍛造石不足';
 if(id==='merchantPotion'&&p.potions>=3)return '藥水已滿';
 if(id==='merchantPotion'&&p.profile.materials<6)return '鍛造石不足';
 if(id==='travelerPotion'&&p.potions<1)return '沒有可分享的藥水';
 return '';
}

// Guardian-specific warnings, telegraph positions and actual hit radii use
// the same event payload, so the central safe area remains honest.
export function guardianTelegraph(e,target){
 const x=Math.max(55,Math.min(905,target.x)),y=Math.max(55,Math.min(585,target.y)),awake=e.phase2===true;
 if(e.pattern%3===0)return {x:e.x,y:e.y,radius:awake?136:115,inner:awake?53:44,remaining:1.05,pattern:'古印環震'};
 if(awake&&e.pattern%2===0)return {x,y,radius:72,remaining:.94,pattern:'雙重石印',extra:[{x:Math.max(55,Math.min(905,x+(x<480?120:-120))),y,radius:62}]};
 return {x,y,radius:awake?94:78,remaining:awake?.89:1.10,pattern:'古印震地'};
}
