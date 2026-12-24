// Cuts the three faces into watch layers. Runs at S=2 and is scaled down to 1x here. LAY records each layer for the editor.
const LAY={},want=location.hash.slice(1);let cur;
const down=(c,x,y,w,h)=>{const o=document.createElement('canvas');o.width=w;o.height=h;const g=o.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,x*S,y*S,w*S,h*S,0,0,w,h);return o};
const box=(c,y0=0,y1=W)=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,n=c.width;let a=n,b=0,t=n,l=0;for(let y=y0*S;y<y1*S;y++)for(let x=0;x<n;x++)if(d[(y*n+x)*4+3]>5){a=Math.min(a,x);b=Math.max(b,x);t=Math.min(t,y);l=Math.max(l,y)}
  const x=Math.floor(a/S),y=Math.floor(t/S);return[x,y,Math.min(W,Math.ceil((b+1)/S))-x,Math.min(W,Math.ceil((l+1)/S))-y]};
const add=o=>LAY[cur].push(o);
const img=(n,c,cond=[],scr='main',b)=>{b=b||box(c);asset(cur+'_'+n+'.png',down(c,...b));add({t:'image',n,x:b[0],y:b[1],w:b[2],h:b[3],cond,scr})};
const hnd=(n,c,src,cond=[],scr='main',px=C,py=C)=>{const b=box(c);asset(cur+'_'+n+'.png',down(c,...b));add({t:'hand',n,x:b[0]-C+px,y:b[1]-C+py,w:b[2],h:b[3],px:C-b[0],py:C-b[1],src,cond,scr})};
const num2=(n,list,o)=>{const w=list[0].width/S,h=list[0].height/S;list.forEach((c,i)=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let hit=0;for(let y=0;y<c.height;y++)hit=Math.max(hit,d[(y*c.width)*4+3],d[(y*c.width+c.width-1)*4+3]);if(hit>90)WARN.push(cur+'_'+n+' '+i+' clipped '+hit)});frames(cur+'_'+n,list.map(c=>down(c,0,0,w,h)));add({t:'num',n,w,h,digits:1,zero:true,cond:[],scr:'main',...o})};
const again=(n,o)=>{const a=LAY[cur].find(l=>l.n===n);add({...a,...o,file:n,n:o.n})};
const WARN=[];
const ds=(w,h,f,base,col)=>digits(w,h,f,(g,n,x,F)=>text(g,n,x,base,F,col));
const wk=(w,h,f,base,col,ls)=>[...DAYS,'SUN','',''].map(d=>layer(g=>text(g,d,w-1+ls,base,f,col,{align:'right',ls}),w,h));
ready.then(()=>{
  { cur='orbit';LAY[cur]=[];const A=orbitArt();
    // Kept light for the watch: sky, planet, shade and labels are baked together, so the satellite is the only thing that moves.
    const CUT=150,low=[0,CUT,W,W-CUT],ST={night:[A.night,A.airN,216,null],am:[A.day,A.airD,216,-34],pm:[A.day,A.airD,70,34]};
    const ball=k=>layer(g=>{const[p,,r,sh]=ST[k];spin(g,p,r,C,PY);if(sh!=null){g.globalCompositeOperation='source-atop';spin(g,A.term,sh,C,PY)}});
    const scene=k=>layer(g=>{put(g,A.space);put(g,layer(q=>{put(q,ST[k][1]);q.globalCompositeOperation='destination-in';q.fillStyle=lin(q,0,CUT,0,CUT+36,[0,'#0000'],[1,'#000']);q.fillRect(0,0,W,W)}));put(g,ball(k));put(g,A.dim);
      label(g,'STEPS',381,12.5,'#e3edff',{x:139,ls:1.6,align:'left'});label(g,'BPM',381,12.5,'#e3edff',{x:279,ls:1.6,align:'left'})});
    const am=[['hour','≥',6],['hour','<',12]],pm=[['hour','≥',12],['hour','<',18]],B={},P={};for(const k in ST){B[k]=scene(k);P[k]=ball(k)}
    asset('orbit_base.png',down(B.night,0,0,W,W)); // goes into the editor's own background layer
    img('low_am',B.am,am,'main',low);img('low_pm',B.pm,pm,'main',low);
    hnd('sat',A.sat,'sec');
    const D=digits(74,96,`800 120px ${T}`,(g,n,x,f)=>text(g,n,x,91,f,lin(g,0,4,0,94,[0,'#ffffff'],[1,'#a9c8ff'])));
    num2('time',D,{src:'hour (24h)',digits:2,x:79,y:119});again('time',{n:'time_m',src:'minute',x:239});
    // small caps of the planet that sit in front of the numerals
    const cap=[C-72,204,144,14];img('cap_night',P.night,[],'main',cap);img('cap_am',P.am,am,'main',cap);img('cap_pm',P.pm,pm,'main',cap);
    const d=ds(21,32,`800 31px ${T}`,27,'#fff');num2('stat',d,{src:'steps',digits:5,zero:false,x:136,y:335});again('stat',{n:'bpm',src:'heart rate',digits:3,x:276});
    const wd=wk(58,24,`500 19px ${T}`,18,'#fff',2.5),dd=ds(14,24,`500 19px ${T}`,18,'#fff');num2('week',wd,{src:'weekday',x:176,y:70});num2('date',dd,{src:'day of month',digits:2,x:242,y:70});
    // the finished face, put together from the same layers
    const view=(k,t,sec)=>layer(g=>{put(g,B[k]);spin(g,A.sat,sec*6);[...t].forEach((n,i)=>put(g,D[n],[79,153,239,313][i],119));g.save();g.beginPath();g.rect(...cap);g.clip();put(g,P[k]);g.restore();
      [...'8450'].forEach((n,i)=>put(g,d[n],136+i*21,335));[...'72'].forEach((n,i)=>put(g,d[n],276+i*21,335));put(g,wd[4],176,70);put(g,dd[2],242,70);put(g,dd[4],256,70)});
    img('aod_rim',layer(g=>{disc(g,C,PY,PR,'#000');put(g,A.aodRim)}),[],'aod');
    LAY[cur].pop();num2('aod_time',digits(74,96,`800 120px ${T}`,(g,n,x,f)=>text(g,n,x,91,f,lin(g,0,4,0,94,[0,'#8d9ab8'],[1,'#5c6888']))),{src:'hour (24h)',digits:2,x:79,y:119,scr:'aod'});again('aod_time',{n:'aod_time_m',src:'minute',x:239});
    { const b=box(layer(g=>{disc(g,C,PY,PR,'#000');put(g,A.aodRim)}));add({t:'image',n:'aod_rim',x:b[0],y:b[1],w:b[2],h:b[3],cond:[],scr:'aod'}) }
    num2('aod_week',wk(58,24,`500 19px ${T}`,18,'#8d9ab8',2.5),{src:'weekday',x:176,y:70,scr:'aod'});num2('aod_date',ds(14,24,`500 19px ${T}`,18,'#8d9ab8'),{src:'day of month',digits:2,x:242,y:70,scr:'aod'});
    asset('orbit_preview.png',down(view('am','1009',36),0,0,W,W));asset('orbit_pm.png',down(view('pm','1620',12),0,0,W,W));asset('orbit_night.png',down(view('night','2140',50),0,0,W,W)) }
  { cur='momo';LAY[cur]=[];const A=momoArt(),full=[0,0,W,W],day=[['hour','≥',6],['hour','<',17]],eve=[['hour','≥',17],['hour','<',21]];
    const bg=k=>layer(g=>{put(g,A.fur[k]);put(g,A.eyes)});
    img('bg_night',bg('night'),[],'main',full);img('bg_day',bg('day'),day,'main',full);img('bg_eve',bg('eve'),eve,'main',full);
    hnd('pupil_h',A.pd,'hour (hand)',[],'main',EX[0],EY);hnd('pupil_m',A.pm,'minute (hand)',[],'main',EX[1],EY);img('gloss',A.gloss);
    const bl=[['sec ones','=',9],['sec tens','≠',0],['sec tens','≠',2],['sec tens','≠',4]];
    img('shut_day',A.shut.day,[...day,...bl]);img('shut_eve',A.shut.eve,[...eve,...bl]);
    img('half',A.half.night,[['hour','≥',21]]);again('half',{n:'half2',cond:[['hour','<',6]]});
    const colon=l=>layer(g=>{put(g,l);disc(g,C,320,4.6,'#ff9db0');disc(g,C,341,4.6,'#ff9db0')}),P='steps %',lo=[[P,'<',30]],mid=[[P,'≥',30],[P,'<',100]],hi=[[P,'≥',100]];
    const part=(n,l,a,b,c)=>img(n,l,c,'main',box(l,a,b));
    const M=A.mouth.map(colon);part('mouth_low',M[0],150,W,lo);part('mouth_ok',M[1],150,W,mid);part('mouth_goal',M[2],150,W,hi);part('brows',M[0],0,150,lo);part('crown',M[2],0,150,hi);
    num2('time',ds(47,60,`800 72px ${R}`,56,'#fff6e2'),{src:'hour (24h)',digits:2,x:132,y:298});again('time',{n:'time_m',src:'minute',x:240});
    const no=[[P,'<',100]];num2('week',wk(60,26,`800 21px ${R}`,20,'#fff',1),{src:'weekday',x:176,y:46,cond:no});num2('date',ds(15,26,`800 21px ${R}`,20,'#fff'),{src:'day of month',digits:2,x:243,y:46,cond:no});
    num2('steps',ds(14,26,`700 21px ${R}`,20,'#fff'),{src:'steps',digits:5,zero:false,x:238,y:404});img('word',layer(g=>text(g,'steps',231,424,`700 21px ${R}`,'#fff',{align:'right'})));
    img('aod_eyes',layer(g=>{put(g,A.aod);disc(g,C,320,4.2,'#8a6a3e');disc(g,C,341,4.2,'#8a6a3e')}),[],'aod');hnd('aod_pupil',A.ap,'hour (hand)',[],'aod',EX[0],EY);again('aod_pupil',{n:'aod_pupil_m',src:'minute (hand)',x:LAY[cur].at(-1).x-EX[0]+EX[1]});
    num2('aod_time',ds(47,60,`500 72px ${R}`,56,'#b8a98f'),{src:'hour (24h)',digits:2,x:132,y:298,scr:'aod'});again('aod_time',{n:'aod_time_m',src:'minute',x:240});
    asset('momo_preview.png',down(layer(g=>momo(g,A,{t:609.1,steps:8450,day:'THU',date:24})),0,0,W,W)) }
  { cur='kintsugi';LAY[cur]=[];const A=kinArt(),full=[0,0,W,W],P='steps %';
    img('plate',layer(g=>{put(g,A.plate);put(g,A.gold[0]);put(g,A.marks)}),[],'main',full);
    // each stage only holds the gold that is new, so the five stages together weigh as much as one
    [1,2,3,4].forEach(i=>img('gold'+i,layer(g=>{put(g,A.gold[i]);g.globalCompositeOperation='destination-out';put(g,A.gold[i-1]);put(g,A.marks)}),[[P,'≥',i*25]]));
    num2('week',wk(58,22,`500 18px ${T}`,17,'#f3d48c',3),{src:'weekday',x:176,y:313});num2('date',ds(14,22,`500 18px ${T}`,17,'#f3d48c'),{src:'day of month',digits:2,x:242,y:313});num2('steps',ds(13,22,`500 18px ${T}`,17,'#f3d48c'),{src:'steps',digits:5,zero:false,x:207,y:337});
    hnd('hour',A.h,'hour (hand)');hnd('minute',A.m,'minute (hand)');hnd('second',A.s,'sec');
    img('aod_cracks',layer(g=>{put(g,A.ac);put(g,A.ak)}),[],'aod');hnd('aod_hour',A.ah,'hour (hand)',[],'aod');hnd('aod_minute',A.am,'minute (hand)',[],'aod');
    asset('kintsugi_preview.png',down(layer(g=>kintsugi(g,A,{t:609.3,steps:8450,day:'THU',date:24})),0,0,W,W)) }
  for(const f of Object.keys(LAY)){} OUT.__lay=JSON.stringify(LAY);OUT.__warn=JSON.stringify(WARN);done()});
