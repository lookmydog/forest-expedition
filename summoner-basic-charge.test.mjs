import test from 'node:test';
import assert from 'node:assert/strict';
import {createTrainingGame} from './src/training-room.mjs';
import {freshProfile,step,setInput,basicAttackInfo} from './src/engine.mjs';
import {addSummon,summonActors} from './src/summoner.mjs';
import {BAT_CHARGE,batDamageFactor,batWeight} from './src/summoner-basic-charge.mjs';
import {basicChargeJob} from './src/archer-basic-charge.mjs';
import {summonVisual,summonShot} from './src/summoner-visual.mjs';
import {fxFrame} from './src/vfx.mjs';
import {partyPublicState} from './src/party-transport.mjs';
import {worldActorArt} from './src/world-ink.mjs';
const make=(level=60,positions=[500,570,640,710])=>{
 const g=createTrainingGame('summoner','dummy',{...freshProfile(),level,points:level-1}),p=g.players[0],e=g.enemies[0];Object.assign(p,{x:400,y:384,facing:0});g.walls=[];
 g.enemies=positions.map((x,i)=>({...e,id:'t'+i,x,y:320,hp:1e6,maxHp:1e6,cd:999,frozen:999,trainingDummy:true}));
 return {g,p,targets:[...g.enemies]};
};
const tick=(g,t,fn=()=>{})=>{for(let i=0;i<Math.round(t/.025);i++){step(g,.025);fn();}};
const action=(d,a,more={})=>setInput(d.g,d.p.id,{action:a,aimX:800,aimY:384,...more});
function hold(d,t,more={}){action(d,'basicStart',more);step(d.g,.025);tick(d.g,t);}
function release(d){action(d,'basicRelease');step(d.g,.025);}
const damage=d=>d.targets.map(e=>1e6-e.hp);
test('first stage summons one independent bat for exactly 3 s, three bolts, no MP or marks',()=>{
 const d=make(),mp=d.p.mp;hold(d,1);assert.deepEqual(damage(d),[0,0,0,0]);release(d);
 assert.equal(d.p.chargeBat.tier,1);assert.equal(summonActors(d.p).length,0);
 let fired=new Set();tick(d.g,3.5,()=>{for(const f of d.g.fx)if(f.kind==='batChargeFire')fired.add(f)});
 assert.equal(fired.size,3);assert.equal(d.p.chargeBat,null);assert(damage(d)[0]>0);assert.deepEqual(damage(d).slice(1),[0,0,0]);assert.equal(d.p.mp,mp);assert.equal(d.p.summonMark,0);
});
test('second stage is two real beam strikes, nearest three contacts in true order, descending damage and no proc',()=>{
 const d=make();d.g.enemies.reverse();hold(d,2);release(d);let beams=new Set();
 tick(d.g,3.2,()=>{for(const f of d.g.fx)if(f.kind==='batChargeBeam')beams.add(f);});
 assert.equal(beams.size,2);assert([...beams].every(f=>f.toX<d.targets[3].x-20));assert.equal(d.p.chargeBat,null);const h=damage(d);assert(h[0]>h[1]&&h[1]>h[2]&&h[2]>0);assert.equal(h[3],0);assert(Math.abs(h[1]/h[0]-.4)<.05);assert(Math.abs(h[2]/h[0]-.2)<.05);assert.equal(d.p.summonMark,0);assert(!d.g.fx.some(f=>f.kind==='dreamMark'));
});
test('walls stop beam and bolts; off-axis enemies outside the actual lane are not hit',()=>{
 for(const t of [1,2]){const d=make();d.g.walls=[{x:460,y:240,w:30,h:180}];hold(d,t);release(d);tick(d.g,3.2);assert.deepEqual(damage(d),[0,0,0,0]);}
 const d=make();d.targets[1].y=380;hold(d,2);release(d);tick(d.g,3.2);assert.equal(damage(d)[1],0);
});
test('tap preserves dream mark; skill/dodge/cancel and forged releases do not summon; can move',()=>{
 const d=make();d.targets[0].y=384;action(d,'basicRelease');tick(d.g,.2);assert(!d.p.chargeBat);hold(d,.3);release(d);tick(d.g,.7);assert(damage(d)[0]>0);assert(d.p.summonMark>0);
 for(const a of ['skill','dash','basicCancel']){const x=make();hold(x,1.5);action(x,a);step(x.g,.025);release(x);assert(!x.p.chargeBat);}
 const m=make();hold(m,.5,{dx:1});assert(m.p.x>450);assert(m.p.basicCharge);
});
test('two real summons remain unaffected; replacing temporary spirit discards pending bolt, never a third slot',()=>{
 const d=make();const wolf=addSummon(d.g,d.p,'summonWolf',28),bird=addSummon(d.g,d.p,'summonBird',22);
 wolf.boost=5;bird.boost=5;hold(d,1);release(d);const b=d.p.chargeBat;assert(b);assert.equal(summonActors(d.p).length,2);
 tick(d.g,.6);hold(d,1);release(d);assert(d.p.chargeBat!==b);assert.equal(d.p.chargeBat.shots,3);assert.equal(summonActors(d.p).length,2);assert.equal(d.p.chargeBat.damage,b.damage);
 d.p.hp=0;tick(d.g,.05);assert(!d.p.chargeBat);
});
test('damage budget includes every beam contact and does not exceed saved normal attack time',()=>{
 const cd=basicAttackInfo('summoner').cd;
 assert(BAT_CHARGE.boltCount*batDamageFactor(1)<1/cd);assert(BAT_CHARGE.beamCount*batDamageFactor(2)*[0,1,2].reduce((a,i)=>a+batWeight(i),0)<2/cd);
 assert(basicChargeJob('summoner'));assert(fxFrame(summonShot({type:'batChargeBolt',x:0,y:0}).art));assert(summonVisual({kind:'batChargeBeam',x:0,y:0,length:240,facing:0})[0].width===240);
 assert.equal(worldActorArt({chargeBatVisual:true,age:.4},'forest').key,'world-mob-shadowbat');
});

test('party receives render-only temporary spirit and training counts the damage as basic',()=>{
 const d=make();hold(d,1);release(d);const v=partyPublicState(d.g,'observer').players[0].chargeBat;
 assert(v&&v.tier===1&&Number.isFinite(v.until));assert.equal(v.damage,undefined);assert.equal(v.shots,undefined);tick(d.g,3.2);assert(d.g.training.metrics.basicDamage>0);assert.equal(d.g.training.metrics.skillDamage,0);
});
