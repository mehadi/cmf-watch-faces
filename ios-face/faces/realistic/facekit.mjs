// Shared by the realistic faces: turns pictures into a Watch Pro 2 .bin with FMC's own code. FMC_SRC = a checkout of https://github.com/fmctools/fmc
// import {kit} from '../facekit.mjs'; const k=await kit(import.meta.dirname+'/assets'); k.save(out,name,mainLayers,aodLayers)
import fs from'node:fs';import path from'node:path';import zlib from'node:zlib';import{registerHooks}from'node:module';import{fileURLToPath,pathToFileURL}from'node:url';import{squeeze}from'./squeeze.mjs';
const SRC=process.env.FMC_SRC;if(!SRC)throw new Error('set FMC_SRC to a checkout of fmctools/fmc');
const LIB=pathToFileURL(SRC+'/src/lib/').href,CORE=LIB+'modules/editor/core/';
registerHooks({resolve(s,c,n){const u=s.startsWith('$lib/')?LIB+s.slice(5):s.startsWith('.')&&c.parentURL?new URL(s,c.parentURL).href:null;if(u?.startsWith('file:'))for(const e of['','.ts','/index.ts']){const p=fileURLToPath(u+e);if(fs.existsSync(p)&&fs.statSync(p).isFile())return{url:u+e,shortCircuit:true}}return n(s,c)}});
const F=await import(CORE+'format/index.ts'),D=await import(CORE+'document/doc.ts'),M=await import(CORE+'document/factory.ts'),S=await import(CORE+'document/support.ts'),Z=await import(CORE+'format/lz4.ts');
export{F,D,M};
// 8-bit RGB or RGBA png -> {px,w,h}
export function png(file){const b=fs.readFileSync(file);let o=8,w,h,ch;const z=[];while(o<b.length){const n=b.readUInt32BE(o),t=b.toString('latin1',o+4,o+8),d=b.subarray(o+8,o+8+n);if(t=='IHDR'){w=d.readUInt32BE(0);h=d.readUInt32BE(4);ch={2:3,6:4}[d[9]];if(!ch||d[8]!=8||d[12])throw new Error('need an 8-bit RGB/RGBA png: '+file)}if(t=='IDAT')z.push(d);o+=12+n}
  const r=zlib.inflateSync(Buffer.concat(z)),s=w*ch,px=new Uint8ClampedArray(w*h*4),cur=new Uint8Array(s),prev=new Uint8Array(s);
  for(let y=0;y<h;y++){const f=r[y*(s+1)];for(let i=0;i<s;i++){const a=i>=ch?cur[i-ch]:0,u=prev[i],c=i>=ch?prev[i-ch]:0,p=a+u-c,pa=Math.abs(p-a),pb=Math.abs(p-u),pc=Math.abs(p-c);cur[i]=r[y*(s+1)+1+i]+[0,a,u,(a+u)>>1,pa<=pb&&pa<=pc?a:pb<=pc?u:c][f]}
    for(let x=0;x<w;x++){for(let k=0;k<3;k++)px[(y*w+x)*4+k]=cur[x*ch+k];px[(y*w+x)*4+3]=ch==4?cur[x*ch+3]:255}prev.set(cur)}
  return{px,w,h}}
