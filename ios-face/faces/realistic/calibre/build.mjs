// node build.mjs : assets/*.png -> calibre.bin
import fs from'node:fs';import{kit,png,SRCID as S}from'../facekit.mjs';
const dir=import.meta.dirname,A=dir+'/assets',k=await kit(A),C=233,D=16,at=(x,y,z)=>{const f=D/(D+.3-z/100);return[C+x*f,C-y*f]};
const turn=(f,s,cx=C,cy=C,o)=>{const{w,h}=png(`${A}/${f}.png`);return k.hand(f,w/2,h/2,s,cx,cy,[],o)};
// hands were cropped from (-20,y0) to (20,y1) around the dial centre
const hand=(f,top,pad,s,dx=0,dy=0)=>k.hand(f,20+pad,top+pad,s,C+dx,C+dy);
const[tx,ty]=at(0,-109,5),HB=130,MB=200;
const full=[
  k.img('bg',0,0,[],{opaque:true}),
  k.num('steps',C-161,C-10,S.steps,5,true),
  k.pick('date',31,C+113,C-9,S.day,[],{opaque:true}),
  ...Array.from({length:21},(_,i)=>k.img(`pr/${i}`,C+26,C-118,[...(i?[[S.battery,'gte',i*5-2]]:[]),...(i<20?[[S.battery,'lt',i*5+3]]:[])])),
  turn('wheel',S.minuteHand),
  turn('cage_sh',S.secondHand,tx+3,ty+4),turn('cage',S.secondHand,tx,ty,{dither:false}),
  k.img('cage_shade',Math.round(tx-70),Math.round(ty-70)),
  hand('hour_sh',HB,12,S.hourHand,4,6),hand('hour',HB,0,S.hourHand),
  hand('minute_sh',MB,14,S.minuteHand,5,8),hand('minute',MB,0,S.minuteHand),
  k.img('cap',C-12,C-12)];
k.save(dir+'/../../../../bin/calibre.bin','Calibre',full,[k.img('aod',0,0,[],{opaque:true}),hand('aod_hour',HB,0,S.hourHand),hand('aod_minute',MB,0,S.minuteHand),k.img('aod_cap',C-12,C-12)]);
