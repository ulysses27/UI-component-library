export const sizeMap={'1x1':[1,1],'2x1':[2,1],'2x2':[2,2],'1x2':[1,2]};
export function defaults(){return {version:1,columns:4,updatedAt:0,items:[
 {id:'ai-a',size:'1x1',allowedSizes:['1x1','2x1']},
 {id:'ai-b',size:'1x1',allowedSizes:['1x1','2x1']},
 {id:'ai-c',size:'1x1',allowedSizes:['1x1','2x1']},
 {id:'members',size:'1x2',allowedSizes:['1x2','2x2']},
 {id:'inbox',size:'1x1',allowedSizes:['1x1','2x1']},
 {id:'recent',size:'2x1',allowedSizes:['1x1','2x1','2x2']}]};}
export function mergeLayout(value,base=defaults()){
 if(!value||value.version!==1||!Array.isArray(value.items))return structuredClone(base);
 const registry=new Map(base.items.map(i=>[i.id,i])),seen=new Set(),items=[];
 for(const item of value.items){if(!item||seen.has(item.id)||!registry.has(item.id))continue;const def=registry.get(item.id);items.push({...def,size:def.allowedSizes.includes(item.size)?item.size:def.size});seen.add(item.id);}
 for(const item of base.items)if(!seen.has(item.id))items.push({...item});
 return {...base,items,updatedAt:Number.isFinite(value.updatedAt)?value.updatedAt:0};
}
export function insertAt(items,id,index){const from=items.findIndex(i=>i.id===id);if(from<0)return items;const next=items.slice(),[item]=next.splice(from,1);next.splice(Math.max(0,Math.min(next.length,index)),0,item);return next;}
export function packLayout(items,columns){
 /** @type {Record<string,{x:number,y:number,w:number,h:number}>} */
 const result={};const occupied=new Set();let cursor=0;
 for(const item of items){const [width,height]=sizeMap[item.size]||[1,1],w=Math.min(width,columns),h=height;let x,y;
  for(;;cursor++){x=cursor%columns;y=Math.floor(cursor/columns);if(x+w>columns)continue;let free=true;for(let dx=0;dx<w;dx++)for(let dy=0;dy<h;dy++)if(occupied.has((x+dx)+':'+(y+dy)))free=false;if(free)break;}
  result[item.id]={x,y,w,h};for(let dx=0;dx<w;dx++)for(let dy=0;dy<h;dy++)occupied.add((x+dx)+':'+(y+dy));cursor++;
 }return result;
}
export function columnsFor(width){return width>=1440?4:width>=1024?3:width>=768?2:1;}
export function acceptDrop(size,target){return !!target&&(target.kind==='insert'||(size.w<=target.w&&size.h<=target.h));}
export function edgeScrollSpeed(y,height,edge,max){
 if(y<edge)return -max*Math.min(1,Math.max(0,1-y/edge));
 if(y>height-edge)return max*Math.min(1,Math.max(0,1-(height-y)/edge));
 return 0;
}
