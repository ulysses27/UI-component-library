import type {Plugin} from 'vite';
import {readFileSync,existsSync,realpathSync,readdirSync} from 'node:fs';
import {resolve,relative,isAbsolute} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {sealSourceSnapshot,type SourceSnapshot} from './src/motion-lab/sourceSnapshot.ts';
// 开发服务器内的只读固定清单。不接收路径参数，不暴露源码正文或业务数据。
export function motionLabSourcePlugin():Plugin{return {name:'motion-lab-readonly-source',apply:'serve',configureServer(server){
 const root=realpathSync(server.config.root),hash=(data:Uint8Array)=>createHash('sha256').update(data).digest('hex');
 server.middlewares.use('/__motion-lab/source',(req,res)=>{res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
  if(req.method!=='GET'||(req.url&&req.url!=='/')){res.statusCode=405;res.end('只允许固定清单 GET');return;}
  if(req.headers.origin&&req.headers.origin!==`http://${req.headers.host}`){res.statusCode=403;res.end('禁止跨源源码查询');return;}
  try{
   const safe=(path:string)=>{const abs=resolve(root,path);if(existsSync(abs)){const rel=relative(root,realpathSync(abs));if(rel.startsWith('..')||isAbsolute(rel))throw Error('拒绝访问工作区以外文件');}return abs;};
   const git=(args:string[])=>execFileSync('git',args,{cwd:root,encoding:'utf8',windowsHide:true,stdio:['ignore','pipe','pipe'],timeout:5000}).trim();
   const fixed=['src/components/PageSurface.tsx','src/motion/usePageMotion.ts','src/motion/pageMotion.ts','src/motion/m06Production.ts','src/App.tsx','src/components/DialogSurface.tsx','src/components/M07Surface.tsx','src/components/m07.css','src/motion/m07Production.ts','src/sidebar/SidebarItem.tsx','src/sidebar/Sidebar.tsx','src/motion/SidebarSelection.tsx','src/motion/sidebarSpring.ts','src/motion.tokens.ts','src/modular.css','src/visual.css','src/style.css','src/motion/useMotionPreference.ts','package.json','package-lock.json','vite.config.ts','motionLabSourcePlugin.ts'];
   const lab=readdirSync(safe('src/motion-lab'),{withFileTypes:true}).filter(f=>f.isFile()&&/\.(tsx?|css)$/.test(f.name)).map(f=>'src/motion-lab/'+f.name);
   const files=[...fixed,...lab].sort().map(path=>{const abs=safe(path),exists=existsSync(abs),bytes=exists?readFileSync(abs):new Uint8Array(),text=new TextDecoder().decode(bytes);return {path,exists,sha256:exists?hash(bytes):null,bytes:bytes.length,anchors:['sidebar-label','SidebarSelection','DialogSurface','page-content','PageSurface'].filter(a=>text.includes(a)),nativeAnimation:/\b(?:animate|layoutId|transition|animation)\b/.test(text)};});
   const pkg=JSON.parse(readFileSync(safe('package.json'),'utf8'));
   const dependencies=['react','framer-motion'].map(name=>{const path=safe(`node_modules/${name}/package.json`);return {name,declared:pkg.dependencies?.[name]??'',installed:existsSync(path)?JSON.parse(readFileSync(path,'utf8')).version:null};});
   const input:Omit<SourceSnapshot,'digest'>={formatVersion:1,projectId:'ideadrop-workbench',workspaceRoot:root,head:git(['rev-parse','HEAD']),branch:git(['branch','--show-current']),dirty:!!git(['status','--porcelain','--untracked-files=normal']),capturedAt:new Date().toISOString(),files,dependencies};
   res.setHeader('Content-Type','application/json; charset=utf-8');res.end(JSON.stringify(sealSourceSnapshot(input)));
  }catch{res.statusCode=503;res.end('源码快照读取失败；检查 Git、固定目标文件及本地依赖。');}
 });
}};}
