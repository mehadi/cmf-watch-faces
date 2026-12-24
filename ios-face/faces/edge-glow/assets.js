// Edge Glow: layer bitmaps for the CMF Watch Pro 2. Positions used in the editor are listed in LAYOUT.
const LAYOUT={glow:[0,0],cards:[76,272],colon:[226,178],hour:[67,138],minute:[247,138],weekday:[162,98],day:[250,98]};
ready.then(()=>{
  const glow=layer(g=>{
    const q=g.createConicGradient(0,C,C);['#3a7bff','#a04bff','#ff4d9d','#ff8a3c','#ffd257','#58e6c9','#3a7bff'].forEach((c,i,a)=>q.addColorStop(i/(a.length-1),c));
    disc(g,C,C,C,q);g.globalCompositeOperation='destination-in';
    disc(g,C,C,C,radg(g,C,C,C,[0,'#0000'],[.76,'#0000'],[.86,'#0003'],[.93,'#0009'],[.965,'#000f'],[1,'#000f']));
  });
  const cards=layer(g=>{
    [0,108,216].forEach(x=>{rr(g,x+.6,.6,96.8,90.8,28);g.fillStyle=lin(g,0,0,0,92,[0,'#ffffff30'],[1,'#ffffff14']);g.fill();g.lineWidth=1.2;g.strokeStyle=lin(g,x,0,x+98,92,[0,'#ffffff99'],[.4,'#ffffff1a'],[1,'#ffffff55']);g.stroke()});
    const lab=(s,x)=>text(g,s,x+.5,79,`600 12.5px ${R}`,'#c9c9d1',{ls:1});
    heart(g,49,25,1.05,'#ff4d7d');lab('BPM',49);
    [[152,30],[163,21]].forEach(([x,y])=>{g.save();g.translate(x,y);g.rotate(rad(18));g.beginPath();g.ellipse(0,0,4,7.5,0,0,TAU);g.fillStyle='#ffb14a';g.fill();g.restore()});
    lab('STEPS',157);bolt(g,265,25,1.05,'#5fe08a');lab('POWER',265);
  },314,92);
  const colonOf=c=>layer(g=>{disc(g,7,8,6.5,c);disc(g,7,41,6.5,c)},14,49);
  const colon=colonOf('#fff');
  const time=digits(76,130,`600 132px ${T}`,(g,n,x,f)=>text(g,n,x,112,f,lin(g,0,16,0,112,[0,'#fff'],[1,'#cfd3e6'])));
  const small=digits(16,30,`700 27px ${R}`,(g,n,x,f)=>text(g,n,x,25,f,'#fff'));
  const dayD=(c)=>digits(16,30,`600 25px ${T}`,(g,n,x,f)=>text(g,n,x,24,f,c));
  // Right-aligned so the gap to the day number is the same for every weekday.
  const week=(c)=>['SUN','MON','TUE','WED','THU','FRI','SAT'].map(s=>layer(g=>text(g,s,79,24,`600 24px ${T}`,c,{align:'right',ls:1}),80,30));
  const aTime=digits(76,130,`300 128px ${T}`,(g,n,x,f)=>text(g,n,x,112,f,'#a9adbd'));
  const day=dayD('#ffffffd9'),wd=week('#ffffffd9');
  asset('glow.png',glow);asset('cards.png',cards);asset('colon.png',colon);
  frames('time',time);frames('small',small);frames('day',day);frames('weekday',wd);
  asset('aod_colon.png',colonOf('#a9adbd'));frames('aod_time',aTime);const aDay=dayD('#7f8391'),aWd=week('#7f8391');frames('aod_day',aDay);frames('aod_weekday',aWd);
  const seq=(g,set,s,x,y)=>[...s].forEach((n,i)=>put(g,set[n],x+i*set[0].width,y));
  const comp=(w,h,m,bpm,st,bat,rot)=>layer(g=>{g.beginPath();g.arc(C,C,C,0,TAU);g.clip();g.fillStyle='#000';g.fillRect(0,0,W,W);
    spin(g,glow,rot);put(g,cards,...LAYOUT.cards);put(g,colon,...LAYOUT.colon);seq(g,time,h,...LAYOUT.hour);seq(g,time,m,...LAYOUT.minute);
    put(g,wd[w],...LAYOUT.weekday);seq(g,day,'24',...LAYOUT.day);
    [[bpm,125],[st,C],[bat,341]].forEach(([s,x])=>seq(g,small,s,x-s.length*8,307))});
  asset('preview.png',comp(4,'10','09','72','8456','80',48));
  // The editor's preview slot is 270x270.
  const thumb=c=>layer(g=>{g.fillStyle='#000';g.fillRect(0,0,270,270);g.imageSmoothingQuality='high';g.drawImage(c,0,0,270,270)},270,270);
  asset('thumbnail.png',thumb(comp(4,'10','09','72','8456','80',48)));
  asset('aod_thumbnail.png',thumb(layer(g=>{put(g,colonOf('#a9adbd'),...LAYOUT.colon);seq(g,aTime,'10',...LAYOUT.hour);seq(g,aTime,'09',...LAYOUT.minute);put(g,aWd[4],...LAYOUT.weekday);seq(g,aDay,'24',...LAYOUT.day)})));
  asset('extreme.png',comp(3,'20','50','188','24680','100',200));
  done();
});
