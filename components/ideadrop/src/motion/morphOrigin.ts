export type MorphOrigin={id:string,element:HTMLElement,rect:{left:number,top:number,width:number,height:number},color:string,radius:number,label:string};
export function captureMorphOrigin(element:HTMLElement):MorphOrigin|null{
 const rect=element.getBoundingClientRect();if(!rect.width||!rect.height)return null;
 const style=getComputedStyle(element);
 return {id:crypto.randomUUID(),element,rect:{left:rect.left,top:rect.top,width:rect.width,height:rect.height},color:style.backgroundColor,radius:parseFloat(style.borderRadius)||12,label:element.textContent?.trim()||element.getAttribute('aria-label')||'添加'};
}
