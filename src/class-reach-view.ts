import {warriorGround} from './warrior-reach-view';
export function classGround(g:any,z:any,opacity=1,aim=false){
 if(z.shape==='target'){g.lineStyle(2.4,z.role==='support'?0x9de9da:0xffe8ad,.88*opacity).strokeCircle(z.x,z.y,21);return;}
 if(z.shape==='move'||z.shape==='ray'){const col=z.shape==='move'?0x9de9da:0xffe8ad;g.lineStyle(2,col,.74*opacity).lineBetween(z.x,z.y,z.toX,z.toY);if(z.shape==='move')g.strokeCircle(z.toX,z.toY,12);return;}
 warriorGround(g,z,opacity,aim);
}