// the watch keeps 5-6 bits a colour: an ordered dither keeps gradients from banding
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const dither=({px,w,h})=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,d=(BAY[(y&3)*4+(x&3)]+.5)/16;px[i]=Math.floor(px[i]/8+d)*8;px[i+1]=Math.floor(px[i+1]/4+d)*4;px[i+2]=Math.floor(px[i+2]/8+d)*8}return{px,w,h}};
export const SRCID={hour:0x01,hour24:0x04,minute:0x0b,hourHand:0x0a,minuteHand:0x0e,secondHand:0x12,ampm:0x13,is24:0x14,month:0x15,day:0x17,weekday:0x18,steps:0x19,hr:0x1a,calories:0x1c,battery:0x24,stepsPct:0x25};
// tol=[r,g,b]: smaller file, see squeeze.mjs. fmc.tools publishes at most 2.00 MB (2097152 bytes)
export async function kit(dir,{tol}={}){
  const images=new Map,cache=new Map,add=r=>{const id=D.newImageId();images.set(id,{id,...r});return id};
  // opaque pictures: cf 4, 2 bytes a pixel; with alpha: cf 5, 3 bytes a pixel. The same file used twice is stored once.
  const im=(file,{opaque=false,dither:di=true}={})=>{const key=file+opaque+di;if(!cache.has(key)){const p=png(path.join(dir,file+'.png')),q=di?dither(p):p;if(p.w>466||p.h>466)throw new Error(file+' is larger than the screen');const e=F.encodePixels(q.px,q.w,q.h,opaque?4:5),b=opaque?2:3;if(tol){const z=squeeze(Z.lz4Decompress(e.data,q.w*q.h*b),p.px,b,tol);if(z.length<e.data.length)e.data=z}cache.set(key,add(e))}return cache.get(key)};
  const size=id=>images.get(id),meta=(source,max,x={})=>({w:0,h:0,auto:false,source,sub:0,max,rgb:[0,0,0],flags:0,reserved:0,...x});
  const cond=cs=>cs.map(([source,op,value])=>({source,op,value}));
  const k={im,meta,cond,
    // one still picture
    img:(file,x,y,cs=[],o)=>({...M.newImage([im(file,o)]),x,y,conditions:cond(cs)}),
    // frames <set>/0..n-1, frame = value % n
    pick:(set,n,x,y,source,cs=[],o)=>({...M.newImage(Array.from({length:n},(_,i)=>im(`${set}/${i}`,o))),x,y,meta:meta(source,0),conditions:cond(cs)}),
    // digits set/0..9 side by side, each cell as wide as the picture; without padZero the text is left aligned at x
    num:(set,x,y,source,digits,padZero=false,cs=[],o)=>({...M.newNumber(Array.from({length:10},(_,i)=>im(`${set}/${i}`,o))),x,y,meta:meta(source,100000),digits,padZero,conditions:cond(cs)}),
    // a picture turning about (cx,cy) on screen; px,py = that point inside the picture. 12 o'clock art = angle 0
    hand:(file,px,py,source,cx=233,cy=233,cs=[],o)=>{const id=im(file,o),s=size(id);return{...M.newHand([id],{w:s.w,h:s.h}),x:Math.round(cx-px),y:Math.round(cy-py),pivotX:px,pivotY:py,meta:meta(source,60),conditions:cond(cs)}},
    // unpadded number centred on cx: one copy per digit count
    centred:(set,cx,y,source,max,cw,o)=>Array.from({length:max},(_,i)=>i+1).map(n=>k.num(set,Math.round(cx-n*cw/2),y,source,max,false,[...(n<max?[[source,'lt',10**n]]:[]),...(n>1?[[source,'gte',10**(n-1)]]:[])],o)),
    save(out,name,main,aod){
      const thumb=f=>{const p=fs.existsSync(path.join(dir,f+'.png'))?png(path.join(dir,f+'.png')):{px:new Uint8ClampedArray(270*270*4).fill(255),w:270,h:270};return F.encodePixels(p.px,p.w,p.h,5)};
      const black=()=>{const px=new Uint8ClampedArray(466*466*4);for(let i=3;i<px.length;i+=4)px[i]=255;return px};
      // a first main layer that is a full opaque picture becomes the face's own bottom picture
      const bottom=l=>{const s=l?.kind==='image'&&l.frames.length===1&&!l.conditions.length&&size(l.frames[0]);return s&&s.w===466&&s.h===466&&s.cf===4?s:null};
      const doc0=M.blankDoc(name,thumb('thumbnail'),F.encodePixels(black(),466,466,4)),keep=doc0.screens[0].layers[0];
      for(const f of D.framesOf(keep.children[0]))images.set(f,doc0.images.get(f));
      if(!bottom(main[0]))throw new Error('main[0] must be a 466x466 k.img(...,{opaque:true})');
      const a=M.blankScreen('aod',add(thumb('aod_thumbnail')),bottom(aod[0])?aod[0].frames[0]:add(F.encodePixels(black(),466,466,4)));
      const doc={...doc0,images,screens:[{...doc0.screens[0],layers:[keep,...main]},{...a,layers:[...a.layers,...(bottom(aod[0])?aod.slice(1):aod)]}]};
      const bin=F.buildBin(D.toLegacy(doc));F.assertFlashable(bin,'watch_pro_2');if(S.watchSupport(doc))throw new Error('not a stock Watch Pro 2 face: '+S.watchSupport(doc));
      const back=F.parseBin(bin);fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,bin);
      const mb=back.screens.map(s=>F.screenBytes(s,back.resources)/1e6);
      console.log(`${path.basename(out)} ${(bin.length/1e3).toFixed(0)} kB; main ${mb[0].toFixed(2)} MB (keep under 3.2), always-on ${mb[1].toFixed(2)} MB (under 1.6); warning:`,F.flashWarning(bin),'; round trip',Buffer.compare(Buffer.from(F.buildBin(back)),Buffer.from(bin))===0)}};
  return k}
