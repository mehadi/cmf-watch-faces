// FMC_SRC=<fmc checkout> node build.mjs -> bin/module-83.bin
import{kit,SRCID as S}from'../../realistic/facekit.mjs';
const D=import.meta.dirname,k=await kit(D+'/assets',{tol:[0,0,0]}),O={opaque:true},I={dither:false},H12=[[S.is24,'eq',0]],H24=[[S.is24,'eq',1]];
const clock=(s,b,dx,dy,o,X=[60,121,205,266])=>[k.pick(b,2,X[0]-dx,212-dy,0x02,H12,o),k.pick(s,10,X[1]-dx,212-dy,0x03,H12,o),k.pick(s,3,X[0]-dx,212-dy,0x08,H24,o),k.pick(s,10,X[1]-dx,212-dy,0x09,H24,o),k.pick(s,6,X[2]-dx,212-dy,0x0c,[],o),k.pick(s,10,X[3]-dx,212-dy,0x0d,[],o)];
// a ten-step pie: the still picture of the level reached
const pie=(x,y,src)=>Array.from({length:10},(_,i)=>k.img(`p/${i+1}`,x,y,[[src,'gte',i*10+5],...(i<9?[[src,'lt',i*10+15]]:[])],I));
k.save(D+'/../../../../bin/module-83.bin','Module 83',[
  k.img('bg_day',0,0,[],O),k.img('bg_night',0,0,[[S.hour24,'lt',6]],O),k.img('bg_night',0,0,[[S.hour24,'gte',18]],O),
  ...pie(94,84,S.stepsPct),...pie(304,84,S.battery),
  k.pick('st',6,207,62,0x10,[],I),k.pick('so',10,189,44,0x11,[],I),
  k.pick('wk',7,60,172,S.weekday,[],I),...clock('t','blank',3,3,I),
  k.pick('mo',12,337,208,S.month,[],I),
  k.img('am',339,234,[...H12,[S.hour24,'lt',12]],I),k.img('pm',360,234,[...H12,[S.hour24,'gte',12]],I),k.img('h24',382,234,H24,I),
  ...[1,2,3].map(t=>k.img(`db/${t}`,339,251,[[S.day,'gte',t*10],...(t<3?[[S.day,'lt',t*10+10]]:[])],I)),k.pick('dd',10,373,251,S.day,[],I),
  k.num('s',139,352,S.steps,5,true,[],I),k.num('h',284,357,S.hr,3,true,[[S.hr,'gte',1]],I),
],[k.img('aod',0,0,[],O),...clock('at','ab',1,10,O,[101,162,246,307]),k.pick('aw',7,172,158,S.weekday,[],O),k.num('ad',248,158,S.day,2,true,[],O)]);
