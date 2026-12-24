const FACE='prohor';
ready.then(()=>{const A=art(),at=[[20,24],[6,12],[12,16],[16,18],[18,20],[4,6]],order=[5,1,2,3,4,0]; // night is always there, the other five cover it
  const cond=i=>i===5?[]:[['hour','≥',PROHOR[i][0]],['hour','<',PROHOR[i+1][0]]];
  // colour panel and the name of the part of the day in one picture
  for(const i of order){const P=PROHOR[i];img('panel'+i,layer(g=>{g.fillStyle='#000';g.fillRect(X0+1,34,2*DW-2,60);put(g,A.pan[i],X0,Y1);text(g,P[1],C,62,`600 31px ${K}`,P[3])}),cond(i),'main',[X0+1,34,2*DW-2,Y1+DH-1-34])}
  num2('hour',A.cut,{src:'hour (24h)',digits:2,x:X0,y:Y1,solid:1});num2('min',A.min,{src:'minute',digits:2,x:X0,y:Y2});
  num2('week',week(DAYS,82,30,22,21,'#f7f6f2',500),{src:'weekday',x:17,y:219});num2('date',bnd(25,34,32,26,'#f7f6f2',600),{src:'day of month',digits:2,x:385,y:215});
  img('marks',layer(g=>{heart(g,C-101,405,.95,'#ff5a6e');text(g,'কদম',C-24,412,`500 21px ${K}`,'#a9a8a4',{align:'left'})}));
  num2('stat',bnd(19,30,26,21,'#f7f6f2'),{src:'heart rate',digits:3,zero:false,x:C-88,y:391});again('stat',{n:'steps',src:'steps',digits:5,x:C+26});
  hnd('sec',comet('#ffffff',225,4,38),'sec');
  num2('aod_hour',set(6,'#e0a83a'),{src:'hour (24h)',digits:2,x:X0,y:Y1,scr:'aod'});num2('aod_min',A.thinM,{src:'minute',digits:2,x:X0,y:Y2,scr:'aod'});
  for(const i of order)img('aod_name'+i,layer(g=>{g.fillStyle='#000';g.fillRect(C-55,34,110,40);text(g,PROHOR[i][1],C,62,`500 27px ${K}`,'#a9a8a4')}),cond(i),'aod',[C-55,34,110,40]);
  const one=(n,s)=>asset(n+'.png',down(compose(...s),0,0,W,W));one('prohor_preview',['main',{h:10,m:9}]);
  [[5,27],[14,26],[16,53],[18,58],[2,40]].forEach(([h,m],i)=>one('check_prohor'+i,['main',{h,m,s:i*11,steps:i?12340:120,wd:i,bpm:i===4?128:64}]));one('check_prohor_aod',['aod',{h:17,m:36}]);finish()});
