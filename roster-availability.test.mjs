import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {SUSPENDED_JOBS,isSuspendedJob,publicJobs} from './src/roster-availability.mjs';
import {TRAINING_JOBS,createTrainingGame} from './src/training-room.mjs';
import {GUIDE_JOBS,guideEntry} from './src/skill-guide.mjs';
import {jobs,makeBackup,parseBackup,profileKey} from './src/save.mjs';
import {createGame,addPlayer,freshProfile,skills,step} from './src/engine.mjs';
import {writeRunCheckpoint,readRunCheckpoint,restoreRunCheckpoint} from './src/run-checkpoint.mjs';
test('lancer is temporarily suspended, all other seven public jobs remain selectable',()=>{
 assert.deepEqual(SUSPENDED_JOBS,['lancer']);assert.equal(publicJobs(TRAINING_JOBS).length,7);
 assert.deepEqual(new Set(publicJobs(Object.keys(GUIDE_JOBS))),new Set(publicJobs(TRAINING_JOBS)));
 for(const job of ['warrior','mage','archer','fox','cat','flower','summoner'])assert.equal(isSuspendedJob(job),false);
 assert.equal(isSuspendedJob('lancer'),true);
});
test('lancer engine, guide, training fixtures and v6 profile and gear remain intact',()=>{
 const source={...freshProfile(),level:12,xp:4,materials:80,points:9,inventory:[{id:'old',slot:'weapon',rarity:2,rank:1,affix:'fierce'}],equipped:{weapon:'old'}};
 const restored=parseBackup(makeBackup({lancer:source})).profiles.lancer;
 assert(jobs.includes('lancer'));assert.equal(restored.level,12);assert.equal(restored.materials,80);assert.equal(restored.inventory[0].id,'old');assert.equal(restored.equipped.weapon,'old');assert.equal(skills.lancer.length,4);
 assert(guideEntry('lancer',0,restored));assert.equal(createTrainingGame('lancer','dummy',restored).players[0].job,'lancer');
});
test('previous lancer in-flight checkpoint is resumable without clearing or changing profile',()=>{
 const g=createGame('forest',false,true,()=>.01,{advanced:true,variation:true,difficulty:'normal',graph:true}),p=addPlayer(g,'solo','lancer',{...freshProfile(),level:5,materials:12});step(g,.05);p.hp=71;p.mp=20;
 const m=new Map(),st={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
 assert(writeRunCheckpoint(st,g,'old-owner').ok);st.setItem(profileKey('lancer'),JSON.stringify(p.profile));
 const check=readRunCheckpoint(st);assert.equal(check.status,'ready');assert.equal(check.record.job,'lancer');const q=restoreRunCheckpoint(check.record).players[0];
 assert.equal(q.job,'lancer');assert.equal(q.hp,71);assert.equal(q.mp,20);assert.equal(q.profile.materials,12);
});
test('public selection, training and guide are gated; previous expedition cannot start a new one',()=>{
 const html=readFileSync(new URL('./index.html',import.meta.url),'utf8'),main=readFileSync(new URL('./src/main.ts',import.meta.url),'utf8'),guide=readFileSync(new URL('./src/skill-guide-view.ts',import.meta.url),'utf8'),server=readFileSync(new URL('./server.mjs',import.meta.url),'utf8');
 assert.match(html,/<button data-job="lancer"[^>]*hidden disabled>/);assert.match(html,/<option value="lancer" hidden disabled>/);
 assert.match(main,/isSuspendedJob\(option.value\)\)option.remove/);assert.match(main,/isSuspendedJob\(chosen\)\|\|!TRAINING_JOBS.includes/);
 assert.match(main,/archivedRun=mode==='solo'&&isSuspendedJob\(self\?\.job\);show\('restart',!archivedRun\)/);
 assert.match(main,/const next=mode==='solo'&&!archivedRun/);
 assert.match(guide,/filter\(\(\[k\]\)=>!isSuspendedJob\(k\)\|\|k===job\)/);
 assert.match(server,/if\(isSuspendedJob\(m.job\)\)return fail/);
});
