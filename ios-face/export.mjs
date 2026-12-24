// node export.mjs <face>  : runs faces/<face>/assets.js in headless Chrome, writes faces/<face>/assets/*.png and one zip per frame set
import fs from 'node:fs';import path from 'node:path';import{execFileSync}from'node:child_process';import os from'node:os';
const root=import.meta.dirname,face=process.argv[2],dir=path.join(root,'faces',face),out=path.join(dir,'assets');
const ff=(n,r)=>`@font-face{font-family:${n};src:url(file://${root}/fonts/GoogleSansFlex.ttf);font-weight:1 1000;font-variation-settings:"ROND" ${r}}`;
const html=path.join(dir,'_export.html');
fs.writeFileSync(html,`<!DOCTYPE html><meta charset=utf-8><style>${ff('FaceRound',100)}${ff('FaceSans',0)}</style><body><script src="../../kit.js"></script><script>onerror=(m,f,l)=>{const p=document.createElement('pre');p.id='err';p.textContent=m+' @'+f+':'+l;document.body.append(p)}</script><script src="assets.js"></script></body>`);
const prof=fs.mkdtempSync(path.join(os.tmpdir(),'face-'));
let dom;try{dom=execFileSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--user-data-dir='+prof,'--allow-file-access-from-files','--virtual-time-budget=8000','--dump-dom','file://'+html],{maxBuffer:1<<29,timeout:60000,stdio:['ignore','pipe','ignore']}).toString()}finally{fs.rmSync(prof,{recursive:true,force:true});fs.rmSync(html)}
const err=dom.match(/<pre id="err">([^<]*)/);if(err)throw new Error(err[1]);
const m=dom.match(/<pre id="out">([^<]*)/);if(!m)throw new Error('no output; did assets.js call done()?');
fs.rmSync(out,{recursive:true,force:true});const sets=new Set;
for(const[n,u]of Object.entries(JSON.parse(m[1]))){const f=path.join(out,n);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,Buffer.from(u.split(',')[1],'base64'));if(n.includes('/'))sets.add(n.split('/')[0])}
for(const s of sets)execFileSync('zip',['-qjX',path.join(out,s+'.zip'),...fs.readdirSync(path.join(out,s)).sort((a,b)=>parseInt(a)-parseInt(b)).map(f=>path.join(out,s,f))]);
console.log('ok',Object.keys(JSON.parse(m[1])).length,'images ->',out);
