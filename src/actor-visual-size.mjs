// Render-only size policy. Keep combat radii, range, damage, movement, and
// authored source atlases independent from presentation.
export const actorVisualScale=(stage,o)=>{
 if(o?.shadowDouble&&o?.job==='fox')return .44;
 if(o?.kind==='treantFlower')return 1;
 if(o?.objectiveKind||o?.ritualAnchor)return 1;
 if(o?.kind==='boss'&&!o?.job){
  if(['forest','marsh','ruins','shrine','volcano','castle','moonprison','frost','bloom','toxin','pollen','roots','frostwood','glacier','blizzard','permafrost','redsand','quicksand','suntemple','goldentomb','tidecoast','shipgrave','thundertrench','abysscity','cloudroad','mirrorhall','clocktower','skytemple','lavavein','magnetcave','deepchasm','silknest'].includes(stage))return .5;
  if(['temple','astral','rose','suncrown','seathrone','skythrone'].includes(stage))return .7;
  return 1;
 }
 return .5;
};
