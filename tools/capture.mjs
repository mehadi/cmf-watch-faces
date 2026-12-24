// Renders the README animations from the published faces, using the FMC site's own renderer.
// node tools/capture.mjs [face ...]   needs Google Chrome and img2webp (brew install webp)
import fs from'node:fs';import os from'node:os';import path from'node:path';import{spawn,execFileSync}from'node:child_process';
const root=path.resolve(import.meta.dirname,'..'),ids=JSON.parse(fs.readFileSync(root+'/tools/faces.json'));
const N=120,SIZE=400,sleep=ms=>new Promise(r=>setTimeout(r,ms));
// The page's clock is frozen and stepped by hand.
const fake=`(()=>{const D=Date;window.__now=new D(2026,0,8,10,9,0).getTime();class F extends D{constructor(...a){a.length?super(...a):super(window.__now)}static now(){return window.__now}}window.Date=F})()`;
const grab=`(()=>{const s=[...document.querySelectorAll('canvas')].find(c=>c.width==466);const c=document.createElement('canvas');c.width=c.height=${SIZE};const g=c.getContext('2d'),m=${SIZE}/2;g.beginPath();g.arc(m,m,m,0,7);g.fillStyle='#2b2d31';g.fill();g.beginPath();g.arc(m,m,m-3,0,7);g.fillStyle='#000';g.fill();g.beginPath();g.arc(m,m,m-9,0,7);g.clip();g.imageSmoothingQuality='high';g.drawImage(s,9,9,${SIZE}-18,${SIZE}-18);return c.toDataURL('image/png').split(',')[1]})()`;
async function run(face){
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'cap-'));
  const chrome=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--remote-debugging-port=0','--user-data-dir='+tmp+'/p','--window-size=1500,1000','about:blank'],{stdio:'ignore'});
  try{
    const pf=tmp+'/p/DevToolsActivePort';for(let i=0;i<100&&!fs.existsSync(pf);i++)await sleep(100);await sleep(200);
    const port=fs.readFileSync(pf,'utf8').split('\n')[0];
    const tab=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type=='page');
    const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
    let n=0;const wait=new Map;ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id)wait.get(m.id)?.(m)};
    const send=(method,params={})=>new Promise(r=>{wait.set(++n,r);ws.send(JSON.stringify({id:n,method,params}))});
    const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.result.exceptionDetails)throw new Error(face+': '+r.result.exceptionDetails.exception?.description);return r.result.result.value};
    const at=(h,m,s)=>ev(`window.__now=new Date(2026,0,8,${h},${m},0).getTime()+${s*1000};new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1)))))`);
    await send('Page.enable');await send('Page.addScriptToEvaluateOnNewDocument',{source:fake});await send('Page.navigate',{url:'https://fmc.tools/market/'+ids[face]});
    for(let i=0;i<60;i++){await sleep(250);if(await ev(`!![...document.querySelectorAll('canvas')].find(c=>c.width==466)`))break}
    await sleep(2500);
    const files=[];
    for(let i=0;i<N;i++){
      if(face=='solstice'){const t=(6*60+i*12)%1440;await at(Math.floor(t/60),t%60,i*.5)}else await at(10,9,i*.5);
      const f=`${tmp}/${String(i).padStart(3,'0')}.png`;fs.writeFileSync(f,Buffer.from(await ev(grab),'base64'));files.push(f)}
    execFileSync('img2webp',['-loop','0','-kmin','0','-kmax','1','-lossy','-q','82','-m','4','-d',face=='solstice'?'100':'50',...files,'-o',`${root}/media/${face}.webp`],{stdio:'ignore'});
    await at(10,9,18);
    const btns=await ev(`JSON.stringify([...document.querySelectorAll('main button')].map(b=>b.textContent.trim()+'|'+(b.getAttribute('aria-label')||b.title)))`);
    const ok=await ev(`(()=>{const b=[...document.querySelectorAll('main button')].find(b=>/dark_mode|bedtime|nightlight|mode_night|AOD/i.test(b.textContent+(b.getAttribute('aria-label')||'')));b?.click();return !!b})()`);
    if(ok){await sleep(600);await at(10,9,18);fs.writeFileSync(`${root}/media/${face}-aod.png`,Buffer.from(await ev(grab),'base64'))}
    console.log(face,(fs.statSync(`${root}/media/${face}.webp`).size/1e6).toFixed(2)+' MB','aod:',ok,ok?'':btns);
    if(process.env.KEEP)fs.cpSync(files[40],`${process.env.KEEP}/${face}-40.png`),fs.cpSync(files[95],`${process.env.KEEP}/${face}-95.png`);
  }finally{chrome.kill();await sleep(500);fs.rmSync(tmp,{recursive:true,force:true,maxRetries:5})}
}
const want=process.argv.slice(2);await Promise.all((want.length?want:Object.keys(ids)).map(run));
