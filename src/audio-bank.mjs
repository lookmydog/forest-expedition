// Original procedural PCM effects. One mono buffer per cue, reused by Web Audio.
// The two filtered noise bands model material/air; swept harmonics provide pitch.
export const SAMPLE_RATE=24000;
const tau=2*Math.PI;
const sweep=(from,to,d=.2,g=1,shape='tone',delay=0)=>({from,to,d,g,shape,delay});
const bell=(f,d=.34,g=.45,delay=0)=>sweep(f,f*.998,d,g,'bell',delay);
const noise=(from,to,d,g,delay=0)=>sweep(from,to,d,g,'noise',delay);
const thud=(f,d=.18,g=.65,delay=0)=>sweep(f,f*.48,d,g,'drum',delay);
const air=(d=.24,g=.55,delay=0)=>noise(3500,360,d,g,delay);
const chime=(notes,d=.36,space=.09)=>notes.map((n,i)=>bell(n,d,.32,i*space));
export const CUES={
 sword:[air(.15,.7),sweep(1410,480,.14,.34,'metal')],
 bow:[noise(4500,1100,.08,.6),sweep(340,143,.12,.44,'pluck'),air(.12,.28,.025)],
 magic:[sweep(360,940,.16,.5,'soft'),bell(1100,.21,.24,.06)],
 foxBolt:[sweep(510,1200,.19,.45,'soft'),bell(1468,.22,.3,.035)],
 moonSlash:[air(.2,.5),sweep(1700,590,.2,.3,'metal'),bell(698,.22,.2)],
 vine:[noise(2100,600,.15,.55),sweep(220,560,.17,.34,'pluck')],
 dreamBolt:[sweep(220,440,.17,.45,'soft'),bell(587,.28,.3)],
 fenrirSwipe:[air(.14,.62),sweep(1350,460,.15,.36,'metal'),noise(2200,640,.11,.34,.035)],
 fenrirClaw:[air(.18,.62),sweep(1600,520,.16,.40,'metal'),air(.18,.55,.095),bell(1175,.23,.22,.12)],
 fenrirPounce:[thud(115,.22,.85),air(.22,.6),noise(2100,380,.22,.4,.03)],
 fenrirBite:[sweep(235,85,.20,.62,'growl'),thud(150,.18,.68),noise(2400,600,.12,.48)],
 fenrirTransform:[sweep(175,370,.52,.68,'growl'),sweep(370,225,.38,.48,'soft',.36),...chime([392,659,988],.48,.10),air(.55,.42)],
 fenrirTornado:[air(.56,.52),noise(1800,520,.48,.38,.10),sweep(520,190,.62,.25,'soft'),bell(1420,.25,.16,.24)],
 fenrirRevert:[sweep(720,195,.36,.42,'soft'),air(.28,.38)],
 hit:[thud(170,.11,.7),noise(2200,420,.09,.48)],
 heavy:[thud(130,.23,.9),noise(4000,420,.22,.6),sweep(320,92,.16,.25,'metal')],
 crit:[thud(180,.17,.75),noise(5100,1300,.11,.52),bell(1480,.24,.4)],
 hurt:[thud(130,.14,.9),noise(1000,260,.19,.52)],
 dodge:[air(.19,.58),sweep(250,95,.12,.19,'soft')],
 perfectDodge:[air(.22,.42),sweep(480,1080,.16,.46,'soft'),bell(1320,.22,.38,.09)],
 perfectGuard:[thud(210,.10,.52),sweep(1750,520,.16,.55,'metal'),bell(784,.28,.44,.08)],
 bossOpen:[sweep(370,148,.27,.42,'metal'),thud(120,.18,.45),bell(523,.35,.38,.10)],
 foxCombo:[sweep(370,980,.19,.45,'soft'),air(.23,.42),bell(1110,.25,.38,.07)],
 catCombo:[air(.12,.50),air(.13,.48,.075),sweep(1600,470,.19,.42,'metal',.13)],
 flowerCombo:[noise(2200,690,.22,.38),bell(660,.27,.42),bell(1047,.31,.30,.10)],
 dreamCombo:[sweep(210,460,.16,.52,'soft'),bell(730,.25,.38,.07),air(.24,.34,.11)],
 charge:[air(.32,.69),sweep(110,260,.21,.36,'drum')],
 spin:[air(.20,.6),air(.24,.6,.13),sweep(840,250,.3,.3,'metal')],
 break:[noise(4700,500,.28,.65),thud(140,.24,.8),sweep(930,140,.26,.42,'metal')],
 guard:[sweep(740,560,.21,.55,'metal'),bell(392,.39,.42),thud(180,.12,.44)],
 fireLaunch:[air(.22,.6),sweep(180,370,.19,.5,'drum')],
 fire:[thud(92,.35,.86),noise(4200,270,.47,.73),noise(700,100,.38,.3,.1)],
 ice:[noise(6200,1100,.22,.47),...chime([1600,2010,1120],.35,.035)],
 lightning:[noise(7500,800,.10,.85),noise(5600,350,.17,.7,.075),thud(140,.19,.55,.08)],
 rain:[air(.22,.45),...Array.from({length:5},(_,i)=>noise(3600,550,.11,.31,.08+i*.045))],
 trap:[sweep(1400,300,.12,.48,'metal'),thud(220,.15,.5,.035)],
 foxOrbit:[...chime([659,988,1318],.47,.12),air(.34,.36)],
 foxClone:[sweep(720,160,.34,.45,'soft'),air(.32,.6),thud(160,.21,.55,.12)],
 foxCharm:[...chime([523,784,1047,880],.6,.09),sweep(260,520,.48,.22,'soft')],
 foxRelease:[...chime([330,494,659,988,1318],.72,.12),thud(100,.5,.6),air(.61,.5)],
 moonField:[...chime([440,659,880],.68,.12),sweep(220,220,.66,.32,'soft')],
 moonBurst:[sweep(890,130,.36,.45,'metal'),thud(100,.39,.85),air(.43,.5),bell(1175,.5,.32,.06)],
 heal:[...chime([392,523,659],.4,.09),sweep(196,392,.35,.18,'soft')],
 bloomField:[...chime([392,587,784,988],.6,.10),air(.4,.27)],
 bloomBurst:[noise(2500,480,.35,.45),thud(130,.30,.5),...chime([440,554,660,880],.48,.065)],
 summonWolf:[sweep(180,75,.45,.58,'growl'),air(.3,.36),bell(330,.36,.25,.08)],
 summonBird:[sweep(1050,2200,.17,.48,'soft'),...chime([784,1175],.43,.12),air(.3,.34)],
 summonGolem:[thud(100,.36,.85),noise(1100,180,.38,.66),bell(294,.35,.25,.16)],
 summonResonance:[...chime([294,440,587,880],.7,.12),sweep(147,294,.7,.42,'soft')],
 summonFade:[sweep(650,180,.38,.42,'soft'),air(.35,.42)],
 bite:[noise(2400,420,.12,.7),thud(195,.12,.52)],
 feather:[air(.24,.55),sweep(990,660,.18,.3,'soft')],
 enemyWarn:[sweep(240,510,.26,.58,'soft'),noise(1700,380,.24,.35)],
 bossWarn:[sweep(135,310,.44,.66,'growl'),sweep(390,630,.22,.46,'soft',.13)],
 dragonWarn:[sweep(95,190,.61,.86,'growl'),noise(1200,480,.46,.43),sweep(260,570,.31,.44,'soft',.22)],
 enemyStrike:[thud(120,.24,.85),noise(1700,360,.26,.6)],
 dragonStrike:[thud(78,.52,.95),sweep(155,65,.55,.6,'growl'),noise(3700,180,.58,.67)],
 ritual:[...chime([196,233,277],.62,.14),sweep(98,150,.7,.65,'growl')],
 bossEnter:[thud(94,.52,.8),sweep(150,76,.65,.65,'growl'),...chime([196,233,294],.72,.15)],
 bossPhase:[sweep(100,280,.68,.84,'growl'),noise(2600,220,.57,.55),thud(95,.36,.75,.35)],
 gate:[...chime([392,587,784],.42,.12),air(.4,.25)],
 loot:[...chime([660,880],.34,.085)],
 rare:[...chime([523,659,784,1047],.55,.105)],
 level:[...chime([392,523,659,784,1047],.48,.11)],
 victory:[...chime([330,392,523,659,784,1047],.65,.14),bell(261,.75,.3,.62)],
 defeat:[...chime([392,311,196],.6,.17)],
 combo:[...chime([580,870],.29,.055),thud(175,.13,.42)],
 // Short weather textures; played sparsely, never a noisy continuous loop.
 leaf:[noise(2100,450,1.25,.45),noise(4600,1000,.5,.20,.22)],
 water:[noise(3200,600,.85,.33),sweep(890,440,.12,.39,'soft',.16),sweep(1250,530,.13,.31,'soft',.49)],
 wind:[noise(1600,350,1.4,.48),noise(400,100,1.2,.30)],
 ember:[noise(950,160,1.2,.4),...Array.from({length:5},(_,i)=>noise(4200,900,.065,.27,i*.19))],
 crystal:[...chime([1047,1318,1568],.9,.21)],
};
export const THEMES={
 forest:[196,[0,7,12,14,12,7,4,7],'leaf'],
 marsh:[165,[0,3,7,10,7,3,0,7],'water'],
 ruins:[220,[0,7,12,3,7,10,3,7],'wind'],
 temple:[147,[0,3,7,12,10,7,3,0],'crystal'],
 shrine:[220,[0,2,7,9,12,9,7,2],'leaf'],
 volcano:[147,[0,5,7,10,0,7,3,5],'ember'],
 castle:[165,[0,3,7,11,7,3,10,7],'wind'],
 moonprison:[196,[0,3,7,10,12,10,7,3],'crystal'],
 frost:[220,[0,7,12,16,14,12,7,4],'wind'],
 astral:[146,[0,7,12,16,19,16,12,7],'crystal'],
 bloom:[196,[0,4,7,12,14,12,7,4],'leaf'],
 toxin:[165,[0,1,6,7,3,6,1,0],'water'],
 pollen:[196,[0,4,9,12,16,12,9,4],'leaf'],
 roots:[147,[0,5,7,12,10,7,5,0],'wind'],
 rose:[146,[0,3,6,7,10,7,6,3],'ember'],
};
export function synthesizeCue(kind,rate=SAMPLE_RATE){
 const parts=CUES[kind];if(!parts)return null;
 const duration=Math.max(...parts.map(p=>p.delay+p.d)),data=new Float32Array(Math.ceil(duration*rate));
 let seed=2166136261;for(const c of kind)seed=Math.imul(seed^c.charCodeAt(0),16777619);
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/2147483648-1;};
 for(const p of parts){
  let phase=0,low=0,slow=0;const start=Math.round(p.delay*rate),n=Math.min(data.length-start,Math.floor(p.d*rate));
  for(let i=0;i<n;i++){
   const u=i/n,t=i/rate,f=p.from*Math.pow(p.to/p.from,u);
   phase+=tau*f/rate;
   const fade=Math.min(1,t/(p.shape==='noise'?.018:.006))*Math.min(1,(p.d-t)/.025);
   const env=fade*(p.shape==='noise'?Math.sin(Math.PI*u)**.65:Math.exp(-3.3*u));
   let val=0;
   if(p.shape==='noise'){
    const r=random();low+=Math.min(.92,1-Math.exp(-tau*f/rate))*(r-low);slow+=.02*(r-slow);val=(low-slow)*1.65;
   }else if(p.shape==='metal'||p.shape==='bell'){
    val=.64*Math.sin(phase)+.22*Math.sin(phase*2.76)+.14*Math.sin(phase*4.12);
   }else if(p.shape==='growl'){
    val=(.58*Math.sin(phase)+.24*Math.sin(phase*2)+.18*Math.sin(phase*3))*(.8+.2*Math.sin(tau*22*t))+.12*random();
   }else if(p.shape==='drum'){
    val=.84*Math.sin(phase)+.16*random()*Math.exp(-16*t);
   }else if(p.shape==='pluck') val=.65*Math.sin(phase)+.23*Math.sin(2*phase)*Math.exp(-10*t)+.12*Math.sin(3*phase)*Math.exp(-20*t);
   else val=.84*Math.sin(phase)+.16*Math.sin(2*phase);
   data[start+i]+=val*p.g*env;
  }
 }
 let peak=0;for(const v of data)peak=Math.max(peak,Math.abs(v));const scale=.82/Math.max(.82,peak);
 for(let i=0;i<data.length;i++)data[i]*=scale;
 return data;
}
