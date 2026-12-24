const FACE='prohor';
ready.then(()=>{const A=art(),order=[5,1,2,3,4,0];
  const cond=i=>i===5?[['hour (24h)','≥',20]]:[['hour (24h)','≥',PROHOR[i][0]],['hour (24h)','<',PROHOR[i+1][0]]]; // exactly one shows at a time; 'hour' alone would follow the watch's 12-hour setting and call 23:00 morning
  slotArt();
  for(const i of order)img('name'+i,layer(g=>text(g,PROHOR[i][1],C,62,`600 31px ${K}`,'#ffc832')),cond(i)),accent('name'+i);
  again('name5',{n:'name5b',cond:[['hour (24h)','<',4]]});
  STYLES.forEach((_,k)=>{const on=[[SLOT,'=',k]];num2('hour'+k,GLYPH.map((_,n)=>styled(k,n,DW,DH,Z,22,[[0,'#ffe04a'],[1,'#ff9f1c']])),{src:'hour (24h)',digits:2,x:X0,y:Y1,cond:on});accent('hour'+k);
    num2('min'+k,GLYPH.map((_,n)=>layer(g=>{g.fillStyle='#000';g.fillRect(0,0,DW,DH);put(g,styled(k,n,DW,DH,Z,22,'#f7f6f2'),0,0)},DW,DH)),{src:'minute',digits:2,x:X0,y:Y2,cond:on,solid:1})});
  num2('week',week(DAYS,82,30,22,21,'#f7f6f2',500),{src:'weekday',x:17,y:219});accent('week');num2('date',bnd(25,34,32,26,'#f7f6f2',600),{src:'day of month',digits:2,x:385,y:215});
  img('marks',layer(g=>{heart(g,C-101,405,.95,'#ff5a6e')}));accent('marks');
  img('word',layer(g=>text(g,'কদম',C-24,412,`500 21px ${K}`,'#c9c8c4',{align:'left'})));accent('word');
  num2('stat',bnd(19,30,26,21,'#f7f6f2'),{src:'heart rate',digits:3,zero:false,x:C-88,y:391});again('stat',{n:'steps',src:'steps',digits:5,x:C+26});
  hnd('sec',comet('#ffffff',225,4,38),'sec');accent('sec');
  num2('aod_hour',set(6,'#e0a83a'),{src:'hour (24h)',digits:2,x:X0,y:Y1,scr:'aod'});accent('aod_hour');num2('aod_min',A.thinM,{src:'minute',digits:2,x:X0,y:Y2,scr:'aod'});
  for(const i of order)img('aod_name'+i,layer(g=>text(g,PROHOR[i][1],C,62,`500 27px ${K}`,'#a9a8a4')),cond(i),'aod',[C-55,34,110,40]),accent('aod_name'+i);again('aod_name5',{n:'aod_name5b',cond:[['hour (24h)','<',4]]});
  const one=(n,s)=>asset(n+'.png',down(compose(...s),0,0,W,W));one('prohor_preview',['main',{h:10,m:9}]);
  [[5,27],[14,26],[16,53],[18,58],[2,40]].forEach(([h,m],i)=>one('check_prohor'+i,['main',{h,m,st:i%3,s:i*11,steps:i?12340:120,wd:i,bpm:i===4?128:64}]));sheet('check_prohor_sheet');one('check_prohor_aod',['aod',{h:17,m:36}]);finish()});
