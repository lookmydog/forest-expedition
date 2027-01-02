// Protocol 2 exposes only game-visible party state. Public actors never
// disclose inventories, cards, build profiles or identity credentials.
export const LAN_PROTOCOL=2;
export const RECONNECT_MS=60_000;
const PUBLIC_ACTOR=new Set(['id','job','x','y','hp','maxHp','mp','maxMp','facing','walk','pose','dodge','chargeMotion','cast','hurtTime','inv','shield','mageWardUntil','shieldRecovery','foxClone','foxFold','foxDouble','foxRelease','foxOrbs','moonField','bloomField','warriorRally','gearRally','summons','kitZones','downed','rescues','rescueCast','disconnected','syncCap','fenrirForm','fenrirTransition','fenrirRevert','fenrirFrozen','waterShield','linkCounts','trialLinkAssists','profile']);
export function partyPublicState(g,viewerId){
 const {graph,...game}=g;
 return {...game,graph:graph?{...graph,states:{}}:null,players:g.players.map(p=>{
  const {profile, ...actor}=p,publicActor=viewerId&&p.id!==viewerId?Object.fromEntries(Object.entries(actor).filter(([k])=>PUBLIC_ACTOR.has(k))):actor;return {...publicActor,...(viewerId&&p.id!==viewerId&&p.basicCharge&&!p.basicCharge.release?{basicCharge:{elapsed:p.basicCharge.elapsed}}:{}),...(viewerId&&p.id!==viewerId&&p.chargeBat?{chargeBat:Object.fromEntries(['x','y','tier','until','facing','age','attackPose'].map(k=>[k,p.chargeBat[k]]))}:{}),...(viewerId&&p.id!==viewerId&&p.flowerChargeOrb?{flowerChargeOrb:Object.fromEntries(['x','y','tier','age','until'].map(k=>[k,p.flowerChargeOrb[k]]))}:{}),profile:{level:profile.level,specialty:profile.specialty}};
 }),fx:(g.fx||[]).slice(-45)};
}
export function acceptInputSequence(u,seq){if(!Number.isSafeInteger(seq)||seq<1||seq<=(u.lastInput||0))return false;u.lastInput=seq;return true;}
export const validToken=t=>typeof t==='string'&&/^[a-f0-9]{48}$/.test(t);
export const isSameOrigin=req=>{if(!req.headers.origin)return true;try{return new URL(req.headers.origin).host===req.headers.host}catch{return false}};

export function stateDelta(previous,next){const patch={};for(const [k,v] of Object.entries(next))if(JSON.stringify(v)!==JSON.stringify(previous?.[k]))patch[k]=v;for(const k of Object.keys(previous||{}))if(!Object.hasOwn(next,k))patch[k]=null;return patch;}
