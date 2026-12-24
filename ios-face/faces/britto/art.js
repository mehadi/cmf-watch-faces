// Britto: Bangla hours around the edge, the current one lit; huge minutes in the middle. Numerals are the ones drawn for Prohor.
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
const DAYS=['রবিবার','সোমবার','মঙ্গলবার','বুধবার','বৃহস্পতিবার','শুক্রবার','শনিবার'];
const THEME={day:{bg:['#ff5a36','#e8321f'],dim:'#a81c10',ink:'#fff3e0',on:'#e23a22',sub:'#ffe0c4'},night:{bg:['#232a7c','#12154a'],dim:'#5560c4',ink:'#f3f1ff',on:'#1d2268',sub:'#b9c0ff'}};
const RING=186,LIT=37,Z=.96,STEP=122,DW=126,DH=146,Y0=C-DH/2;
// one or two numerals centred on x,y at height 140*k
function numeral(g,v,x,y,k,w,col,step=119){const s=String(v);g.save();g.translate(x,y);g.scale(k,k);g.lineWidth=w;g.lineCap=g.lineJoin='round';g.strokeStyle=col;[...s].forEach((n,i)=>{g.save();g.translate((i-(s.length-1)/2)*step-60,-70);g.stroke(GLYPH[n]);g.restore()});g.restore()}
const minutes=(w,col)=>GLYPH.map((_,n)=>layer(g=>numeral(g,n,DW/2,DH/2,Z,w,col),DW,DH));
function art(){const A={th:{}};
  for(const k in THEME){const t=THEME[k];A.th[k]={
    bg:layer(g=>{g.fillStyle=lin(g,C,0,C,W,[0,t.bg[0]],[1,t.bg[1]]);g.fillRect(0,0,W,W);for(let h=1;h<=12;h++){const[x,y]=pol(RING,h*30);numeral(g,h,x,y,h>9?.235:.28,h>9?26:23,t.dim)}}),
    lit:[...Array(12)].map((_,i)=>layer(g=>{const h=i+1;disc(g,LIT,LIT,LIT-.5,t.ink);numeral(g,h,LIT,LIT,h>9?.245:.34,h>9?29:25,t.on)},LIT*2,LIT*2)),
    min:minutes(24,t.ink)}}
A.sec=layer(g=>{const q=g.createConicGradient(rad(-140),C,C);for(let i=0;i<=20;i++)q.addColorStop(i/20*50/360,`rgba(255,255,255,${.8*(i/20)**2})`);arc(g,226,-49.5,0,4,q);const[x,y]=pol(226,0);disc(g,x,y,5,'#fff')});
  A.thin=minutes(6,'#cfc6ba');
  A.aodH=[...Array(12)].map((_,i)=>layer(g=>{const h=i+1;arc(g,LIT-2,0,360,2,'#ff6a45',LIT,LIT);numeral(g,h,LIT,LIT,h>9?.245:.34,h>9?14:12,'#ff8a6b')},LIT*2,LIT*2));
  A.aodDots=layer(g=>{for(let h=1;h<=12;h++){const[x,y]=pol(RING,h*30);disc(g,x,y,2.4,'#6b625a')}});return A}
function face(g,A,{t,steps=8450,aod=false,bpm=72,day='বৃহস্পতিবার',date=24}){const h=Math.floor(t/60)%24,m=Math.floor(t)%60,i=(h+11)%12,[x,y]=pol(RING,(i+1)*30);
  g.fillStyle='#000';g.fillRect(0,0,W,W);const mins=s=>[...two(m)].forEach((n,j)=>put(g,s[n],C+(j-.5)*STEP-DW/2,Y0));
  if(aod){put(g,A.aodDots);disc(g,x,y,8,'#000');put(g,A.aodH[i],x-LIT,y-LIT);mins(A.thin);return}
  const k=h<6||h>=18?'night':'day',T0=THEME[k],B=A.th[k];put(g,B.bg);put(g,B.lit[i],x-LIT,y-LIT);mins(B.min);
  text(g,day+' '+bn(date),C,140,`600 21px ${K}`,T0.ink);text(g,bn(steps)+' কদম',C,341,`600 21px ${K}`,T0.sub);spin(g,A.sec,(t%1)*360)}
