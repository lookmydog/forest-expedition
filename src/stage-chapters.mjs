const titles=['森境初探','異界深處'];
export const chapterSize=4;
export function stageChapters(stages,profile,selected,isAvailable){
 const result=[];
 for(let i=0;i<stages.length;i+=chapterSize){
  const number=i/chapterSize+1,entries=stages.slice(i,i+chapterSize);
  result.push({id:'chapter-'+number,number,title:titles[number-1]||'遠征新章',entries,first:i+1,last:i+entries.length,cleared:entries.filter(s=>profile.clears?.[s.id]>0).length,available:entries.filter(s=>isAvailable(profile,s.id)).length,selected:entries.find(s=>s.id===selected)||null});
 }
 return result;
}
export function chapterOpenFor(groups,current,previousSelection,selection){
 if(previousSelection!==selection||current===undefined)return groups.find(g=>g.selected)?.id??groups[0]?.id??null;
 return groups.some(g=>g.id===current)?current:null;
}
