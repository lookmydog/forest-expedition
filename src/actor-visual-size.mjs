// Render-only size policy. Keep combat radii, range, damage, movement, and
// authored source atlases independent from presentation.
export const actorVisualScale=(stage,o)=>{
 if(o?.objectiveKind||o?.ritualAnchor)return 1;
 if(o?.kind==='boss'&&!o?.job){
  if(['forest','marsh','ruins'].includes(stage))return .5;
  if(stage==='temple')return .7;
  return 1;
 }
 return .5;
};
