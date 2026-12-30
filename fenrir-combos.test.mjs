import test from 'node:test';
import assert from 'node:assert/strict';
import {comboPreviews,comboPreviewArena,tickSkillPreview} from './src/skill-guide.mjs';
import {fenrirComboHints} from './src/fenrir-combo-buttons.mjs';
import {fenrirComboFx,FENRIR_COMBO_KINDS} from './src/fenrir-skill-vfx.mjs';
import {PARTY_LINKS,evaluatePartyLink} from './src/party-links.mjs';

for(const c of comboPreviews('fenrir'))test('real Fenrir combo guide: '+c.name,()=>{
 const d=comboPreviewArena('fenrir',c.id),initial=d.p.hp,seen=new Set();
 let hinted=false;
 while(tickSkillPreview(d,.05)){
  for(const f of d.g.fx)seen.add(f.kind);
  for(const p of d.g.players)if(Object.values(fenrirComboHints(p,d.g,d.e.id)).some(h=>h.key===c.effect))hinted=true;
 }
 assert(d.triggered);assert(seen.has(c.effect));assert(hinted);
 if(c.id==='blood')assert(d.p.hp>initial);
 if(c.party){assert.equal(d.g.linkCounts[c.id],1);assert.equal(PARTY_LINKS[c.id].extra,8);assert.equal(PARTY_LINKS[c.id].cd,10);}
 else if(c.id!=='blood')assert(!d.e.fenrirMark);
});
test('visual sequences have unique cels, bounded layers and do not define damage geometry',()=>{
 const signature=FENRIR_COMBO_KINDS.map(kind=>[.15,.35,.65,.9].map(t=>fenrirComboFx({kind,x:100,y:100,facing:0},t).map(l=>l.frame)).flat().join(','));
 assert.equal(new Set(signature).size,FENRIR_COMBO_KINDS.length);
 for(const kind of FENRIR_COMBO_KINDS)for(const l of fenrirComboFx({kind,x:100,y:100},.5)){
  assert(l.width<=114&&l.height<=100&&l.opacity<=1);assert(l.frame>=0&&l.frame<64);
 }
});
test('a mark must belong to the caster, be in range and be unexpired; wolves do not invent readiness',()=>{
 const d=comboPreviewArena('fenrir','markClaw');
 assert(!fenrirComboHints(d.p,d.g).fenrirClaw);
 while(d.nextCast===0)tickSkillPreview(d,.05);
 assert.equal(fenrirComboHints(d.p,d.g).fenrirClaw.key,'fenrirMarkClawCombo');
 const saved=d.e.fenrirMark;d.e.fenrirMark={...saved,owner:'foreign'};assert(!fenrirComboHints(d.p,d.g).fenrirClaw);
 d.e.fenrirMark=saved;d.e.x+=500;assert(!fenrirComboHints(d.p,d.g).fenrirClaw);d.e.x-=500;
 d.e.fenrirMark.until=d.g.time;assert(!fenrirComboHints(d.p,d.g).fenrirClaw);
});
test('cross links require actual distinct living partner, matching target, cooldown and four-second window',()=>{
 const d=comboPreviewArena('fenrir','frostWolf');
 assert(!evaluatePartyLink(d.g,d.p,d.e,'fenrirClaw'));
 while(d.nextCast===0)tickSkillPreview(d,.05);
 assert(evaluatePartyLink(d.g,d.p,d.e,'fenrirClaw'));
 const m=d.e.partyMarks.frostWolf;d.partner.hp=0;assert(!evaluatePartyLink(d.g,d.p,d.e,'fenrirClaw'));d.partner.hp=d.partner.maxHp;
 assert(!evaluatePartyLink(d.g,d.p,{...d.e,partyMarks:{}},'fenrirClaw'));
 d.g.partyLinks=false;assert(!evaluatePartyLink(d.g,d.p,d.e,'fenrirClaw'));d.g.partyLinks=true;
 d.g.linkCooldowns={frostWolf:d.g.time+1};assert(!evaluatePartyLink(d.g,d.p,d.e,'fenrirClaw'));d.g.linkCooldowns={};m.until=d.g.time;assert(!evaluatePartyLink(d.g,d.p,d.e,'fenrirClaw'));
});
test('full HP never displays false healing but still shows genuine blood combo',()=>{
 const d=comboPreviewArena('fenrir','blood');d.p.hp=d.p.maxHp;let combo=false,heal=false;
 while(tickSkillPreview(d,.05)){combo||=d.g.fx.some(f=>f.kind==='fenrirBloodCombo');heal||=d.g.fx.some(f=>f.kind==='fenrirBloodReturn');}
 assert(combo&&!heal);
});
