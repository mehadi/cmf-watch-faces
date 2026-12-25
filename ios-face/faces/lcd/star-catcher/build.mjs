// FMC_SRC=<fmc checkout> node build.mjs -> bin/star-catcher.bin
import{kit,SRCID as S}from'../../realistic/facekit.mjs';
const D=import.meta.dirname,k=await kit(D+'/assets',{tol:[0,0,0]}),O={opaque:true},I={dither:false},H12=[[S.is24,'eq',0]],H24=[[S.is24,'eq',1]];
const clock=(s,b,X,y,o)=>[k.pick(b,2,X[0],y,0x02,H12,o),k.pick(s,10,X[1],y,0x03,H12,o),k.pick(s,3,X[0],y,0x08,H24,o),k.pick(s,10,X[1],y,0x09,H24,o),k.pick(s,6,X[2],y,0x0c,[],o),k.pick(s,10,X[3],y,0x0d,[],o)];
const AWAKE=[[S.hour24,'gte',6],[S.hour24,'lt',22]],zz=c=>k.pick('zz',4,190,196,0x11,[c],I);
k.save(D+'/../../../../bin/star-catcher.bin','Star Catcher',[
  k.img('bg',0,0,[],O),...clock('t','b',[210,255,314,359],134,I),
  k.pick('w',7,211,110,S.weekday,[],I),k.num('d',263,111,S.day,2,true,[],I),
  k.img('am',350,110,[...H12,[S.hour24,'lt',12]],I),k.img('pm',350,110,[...H12,[S.hour24,'gte',12]],I),k.img('24h',350,110,H24,I),
  k.pick('sky',10,66,102,0x11,AWAKE,I),k.pick('cat',10,58,208,0x11,AWAKE,I),zz([S.hour24,'lt',6]),zz([S.hour24,'gte',22]),
  k.img('hi',208,206,[[S.stepsPct,'gte',100]],I),
  k.num('n',114,329,S.steps,5,true,[],I),k.num('n',247,329,S.hr,3,true,[[S.hr,'gte',1]],I),
  k.img('f/1',318,330,[[S.battery,'gte',5],[S.battery,'lt',34]],I),k.img('f/2',318,330,[[S.battery,'gte',34],[S.battery,'lt',67]],I),k.img('f/3',318,330,[[S.battery,'gte',67]],I),
],[k.img('aod',0,0,[],O),...clock('at','ab',[108,168,246,306],139,O),k.pick('aw',7,180,102,S.weekday,[],O),k.num('ad',248,102,S.day,2,true,[],O)]);
