// Prohor: Bangla numerals drawn as one even round stroke; colours follow the part of the day.
// Each numeral is a centre line on a 120 x 140 grid, stroke 22.
const GLYPH=[
'M60 11C92 11 108 36 108 70C108 104 92 129 60 129C28 129 12 104 12 70C12 36 28 11 60 11Z',
'M26 11C26 54 98 50 98 92C98 116 80 129 60 129C38 129 22 117 22 101C22 91 27 85 34 82',
'M26 11C27 46 96 38 96 68C96 102 48 101 20 84L98 129',
'M12 13C12 92 40 129 72 129C100 129 108 98 108 62C108 32 100 11 82 11C66 11 58 25 58 41C58 55 63 63 72 69',
'M60 68C36 59 26 50 26 37C26 20 42 11 60 11C78 11 94 20 94 37C94 50 84 59 60 68C32 78 20 87 20 101C20 118 37 129 60 129C83 129 100 118 100 101C100 87 88 78 60 68Z',
'M80 12C38 18 12 42 12 74C12 106 50 127 107 129C86 114 77 101 79 87C81 71 92 61 108 55C88 50 77 38 80 12Z',
'M20 19C32 6 58 8 58 36L58 50C58 84 86 78 104 56C114 82 108 129 64 129C34 129 12 102 12 62',
'M83 70C74 79 62 84 48 84C26 84 14 68 14 49C14 26 34 11 55 11C75 11 83 22 83 40L83 106C83 131 101 134 108 117',
'M10 19C20 6 38 9 38 34L38 98C38 119 47 129 60 129C82 129 93 104 90 68C76 53 55 54 38 68M90 68C96 54 112 72 108 36',
'M20 11C22 52 108 42 108 88C108 108 94 120 78 129C90 102 80 72 50 72C28 72 14 86 14 104C14 117 20 124 28 129'].map(d=>new Path2D(d));
const BN='০১২৩৪৫৬৭৮৯',bn=v=>String(v).replace(/\d/g,d=>BN[d]),K='AnekBangla';
const DAYS=['রবি','সোম','মঙ্গল','বুধ','বৃহস্পতি','শুক্র','শনি'];
const PROHOR=[ // from hour, name, gradient, accent
 [4,'ভোর',['#ffc2a1','#ff7fa8'],'#ffa9a6'],[6,'সকাল',['#ffe04a','#ff9f1c'],'#ffc832'],[12,'দুপুর',['#5ff0e0','#1f9dff'],'#48d2ee'],
 [16,'বিকেল',['#ffa24a','#ff3b30'],'#ff7d45'],[18,'সন্ধ্যা',['#ff6fb5','#8a4dff'],'#e07aff'],[20,'রাত',['#a9b8ff','#4d5cff'],'#93a2ff']];
const prohor=h=>PROHOR.reduce((a,p,i)=>h>=p[0]?i:a,5);
const Z=1.02,STEP=130,DW=STEP,DH=147,X0=C-STEP,Y1=78,Y2=232; // two rows of two digits
const glyph=(g,n,w,col)=>{g.save();g.translate((DW-120*Z)/2,(DH-140*Z)/2);g.scale(Z,Z);g.lineWidth=w;g.lineCap=g.lineJoin='round';g.strokeStyle=col;g.stroke(GLYPH[n]);g.restore()};
const set=(w,col)=>GLYPH.map((_,n)=>layer(g=>glyph(g,n,w,col),DW,DH));
function art(){const A={};
  // hour digits are black cells with the numeral cut out; one colour panel per part of the day shows through both
  A.cut=GLYPH.map((_,n)=>layer(g=>{g.fillStyle='#000';g.fillRect(0,0,DW+1,DH+1);g.globalCompositeOperation='destination-out';glyph(g,n,22,'#000')},DW,DH));
  A.pan=PROHOR.map(p=>layer(g=>{g.fillStyle=lin(g,0,0,STEP+DW,DH,[.05,p[2][0]],[.95,p[2][1]]);g.fillRect(1,1,2*DW-2,DH-2)},STEP+DW,DH));
  A.min=set(22,'#f7f6f2');A.thinH=PROHOR.map(p=>set(6,p[3]));A.thinM=set(6,'#a9a8a4');A.sec=comet('#ffffff',225,5,60);{const g=A.sec.getContext('2d'),[x,y]=pol(225,-60);g.clearRect(x-6,y-6,12,12)}return A}
const row=(g,s,v,y)=>[...two(v)].forEach((n,i)=>put(g,s[n],X0+i*STEP,y));
function face(g,A,{t,steps=8450,aod=false,bpm=72,day='বৃহস্পতি',date=24}){const h=Math.floor(t/60)%24,m=Math.floor(t)%60,k=prohor(h),P=PROHOR[k];
  g.fillStyle='#000';g.fillRect(0,0,W,W);
  if(aod){row(g,A.thinH[k],h,Y1);row(g,A.thinM,m,Y2);text(g,P[1],C,62,`500 25px ${K}`,'#a9a8a4');return}
  put(g,A.pan[k],X0,Y1);row(g,A.cut,h,Y1);row(g,A.min,m,Y2);
  text(g,P[1],C,62,`600 29px ${K}`,P[3]);
  text(g,day,57,241,`500 20px ${K}`,'#f7f6f2');text(g,bn(date),409,244,`600 30px ${K}`,'#f7f6f2');
  heart(g,C-92,405,.95,P[3]);text(g,bn(bpm),C-77,413,`500 23px ${K}`,'#f7f6f2',{align:'left'});
  text(g,'কদম',C-14,412,`500 19px ${K}`,P[3],{align:'left'});text(g,bn(steps),C+32,413,`500 23px ${K}`,'#f7f6f2',{align:'left'});
  spin(g,A.sec,(t%1)*360)}
