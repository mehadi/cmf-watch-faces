// node build.mjs : assets/ -> bin/velocity.bin, written with FMC's own document model and file format code.
// Needs a checkout of https://github.com/fmctools/fmc ; point FMC_SRC at it.
import fs from'node:fs';import zlib from'node:zlib';import{registerHooks}from'node:module';import{fileURLToPath,pathToFileURL}from'node:url';
const SRC=process.env.FMC_SRC;if(!SRC)throw new Error('set FMC_SRC to a checkout of fmctools/fmc');
const LIB=pathToFileURL(SRC+'/src/lib/').href,CORE=LIB+'modules/editor/core/',dir=import.meta.dirname,OUT=process.argv[2]||dir+'/../../../bin/velocity.bin';
registerHooks({resolve(s,c,n){const u=s.startsWith('$lib/')?LIB+s.slice(5):s.startsWith('.')&&c.parentURL?new URL(s,c.parentURL).href:null;if(u?.startsWith('file:'))for(const e of['','.ts','/index.ts']){const p=fileURLToPath(u+e);if(fs.existsSync(p)&&fs.statSync(p).isFile())return{url:u+e,shortCircuit:true}}return n(s,c)}});
const F=await import(CORE+'format/index.ts'),D=await import(CORE+'document/doc.ts'),M=await import(CORE+'document/factory.ts'),S=await import(CORE+'document/support.ts'),P=await import(CORE+'document/proc.ts');
function png(file){const b=fs.readFileSync(`${dir}/assets/${file}.png`);let o=8,w,h,ch;const z=[];while(o<b.length){const n=b.readUInt32BE(o),t=b.toString('latin1',o+4,o+8),d=b.subarray(o+8,o+8+n);if(t=='IHDR'){w=d.readUInt32BE(0);h=d.readUInt32BE(4);ch={2:3,6:4}[d[9]];if(!ch||d[8]!=8||d[12])throw new Error('png '+file)}if(t=='IDAT')z.push(d);o+=12+n}
  const r=zlib.inflateSync(Buffer.concat(z)),s=w*ch,px=new Uint8ClampedArray(w*h*4),cur=new Uint8Array(s),prev=new Uint8Array(s);
  for(let y=0;y<h;y++){const f=r[y*(s+1)];for(let i=0;i<s;i++){const a=i>=ch?cur[i-ch]:0,u=prev[i],c=i>=ch?prev[i-ch]:0,p=a+u-c,pa=Math.abs(p-a),pb=Math.abs(p-u),pc=Math.abs(p-c);cur[i]=r[y*(s+1)+1+i]+[0,a,u,(a+u)>>1,pa<=pb&&pa<=pc?a:pb<=pc?u:c][f]}
    for(let x=0;x<w;x++){for(let k=0;k<3;k++)px[(y*w+x)*4+k]=cur[x*ch+k];px[(y*w+x)*4+3]=ch==4?cur[x*ch+3]:255}prev.set(cur)}
  return{px,w,h}}
// the watch keeps 5-6 bits a colour; an ordered dither keeps the dark gradients from banding
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const dither=({px,w,h})=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,d=(BAY[(y&3)*4+(x&3)]+.5)/16;px[i]=Math.floor(px[i]/8+d)*8;px[i+1]=Math.floor(px[i+1]/4+d)*4;px[i+2]=Math.floor(px[i+2]/8+d)*8}return{px,w,h}};
const images=new Map,cache=new Map;
const im=(file,cf=5,di=false)=>{if(!cache.has(file)){const p=di?dither(png(file)):png(file),r=F.encodePixels(p.px,p.w,p.h,cf),id=D.newImageId();images.set(id,{id,...r});cache.set(file,id)}return cache.get(file)};
const meta=(source,max,x={})=>({w:0,h:0,auto:false,source,sub:0,max,rgb:[0,0,0],flags:0,reserved:0,...x});
const c=(source,op,value)=>({source,op,value});
const base=()=>({id:D.newNodeId(),refType:0x61});
const img=(file,x,y,conditions=[],di)=>({...M.newImage([im(file,5,di)]),x,y,conditions});
const pick=(set,n,x,y,source)=>({...M.newImage(Array.from({length:n},(_,i)=>im(`${set}/${i}`))),x,y,meta:meta(source,0)});
const num=(set,x,y,source,n,padZero=false,conditions=[])=>({...M.newNumber(Array.from({length:10},(_,i)=>im(`${set}/${i}`))),x,y,meta:meta(source,100000),digits:n,padZero,conditions});
const ring=(file,conditions=[],lag=0)=>({...M.newRing(),x:0,y:0,meta:meta(PCT,100,{w:466,h:466}),refType:0x61,tail:undefined,frames:[im(file)],conditions,spec:{kind:F.TAG.arcClipped,min:lag,max:100+lag,start:225,end:495,width:78,radius:0,rest:'010068'}});
const hand=(file,px,py,di)=>({...M.newHand([im(file,5,di)],{w:9,h:9}),x:233-px,y:233-py,pivotX:px,pivotY:py,meta:meta(0x12,60)});
const PCT=0x25,STEPS=0x19,layers=[];
// one turn a minute; 0x12 is the smooth source proven on the watch
layers.push(hand('disc',233,233,true));
layers.push(img('plate',0,0,[],true));
// the gold ring lies under a neon one that runs 3 % behind it: the tip glows gold, and at the goal the neon goes away
layers.push(ring('ring_gold'),ring('ring',[c(PCT,'gte',3),c(PCT,'lt',100)],3));
// on wake a light shoots from the zero mark up the left side and leaves over the top. The stock widget only moves through 180..360 degrees
{const R=276,cx=233+46,cy=233,l=M.newAnimated([im('streak')]);
 layers.push({...l,x:0,y:cy-40,meta:meta(0,0x3c,{w:466,h:466}),extra:[{tag:F.TAG.proc,hex:F.hex(P.encodeAnim({duration:1100,raw4:cx-R-40,raw6:0,raw8:0,raw10:0,start:2250,end:3600,raw16:R,raw18:0,flags:0x88,tail:[0,0,0,0]}))}]})}
