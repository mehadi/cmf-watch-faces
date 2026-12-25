// node draw.mjs <face> tex|assets   runs <face>/art.js in headless Chrome. tex: prints for scene.py; assets: the watch pictures, over Blender's <face>/tex/*.png renders
import fs from'node:fs';import path from'node:path';import os from'node:os';import{spawnSync}from'node:child_process';
const[face,mode]=process.argv.slice(2),R=import.meta.dirname,dir=path.join(R,face),dst=path.join(dir,mode),pics={};
if(mode=='assets')for(const f of fs.readdirSync(dir+'/tex').filter(f=>f.startsWith('render_')))pics[f.slice(7,-4)]='data:image/png;base64,'+fs.readFileSync(dir+'/tex/'+f).toString('base64');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'lcd-')),font=fs.readFileSync(R+'/../../fonts/GoogleSansFlex.ttf').toString('base64');
fs.writeFileSync(tmp+'/p.html',`<!DOCTYPE html><meta charset=utf-8><style>@font-face{font-family:Face;src:url(data:font/ttf;base64,${font});font-weight:1 1000;font-stretch:25% 151%}</style><body><pre id=out>RUN</pre><script>const MODE='${mode}',PICS=${JSON.stringify(pics)},PB=${fs.existsSync(dir+'/bars.json')?fs.readFileSync(dir+'/bars.json'):'0'};${fs.readFileSync(R+'/lib.js')}
(async()=>{try{await Promise.all([400,600,700,800,900].map(w=>document.fonts.load(w+' 20px Face')));for(const k in PICS)PICS[k]=await load(PICS[k]);await(async()=>{${fs.readFileSync(dir+'/art.js')}
})();document.getElementById('out').textContent=JSON.stringify(OUT)}catch(e){document.getElementById('out').textContent='ERR '+e.stack.slice(0,600)}})()</script>`);
const r=spawnSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--user-data-dir='+tmp+'/p','--virtual-time-budget=60000','--dump-dom','file://'+tmp+'/p.html'],{maxBuffer:1<<30,timeout:110000}).stdout.toString();
fs.rmSync(tmp,{recursive:true,force:true,maxRetries:5});const m=r.match(/<pre id="?out"?>([^<]*)/)?.[1]??'nothing';if(!m.startsWith('{'))throw new Error(m);
const o=JSON.parse(m);for(const[n,u]of Object.entries(o)){const f=path.join(dst,n);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,Buffer.from(u.split(',')[1],'base64'))}console.log(face,mode,Object.keys(o).length);
