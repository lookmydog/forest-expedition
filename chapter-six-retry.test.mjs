import {chapterEightStage} from './src/chapter-eight.mjs';
import {chapterSevenStage} from './src/chapter-seven.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chapterSixAssetWanted,deferredChapterSixAsset,bossMotionAssetWanted} from './src/trial-asset-plan.mjs';
import {chapterSixStage} from './src/chapter-six.mjs';

// Exercise the real Arena method with Phaser's loader and DOM controls mocked.
const source=fs.readFileSync('src/main.ts','utf8');
const method=source.slice(source.indexOf(' prepareChapterSixAssets(g:any,done:()=>void,starting=false){'),source.indexOf(' bakeRoom(){')).replace('g:any,done:()=>void','g,done');
function setup(){
 const textures=new Set(),assets=['chapter6-boss-ink','chapter6-boss-30a','chapter6-boss-30b','world-floor-seathrone','chapter6-boss-26','world-floor-tidecoast'];
 const requests=[],buttons=[],queued=[];let onComplete,status='',left=0,state={stage:'seathrone'};
 const trialLoading={append(...x){buttons.push(...x)}};
 const trialLoadStatus=(msg)=>{status=msg;buttons.length=0;};
 const trialReady=()=>{buttons.length=0;status='';};
 const document={createElement:()=>({})};
 const leave=()=>{state=null;left++;};const $=()=>({click:leave});
 const bindings={chapterSixAssetWanted,deferredChapterSixAsset,bossMotionAssetWanted,chapterSixStage,chapterSevenStage,chapterEightStage,trialLoadStatus,trialReady,trialLoading,document,leave,$,get state(){return state;},set state(v){state=v;}};
 // Wrap state in a live getter using a lexical scope without transpiling the app.
 const factory=Function('ctx',`with(ctx){return class { ${method} }}`);
 const arena=new (factory(bindings))();
 Object.assign(arena,{trialPending:false,chapterSixFailedStage:null,trialLoaded:new Set(),textures:{exists:key=>textures.has(key)},trialCatalog:assets.map(key=>({key,enqueue:()=>{requests.push(key);queued.push(key);}})),load:{once:(event,fn)=>{assert.equal(event,'complete');onComplete=fn;},start:()=>{}}});
 return {arena,requests,buttons,get status(){return status},get state(){return state},get left(){return left},setStage:stage=>{state={stage}},complete:(fail=[])=>{for(const k of queued)if(!fail.includes(k))textures.add(k);queued.length=0;onComplete();}};
}
test('a failed Chapter VI texture retries only absent files and succeeds without reload',()=>{
 const s=setup(),a=s.arena;let done=0;
 assert(a.prepareChapterSixAssets(s.state,()=>done++,true));
 s.complete(['chapter6-boss-30b']);
 assert.equal(done,0);assert.match(s.status,/未完整載入/);assert.equal(a.chapterSixFailedStage,'seathrone');
 assert.equal(a.prepareChapterSixAssets(s.state,()=>done++,true),true);assert.equal(s.requests.length,4);
 s.buttons.find(b=>b.textContent==='重試缺少素材').onclick();assert.equal(s.requests.at(-1),'chapter6-boss-30b');assert.equal(s.requests.length,5);
 s.complete();assert.equal(done,1);assert.equal(a.chapterSixFailedStage,null);assert.equal(a.prepareChapterSixAssets(s.state,()=>done++),false);
});
test('return cancels the unstarted stage; a different chapter VI stage can load',()=>{
 const s=setup(),a=s.arena;let done=0;
 a.prepareChapterSixAssets(s.state,()=>done++,true);s.complete(['chapter6-boss-30b']);
 s.buttons.find(b=>b.textContent==='返回選單').onclick();assert.equal(s.left,1);assert.equal(a.chapterSixFailedStage,null);assert.equal(done,0);
 s.setStage('tidecoast');assert(a.prepareChapterSixAssets(s.state,()=>done++,true));
 assert.deepEqual(s.requests.slice(4),['chapter6-boss-26','world-floor-tidecoast']);s.complete();assert.equal(done,1);
});
test('a failure in stage 30 does not block another stage after state transition',()=>{
 const s=setup(),a=s.arena;let done=0;
 a.prepareChapterSixAssets(s.state,()=>done++);s.complete(['chapter6-boss-30b']);
 s.setStage('tidecoast');assert(a.prepareChapterSixAssets(s.state,()=>done++));
 assert.deepEqual(s.requests.slice(4),['chapter6-boss-26','world-floor-tidecoast']);s.complete();assert.equal(done,1);assert.equal(a.chapterSixFailedStage,null);
});
