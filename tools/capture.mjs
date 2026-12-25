// Renders the README animations from the published faces, using the FMC site's own renderer.
// node tools/capture.mjs [face ...]   needs Google Chrome and the WebP tools (brew install webp)
import fs from'node:fs';import os from'node:os';import path from'node:path';import{spawn,execFile}from'node:child_process';import{promisify}from'node:util';
const root=path.resolve(import.meta.dirname,'..'),ids=JSON.parse(fs.readFileSync(root+'/tools/faces.json'));
const N=240,sleep=ms=>new Promise(r=>setTimeout(r,ms)),sh=promisify(execFile);   // 240 frames at 30 fps: one minute in 8 s
const ms=i=>i%3==2?34:33;
// Watch body: FMC's Watch Pro 2 renders, loaded from the site.
const look={aura:'dark-grey',halo:'orange',meridian:'light-grey','edge-glow':'dark-grey',solstice:'blue','reactor-hud':'dark-grey',orbit:'blue',momo:'orange',kintsugi:'dark-grey',velocity:'dark-grey',prohor:'dark-grey',britto:'orange',cathode:'dark-grey',calibre:'light-grey',downpour:'blue','module-83':'blue','star-catcher':'orange','turbo-86':'dark-grey'};
// Output is 550x776 with the 404px screen at (68,186). In the 1144px render the glass is centred at (572,574), 592px across, and the screen is 94% of that.
const body=c=>`(async()=>{const i=new Image;i.src='/frames/watch-pro-2-${c}.webp';await i.decode();const c=document.createElement('canvas');c.width=550;c.height=776;const g=c.getContext('2d'),k=404/(1144*.5175*.94);g.imageSmoothingQuality='high';g.drawImage(i,270-572*k,388-574*k,1144*k,1144*k);g.beginPath();g.arc(270,388,293*k,0,7);g.fill();window.__frame=c;return 1})()`;
// Faces where colour moves everywhere: every frame is stored whole, so no compression blocks build up.
const soft=['aura','edge-glow','solstice','orbit','momo'];
// The page's clock is frozen and stepped by hand.
const fake=`(()=>{const D=Date;window.__now=new D(2026,0,8,10,9,0).getTime();class F extends D{constructor(...a){a.length?super(...a):super(window.__now)}static now(){return window.__now}}window.Date=F})()`;
const grab=full=>`(()=>{const s=[...document.querySelectorAll('canvas')].find(c=>c.width==466);const c=document.createElement('canvas');c.width=${full?550:404};c.height=${full?776:404};const g=c.getContext('2d');${full?'g.drawImage(window.__frame,0,0);g.translate(68,186);':''}g.beginPath();g.arc(202,202,202,0,7);g.clip();g.fillRect(0,0,404,404);g.imageSmoothingQuality='high';g.drawImage(s,0,0,404,404);return c.toDataURL('image/png').split(',')[1]})()`;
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
    const shot=async(f,full)=>{fs.writeFileSync(f,Buffer.from(await ev(grab(full)),'base64'));return f};
    await send('Page.enable');await send('Page.addScriptToEvaluateOnNewDocument',{source:fake});await send('Page.navigate',{url:'https://fmc.tools/market/'+ids[face]});
    for(let i=0;i<60;i++){await sleep(250);if(await ev(`!![...document.querySelectorAll('canvas')].find(c=>c.width==466)`))break}
    await sleep(2500);
    await ev(body(look[face]));
    const files=[],mux=soft.includes(face),out=`${root}/media/${face}.webp`;
    for(let i=0;i<N;i++){
      // Solstice and Orbit run through a whole day, one hour every 10 frames. Momo, Prohor and Britto do too, with the minutes moving.
      if(['momo','prohor','britto'].includes(face))await at((6+Math.floor(i/10))%24,i%10*6,i*60/N);else if(face=='solstice'||face=='orbit')await at((6+Math.floor(i/10))%24,0,i*60/N);else await at(10,9,i*60/N);
      files.push(await shot(`${tmp}/${String(i).padStart(3,'0')}.png`,!mux||i==0))}
    if(mux){
      const q=files.map((f,i)=>[f,i]);
      await Promise.all([0,1].map(async()=>{for(let j;j=q.shift();)await sh('cwebp',['-quiet','-q',j[1]?'80':'90','-m','4','-alpha_q','90',j[0],'-o',j[0]+'.webp'])}));
      await sh('webpmux',[...files.flatMap((f,i)=>['-frame',f+'.webp',i?`+${ms(i)}+68+186+0+b`:`+${ms(i)}+0+0+0-b`]),'-loop','0','-o',out]);
    }else await sh('img2webp',['-loop','0','-min_size','-lossy','-q','80','-m','4',...files.flatMap((f,i)=>['-d',''+ms(i),f]),'-o',out]);
    const ok=await ev(`(()=>{const b=[...document.querySelectorAll('main button')].find(b=>/dark_mode|bedtime|nightlight|mode_night|AOD/i.test(b.textContent+(b.getAttribute('aria-label')||'')));b?.click();return !!b})()`);
    if(!ok)throw new Error(face+': no always-on button');
    await sleep(600);await at(10,9,18);await shot(`${root}/media/${face}-aod.png`,true);
    console.log(face,(fs.statSync(out).size/1e6).toFixed(2)+' MB');
  }finally{chrome.kill();await sleep(500);fs.rmSync(tmp,{recursive:true,force:true,maxRetries:5})}
}
const want=process.argv.slice(2);await Promise.all((want.length?want:Object.keys(ids)).map(run));
