// Cuts a face into watch layers (S=2, scaled down to 1x) and can put the layers back together for a given hour.
const LAY=[],WARN=[],PIC={};
const down=(c,x,y,w,h)=>{const o=document.createElement('canvas');o.width=w;o.height=h;const g=o.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,x*S,y*S,w*S,h*S,0,0,w,h);return o};
const box=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,n=c.width;let a=n,b=0,t=n,l=0;for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(d[(y*n+x)*4+3]>5){a=Math.min(a,x);b=Math.max(b,x);t=Math.min(t,y);l=Math.max(l,y)}
  const x=Math.floor(a/S),y=Math.floor(t/S);return[x,y,Math.min(W,Math.ceil((b+1)/S))-x,Math.min(W,Math.ceil((l+1)/S))-y]};
const save=(n,c)=>{PIC[n]=c;asset(FACE+'_'+n+'.png',c)};
const img=(n,c,cond=[],scr='main',b=box(c))=>{save(n,down(c,...b));LAY.push({t:'image',n,x:b[0],y:b[1],w:b[2],h:b[3],cond,scr})};
const hnd=(n,c,src)=>{const b=box(c);save(n,down(c,...b));LAY.push({t:'hand',n,x:b[0],y:b[1],w:b[2],h:b[3],px:C-b[0],py:C-b[1],src,cond:[],scr:'main'})};
const num2=(n,list,o)=>{const w=list[0].width/S,h=list[0].height/S;list.forEach((c,i)=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let hit=0;
    if(!o.solid){for(let y=0;y<c.height;y++)hit=Math.max(hit,d[y*c.width*4+3],d[(y*c.width+c.width-1)*4+3]);for(let x=0;x<c.width;x++)hit=Math.max(hit,d[x*4+3],d[((c.height-1)*c.width+x)*4+3])}if(hit>90)WARN.push(n+' '+i+' clipped '+hit)});
  PIC[n]=list.map(c=>down(c,0,0,w,h));frames(FACE+'_'+n,PIC[n]);delete o.solid;LAY.push({t:'num',n,w,h,digits:1,zero:true,cond:[],scr:'main',...o})};
const again=(n,o)=>LAY.push({...LAY.find(l=>l.n===n),...o,file:n});
const bnd=(w,h,sz,base,col,wt=500)=>[...BN].map(d=>layer(g=>text(g,d,w/2,base,`${wt} ${sz}px ${K}`,col),w,h));   // Bangla digits in equal cells
const week=(names,w,h,sz,base,col,wt)=>[...names,names[0],'',''].map(d=>layer(g=>text(g,d,w/2,base,`${wt} ${sz}px ${K}`,col),w,h));
const hold=([s,o,v],h,st)=>s===SLOT?st===v:o==='≥'?h>=v:o==='<'?h<v:h===v;
// layers with accent:true are repainted by the watch in the colour the wearer picked (every visible pixel, transparency kept)
const tint=(p,col)=>{if(!col)return p;const o=document.createElement('canvas');o.width=p.width;o.height=p.height;const g=o.getContext('2d');g.drawImage(p,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,o.width,o.height);return o};
const accent=n=>{for(const l of LAY)if((l.file||l.n)===n)l.accent=true};
function compose(scr,{h,m,s=36,steps=8450,wd=4,date=24,bpm=72,ac,st=0},base){return layer(g=>{g.fillStyle='#000';g.fillRect(0,0,W,W);if(base)g.drawImage(tint(base,ac),0,0,W,W);
  for(const a of LAY){if(a.scr!==scr||!a.cond.every(c=>hold(c,h,st)))continue;const f=PIC[a.file||a.n],p=a.accent?[].concat(f).map(x=>tint(x,ac)):[].concat(f);
    if(a.t==='image')g.drawImage(p[0],a.x,a.y);else if(a.t==='hand'){g.save();g.translate(a.x+a.px,a.y+a.py);g.rotate(rad(s*6));g.drawImage(p[0],-a.px,-a.py);g.restore()}
    else{const v={'hour (24h)':h,minute:m,steps,'heart rate':bpm,weekday:wd,'day of month':date}[a.src];const t=a.zero?String(v).padStart(a.digits,'0'):String(v);[...t].forEach((n,i)=>g.drawImage(p[n],a.x+i*a.w,a.y))}}})}
const ACCENTS=['#ff2c00','#ffd60a','#34c759','#64d2ff','#0a84ff','#bf5af2','#ff375f','#e3e1e6','#48484a'];
// Three numeral styles. The wearer picks one in the watch's own face settings: a widget slot stores the choice and each style's layers show for one value of it.
const SLOT='slot 0 selection',STYLES=[
  (g,p,w)=>{g.lineWidth=w;g.stroke(p)},                                                                                  // round
  (g,p,w)=>{g.lineWidth=w*.24;for(let i=-w*.41;i<=w*.41;i+=.4){g.save();g.translate(i*.75,-i*.75);g.stroke(p);g.restore()}},          // pen
  (g,p,w)=>{g.lineWidth=w*1.08;g.stroke(p);g.globalCompositeOperation='destination-out';g.lineWidth=w*.56;g.stroke(p)}];          // neon outline
const styled=(st,n,w,h,z,wt,fill)=>layer(g=>{g.translate((w-120*z)/2,(h-140*z)/2);g.scale(z,z);g.lineCap=g.lineJoin='round';g.strokeStyle='#fff';STYLES[st](g,GLYPH[n],wt);g.globalCompositeOperation='source-in';g.fillStyle=typeof fill==='string'?fill:lin(g,0,0,0,140,...fill);g.fillRect(-20,-20,200,200)},w,h);
// pictures for the picker: a blank frame, then one sample per style
const slotArt=()=>{asset(FACE+'_slot0.png',down(layer(g=>arc(g,64,0,360,3,'#ffffff',68,68),136,136),0,0,136,136));STYLES.forEach((_,i)=>asset(FACE+'_slot'+(i+1)+'.png',down(layer(g=>{disc(g,68,68,67,'#1b1b1d');put(g,styled(i,3,100,110,.68,22,'#ffffff'),18,13)},136,136),0,0,136,136)))};
// one sheet: every accent colour by day, by night and always-on
const sheet=(name,base)=>{const c=document.createElement('canvas'),z=230;c.width=z*9;c.height=z*3;const g=c.getContext('2d');ACCENTS.forEach((ac,i)=>[['main',{h:10,m:29,st:i%3}],['main',{h:20,m:46,st:(i+1)%3}],['aod',{h:10,m:9}]].forEach(([s,o],j)=>{g.save();g.beginPath();g.arc(i*z+z/2,j*z+z/2,z/2-3,0,7);g.clip();g.drawImage(compose(s,{...o,ac},s==='main'?base:null),i*z,j*z,z,z);g.restore()}));asset(name+'.png',c)};
const finish=()=>{OUT.__lay=JSON.stringify(LAY);OUT.__warn=JSON.stringify(WARN);done()};
