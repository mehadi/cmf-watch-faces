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
const hold=([s,o,v],h)=>o==='≥'?h>=v:o==='<'?h<v:h===v;
function compose(scr,{h,m,s=36,steps=8450,wd=4,date=24,bpm=72},base){return layer(g=>{g.fillStyle='#000';g.fillRect(0,0,W,W);if(base)g.drawImage(base,0,0,W,W);
  for(const a of LAY){if(a.scr!==scr||!a.cond.every(c=>hold(c,h)))continue;const p=PIC[a.file||a.n];
    if(a.t==='image')g.drawImage(p,a.x,a.y);else if(a.t==='hand'){g.save();g.translate(a.x+a.px,a.y+a.py);g.rotate(rad(s*6));g.drawImage(p,-a.px,-a.py);g.restore()}
    else{const v={'hour (24h)':h,minute:m,steps,'heart rate':bpm,weekday:wd,'day of month':date}[a.src];const t=a.zero?String(v).padStart(a.digits,'0'):String(v);[...t].forEach((n,i)=>g.drawImage(p[n],a.x+i*a.w,a.y))}}})}
const finish=()=>{OUT.__lay=JSON.stringify(LAY);OUT.__warn=JSON.stringify(WARN);done()};
