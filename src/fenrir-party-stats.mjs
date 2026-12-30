// Trial telemetry is isolated from all saved progression and standard party runs.
export function trialStat(g,id,kind,amount){
 if(!g?.fenrirBossPreview||!Number.isFinite(amount)||amount<=0)return;
 const stats=g.trialStats??={};const s=stats[id]??={damage:0,healing:0,taken:0,potion:0};
 s[kind]=(s[kind]||0)+amount;
}
