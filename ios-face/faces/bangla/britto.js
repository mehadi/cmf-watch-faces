const FACE='britto';
ready.then(()=>{const A=art(),day=[['hour','≥',6],['hour','<',18]],full=[0,0,W,W];
  const base=down(A.th.night.bg,...full);asset('britto_base.png',base); // goes into the editor's own background layer
  img('bg_day',A.th.day.bg,day,'main',full);
  for(let h=0;h<24;h++){const i=(h+11)%12,[x,y]=pol(RING,(i+1)*30),k=h<6||h>=18?'night':'day';img('lit'+h,layer(g=>put(g,A.th[k].lit[i],Math.round(x)-LIT,Math.round(y)-LIT)),[['hour','=',h]])}
  const cell=s=>s.map(c=>layer(g=>put(g,c,(STEP-DW)/2,0),STEP,DH));
  num2('min',cell(minutes(24,'#fff6e8')),{src:'minute',digits:2,x:C-STEP,y:Y0});
  num2('week',week(DAYS,130,38,20,28,'#fff6e8',600),{src:'weekday',x:C-65,y:92});num2('date',bnd(19,30,25,21,'#fff6e8',600),{src:'day of month',digits:2,x:C-19,y:127});
  img('word',layer(g=>text(g,'কদম',C-66,340,`500 22px ${K}`,'#ffe0c4',{align:'left'})));num2('steps',bnd(19,30,25,21,'#fff6e8',600),{src:'steps',digits:5,zero:false,x:C-15,y:318});
  hnd('sec',A.sec,'sec');
  img('aod_dots',A.aodDots,[],'aod');for(let h=0;h<24;h++){const i=(h+11)%12,[x,y]=pol(RING,(i+1)*30);if(h<12)img('aod_h'+h,layer(g=>{disc(g,x,y,8,'#000');put(g,A.aodH[i],Math.round(x)-LIT,Math.round(y)-LIT)}),[['hour','=',h]],'aod');else again('aod_h'+(h-12),{n:'aod_h'+h,cond:[['hour','=',h]]})}
  num2('aod_min',cell(A.thin),{src:'minute',digits:2,x:C-STEP,y:Y0,scr:'aod'});
  const one=(n,...s)=>asset(n+'.png',down(compose(...s),0,0,W,W));one('britto_preview','main',{h:10,m:9},base);
  [[15,47],[20,26],[0,38],[12,56],[6,11]].forEach(([h,m],i)=>one('check_britto'+i,'main',{h,m,s:i*11,steps:i?12340:120,wd:i},base));one('check_britto_aod','aod',{h:23,m:36});finish()});
