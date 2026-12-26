export default function RecentModule({items,onSelect,onCreate}:{items:any[],onSelect:(item:any)=>void,onCreate:()=>void}){
 return <div className="recent-module">{items.length?items.slice(-5).reverse().map(i=><button key={i.id} onClick={()=>onSelect(i)}><span>{i.title}</span><small>{new Date(i.created).toLocaleDateString('zh-CN')}</small></button>):<div className="module-empty"><p>先留住一个念头。</p><button className="subtle" onClick={onCreate}>记录第一条想法</button></div>}</div>;
}
