// Velocity (Neon). Bottom to top on the watch: rotating disc, slotted plate, gold and neon blade rings, wake light, seconds light, text.
ready.then(()=>{
const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
const ramp=(s,t)=>{t=Math.min(.9999,Math.max(0,t))*(s.length-1);const i=Math.floor(t);return mix(s[i],s[i+1],t-i)};
const css=(c,a=1)=>`rgb(${c.join(' ')} / ${a})`;
const NEON=[[0,240,255],[45,130,255],[128,82,255],[255,60,190],[255,92,70]],GOLD=[[255,196,84],[255,210,110],[255,224,146],[255,238,190],[255,250,232]];
const GLOW=[52,88,255],INK='#a9bcf5',WAVE=[150,215,255],N=180,A0=-135,RO=227,len=t=>11+45*t**1.35;
const wave=d=>{const a=rad(d);return .5+.17*Math.sin(5*a+.4)+.13*Math.sin(11*a+2)+.1*Math.sin(19*a+1)+.07*Math.sin(37*a)+.05*Math.sin(61*a+.7)};
// disc: dim blade light and the wave; one turn a minute
const disc_=layer(g=>{
  g.fillStyle='#1c274c';g.beginPath();g.arc(C,C,231,0,TAU);g.arc(C,C,160,0,TAU,true);g.fill('evenodd');
  const edge=()=>{for(let d=0;d<=360;d+=.5){const p=pol(RO-8-46*wave(d),d);d?g.lineTo(...p):g.moveTo(...p)}g.closePath()};
  g.beginPath();edge();g.arc(C,C,231,0,TAU,true);const q=g.createRadialGradient(C,C,172,C,C,229);q.addColorStop(0,css(WAVE,.62));q.addColorStop(.55,css(WAVE,.2));q.addColorStop(1,css(WAVE,.02));g.fillStyle=q;g.fill('evenodd');
  g.save();g.filter='blur(5px)';g.beginPath();edge();g.strokeStyle=css(WAVE,.8);g.lineWidth=5;g.stroke();g.restore();
  g.beginPath();edge();g.strokeStyle='#fff';g.lineWidth=2.8;g.lineJoin='round';g.stroke();
});
asset('disc.png',disc_);
// seconds: a light that runs along the rim, cropped to 128x128 with the screen centre at 104,229
const comet_=layer(g=>{g.translate(-129,-4);const l=g.createConicGradient(rad(-90-28),C,C);for(let i=0;i<=20;i++)l.addColorStop(i/20*28/360,css(mix(WAVE,[255,255,255],i/20),(i/20)**2));l.addColorStop(28.6/360,css(WAVE,0));arc(g,223,-28,0,6,l);const h=pol(223,0);disc(g,...h,20,radg(g,...h,20,[0,'#fff'],[.22,'#ffffffe6'],[.45,css(WAVE,.42)],[1,css(WAVE,0)]));disc(g,...h,4.5,'#fff')},128,64);
asset('comet.png',comet_);
asset('streak.png',layer(g=>disc(g,40,40,40,radg(g,40,40,40,[0,'#fff'],[.16,'#fff'],[.4,css(WAVE,.6)],[1,css(WAVE,0)])),80,80));
// plate
const blade=(g,i,extra=0)=>{const t=i/N,a=A0+270*t;g.beginPath();g.moveTo(...pol(RO,a));g.lineTo(...pol(RO-len(t)-extra,a));g.stroke()};
const plate=layer(g=>{
  g.fillStyle='#020308';g.fillRect(0,0,W,W);
  g.fillStyle=radg(g,C,C,233,[0,css(GLOW,.22)],[.45,css(GLOW,.11)],[.8,css(GLOW,.02)],[1,'#0000']);g.fillRect(0,0,W,W);
  const lip=(o,c,w)=>{g.beginPath();for(let i=0;i<=N;i++){const p=pol(RO-len(i/N)-o,A0+270*i/N);i?g.lineTo(...p):g.moveTo(...p)}g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.stroke()};
  lip(6,'#ffffff16',1.3);
  g.globalCompositeOperation='destination-out';g.lineCap='round';g.strokeStyle='#000';
  for(let i=0;i<=N;i++){g.lineWidth=i%36?2.8:3.8;blade(g,i,i%36?0:4)}
  const f=g.createConicGradient(rad(50),C,C),s=80/360;f.addColorStop(0,'#0000');f.addColorStop(s*.2,'#000');f.addColorStop(s*.8,'#000');f.addColorStop(s,'#0000');arc(g,199,140,220,56,f);
  g.globalCompositeOperation='source-over';
  const f2=g.createConicGradient(rad(50),C,C);f2.addColorStop(0,css(WAVE,0));f2.addColorStop(s/2,css(WAVE,.22));f2.addColorStop(s,css(WAVE,0));for(const r of[174,191,208,225])arc(g,r,140,220,1,f2);
  [0,.2,.4,.6,.8,1].forEach(t=>{const[x,y]=pol(RO-len(t)-22,A0+270*t);text(g,Math.round(t*100),x,y+5,`650 15px ${T}`,'#8f9ab8')});
  heart(g,121,289,.95,'#ff5478');bolt(g,307,289,.95,'#4dedb0');
});
asset('plate.png',plate);
// numerals already passed light up
const lit=[];[0,.2,.4,.6,.8,1].forEach(t=>{const[x,y]=pol(RO-len(t)-22,A0+270*t);const X=Math.round(x)-15,Y=Math.round(y)-10,l=layer(g=>{text(g,Math.round(t*100),x-X,y+5-Y,`650 15px ${T}`,'#fff')},30,20);asset(`lit${t*100}.png`,l);lit.push([l,X,Y,t*100])});
// blade ring: colour and glow in one bitmap, thinner at the rim so the seconds light passes through
const ringOf=(stops,glow)=>layer(g=>{
  const paint=(q,w,al)=>{q.lineCap='round';for(let i=0;i<=N;i++){const t=i/N;q.strokeStyle=css(ramp(stops,t),al?Math.min(1,i/14)*al:1);q.lineWidth=w||(i%36?2.8:3.8);blade(q,i,!w&&!(i%36)?4:0)}};
  g.save();g.filter='blur(9px)';put(g,layer(q=>paint(q,5,glow)));g.restore();
  put(g,layer(q=>{paint(q,0,0);q.globalCompositeOperation='destination-in';const m=q.createRadialGradient(C,C,205,C,C,228);m.addColorStop(0,'#000000ff');m.addColorStop(.5,'#000000fa');m.addColorStop(1,'#000000eb');q.fillStyle=m;q.fillRect(0,0,W,W)}))});
const ring=ringOf(NEON,.45),gold=ringOf(GOLD,.22);asset('ring.png',ring);asset('ring_gold.png',gold);
// digits
const set=(n,w,h,font,col,y)=>{const l=digits(w,h,font,(g,d,x,f)=>text(g,d,x,y,f,col));frames(n,l);return l};
const HH=set('hour',66,90,`700 112px ${T}`,'#ffffff',84),MM=set('minute',66,90,`300 112px ${T}`,INK,84);
const ST=set('steps',21,28,`700 34px ${T}`,'#ffffff',26),SM=set('small',13,18,`700 21px ${T}`,'#ffffff',16),DY=set('day',12,16,`600 18px ${T}`,INK,14);
const DAYS=['SUN','MON','TUE','WED','THU','FRI','SAT'];const wk=(c,f)=>DAYS.map(d=>layer(g=>text(g,d,46,14,f,c,{align:'right',ls:2}),46,18));
const WK=wk(INK,`600 18px ${T}`);frames('weekday',WK);
const tag=s=>layer(g=>text(g,s,31,12,`650 13px ${T}`,INK,{ls:2}),60,16),LS=tag('STEPS'),LG=tag('GOAL');asset('steps_label.png',LS);asset('goal_label.png',LG);
// always-on
const aodBg=layer(g=>{g.fillStyle='#000';g.fillRect(0,0,W,W);g.lineCap='round';for(let i=0;i<=N;i+=3){g.strokeStyle='#23272f';g.lineWidth=1.6;g.beginPath();g.moveTo(...pol(RO-6,A0+1.5*i));g.lineTo(...pol(RO-10,A0+1.5*i));g.stroke()}});
const aodRing=layer(g=>{g.lineCap='round';for(let i=0;i<=N;i+=3){const t=i/N;g.strokeStyle=css(mix([0,0,0],ramp(NEON,t),.68));g.lineWidth=1.8;g.beginPath();g.moveTo(...pol(RO-6,A0+270*t));g.lineTo(...pol(RO-len(t),A0+270*t));g.stroke()}});
asset('aod_background.png',aodBg);asset('aod_ring.png',aodRing);
const AH=set('aod_hour',66,90,`500 112px ${T}`,'#a4a9b5',84),AM=set('aod_minute',66,90,`300 112px ${T}`,'#868c9a',84),AD=set('aod_day',12,16,`600 18px ${T}`,'#666c78',14),AW=wk('#666c78',`600 18px ${T}`);frames('aod_weekday',AW);
// previews at 10:09, 74 %
const wedge=(g,l,p)=>{g.save();g.beginPath();g.moveTo(C,C);g.arc(C,C,240,rad(A0-90),rad(A0+270*p-90));g.closePath();g.clip();put(g,l);g.restore()};
const row=(g,s,str,x,y)=>[...str].forEach((n,i)=>put(g,s[n],x+i*s[0].width/S,y));
const thumb=c=>layer(g=>{g.imageSmoothingQuality='high';g.fillStyle='#000';g.fillRect(0,0,270,270);g.drawImage(c,0,0,270,270)},270,270);
const main=layer(g=>{spin(g,disc_,216);put(g,plate);wedge(g,gold,.74);wedge(g,ring,.71);lit.forEach(([l,x,y,v])=>v<=74&&put(g,l,x,y));g.save();g.translate(C,C);g.rotate(rad(216));g.drawImage(comet_,-104,-229);g.restore();
  put(g,WK[4],181,122);row(g,DY,'08',237,122);row(g,HH,'10',94,164);row(g,MM,'09',243,164);row(g,ST,'7400',191,274);put(g,LS,203,307);row(g,SM,'72',132,281);row(g,SM,'80',317,281)});
const aod=layer(g=>{put(g,aodBg);wedge(g,aodRing,.74);put(g,AW[4],181,128);row(g,AD,'08',237,128);row(g,AH,'10',94,172);row(g,AM,'09',243,172)});
asset('_main.png',main);asset('_aod.png',aod);asset('thumbnail.png',thumb(main));asset('aod_thumbnail.png',thumb(aod));
done()});
