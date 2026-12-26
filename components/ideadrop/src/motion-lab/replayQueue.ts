// M01 专用：运行中只保存最新请求，完成事件按编号去重。
export class M01ReplayQueue<T>{
 private next=0;
 private active=0;
 private pending:T|undefined;
 private stopped=false;
 private start:(value:T,id:number)=>void;
 constructor(start:(value:T,id:number)=>void){this.start=start;}
 request(value:T){if(this.stopped)return;if(this.active){this.pending=value;return;}this.active=++this.next;this.start(value,this.active);}
 complete(id:number){if(id!==this.active||!id)return;this.active=0;const pending=this.pending;this.pending=undefined;if(pending!==undefined)this.request(pending);}
 dispose(){this.stopped=true;this.pending=undefined;this.active=0;}
}
