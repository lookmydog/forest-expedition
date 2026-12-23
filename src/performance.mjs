// Mobile visual budget is independent of combat resolution and input buffering.
export function visualBudget({touch=false,reducedMotion=false}={}){
 return {fps:touch?30:60,particles:touch?48:180,burst:touch?7:22,trail:touch?3:8,ambient:touch?6:22,hudMs:touch?150:90,animations:!reducedMotion,shake:!touch&&!reducedMotion,cheap:touch||reducedMotion};
}
// Retain real elapsed time under a 30 FPS renderer, with bounded fixed-size slices.
export function simulationSlices(ms){
 const seconds=Math.max(0,Math.min(.10,Number.isFinite(ms)?ms/1000:0));
 if(!seconds)return [];
 const n=Math.ceil(seconds/(1/60+1e-8));return Array(n).fill(seconds/n);
}
