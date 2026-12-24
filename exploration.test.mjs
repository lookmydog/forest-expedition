import {solveRune} from './test-support/rune-solve.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,freshProfile,retreatExpedition,foxIsUnlocked,catIsUnlocked,applyRuneMechanism} from './src/engine.mjs';
import {canRetreat,discoveryPlan,guardianTelegraph,HOLD_SECONDS} from './src/exploration.mjs';
import {blocked} from './src/dungeon.mjs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
const at=(g,p,point,n=1)=>{p.x=point.x;p.y=point.y;setInput(g,p.id,{});tick(g,n)};
const clear=g=>{g.enemies.forEach(e=>e.hp=0);tick(g)};
function game(kind,stage='forest'){
 const g=createGame(stage,false,true,()=>.1),p=addPlayer(g,'p','warrior',{...freshProfile(),level:15,materials:30});
 g.discoveryPlan={kind,at:1};tick(g);clear(g);assert.equal(g.phase,'passage');assert(g.discovery);return {g,p};
}
function enter(g,p){
 const d=g.discovery;if(!d.revealed){assert(!blocked(d.x,d.y,g.walls,12));at(g,p,{x:d.x+(d.x<480?60:-60),y:d.y},Math.ceil(HOLD_SECONDS/.05)+1);assert(d.revealed);assert(!g.walls.some(w=>w.secret));}
 at(g,p,d);assert.equal(g.room.type,'discovery');assert(g.detour);
}
const select=(g,p,id,n=Math.ceil(HOLD_SECONDS/.05)+2)=>at(g,p,g.room.options.find(o=>o.id===id),n);
test('discovery is optional, randomly selected, and not an extra ordinary entrance',()=>{
 assert.equal(discoveryPlan(()=>.9),null);
 for(const [r,kind] of [[.1,'secret'],[.3,'merchant'],[.5,'traveler'],[.7,'altar']])assert.equal(discoveryPlan(()=>r).kind,kind);
 const {g,p}=game('secret');const portal=g.portal;assert(portal);at(g,p,portal);assert.equal(g.room.type,'corridor');assert(!g.discovery);assert.equal(g.wave,1);
});
test('secret wall opens only after approach; ancient inscription and explicit mechanism solution are required; chest rewards only once and original path is restored',()=>{
 const {g,p}=game('secret'),original=g.portal;
 const d=g.discovery;at(g,p,{x:d.x+(d.x<480?60:-60),y:d.y},3);assert(!d.revealed);
 enter(g,p);const room=g.room,before=p.profile.materials,items=p.profile.inventory.length;
 at(g,p,room.chest);assert(!room.chest.opened);assert.equal(p.profile.materials,before);
 const q=room.puzzle;at(g,p,room.console,17);assert(!q.solved);assert(!applyRuneMechanism(g,p.id,'room',{type:'confirm'}));at(g,p,room.tablet,17);assert(q.seen);solveRune(g,p,'room');assert(q.solved);at(g,p,room.chest);assert(room.chest.opened);assert.equal(p.profile.materials,before+20);assert.equal(p.profile.inventory.length,items+1);
 at(g,p,room.chest,8);assert.equal(p.profile.inventory.length,items+1);
 at(g,p,g.portal);assert.equal(g.phase,'passage');assert.deepEqual(g.portal,original);assert.equal(g.wave,1);assert(!g.detour);assert(!g.discovery);
 at(g,p,g.portal);assert.equal(g.room.type,'corridor');
});
test('merchant purchase is deliberate, affordable, and one per visit',()=>{
 const {g,p}=game('merchant');enter(g,p);p.profile.materials=17;
 select(g,p,'merchantGear');assert(!g.room.claimed);assert.equal(p.profile.materials,17);
 p.profile.materials=30;select(g,p,'merchantGear',3);assert(!g.room.claimed);
 const before=p.profile.inventory.length;select(g,p,'merchantGear');assert(g.room.claimed);assert.equal(p.profile.materials,12);assert.equal(p.profile.inventory.length,before+1);assert.equal(p.profile.inventory.at(-1).rarity,2);
 select(g,p,'merchantPotion');assert.equal(p.profile.materials,12);
});
test('traveler offers free guidance or an optional potion trade; no repeated reward',()=>{
 const {g,p}=game('traveler');enter(g,p);p.potions=0;
 select(g,p,'travelerPotion');assert(!g.room.claimed);
 const before=p.profile.materials;select(g,p,'travelerGuide');assert(g.room.claimed);assert.equal(p.profile.materials,before+6);
 select(g,p,'travelerGuide');assert.equal(p.profile.materials,before+6);
 const a=game('traveler');enter(a.g,a.p);const potions=a.p.potions,materials=a.p.profile.materials;
 select(a.g,a.p,'travelerPotion');assert.equal(a.p.potions,potions-1);assert.equal(a.p.profile.materials,materials+12);assert(a.g.room.claimed);
});
test('altar can accept a blessing or awaken a real optional guardian, without granting stage clear or character',()=>{
 const a=game('altar');enter(a.g,a.p);select(a.g,a.p,'altarBless');assert.equal(a.p.boons.defense,.15);assert(a.g.room.claimed);
 const {g,p}=game('altar','moonprison');const original=g.portal;enter(g,p);select(g,p,'altarBoss');assert.equal(g.room.type,'hiddenGuardian');assert.equal(g.phase,'playing');assert(!canRetreat(g,p.id));
 const boss=g.enemies[0];assert(boss.secretGuardian);assert.equal(boss.kind,'boss');const wave=g.wave,materials=p.profile.materials;
 boss.hp=Math.ceil(boss.maxHp*.45);tick(g);assert(boss.phase2);assert(g.enemies.length>1);clear(g);
 assert.equal(g.phase,'explore');assert.equal(g.room.event,'guardianCleared');assert.equal(g.wave,wave);assert.equal(p.profile.wins,0);assert(!p.profile.clears.moonprison);assert(!catIsUnlocked({warrior:p.profile}));assert(!foxIsUnlocked({warrior:p.profile}));assert.equal(p.profile.materials,materials+28);assert(p.profile.inventory.some(i=>i.rarity===3));
 assert(!p.profile.cards.moonprison_boss);at(g,p,g.portal);assert.equal(g.phase,'passage');assert.deepEqual(g.portal,original);
});
test('retreat only in safe single-player rooms, saves loot without recording victory',()=>{
 const {g,p}=game('merchant');const loot=p.profile.inventory.length,materials=p.profile.materials;
 assert(!retreatExpedition(g,'other'));assert(canRetreat(g,p.id));assert(retreatExpedition(g,p.id));assert.equal(g.phase,'retreated');assert.equal(p.profile.inventory.length,loot);assert.equal(p.profile.materials,materials);assert.equal(p.profile.wins,0);assert(!p.profile.clears.forest);
 assert(!retreatExpedition(g,p.id));
 const a=createGame('forest',false,true);const q=addPlayer(a,'p','warrior');tick(a);assert(!retreatExpedition(a,q.id));
 const b=createGame('forest',false,false);const r=addPlayer(b,'p','warrior');b.phase='passage';assert(!retreatExpedition(b,r.id));
});

test('guardian has unique telegraphs, ring safe interior and awakening double strikes',()=>{
 const e={x:480,y:280,pattern:3,phase2:false},target={x:550,y:360};
 const ring=guardianTelegraph(e,target);assert.equal(ring.pattern,'古印環震');assert(ring.inner>0&&ring.radius>ring.inner);
 const double=guardianTelegraph({...e,pattern:2,phase2:true},target);assert.equal(double.pattern,'雙重石印');assert.equal(double.extra.length,1);
 const slam=guardianTelegraph({...e,pattern:1},target);assert.equal(slam.pattern,'古印震地');assert.equal(slam.x,target.x);
});
