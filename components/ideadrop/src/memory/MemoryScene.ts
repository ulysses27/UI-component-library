import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {layoutMemory} from './model.mjs';

type Node={id:string,sourceId:string,title:string,type:string,kind:string,localDate:string|null,groupId:string};
type Graph={nodes:Node[],links:{source:string,target:string}[],groups:{id:string,label:string,memberIds:string[]}[]};
type Visual={node:Node,position:THREE.Vector3,from:THREE.Vector3,target:THREE.Vector3,mesh:THREE.InstancedMesh,index:number};
const colors:Record<string,string>={idea:'#c4c7d3',note:'#a4bdca',todo:'#d1d995',file:'#bea9c9',achievement:'#e7d19a'};

// 常驻场景：变换投影只更新目标坐标，不销毁相机、控制器和节点缓冲。
export class MemoryScene{
 private scene=new THREE.Scene();
 private camera=new THREE.PerspectiveCamera(46,1,.1,300);
 private renderer:THREE.WebGLRenderer;
 private controls:OrbitControls;
 private visuals=new Map<string,Visual>();
 private graph:Graph={nodes:[],links:[],groups:[]};
 private bodies=new THREE.Group();
 private guides=new THREE.Group();
 private labels:{el:HTMLSpanElement,position:THREE.Vector3}[]=[];
 private labelHost=document.createElement('div');
 private lines=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:'#aab1ba',transparent:true,opacity:.22}));
 private glowTexture:THREE.CanvasTexture;
 private glow:THREE.Points;
 private selection:THREE.Sprite;
 private photo:THREE.Sprite|null=null;
 private previewVersion=0;
 private geometry=new THREE.SphereGeometry(.22,12,8);
 private achievementGeometry=new THREE.OctahedronGeometry(.3);
 private dummy=new THREE.Object3D();
 private ray=new THREE.Raycaster();
 private pointer=new THREE.Vector2();
 private mode='universe';
 private selected:string|null=null;
 private reduced=false;
 private visible=true;
 private intersecting=true;
 private rotating=false;
 private disposed=false;
 private frame=0;
 private start=0;
 private lastTime=0;
 private dirty=true;
 private fitPending=true;
 private returnPosition:THREE.Vector3|null=null;
 private observer:ResizeObserver;
 private intersection:IntersectionObserver;
 private down={x:0,y:0};
 private onSelect:(id:string)=>void;
 constructor(private host:HTMLDivElement,onSelect:(id:string)=>void,private onInteract:()=>void=()=>{}){
  this.onSelect=onSelect;this.camera.position.set(0,5,24);this.scene.fog=new THREE.FogExp2('#17181b',.012);
  this.renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
  this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));this.renderer.setClearColor('#17181b',0);
  this.renderer.domElement.setAttribute('role','img');this.renderer.domElement.setAttribute('aria-label','记忆空间，可通过下方列表选择同一份内容');
  host.appendChild(this.renderer.domElement);this.labelHost.className='memory-projection-labels';this.labelHost.setAttribute('aria-hidden','true');host.appendChild(this.labelHost);
  this.controls=new OrbitControls(this.camera,this.renderer.domElement);this.controls.enableDamping=true;this.controls.dampingFactor=.085;this.controls.minDistance=6;this.controls.maxDistance=110;this.controls.enablePan=true;
  this.controls.addEventListener('change',this.invalidate);this.controls.addEventListener('start',this.stopRotation);
  const textureCanvas=document.createElement('canvas');textureCanvas.width=64;textureCanvas.height=64;
  const context=textureCanvas.getContext('2d')!;const gradient=context.createRadialGradient(32,32,0,32,32,32);gradient.addColorStop(0,'rgba(255,255,255,.9)');gradient.addColorStop(.16,'rgba(255,255,255,.55)');gradient.addColorStop(.45,'rgba(255,255,255,.12)');gradient.addColorStop(1,'rgba(255,255,255,0)');context.fillStyle=gradient;context.fillRect(0,0,64,64);
  this.glowTexture=new THREE.CanvasTexture(textureCanvas);
  this.glow=new THREE.Points(new THREE.BufferGeometry(),new THREE.PointsMaterial({map:this.glowTexture,size:1.65,transparent:true,opacity:.55,vertexColors:true,depthWrite:false,blending:THREE.AdditiveBlending}));
  this.selection=new THREE.Sprite(new THREE.SpriteMaterial({map:this.glowTexture,color:'#edf4b5',transparent:true,opacity:.8,depthWrite:false,blending:THREE.AdditiveBlending}));this.selection.scale.set(2.8,2.8,1);this.selection.visible=false;
  this.scene.add(this.bodies,this.guides,this.lines,this.glow,this.selection);
  // 背景星尘仅为装饰，不参与节点计数、选择或关系。
  const dustPositions=[],dustColors=[];let seed=82;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<420;i++){dustPositions.push((random()-.5)*100,(random()-.5)*70,(random()-.5)*80-14);dustColors.push(.45,.48,.51);}
  const dustGeometry=new THREE.BufferGeometry();dustGeometry.setAttribute('position',new THREE.Float32BufferAttribute(dustPositions,3));dustGeometry.setAttribute('color',new THREE.Float32BufferAttribute(dustColors,3));
  const dust=new THREE.Points(dustGeometry,new THREE.PointsMaterial({size:.045,vertexColors:true,transparent:true,opacity:.4}));dust.name='decoration';this.scene.add(dust);
  this.renderer.domElement.addEventListener('pointerdown',this.pointerDown);this.renderer.domElement.addEventListener('click',this.click);this.renderer.domElement.addEventListener('pointermove',this.pointerMove);this.renderer.domElement.addEventListener('pointerleave',this.pointerLeave);
  this.renderer.domElement.addEventListener('webglcontextlost',this.contextLost);
  this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(host);
  this.intersection=new IntersectionObserver(entries=>{this.intersecting=entries[0]?.isIntersecting??true;this.wake();});this.intersection.observe(host);
  document.addEventListener('visibilitychange',this.visibilityChange);this.resize();this.wake();
 }
 private invalidate=()=>{this.dirty=true;this.wake();};
 private stopRotation=()=>{this.rotating=false;this.returnPosition=null;this.onInteract();};
 private contextLost=(event:Event)=>{event.preventDefault();this.visible=false;this.host.dispatchEvent(new CustomEvent('memory-render-error',{bubbles:true}));};
 private visibilityChange=()=>{this.lastTime=0;this.wake();};
 private pointerDown=(e:PointerEvent)=>{this.down={x:e.clientX,y:e.clientY};};
 private hit=(e:MouseEvent|PointerEvent)=>{
  const rect=this.renderer.domElement.getBoundingClientRect();this.pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);this.ray.setFromCamera(this.pointer,this.camera);
  const hit=this.ray.intersectObjects(this.bodies.children,false)[0];if(!hit||hit.instanceId===undefined)return null;
  return [...this.visuals.values()].find(v=>v.mesh===hit.object&&v.index===hit.instanceId)||null;
 };
 private click=(e:MouseEvent)=>{if(Math.hypot(e.clientX-this.down.x,e.clientY-this.down.y)>5)return;const hit=this.hit(e);if(hit)this.onSelect(hit.node.id);};
 private pointerMove=(e:PointerEvent)=>{this.renderer.domElement.style.cursor=this.hit(e)?'pointer':'grab';};
 private pointerLeave=()=>{this.renderer.domElement.style.cursor='grab';};
 setGraph(graph:Graph){
  const previous=this.visuals;this.graph=graph;this.visuals=new Map();
  for(const object of [...this.bodies.children]){this.bodies.remove(object);const mesh=object as THREE.InstancedMesh;mesh.dispose();(mesh.material as THREE.Material).dispose();}
  for(const achievement of [false,true]){
   const nodes=graph.nodes.filter(n=>(n.type==='achievement')===achievement);if(!nodes.length)continue;
   const mesh=new THREE.InstancedMesh(achievement?this.achievementGeometry:this.geometry,new THREE.MeshBasicMaterial(),nodes.length);mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);mesh.frustumCulled=false;this.bodies.add(mesh);
   nodes.forEach((node,index)=>{const position=previous.get(node.id)?.position.clone()||new THREE.Vector3();this.visuals.set(node.id,{node,position,from:position.clone(),target:position.clone(),mesh,index});mesh.setColorAt(index,new THREE.Color(colors[node.kind]||colors.idea));});
  }
  const positions=new Float32Array(graph.nodes.length*3),glowColors=new Float32Array(graph.nodes.length*3);
  graph.nodes.forEach((n,i)=>new THREE.Color(colors[n.kind]||colors.idea).toArray(glowColors,i*3));
  this.glow.geometry.dispose();this.glow.geometry=new THREE.BufferGeometry();this.glow.geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));this.glow.geometry.setAttribute('color',new THREE.BufferAttribute(glowColors,3));
  this.glow.frustumCulled=false;
  if(this.selected&&!this.visuals.has(this.selected))this.selected=null;
  this.renderer.domElement.setAttribute('aria-label',`记忆空间，${graph.nodes.length} 个真实条目；下方列表可选择全部内容`);
  this.setMode(this.mode);this.invalidate();
 }
 setMode(mode:string){
  this.mode=['tree','sphere','universe'].includes(mode)?mode:'universe';const positions=layoutMemory(this.graph,this.mode);
  for(const [id,v]of this.visuals){v.from.copy(v.position);const p=positions.get(id);v.target.set(p?.x||0,p?.y||0,p?.z||0);}
  this.start=performance.now();this.renderer.domElement.dataset.mode=this.mode;
  this.buildGuides();if(this.fitPending&&this.visuals.size){this.fitPending=false;this.fit(true);}else this.ensureDistance();
  this.invalidate();
 }
 private clearGuides(){
  this.guides.traverse((o:any)=>{o.geometry?.dispose();o.material?.dispose();});this.guides.clear();this.labelHost.replaceChildren();this.labels=[];
 }
 private addLine(points:THREE.Vector3[],opacity=.22){const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:'#a9aeb5',transparent:true,opacity}));this.guides.add(line);}
 private addLabel(text:string,position:THREE.Vector3){const el=document.createElement('span');el.textContent=text;this.labelHost.appendChild(el);this.labels.push({el,position});}
 private buildGuides(){
  this.clearGuides();if(!this.graph.nodes.length)return;
  if(this.mode==='universe'){
   const groups=new Map<string,Visual[]>();for(const v of this.visuals.values()){const month=v.node.localDate?.slice(0,7)||'未标注日期';if(!groups.has(month))groups.set(month,[]);groups.get(month)!.push(v);}
   for(const [month,members]of groups){
    const center=new THREE.Vector3();members.forEach(v=>center.add(v.target));center.divideScalar(members.length);
    const radius=Math.max(2.5,...members.map(v=>Math.hypot(v.target.x-center.x,v.target.y-center.y)))+1;
    this.addLine(Array.from({length:97},(_,i)=>{const angle=i/96*Math.PI*2;return new THREE.Vector3(center.x+Math.cos(angle)*radius,center.y+Math.sin(angle)*radius*.55,center.z);}),.15);
    this.addLabel(month==='未标注日期'?month:month.replace('-',' 年 ')+' 月',new THREE.Vector3(center.x-radius-.5,center.y,center.z));
   }
  }else if(this.mode==='tree'){
   for(const group of this.graph.groups){const members=group.memberIds.map(id=>this.visuals.get(id)).filter(Boolean) as Visual[];if(!members.length)continue;const center=members.reduce((p,v)=>p.add(v.target),new THREE.Vector3()).divideScalar(members.length);center.y=Math.max(...members.map(v=>v.target.y))+1.5;
    this.addLabel(group.label+' · 分组',center.clone().add(new THREE.Vector3(0,.7,0)));for(const v of members)this.addLine([center,new THREE.Vector3(center.x,v.target.y,0),v.target.clone()],.2);
   }
  }else{
   for(const plane of [0,1])this.addLine(Array.from({length:97},(_,i)=>{const a=i/96*Math.PI*2;return plane?new THREE.Vector3(0,Math.cos(a)*6.4,Math.sin(a)*6.4):new THREE.Vector3(Math.cos(a)*6.4,0,Math.sin(a)*6.4);}),.12);
   for(const g of this.graph.groups){const members=g.memberIds.map(id=>this.visuals.get(id)).filter(Boolean) as Visual[];const p=members.reduce((v,m)=>v.add(m.target),new THREE.Vector3()).divideScalar(members.length||1);this.addLabel(g.label,p.multiplyScalar(1.18));}
  }
 }
 select(id:string|null){this.selected=id;this.invalidate();}
 setPreview(id:string|null,url?:string){
  const version=++this.previewVersion;
  if(this.photo){this.scene.remove(this.photo);const material=this.photo.material as THREE.SpriteMaterial;material.map?.dispose();material.dispose();this.photo=null;}
  if(!id||!url)return;
  new THREE.TextureLoader().load(url,texture=>{
   if(this.disposed||version!==this.previewVersion){texture.dispose();return;}
   texture.colorSpace=THREE.SRGBColorSpace;const image=texture.image,ratio=image.width/image.height;
   this.photo=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthTest:false}));this.photo.userData.id=id;
   this.photo.scale.set(ratio>=1?2.2:2.2*ratio,ratio>=1?2.2/ratio:2.2,1);this.scene.add(this.photo);this.invalidate();
  });
 }
 setReduced(reduced:boolean){this.reduced=reduced;this.controls.enableDamping=!reduced;if(reduced)this.rotating=false;this.invalidate();}
 setVisible(visible:boolean){this.visible=visible;this.wake();}
 setRotating(rotating:boolean){this.rotating=rotating&&!this.reduced;this.wake();}
 private extent(){let radius=this.mode==='sphere'?7:5;for(const v of this.visuals.values())radius=Math.max(radius,v.target.length()+2);return radius;}
 private ensureDistance(){const distance=Math.max(18,this.extent()/Math.sin(THREE.MathUtils.degToRad(this.camera.fov/2))/Math.min(1,this.camera.aspect));this.controls.maxDistance=Math.max(110,distance*1.5);this.camera.far=Math.max(300,distance+this.extent()*3);this.camera.updateProjectionMatrix();if(this.camera.position.distanceTo(this.controls.target)<distance*.8)this.returnPosition=this.camera.position.clone().sub(this.controls.target).normalize().multiplyScalar(distance).add(this.controls.target);}
 fit(instant=false){const distance=Math.max(19,this.extent()/Math.sin(THREE.MathUtils.degToRad(this.camera.fov/2))/Math.min(1,this.camera.aspect));this.controls.maxDistance=Math.max(110,distance*1.5);this.camera.far=Math.max(300,distance+this.extent()*3);this.camera.updateProjectionMatrix();const position=new THREE.Vector3(.85,.3,1).normalize().multiplyScalar(distance);if(instant||this.reduced){this.camera.position.copy(position);this.controls.target.set(0,0,0);this.controls.update();}else this.returnPosition=position;this.invalidate();}
 resize(){
  const w=this.host.clientWidth,h=this.host.clientHeight;if(!w||!h)return;
  this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.renderer.setSize(w,h);this.ensureDistance();this.invalidate();
 }
 private wake(){if(!this.disposed&&!this.frame&&this.visible&&this.intersecting&&!document.hidden)this.frame=requestAnimationFrame(this.render);}
 private render=(now:number)=>{
  this.frame=0;if(this.disposed||!this.visible||!this.intersecting||document.hidden)return;
  const dt=Math.min(.05,this.lastTime?(now-this.lastTime)/1000:1/60);this.lastTime=now;
  const progress=this.reduced?1:Math.min(1,(now-this.start)/850),eased=progress<.5?4*progress**3:1-(-2*progress+2)**3/2;
  const glowPositions=this.glow.geometry.getAttribute('position') as THREE.BufferAttribute;
  let index=0;for(const v of this.visuals.values()){
   v.position.lerpVectors(v.from,v.target,eased);this.dummy.position.copy(v.position);this.dummy.scale.setScalar(v.node.id===this.selected?1.45:1);this.dummy.updateMatrix();v.mesh.setMatrixAt(v.index,this.dummy.matrix);v.mesh.instanceMatrix.needsUpdate=true;
   glowPositions.setXYZ(index++,v.position.x,v.position.y,v.position.z);
  }
  glowPositions.needsUpdate=true;
  for(const mesh of this.bodies.children as THREE.InstancedMesh[])mesh.computeBoundingSphere();
  const edges:number[]=[];for(const link of this.graph.links){const a=this.visuals.get(link.source),b=this.visuals.get(link.target);if(a&&b)edges.push(...a.position.toArray(),...b.position.toArray());}
  const old=this.lines.geometry.getAttribute('position');if(!old||old.count*3!==edges.length){this.lines.geometry.dispose();this.lines.geometry=new THREE.BufferGeometry();this.lines.geometry.setAttribute('position',new THREE.Float32BufferAttribute(edges,3));}else{(old.array as Float32Array).set(edges);old.needsUpdate=true;}this.lines.frustumCulled=false;
  const selected=this.selected?this.visuals.get(this.selected):null;this.selection.visible=!!selected;if(selected)this.selection.position.copy(selected.position);
  if(this.photo){const v=this.visuals.get(this.photo.userData.id);this.photo.visible=!!v&&v.node.id===this.selected;if(v)this.photo.position.copy(v.position).add(new THREE.Vector3(0,1.5,0));}
  if(this.returnPosition){this.camera.position.lerp(this.returnPosition,this.reduced?1:1-Math.exp(-dt*6));this.controls.target.lerp(new THREE.Vector3(),this.reduced?1:1-Math.exp(-dt*6));if(this.camera.position.distanceTo(this.returnPosition)<.01)this.returnPosition=null;}
  this.controls.autoRotate=this.rotating&&!this.reduced;this.controls.autoRotateSpeed=.2;
  const moved=this.controls.update(dt);this.renderer.render(this.scene,this.camera);
  const width=this.host.clientWidth,height=this.host.clientHeight,occupied:{x:number,y:number}[]=[];
  for(const label of this.labels){const p=label.position.clone().project(this.camera),x=(p.x*.5+.5)*width,y=(-p.y*.5+.5)*height;
   const show=p.z<1&&p.z>-1&&x>65&&x<width-65&&y>35&&y<height-65&&!occupied.some(o=>Math.abs(o.x-x)<105&&Math.abs(o.y-y)<28);
   label.el.hidden=!show;if(show){label.el.style.transform=`translate(-50%,-50%) translate(${x}px,${y}px)`;occupied.push({x,y});}
  }
  const more=progress<1||this.returnPosition||this.rotating||moved||this.dirty;this.dirty=false;if(more)this.wake();
 };
 dispose(){
  this.disposed=true;this.setPreview(null);cancelAnimationFrame(this.frame);this.observer.disconnect();this.intersection.disconnect();document.removeEventListener('visibilitychange',this.visibilityChange);
  const canvas=this.renderer.domElement;canvas.removeEventListener('pointerdown',this.pointerDown);canvas.removeEventListener('click',this.click);canvas.removeEventListener('pointermove',this.pointerMove);canvas.removeEventListener('pointerleave',this.pointerLeave);canvas.removeEventListener('webglcontextlost',this.contextLost);
  this.controls.removeEventListener('change',this.invalidate);this.controls.removeEventListener('start',this.stopRotation);this.controls.dispose();
  const geometries=new Set<THREE.BufferGeometry>([this.geometry,this.achievementGeometry]),materials=new Set<THREE.Material>();this.scene.traverse((o:any)=>{if(o.geometry)geometries.add(o.geometry);if(o.material)materials.add(o.material);if(o.isInstancedMesh)o.dispose();});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());this.glowTexture.dispose();this.renderer.dispose();canvas.remove();this.labelHost.remove();
 }
}
