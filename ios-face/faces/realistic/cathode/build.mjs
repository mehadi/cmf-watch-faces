// FMC_SRC=<fmctools/fmc checkout> node build.mjs -> bin/cathode.bin. Pictures come from scene.py (light passes) and comp.py.
import {kit,M,SRCID as S} from '../facekit.mjs';
const k=await kit(import.meta.dirname+'/assets',{tol:[0,0,0]}),O={opaque:true};
// one digit cell per tube. 12-hour digits are 0x02/0x03, 24-hour ones 0x08/0x09, switched on the watch's own 12/24 flag
const H12=[[S.is24,'eq',0]],H24=[[S.is24,'eq',1]];
const clock=(s,P)=>[k.pick(s+0,3,...P[0],0x02,H12,O),k.num(s+1,...P[1],0x03,1,true,H12,O),k.pick(s+0,3,...P[0],0x08,H24,O),k.num(s+1,...P[1],0x09,1,true,H24,O),k.pick(s+2,6,...P[2],0x0c,[],O),k.num(s+3,...P[3],0x0d,1,true,[],O)];
// neon column: 15 segments, one still picture per level
const lim=v=>Math.round((v-.5)*100/15),column=(s,x,src)=>Array.from({length:16},(_,v)=>k.img(`${s}/${v}`,x,124,[...(v?[[src,'gte',lim(v)]]:[]),...(v<15?[[src,'lt',lim(v+1)]]:[])],O));
const T=[[104,14],[236,14],[104,260],[236,260]],A=T.map(([x,y],i)=>[x+14,y+(i<2?32:18)]);
k.save(import.meta.dirname+'/../../../../bin/cathode.bin','Cathode',[
  k.img('bg',0,0,[],O),
  ...clock('t',T),
  ...column('s0',50,S.stepsPct),...column('s1',380,S.battery),
  k.pick('w',7,111,219,S.weekday,[],O),k.num('d',156,219,S.day,2,true,[],O),k.num('h',276,219,S.hr,3,true,[],O),
  k.pick('n',2,208,208,0x11,[],O),
],clock('a',A));
