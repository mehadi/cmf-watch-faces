// Meridian: porcelain analog dial. Live values are separate layers; the dial bitmap holds only fixed art.
ready.then(()=>{
  const ink='#25262a',orange='#e8590c',green='#2f9e62';
  const sub=(g,x,y)=>{disc(g,x,y,45,lin(g,0,y-45,0,y+45,[0,'#d5d4cf'],[1,'#f7f6f2']));arc(g,45,0,360,1,'#b9b7b0',x,y)};
  const dial=layer(g=>{
    g.fillStyle='#c9c7c0';g.fillRect(0,0,W,W);
    disc(g,C,C,C+2,radg(g,C,170,300,[0,'#fbfaf7'],[.6,'#ecebe6'],[1,'#c9c7c0']));
    for(let i=0;i<720;i++){const d=i/2;g.globalAlpha=.03+.05*Math.abs(Math.cos(rad(d-40)))**8;g.beginPath();g.moveTo(...pol(8,d));g.lineTo(...pol(230,d));g.lineWidth=.6;g.strokeStyle=i%2?'#fff':'#8a877e';g.stroke()}g.globalAlpha=1;
    for(let i=0;i<240;i++){const d=i*1.5,m=i%4==0;g.beginPath();g.moveTo(...pol(m?213:219,d));g.lineTo(...pol(225,d));g.lineWidth=m?1.6:.8;g.strokeStyle=m?'#2a2b2f':'#8c8b86';g.stroke()}
    for(let i=1;i<12;i++){const d=i*30,a=pol(172,d),b=pol(202,d);g.save();g.lineCap='round';g.shadowColor='#0005';g.shadowBlur=4;g.shadowOffsetY=2;g.lineWidth=9;g.strokeStyle=ink;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();g.restore();g.lineCap='round';g.lineWidth=2;g.strokeStyle='#777a82';g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}
    text(g,'12',C,78,`700 46px ${R}`,ink,{ls:-2});
    sub(g,136,C);sub(g,330,C);sub(g,C,328);
    arc(g,37,0,360,6,'#d9d8d2',136,C);arc(g,37,0,360,6,'#d9d8d2',C,328);
    bolt(g,136,216,.95,green);text(g,'STEPS',C,348,`700 9.5px ${R}`,'#6d6c68',{ls:1});
  });
  asset('background.png',dial);
  const ring=col=>layer(g=>arc(g,37,0,360,6,col,40,40),80,80);
  const rb=ring(green),rs=ring(orange);asset('ring_battery.png',rb);asset('ring_steps.png',rs);
  const bat=digits(15,24,`700 23px ${R}`,(g,n,x,f)=>text(g,n,x,20,f,ink));frames('battery',bat);
  const stp=digits(12,20,`700 18px ${R}`,(g,n,x,f)=>text(g,n,x,16,f,ink));frames('steps',stp);
  const day=digits(20,32,`700 32px ${R}`,(g,n,x,f)=>text(g,n,x,27,f,ink));frames('date',day);
  const wk=['SUN','MON','TUE','WED','THU','FRI','SAT'].map(s=>layer(g=>text(g,s,25.7,15,`700 15px ${R}`,orange,{ls:1.5}),50,18));frames('weekday',wk);
  // Hands: narrow bitmap 'up'; pivot (w/2, py).
  const hand=(len,w,o={})=>{const bw=40,py=len+20,h=py+16,x=bw/2;return{py,img:layer(g=>{
    const ln=(a,b,lw,c)=>{g.beginPath();g.moveTo(x,py-a);g.lineTo(x,py-b);g.lineWidth=lw;g.strokeStyle=c;g.stroke()};g.lineCap='round';
    if(o.aod){ln(0,34,3,o.aod);ln(36,len,w,o.aod);ln(38,len-1,w-4,'#000');return}
    g.shadowColor='#0007';g.shadowBlur=9;g.shadowOffsetY=3;ln(0,34,5,'#222327');ln(36,len,w,'#222327');
    g.shadowColor='transparent';ln(38,len-1,w-7,'#fbfaf7')},bw,h)}};
  const hh=hand(118,15),mh=hand(182,13),ah=hand(118,13,{aod:'#d6d4cd'}),am=hand(182,11,{aod:'#d6d4cd'});
  const sh={py:220,img:layer(g=>{const x=12,py=220;g.lineCap='round';g.shadowColor='#0005';g.shadowBlur=5;g.shadowOffsetY=2;g.strokeStyle='#f0530a';g.lineWidth=2.6;g.beginPath();g.moveTo(x,py+42);g.lineTo(x,py-208);g.stroke()},24,270)};
  asset('hour.png',hh.img);asset('minute.png',mh.img);asset('second.png',sh.img);
  const hub=layer(g=>{disc(g,12,12,9,'#222327');disc(g,12,12,6.5,'#f0530a');disc(g,12,12,2.5,'#fff')},24,24);asset('hub.png',hub);
  const aod=layer(g=>{for(let i=0;i<12;i++){g.lineCap='round';g.lineWidth=i%3?3:5;g.strokeStyle=i%3?'#5d5c58':'#a5a39c';g.beginPath();g.moveTo(...pol(i%3?192:180,i*30));g.lineTo(...pol(204,i*30));g.stroke()}});
  asset('aod_background.png',aod);asset('aod_hour.png',ah.img);asset('aod_minute.png',am.img);
  const ahub=layer(g=>{disc(g,12,12,7,'#d6d4cd');disc(g,12,12,3.5,'#000')},24,24);asset('aod_hub.png',ahub);
  const place=(g,h,deg)=>{g.save();g.translate(C,C);g.rotate(rad(deg));g.drawImage(h.img,-h.img.width/2,-h.py);g.restore()};
  const comp=(m,s,b,st,p,wd,dt)=>layer(g=>{g.beginPath();g.arc(C,C,C,0,TAU);g.clip();put(g,dial);
    [[rb,136,C,b/100],[rs,C,328,p]].forEach(([i,x,y,q])=>{g.save();g.beginPath();g.moveTo(x,y);g.arc(x,y,60,rad(-90),rad(-90+360*q));g.clip();put(g,i,x-40,y-40);g.restore()});
    num(g,bat,b,136,229,14);num(g,stp,st,C,318,12);put(g,wk[wd],305,208);num(g,day,two(dt),330,225,20);
    place(g,hh,m/2);place(g,mh,m*6);place(g,sh,s*6);put(g,hub,221,221)});
  asset('thumbnail.png',comp(609.3,18,80,8456,.74,4,24));
  const ap=layer(g=>{g.fillStyle='#000';g.fillRect(0,0,W,W);put(g,aod);place(g,ah,304.6);place(g,am,55.8);put(g,ahub,221,221)});asset('aod_thumbnail.png',ap);
  asset('_check.png',layer(g=>{put(g,comp(609.3,18,80,8456,.74,4,24));put(g,comp(360,40,100,23456,1,3,30),466);put(g,ap,932)},1398,466));
  done()});
