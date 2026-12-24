ready.then(()=>{
  // One rotating full-screen bitmap: colour orb + (radially symmetric) shade + seconds comet.
  const orb=layer(g=>{
    g.fillStyle='#000';g.fillRect(0,0,W,W);
    g.save();g.beginPath();g.arc(C,C,C,0,TAU);g.clip();
    g.fillStyle='#16062e';g.fillRect(0,0,W,W);
    [[150,120,210,'#ff4d6d'],[345,170,200,'#ff9a3d'],[320,350,220,'#5b3bff'],[110,330,200,'#d12cff'],[235,235,120,'#ff6fae']].forEach(([x,y,r,c])=>{g.globalAlpha=.86;g.fillStyle=radg(g,x,y,r,[0,c],[1,c+'00']);g.fillRect(0,0,W,W)});
    g.globalAlpha=1;g.fillStyle=radg(g,C,C,C,[0,'#0000'],[.62,'#0000'],[.86,'#000b'],[1,'#000']);g.fillRect(0,0,W,W);g.restore();
    // seconds comet (own copy: kit's tail start leaves a seam speck)
    const q=g.createConicGradient(rad(-90-72),C,C);for(let i=0;i<=20;i++)q.addColorStop(i/20*72/360,'#ffd9ec'+Math.round(255*(i/20)**2.2).toString(16).padStart(2,'0'));
    arc(g,223,-68,0,4,q);const[x,y]=pol(223,0);disc(g,x,y,14,radg(g,x,y,14,[0,'#ffd9ec'],[1,'#ffd9ec00']));disc(g,x,y,4,'#fff');
  });
  const CW=116,CH=164,BASE=148,F=`750 190px ${R}`;
  const glass=digits(CW,CH,F,(g,n,x,f)=>{
    const y=BASE;g.font=f;g.textAlign='center';
    g.save();g.shadowColor='#1a003866';g.shadowBlur=12;g.shadowOffsetY=4;g.fillStyle='#fff';g.fillText(n,x,y);g.restore();
    g.globalCompositeOperation='destination-out';g.fillText(n,x,y);
    g.globalCompositeOperation='source-over';
    g.fillStyle=lin(g,0,BASE-138,0,BASE,[0,'#fffffff2'],[.45,'#ffffffb0'],[1,'#ffffffd8']);g.fillText(n,x,y);
    put(g,layer(k=>{k.font=f;k.textAlign='center';k.fillStyle='#fff';k.fillText(n,x,y);k.globalCompositeOperation='destination-out';k.filter='blur(3px)';k.fillText(n,x,y);k.fillText(n,x,y)},CW,CH));
  });
  const days=['SUN','MON','TUE','WED','THU','FRI','SAT'].map(d=>layer(g=>text(g,d,60,21,`700 22px ${R}`,'#fff',{ls:1.5,align:'right'}),62,28));
  const date=digits(15,28,`700 22px ${R}`,(g,n,x,f)=>text(g,n,x,21,f,'#fff'));
  const step=digits(15,28,`650 22px ${R}`,(g,n,x,f)=>text(g,n,x,21,f,'#fff'));
  const label=layer(g=>text(g,'STEPS',40,13,`650 13px ${R}`,'#ffffffcc',{ls:1.5}),80,18);
  const aod=digits(CW,CH,`400 190px ${R}`,(g,n,x,f)=>text(g,n,x,BASE,f,'#8d8396'));
  const aodDays=['SUN','MON','TUE','WED','THU','FRI','SAT'].map(d=>layer(g=>text(g,d,60,21,`600 22px ${R}`,'#776c80',{ls:1.5,align:'right'}),62,28));
  const aodDate=digits(15,28,`600 22px ${R}`,(g,n,x,f)=>text(g,n,x,21,f,'#776c80'));
  // placement, mirrored in the editor
  const P={hx:C-CW,h:60,m:212,dx:180,d:27,nx:248,sx:C-37.5|0,s:384,lx:C-40,l:413};
  const compose=(h,m,s,steps,wd)=>layer(g=>{g.beginPath();g.arc(C,C,C,0,TAU);g.clip();spin(g,orb,s*6);
    [...h].forEach((n,i)=>put(g,glass[n],P.hx+i*CW,P.h));[...m].forEach((n,i)=>put(g,glass[n],P.hx+i*CW,P.m));
    put(g,days[wd],P.dx,P.d);[...'24'].forEach((n,i)=>put(g,date[n],P.nx+i*15,P.d));
    [...steps].forEach((n,i)=>put(g,step[n],P.sx+i*15,P.s));put(g,label,P.lx,P.l)});
  asset('orb.png',orb);frames('time',glass);frames('weekday',days);frames('date',date);frames('steps',step);asset('label.png',label);
  frames('aod_time',aod);frames('aod_weekday',aodDays);frames('aod_date',aodDate);
  const pv=compose('10','09',18,'08456',4);asset('thumbnail.png',pv);
  asset('aod_thumbnail.png',layer(g=>{g.fillStyle='#000';g.fillRect(0,0,W,W);[...'10'].forEach((n,i)=>put(g,aod[n],P.hx+i*CW,P.h));[...'09'].forEach((n,i)=>put(g,aod[n],P.hx+i*CW,P.m));put(g,aodDays[4],P.dx,P.d);[...'24'].forEach((n,i)=>put(g,aodDate[n],P.nx+i*15,P.d))}));
  asset('_check.png',layer(g=>{put(g,pv);put(g,compose('20','50',36,'12345',3),466);
    g.fillRect(932,0,466,466);[...'10'].forEach((n,i)=>put(g,aod[n],932+P.hx+i*CW,P.h));[...'09'].forEach((n,i)=>put(g,aod[n],932+P.hx+i*CW,P.m));put(g,aodDays[4],932+P.dx,P.d);[...'24'].forEach((n,i)=>put(g,aodDate[n],932+P.nx+i*15,P.d));
    [...'34678'].forEach((n,i)=>put(g,glass[n],i*CW,480))},1398,650));
  done();
});
