// Rendering-only breathing poses. Feet and collision coordinates stay fixed.
const rhythm={lancer:[2500,.016,1.2],warrior:[2600,.016,1.1],mage:[3100,.023,1.5],archer:[2300,.017,1.3],fox:[3300,.020,1.2],cat:[2800,.019,1.55],flower:[3400,.020,1.35],summoner:[3100,.019,1.25]};
const still={width:1,height:1,tilt:0};
export function idlePose(actor,time,reduced=false){
 const preset=rhythm[actor?.job];
 if(reduced||!preset||!(actor.hp>0)||actor.pose||actor.cast||actor.dodge||actor.chargeMotion||actor.hurtTime>0||actor.decoy)return still;
 const weight=1-Math.min(1,Math.max(0,(actor.walk||0)*5));if(!weight)return still;
 const [period,amplitude,sway]=preset,phase=(time%period)/period*2*Math.PI;
 const breath=(1-Math.cos(phase))*.5*amplitude*weight;
 return {width:1-breath*.36,height:1+breath,tilt:Math.sin(phase)*sway*weight};
}
