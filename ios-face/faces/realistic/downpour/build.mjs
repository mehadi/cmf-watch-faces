// Downpour. FMC_SRC=<fmc checkout> node build.mjs   (pictures come from run.sh assets.py)
import{kit,SRCID as S}from'../facekit.mjs';
const D=import.meta.dirname,k=await kit(D+'/assets',{tol:[5,4,5]}),O={opaque:true},is12=[[S.is24,'eq',0]],is24=[[S.is24,'eq',1]];
// a digit position: its own pictures, picked by a tens or ones source. The hour has one layer per 12/24 setting, sharing the pictures.
const time=(p,at)=>[[0,3,0x02,is12],[0,3,0x08,is24],[1,10,0x03,is12],[1,10,0x09,is24],[2,6,0x0c,[]],[3,10,0x0d,[]]].map(([s,n,src,c])=>k.pick(p+s,n,...at[s],src,c,O));
const cells=[[92,48],[232,48],[92,232],[232,232]],date=(p,y)=>[k.pick(p+'wd',7,152,y,S.weekday),k.pick(p+'day',31,216,y,S.day),k.pick(p+'mo',12,256,y,S.month)];
const hr=[[S.hr,'gte',1]];
k.save(D+'/../../../../bin/downpour.bin','Downpour',[
  k.img('bg',0,0,[],O),
  k.pick('run',10,380,72,0x11,[],O),k.pick('drip',10,44,276,0x11,[],O),
  ...time('d',cells),...date('',19),
  k.img('heart',148,413,hr),k.num('num',170,413,S.hr,3,false,hr),
  k.img('foot',228,413),k.num('num',250,413,S.steps,5)],
 [k.img('aod_bg',0,0,[],O),...time('a',cells.map(([x,y])=>[x+14,y+13])),...date('a',19)]);
