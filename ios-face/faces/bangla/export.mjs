// node export.mjs prohor|britto : writes assets/<face>/<face>_*.png, one zip per frame set, and assets/layers.json (positions, sources, conditions)
import fs from'node:fs';import path from'node:path';import os from'node:os';import{execFileSync}from'node:child_process';
const face=process.argv[2],d=import.meta.dirname+'/../'+face,here=import.meta.dirname,out=here+'/assets/'+face,tmp=fs.mkdtempSync(os.tmpdir()+'/face-');
execFileSync('node',[d+'/build.mjs']);const html=fs.readFileSync(d+'/mockup.html','utf8'),i=html.lastIndexOf('<script>');
fs.writeFileSync(tmp+'/x.html',html.slice(0,i)+'<script>onerror=(m,f,l)=>{const p=document.createElement("pre");p.id="err";p.textContent=m+":"+l;document.body.append(p)};addEventListener("unhandledrejection",e=>onerror(e.reason.stack))</script><script>'+fs.readFileSync(here+'/lib.js','utf8')+fs.readFileSync(here+'/'+face+'.js','utf8')+'</script></body></html>');
const dom=execFileSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--user-data-dir='+tmp+'/p','--virtual-time-budget=20000','--dump-dom','file://'+tmp+'/x.html'],{maxBuffer:1<<29,timeout:100000,stdio:['ignore','pipe','ignore']}).toString();fs.rmSync(tmp,{recursive:true,force:true});
const m=dom.match(/<pre id="out">([^<]*)/);if(!m)throw new Error(dom.match(/<pre id="err">([^<]*)/)?.[1]||'no output');
const O=JSON.parse(m[1].replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&'));fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+'/layers.json',O.__lay);console.log('warnings',O.__warn);delete O.__lay;delete O.__warn;const sets=new Set;
for(const[n,u]of Object.entries(O)){const f=out+'/'+n;fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,Buffer.from(u.split(',')[1],'base64'));if(n.includes('/'))sets.add(n.split('/')[0])}
for(const s of sets){fs.rmSync(out+'/'+s+'.zip',{force:true});execFileSync('zip',['-qjX',out+'/'+s+'.zip',...fs.readdirSync(out+'/'+s).sort((a,b)=>parseInt(a)-parseInt(b)).map(f=>out+'/'+s+'/'+f)])}
const lay=JSON.parse(fs.readFileSync(out+'/layers.json')),files={},seen=new Set,mb={main:0,aod:0};
for(const a of lay){const k=a.file||a.n;if(!seen.has(k)){seen.add(k);mb[a.scr]+=a.w*a.h*4*(a.t==='num'?10:1)/1e6}}console.log(face,'layers',lay.filter(a=>a.scr==='main').length,'+',lay.filter(a=>a.scr==='aod').length,'decoded MB',mb);
for(const f of fs.readdirSync(out))if(f.startsWith(face)&&/\.(png|zip)$/.test(f))files[f]=fs.readFileSync(out+'/'+f).toString('base64');
fs.writeFileSync(out+'/kit.json',JSON.stringify({files,lay:{[face]:lay}}));
