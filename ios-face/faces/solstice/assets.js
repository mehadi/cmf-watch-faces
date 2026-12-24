// Solstice: dawn/night sky, sun and moon on a circular track, hills, big time.
ready.then(()=>{
  // The watch cannot sweep an image along this arc, so sun and moon are 12 small layers each,
  // shown one at a time by a condition on daylight % / night %.
  const PX=C,PY=258,PR=164;
  const hillY=(x,y,a,f,ph)=>y+Math.sin(x*f+ph)*a+Math.sin(x*f*2.3+ph*2)*a*.35;
  const hill=(g,y,a,f,ph,fill)=>{g.beginPath();g.moveTo(0,W);for(let x=0;x<=W;x+=2)g.lineTo(x,hillY(x,y,a,f,ph));g.lineTo(W,W);g.closePath();g.fillStyle=fill;g.fill()};
  const dots=g=>{for(let i=0;i<=40;i++){const a=Math.PI*i/40;disc(g,PX-PR*Math.cos(a),PY-PR*Math.sin(a),1.7,'#ffffff80')}};

  const SH=290; // skies are cropped to the part above the land
  const day=layer(g=>{g.fillStyle=lin(g,0,0,0,275,[0,'#16245c'],[.4,'#4a57a8'],[.72,'#e58a8f'],[1,'#ffd3a1']);g.fillRect(0,0,W,SH);dots(g)},W,SH);
  const night=layer(g=>{g.fillStyle=lin(g,0,0,0,275,[0,'#03050f'],[.7,'#101a40'],[1,'#2b3568']);g.fillRect(0,0,W,SH);
    let s=9;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<90;i++){g.globalAlpha=.25+r()*.7;disc(g,r()*W,r()*235,.5+r()*1.1,'#fff')}g.globalAlpha=1;dots(g)},W,SH);

  const LY=236,LH=W-LY; // land keeps its alpha edge, so it hides the sun below the horizon
  const land=dark=>layer(g=>{g.translate(0,-LY);
    hill(g,252,9,.017,1,lin(g,0,240,0,320,[0,'#8d5a86'],[1,'#3a2a5c']));
    hill(g,276,10,.013,3.4,lin(g,0,262,0,350,[0,'#4a3569'],[1,'#1a1538']));
    hill(g,302,8,.016,5.2,lin(g,0,290,0,420,[0,'#1c1740'],[1,'#07061a']));
    if(dark){g.globalCompositeOperation='source-atop';g.fillStyle='#050720a8';g.fillRect(0,LY,W,LH);g.globalCompositeOperation='source-over'}
    disc(g,C,329,5.5,'#ffcf94');disc(g,C,356,5.5,'#ffcf94');
    disc(g,C-50+3,408,2,'#ffcf94');disc(g,C-50+3,415,2,'#ffcf94');
    disc(g,C+50+8,408,2,'#b9a7e6');disc(g,C+50+8,415,2,'#b9a7e6');
    text(g,'↑',C-83,418,`600 19px ${R}`,'#ffcf94');text(g,'↓',C+21,418,`600 19px ${R}`,'#b9a7e6');
  },W,LH);

  const orb=(half,paint)=>layer(g=>paint(g,half,half),half*2,half*2);
  const sun=orb(60,(g,x,y)=>{disc(g,x,y,60,radg(g,x,y,60,[0,'#fff3cf'],[.32,'#ffe2a0cc'],[.6,'#ffb86a55'],[1,'#ffb86a00']));disc(g,x,y,19,'#fffaf0')});
  const moon=orb(46,(g,x,y)=>{disc(g,x,y,46,radg(g,x,y,46,[0,'#dfe6ff99'],[.35,'#dfe6ff66'],[1,'#dfe6ff00']));disc(g,x,y,16,'#eef1ff')});
  const N=12,at=i=>{const a=Math.PI*(i+.5)/N;return[PX-PR*Math.cos(a),PY-PR*Math.sin(a)]};

  const set=(w,h,size,wt,col,base)=>digits(w,h,`${wt} ${size}px ${R}`,(g,n,x,f)=>text(g,n,x,base,f,col));
  const time=set(60,96,98,600,'#fff',83),aod=set(60,96,98,400,'#8f8a9c',83);
  const date=set(15,26,22,700,'#fff',21),temp=set(17,32,27,600,'#fff',26);
  const rise=set(11,24,19,600,'#ffcf94',19),down=set(11,24,19,600,'#b9a7e6',19);
  const DAYS=['SUN','MON','TUE','WED','THU','FRI','SAT'];
  const week=DAYS.map(d=>layer(g=>text(g,d,29,21,`700 22px ${R}`,'#fff',{ls:1}),58,26));
  const aodDate=set(15,26,22,600,'#77728a',21),aodWeek=DAYS.map(d=>layer(g=>text(g,d,29,21,`600 22px ${R}`,'#77728a',{ls:1}),58,26));
  const deg=layer(g=>arc(g,3.4,0,360,2,'#fff',5,5),10,10);
  const comet2=comet('#ffd9a3',224,4,60);
  const aodBg=layer(g=>{disc(g,C,329,5,'#8a6a45');disc(g,C,356,5,'#8a6a45');g.strokeStyle='#4a4560';g.lineWidth=2;g.beginPath();for(let x=70;x<=396;x+=2)g.lineTo(x,hillY(x,252,9,.017,1));g.stroke()});

  asset('sky_day.png',day);asset('sky_night.png',night);asset('land_day.png',land(false));asset('land_night.png',land(true));
  asset('sun.png',sun);asset('moon.png',moon);asset('degree.png',deg);asset('minus.png',layer(g=>{rr(g,0,0,11,4,2);g.fillStyle='#fff';g.fill()},11,4));asset('seconds.png',comet2);asset('aod_background.png',aodBg);
  frames('time',time);frames('date',date);frames('temp',temp);frames('rise',rise);frames('set',down);frames('weekday',week);
  frames('aod',aod);frames('aod_date',aodDate);frames('aod_weekday',aodWeek);

  // Positions below are the ones typed into the editor.
  const row=(g,s,v,x,y)=>[...v].forEach((n,i)=>put(g,s[n],x+i*s[0].width,y));
  const compose=(isDay,pct,h,m,sweep)=>layer(g=>{
    g.beginPath();g.arc(C,C,C,0,TAU);g.clip();
    put(g,isDay?day:night);
    const b=isDay?sun:moon;const[x,y]=at(Math.floor((pct*100-1)*N/99));put(g,b,Math.round(x)-b.width/2,Math.round(y)-b.width/2);
    put(g,land(!isDay),0,LY);
    put(g,week[4],184,175);row(g,date,'24',246,175);row(g,temp,'24',216,202);put(g,deg,251,204);
    row(g,time,h,105,288);row(g,time,m,241,288);
    row(g,rise,'06',161,399);row(g,rise,'36',189,399);row(g,down,'17',266,399);row(g,down,'14',294,399);
    spin(g,comet2,sweep)});
  asset('preview_day.png',compose(true,.33,'10','09',108));
  asset('preview_night.png',compose(false,.27,'20','50',216));
  asset('preview_aod.png',layer(g=>{g.fillStyle='#000';g.fillRect(0,0,W,W);put(g,aodBg);put(g,aodWeek[4],184,175);row(g,aodDate,'24',246,175);row(g,aod,'10',105,288);row(g,aod,'09',241,288)}));
  done();
});
