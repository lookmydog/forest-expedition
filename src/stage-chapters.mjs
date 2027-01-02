const titles=['森境初探','異界深處','花境復甦','極北霜境','赤砂失落王國','深海沉沒之城','浮空失落天城','地心裂界'];
export const chapterSizes=[4,6];
export function stageChapters(stages,profile,selected,isAvailable){
 const result=[];
 for(let i=0,number=1;i<stages.length;number++){
  const size=number===4?4:chapterSizes[number-1]||5,entries=stages.slice(i,i+size);
  result.push({id:'chapter-'+number,number,title:titles[number-1]||'遠征新章',entries,first:i+1+(number>=5?1:0),last:i+entries.length+(number>=5?1:0),cleared:entries.filter(s=>profile.clears?.[s.id]>0).length,available:entries.filter(s=>isAvailable(profile,s.id)).length,selected:entries.find(s=>s.id===selected)||null});
  i+=size;
 }
 return result;
}
export function chapterOpenFor(groups,current,previousSelection,selection){
 if(previousSelection!==selection||current===undefined)return groups.find(g=>g.selected)?.id??groups[0]?.id??null;
 return groups.some(g=>g.id===current)?current:null;
}
