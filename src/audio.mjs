// Quiet synthesized sounds, no external resources. Started only by a user gesture.
let ctx=null,master=null,enabled=true,active=false,theme='forest',timer=null,last=0,beat=0;
try{enabled=localStorage.getItem('forest-audio')!=='off';}catch{}
export const audioEnabled=()=>enabled;
export function audioSet(on){enabled=!!on;try{localStorage.setItem('forest-audio',on?'on':'off')}catch{}if(master&&ctx)master.gain.setTargetAtTime(on?.14:0,ctx.currentTime,.05);if(on)audioStart();}
export function audioStart(){
 try{if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ctx=new C();master=ctx.createGain();master.gain.value=enabled?.14:0;master.connect(ctx.destination);}if(ctx.state==='suspended')ctx.resume().catch(()=>{});if(!timer)timer=setInterval(()=>{if(!enabled||!active||document.hidden||!ctx||ctx.state!=='running')return;const scales={forest:[196,247,294,392,294,247],marsh:[165,196,220,330,220,196],ruins:[220,262,330,440,330,262],temple:[147,175,220,294,220,175],shrine:[220,261,294,330,294,261],volcano:[147,175,196,220,196,175],castle:[165,220,247,330,247,220],moonprison:[196,247,294,370,294,247],frost:[220,277,330,415,330,277],astral:[146,196,246,293,369,246],bloom:[196,233,294,349,294,233]};tone((scales[theme]||scales.forest)[beat++%6],.8,'sine',.048);},1200);}catch{}
}
export function audioScene(on,stage){active=!!on;theme=stage||'forest';}
function tone(freq,dur,type,gain,to){if(!ctx||!master||ctx.state!=='running'||!enabled)return;const now=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(freq,now);if(to)o.frequency.exponentialRampToValueAtTime(to,now+dur);g.gain.setValueAtTime(.001,now);g.gain.exponentialRampToValueAtTime(gain,now+.018);g.gain.exponentialRampToValueAtTime(.001,now+dur);o.connect(g);g.connect(master);o.onended=()=>{o.disconnect();g.disconnect()};o.start();o.stop(now+dur+.02);}
export function audioEffect(kind){if(!ctx||!enabled||document.hidden)return;const now=performance.now();if(now-last<70)return;last=now;
 try{if(kind==='attack'||kind==='damage')tone(230,.10,'triangle',.07,100);else if(kind==='hurt')tone(120,.18,'triangle',.10,65);else if(kind==='gate')tone(392,.35,'sine',.13,660);else if(kind==='loot'||kind==='level'){tone(523,.26,'sine',.13,784);tone(659,.32,'sine',.055,1047);}else if(kind==='dash')tone(350,.15,'triangle',.055,120);else if(kind==='guard'||kind==='heal')tone(330,.35,'sine',.09,520);else tone(460,.22,'triangle',.065,210);}catch{}
}
