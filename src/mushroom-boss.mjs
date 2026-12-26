// The marsh boss has fixed ground warnings and one bounded split, without
// increasing the total encounter HP budget.
export const MUSHROOM_JUMP='腐蕈跳砸';
export const MUSHROOM_POISON='腐蕈毒霧';
export const MUSHROOM_SPLIT='腐蕈分裂';
export const mushroomBoss=(stage,e)=>stage==='marsh'&&e?.kind==='boss'&&!e.secretGuardian;
export const mushroomAirborne=e=>e?.telegraph?.pattern===MUSHROOM_JUMP;
export const mushroomAttack=p=>p===MUSHROOM_JUMP||p===MUSHROOM_POISON;
export const mushroomScale=e=>e?.mushroomChild?.70:1;
export const mushroomDamageScale=(e,pattern)=> (e?.mushroomChild?.45:1)*(pattern===MUSHROOM_POISON?.85:1);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function mushroomTelegraph(e,target,free){
 const small=!!e.mushroomChild,angry=e.hp<e.maxHp*.48,n=Math.max(1,e.pattern||1);
 if(n%2===1)return {x:clamp(target.x,40,920),y:clamp(target.y,40,600),radius:small?65:77,remaining:small?1.22:1.18,pattern:MUSHROOM_POISON,inner:0};
 const pos=free(clamp(target.x,40,920),clamp(target.y,40,600),small?20:28);
 return {...pos,radius:small?78:angry?220:202,remaining:small?1.05:1.20,pattern:MUSHROOM_JUMP,inner:0};
}
// Split total normal-spawn HP is the original budget (rounded to nearest HP).
export const mushroomParentHp=hp=>Math.max(1,Math.round(hp*.72));
// Existing story saves preserve their HP percentage. Legacy challenge saves
// preserve their absolute remaining encounter HP; allocate once in both.
export function allocateMushroomBudget(e,{preserveRemaining=false}={}){
 if(e.mushroomChild||e.mushroomHpBudget||!(e.maxHp>0))return;
 const oldHp=e.hp,ratio=Math.max(0,Math.min(1,e.hp/e.maxHp));e.mushroomHpBudget=e.maxHp;e.maxHp=mushroomParentHp(e.maxHp);
 e.hp=ratio>0?Math.max(1,Math.round(e.maxHp*ratio)):0;
 // Challenge checkpoints previously had one uninterrupted HP bar. Preserve
 // damage already dealt: reserve the future split HP from remaining health,
 // rather than giving a partly defeated legacy boss new full-health children.
 if(preserveRemaining&&oldHp>0&&oldHp<e.mushroomHpBudget){
  const remaining=Math.round(oldHp),reserve=Math.max(0,e.mushroomHpBudget-e.maxHp);
  e.hp=Math.max(1,remaining-reserve);e.mushroomChildRemaining=Math.max(0,remaining-e.hp);
 }
 if(preserveRemaining&&e.telegraph&&!mushroomAttack(e.telegraph.pattern)){delete e.telegraph;e.cd=Math.max(.85,e.cd||0);}
}
export function mushroomChildren(e,free){
 if(e.mushroomChild)return [];
 const budget=e.mushroomHpBudget||Math.round(e.maxHp/.72);
 const reserve=Math.max(2,budget-e.maxHp),total=Math.max(0,Math.min(reserve,e.mushroomChildRemaining??reserve));
 const split=n=>[Math.ceil(n/2),Math.floor(n/2)],max=split(reserve),remaining=split(total);
 const facing=Number.isFinite(e.facing)?e.facing:Math.PI/2;
 const sx=-Math.sin(facing),sy=Math.cos(facing);
 const cx=clamp(e.x,120,840),cy=clamp(e.y,120,520);
 return [-1,1].map((side,i)=>({id:e.id+'-mushroom-'+i,kind:'boss',mushroomChild:true,summoned:true,
  ...free(cx+sx*side*85,cy+sy*side*85,20),hp:remaining[i],maxHp:max[i],cd:i?2.35:1.1,slow:0,armor:0,frozen:0,pattern:i,walk:0,hit:0,phase2:false,phase3:false}));
}
// One poison status regardless of the number of clouds or bosses. Re-exposure
// refreshes duration, not tick cadence. The existing cleanse clears it.
export function applyMushroomPoison(p,damage){
 if(!(p.cleansePoison>0)){p.poisonTick=1;p.mushroomPoisonDamage=0;}
 p.cleansePoison=3;p.mushroomPoisonDamage=Math.max(p.mushroomPoisonDamage||0,damage);
}
export function tickMushroomPoison(p,dt){
 if(!(p.cleansePoison>0)){p.mushroomPoisonDamage=0;return 0;}
 const active=Math.min(dt,p.cleansePoison);p.cleansePoison=Math.max(0,p.cleansePoison-dt);p.poisonTick=(p.poisonTick||1)-active;
 let damage=0;
 if(p.poisonTick<=1e-8){p.poisonTick+=1;const before=p.hp;p.hp=Math.max(p.mushroomPoisonDamage>0?0:1,p.hp-(p.mushroomPoisonDamage||1));damage=before-p.hp;}
 if(p.cleansePoison<=1e-8){p.cleansePoison=0;p.mushroomPoisonDamage=0;}
 return damage;
}
export const mushroomProgress=q=>Math.max(0,Math.min(1,1-q.remaining/Math.max(.01,q.total||q.remaining)));

export function mushroomFlight(q){
 const p=mushroomProgress(q);
 if(p<.18)return {height:180*p/.18,alpha:Math.max(0,1-p/.18)};
 if(p>.88)return {height:180*(1-p)/.12,alpha:Math.min(1,(p-.88)/.12)};
 return {height:180,alpha:0};
}
