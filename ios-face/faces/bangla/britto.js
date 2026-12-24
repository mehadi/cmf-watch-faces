const FACE='britto';
ready.then(()=>{const A=art(),day=[['hour (24h)','≥',6],['hour (24h)','<',18]],full=[0,0,W,W];
  // The bottom picture is plain colour and takes the accent. An even shade and the hour numerals lie over it, so they suit any colour; night is deeper.
  const base=down(layer(g=>{g.fillStyle='#ff4a2c';g.fillRect(0,0,W,W)}),...full);asset('britto_base.png',base); // goes into the editor's own background layer
  const shade=(all,dim)=>layer(g=>{g.fillStyle=`rgba(0,0,0,${all})`;g.fillRect(0,0,W,W);
    const n=layer(k=>{for(let h=1;h<=12;h++){const[x,y]=pol(RING,h*30);numeral(k,h,x,y,h>9?.235:.28,h>9?26:23,dim[0])}});g.globalAlpha=dim[1];put(g,n)});
  img('day',shade(.1,['#000',.46]),day,'main',full);img('night',shade(.6,['#fff',.36]),[['hour (24h)','≥',18]],'main',full);again('night',{n:'night_b',cond:[['hour (24h)','<',6]]});
  for(let h=0;h<24;h++){const i=(h+11)%12,[x,y]=pol(RING,(i+1)*30);if(h<12)img('lit'+h,layer(g=>{const X=Math.round(x),Y=Math.round(y),n=i+1;disc(g,X,Y,LIT-.5,'#fff3e0');numeral(g,n,X,Y,n>9?.245:.34,n>9?29:25,'#1d1412')}),[['hour (24h)','=',h]]);else again('lit'+(h-12),{n:'lit'+h,cond:[['hour (24h)','=',h]]})}
  // a thin dark edge keeps the cream text readable on yellow and white
  const edge=(c,r)=>layer(g=>{const w=c.width/S,h=c.height/S,o=tint(c,'#000');const e=layer(k=>{for(let a=0;a<360;a+=15)k.drawImage(o,r*Math.cos(rad(a)),r*Math.sin(rad(a)),w,h)},w,h);g.globalAlpha=.42;g.drawImage(e,0,0,w,h);g.globalAlpha=1;g.drawImage(c,0,0,w,h)},c.width/S,c.height/S),edges=(l,r)=>l.map(c=>edge(c,r));
  const cell=s=>s.map(c=>layer(g=>put(g,c,(STEP-DW)/2,0),STEP,DH));
  slotArt();STYLES.forEach((_,k)=>num2('min'+k,edges(GLYPH.map((_,n)=>styled(k,n,STEP,DH,k?.94:Z,24,'#fff6e8')),k===2?1.4:2),{src:'minute',digits:2,x:C-STEP,y:Y0,cond:[[SLOT,'=',k]]}));
  num2('week',edges(week(DAYS,130,38,20,28,'#fff6e8',600),1.3),{src:'weekday',x:C-65,y:92});num2('date',edges(bnd(19,30,25,21,'#fff6e8',600),1.3),{src:'day of month',digits:2,x:C-19,y:127});
  img('word',edge(layer(g=>text(g,'কদম',C-66,340,`500 22px ${K}`,'#fff6e8',{align:'left'})),1.3));num2('steps',edges(bnd(19,30,25,21,'#fff6e8',600),1.3),{src:'steps',digits:5,zero:false,x:C-15,y:318});
  hnd('sec',A.sec,'sec');
  img('aod_dots',layer(g=>{for(let h=1;h<=12;h++){const[x,y]=pol(228,h*30);disc(g,x,y,2.2,'#6b625a')}}),[],'aod');for(let h=0;h<24;h++){const i=(h+11)%12,[x,y]=pol(RING,(i+1)*30);if(h<12)img('aod_h'+h,layer(g=>put(g,A.aodH[i],Math.round(x)-LIT,Math.round(y)-LIT)),[['hour (24h)','=',h]],'aod'),accent('aod_h'+h);else again('aod_h'+(h-12),{n:'aod_h'+h,cond:[['hour (24h)','=',h]]})}
  num2('aod_min',cell(A.thin),{src:'minute',digits:2,x:C-STEP,y:Y0,scr:'aod'});
  const one=(n,...s)=>asset(n+'.png',down(compose(...s),0,0,W,W));one('britto_preview','main',{h:10,m:9},base);
  [[15,47],[20,26],[0,38],[12,56],[6,11]].forEach(([h,m],i)=>one('check_britto'+i,'main',{h,m,st:i%3,s:i*11,steps:i?12340:120,wd:i},base));sheet('check_britto_sheet',base);one('check_britto_aod','aod',{h:23,m:36});finish()});
