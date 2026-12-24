// Halo: three activity rings of capsule ticks, time in the middle, a sweeping seconds comet.
ready.then(()=>{
  const N=72,tick=(g,r,x,y,col,a)=>{for(let i=0;i<N;i++){const d=(i+.5)*360/N;g.beginPath();g.moveTo(...pol(r-7,d,x,y));g.lineTo(...pol(r+7,d,x,y));g.lineCap='round';g.lineWidth=r*TAU/N*.6;g.strokeStyle=col(i/N);g.globalAlpha=a;g.stroke()}g.globalAlpha=1};
  const mix=(a,b)=>t=>'rgb('+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t))+')';
  const rings=[['ring_steps',213,'#ff8a3c','#ff3d71',.74],['ring_cal',185,'#c4f04a','#19d3a2',.58],['ring_ex',157,'#5fd0ff','#6a5cff',.86]];
  const bg=layer(g=>{g.fillStyle='#000';g.fillRect(0,0,W,W);rings.forEach(([,r,a])=>tick(g,r,C,C,()=>a,.17));
    disc(g,C,219,5,'#fff');disc(g,C,245,5,'#fff');text(g,'BPM',C+.75,334,`600 13px ${R}`,'#9a9aa2',{ls:1.5})});
  asset('background.png',bg);
  const art=rings.map(([n,r,a,b,p])=>{const s=2*(r+13),c=layer(g=>tick(g,r,s/2,s/2,mix(a,b),1),s,s);asset(n+'.png',c);return{c,p,s}});
  const plain=col=>(g,n,x,f)=>text(g,n,x,g.canvas.height*.84,f,col);
  const time=digits(54,84,`700 92px ${R}`,(g,n,x,f)=>text(g,n,x,75,f,'#fff'));
  const aod=digits(54,84,`400 92px ${R}`,(g,n,x,f)=>text(g,n,x,75,f,'#a8a8ae'));
  const day=digits(14,24,`700 21px ${R}`,(g,n,x,f)=>text(g,n,x,19,f,'#ff8a5c'));
  const bpm=digits(17,28,`700 27px ${R}`,(g,n,x,f)=>text(g,n,x,23,f,'#fff'));
  const wd=['SUN','MON','TUE','WED','THU','FRI','SAT'].map(s=>layer(g=>text(g,s,59,19,`700 21px ${R}`,'#ff8a5c',{align:'right',ls:1}),60,24));
  const dim=c=>{const o=layer(g=>{g.drawImage(c,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#8a5038';g.fillRect(0,0,c.width,c.height)},c.width,c.height);return o};
  frames('aodday',day.map(dim));frames('aodweekday',wd.map(dim));
  frames('time',time);frames('aodtime',aod);frames('day',day);frames('bpm',bpm);frames('weekday',wd);
  const hrt=layer(g=>heart(g,15,13,1.15,'#ff3d71'),30,26);asset('heart.png',hrt);
  // comet on r=136, cropped; pivot = (110,154)
  const full=comet('#ffffff',136,3,50),sec=document.createElement('canvas');sec.width=126;sec.height=156;sec.getContext('2d').drawImage(full,-(C-110),-(C-154));asset('seconds.png',sec);
  const aodbg=layer(g=>{g.fillStyle='#000';g.fillRect(0,0,W,W);disc(g,C,219,4,'#8a8a90');disc(g,C,245,4,'#8a8a90')});asset('aod_background.png',aodbg);
  const pv=(h,m,hr,ps,deg)=>layer(g=>{g.beginPath();g.arc(C,C,C,0,TAU);g.clip();put(g,bg);
    art.forEach((a,i)=>{const p=ps[i];if(!p)return;g.save();g.beginPath();g.moveTo(C,C);g.arc(C,C,240,rad(-90),rad(-90+360*p));g.closePath();g.clip();put(g,a.c,C-a.s/2,C-a.s/2);g.restore()});
    put(g,wd[4],178,147);[...'24'].forEach((n,i)=>put(g,day[n],246+14*i,147));
    [...h].forEach((n,i)=>put(g,time[n],115+54*i,189));[...m].forEach((n,i)=>put(g,time[n],243+54*i,189));
    const s=String(hr);put(g,hrt,194,290);[...s].forEach((n,i)=>put(g,bpm[n],227+17*i,289));
    g.save();g.translate(C,C);g.rotate(rad(deg));g.drawImage(sec,-110,-154);g.restore()});
  asset('preview.png',pv('10','09',72,[.74,.58,.86],108));asset('preview2.png',pv('20','50',128,[1,.3,0],265));
  asset('aod_preview.png',layer(g=>{put(g,aodbg);put(g,dim(wd[4]),178,147);[...'24'].forEach((n,i)=>put(g,dim(day[n]),246+14*i,147));[...'10'].forEach((n,i)=>put(g,aod[n],115+54*i,189));[...'09'].forEach((n,i)=>put(g,aod[n],243+54*i,189))}));
  asset('thumbnail.png',layer(g=>{g.drawImage(pv('10','09',72,[.74,.58,.86],108),0,0,270,270)},270,270));
  done();
});