const N=180,rad=d=>d*Math.PI/180,pol=(r,d)=>[233+r*Math.sin(rad(d)),233-r*Math.cos(rad(d))],len=t=>11+45*t**1.35;
for(const[v,x,y]of[0,.2,.4,.6,.8,1].map(t=>{const p=pol(227-len(t)-22,-135+270*t);return[Math.round(t*100),Math.round(p[0])-15,Math.round(p[1])-10]}))layers.push(img('lit'+v,x,y,v?[c(PCT,'gte',v)]:[]));
layers.push(hand('comet',104,229));
layers.push(pick('weekday',7,181,122,0x18),num('day',237,122,0x17,2,true),num('hour',94,164,0x01,2,true),num('minute',243,164,0x0b,2,true));
const W0=21;[[5,10000,null],[4,1000,10000],[3,100,1000],[2,10,100],[1,0,10]].forEach(([n,lo,hi])=>layers.push(num('steps',Math.round(233-n*W0/2),274,STEPS,5,false,[...(hi?[c(STEPS,'lt',hi)]:[]),...(lo?[c(STEPS,'gte',lo)]:[])])));
layers.push(img('steps_label',203,307,[c(PCT,'lt',100)]),img('goal_label',203,307,[c(PCT,'gte',100)]),num('small',132,281,0x1a,3),num('small',317,281,0x24,3));
const prev=(file)=>{const p=png(file),r=F.encodePixels(p.px,p.w,p.h,5);return r},bg=p=>F.encodePixels(p.px,p.w,p.h,4);
const doc0=M.blankDoc('Velocity',prev('thumbnail'),bg(png('aod_background')));
const add=r=>{const id=D.newImageId();images.set(id,{id,...r});return id};
const aod=M.blankScreen('aod',add(prev('aod_thumbnail')),add(bg(png('aod_background'))));
const main=doc0.screens[0],keep=main.layers[0];for(const f of D.framesOf(keep.children[0]))images.set(f,doc0.images.get(f));
const doc={...doc0,images,screens:[{...main,layers:[keep,...layers]},{...aod,layers:[...aod.layers,ring('aod_ring'),pick('aod_weekday',7,181,128,0x18),num('aod_day',237,128,0x17,2,true),num('aod_hour',94,172,0x01,2,true),num('aod_minute',243,172,0x0b,2,true)]}]};
const face=D.toLegacy(doc),bin=F.buildBin(face);F.assertFlashable(bin,'watch_pro_2');
if(S.watchSupport(doc))throw new Error('not a stock Watch Pro 2 face: '+S.watchSupport(doc));
const back=F.parseBin(bin);fs.writeFileSync(OUT,bin);
console.log('velocity.bin',(bin.length/1e3).toFixed(0)+' kB;',back.screens.map(s=>`${s.tag==F.TAG.aod?'always-on':'main'} ${(F.screenBytes(s,back.resources)/1e6).toFixed(2)} MB, ${s.subs.length} layers`).join('; '),'; warning:',F.flashWarning(bin),'; round trip',Buffer.compare(Buffer.from(F.buildBin(back)),Buffer.from(bin))==0);
