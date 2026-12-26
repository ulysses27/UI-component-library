export class ActiveClock{
 constructor(now=Date.now){this.now=now;this.accumulated=0;this.started=null;}
 start(){if(this.started===null)this.started=this.now();}
 pause(){if(this.started!==null){this.accumulated+=Math.max(0,this.now()-this.started);this.started=null;}}
 reset(){this.accumulated=0;this.started=null;}
 elapsed(){return this.accumulated+(this.started===null?0:Math.max(0,this.now()-this.started));}
}
