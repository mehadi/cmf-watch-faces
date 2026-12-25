// FMC_SRC=<fmc checkout> node build.mjs -> bin/turbo-86.bin
import{kit,SRCID as S}from'../../realistic/facekit.mjs';import fs from'node:fs';
const D=import.meta.dirname,k=await kit(D+'/assets',{tol:[0,0,0]}),O={opaque:true},I={dither:false},H12=[[S.is24,'eq',0]],H24=[[S.is24,'eq',1]],PB=JSON.parse(fs.readFileSync(D+'/bars.json'));
const clock=(s,b,X,y,o)=>[k.pick(b,2,X[0],y,0x02,H12,o),k.pick(s,10,X[1],y,0x03,H12,o),k.pick(s,3,X[0],y,0x08,H24,o),k.pick(s,10,X[1],y,0x09,H24,o),k.pick(s,6,X[2],y,0x0c,[],o),k.pick(s,10,X[3],y,0x0d,[],o)];
const gauge=Array.from({length:9},(_,i)=>k.img(`e/${i}`,54,204,[...(i?[[S.battery,'gte',i*11]]:[]),...(i<8?[[S.battery,'lt',i*11+11]]:[])],I));
k.save(D+'/../../../../bin/turbo-86.bin','Turbo 86',[
  k.img('bg',0,0,[],O),...PB.map(([x,y],i)=>k.img(`r/${i}`,x,y,[[S.stepsPct,'gte',Math.max(1,Math.round((i+1)*100/24))]],I)),
  ...clock('t','b',[140,198,273,331],199,I),k.pick('c',2,255,223,0x11,[],I),...gauge,
  k.img('lamp',100,201,[[S.hour24,'gte',18]],I),k.img('lamp',100,201,[[S.hour24,'lt',6]],I),k.img('cup',102,268,[[S.stepsPct,'gte',100]],I),
  k.img('am',102,238,[...H12,[S.hour24,'lt',12]],I),k.img('pm',102,238,[...H12,[S.hour24,'gte',12]],I),k.img('24h',102,238,H24,I),
  k.pick('w',7,101,78,S.weekday,[],I),k.num('d',167,80,S.day,2,true,[],I),
  k.num('n',76,315,S.steps,5,true,[],I),k.img('heart',290,318,[[S.hr,'gte',1]],I),k.num('h',318,315,S.hr,3,true,[[S.hr,'gte',1]],I),
  k.pick('road',10,157,300,0x11,[],I),
],[k.img('aod',0,0,[],O),...clock('at','ab',[106,164,240,298],202,O),k.pick('aw',7,104,84,S.weekday,[],O),k.num('ad',171,84,S.day,2,true,[],O)]);
