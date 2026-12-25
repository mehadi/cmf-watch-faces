// Draws a .bin with FMC's own renderer, no upload. FMC_SRC = FMC checkout, needs Google Chrome.
// node preview.mjs face.bin outdir "main 10:09:36" "main 22:41 steps=12040 battery=8 hr=131 is24h=0" "aod 10:09"
// writes outdir/shot0.png ... (466x466, round) and outdir/sheet.png; with --thumbs also outdir/thumbnail.png and aod_thumbnail.png (270x270, from 10:09:36)
import fs from'node:fs';import os from'node:os';import path from'node:path';import http from'node:http';import{spawn}from'node:child_process';import{stripTypeScriptTypes}from'node:module';
const LIB=process.env.FMC_SRC+'/src/lib/',thumbs=process.argv.includes('--thumbs'),[bin,out,...want]=process.argv.slice(2).filter(a=>a!=='--thumbs');
const shots=(want.length?want:['main 10:09:36','aod 10:09']).map(s=>{const[scr,t,...kv]=s.split(/\s+/),[h,m,sec=0]=t.split(':').map(Number);return{scr,h,m,sec,sim:Object.fromEntries(kv.map(x=>{const[a,b]=x.split('=');return[a,a==='is24h'?b==='1':Number(b)]}))}});
const page=`<script>addEventListener('error',e=>fetch('/done?'+encodeURIComponent('page error '+e.message+' '+(e.target?.src||e.filename||''))),true)</script><script type=module>
import*as F from'/lib/modules/editor/core/format/index';import*as D from'/lib/modules/editor/core/document/doc';import{renderDoc}from'/lib/modules/editor/core/render/render';import{bitmapOf}from'/lib/modules/editor/core/render/pixels';import{defaultSim}from'/lib/modules/editor/core/document/sources';
const post=(n,c)=>new Promise(r=>c.toBlob(async b=>{await fetch('/out/'+n,{method:'POST',body:b});r()}));
try{const{doc}=D.fromLegacy(F.parseBin(new Uint8Array(await(await fetch('/bin')).arrayBuffer()))),cache=new Map;for(const[id,r]of doc.images)cache.set(id,{bitmap:await bitmapOf(r)});
const draw=(s,n=466,round=true)=>{const c=document.createElement('canvas');c.width=c.height=466;renderDoc(c.getContext('2d'),doc,{assets:doc.images,cache},s.scr,{...defaultSim(),live:false,time:new Date(2026,0,8,s.h,s.m,s.sec).getTime(),...s.sim});const o=document.createElement('canvas');o.width=o.height=n;const g=o.getContext('2d');g.imageSmoothingQuality='high';if(round){g.beginPath();g.arc(n/2,n/2,n/2,0,7);g.clip()}g.fillRect(0,0,n,n);g.drawImage(c,0,0,n,n);return o};
const S=${JSON.stringify(shots)},cols=Math.min(4,S.length),sh=document.createElement('canvas');sh.width=cols*476;sh.height=Math.ceil(S.length/cols)*476;const g=sh.getContext('2d');g.fillStyle='#777';g.fillRect(0,0,sh.width,sh.height);
for(let i=0;i<S.length;i++){const c=draw(S[i]);await post('shot'+i+'.png',c);g.drawImage(c,5+i%cols*476,5+Math.floor(i/cols)*476)}await post('sheet.png',sh);
if(${thumbs}){await post('thumbnail.png',draw({scr:'main',h:10,m:9,sec:36},270,false));await post('aod_thumbnail.png',draw({scr:'aod',h:10,m:9,sec:36},270,false))}
await fetch('/done')}catch(e){await fetch('/done?'+encodeURIComponent(e.stack))}</script>`;
fs.mkdirSync(out,{recursive:true});const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'prev-'));let chrome;
const stop=(code,msg)=>{chrome?.kill();srv.close();setTimeout(()=>{fs.rmSync(tmp,{recursive:true,force:true,maxRetries:5});console.log(msg);process.exit(code)},400)};
const srv=http.createServer((q,r)=>{const u=new URL(q.url,'http://x');
  if(u.pathname==='/'){r.setHeader('content-type','text/html');return r.end(page)}
  if(u.pathname==='/bin')return r.end(fs.readFileSync(bin));
  if(u.pathname==='/done'){r.end();return stop(u.search?1:0,u.search?decodeURIComponent(u.search):'wrote '+out)}
  if(u.pathname.startsWith('/out/')){const c=[];q.on('data',d=>c.push(d)).on('end',()=>{fs.writeFileSync(path.join(out,path.basename(u.pathname)),Buffer.concat(c));r.end()});return}
  if(u.pathname.startsWith('/lib/'))for(const e of['.ts','/index.ts','']){const p=LIB+u.pathname.slice(5)+e;if(fs.existsSync(p)&&fs.statSync(p).isFile()){if(e==='/index.ts'){r.writeHead(302,{location:u.pathname+'/index'});return r.end()}r.setHeader('content-type','text/javascript');return r.end(stripTypeScriptTypes(fs.readFileSync(p,'utf8')).replaceAll(/(from\s*|import\()"\$lib\//g,'$1"/lib/'))}}
  if(u.pathname!=='/favicon.ico')console.log('404',u.pathname);r.statusCode=404;r.end()}).listen(0,'127.0.0.1',()=>{chrome=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--user-data-dir='+tmp,'http://127.0.0.1:'+srv.address().port+'/'],{stdio:'ignore'});setTimeout(()=>stop(1,'timed out'),30000).unref()});
