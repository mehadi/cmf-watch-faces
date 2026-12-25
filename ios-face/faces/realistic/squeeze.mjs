// Re-encodes one picture smaller as a normal LZ4 block. A run may copy earlier pixels that are not identical, as long as
// every pixel stays within tol=[r,g,b] (0-255) of the undithered picture. Black stays black and alpha stays exact.
// raw = RGB565 (bpp 2) or RGB565+alpha (bpp 3), src = the undithered RGBA picture
export function squeeze(raw,src,bpp,tol){
  const n=raw.length/bpp,out=Uint8Array.from(raw),val=i=>out[i*bpp]|out[i*bpp+1]<<8,orig=new Uint16Array(n);for(let i=0;i<n;i++)orig[i]=val(i);
  const cur=Uint16Array.from(orig),R=Uint8Array.from({length:32},(_,i)=>i*255/31),G=Uint8Array.from({length:64},(_,i)=>i*255/63);
  const lo=[0,1,2].map(()=>new Uint8Array(n)),hi=[0,1,2].map(()=>new Uint8Array(n));
  for(let i=0;i<n;i++){const o=[orig[i]>>11,orig[i]>>5&63,orig[i]&31];for(let c=0;c<3;c++){const L=c==1?G:R,s=src[i*4+c];let a=o[c],b=o[c];if(orig[i]){while(a>0&&Math.abs(L[a-1]-s)<=tol[c])a--;while(b<L.length-1&&Math.abs(L[b+1]-s)<=tol[c])b++}lo[c][i]=a;hi[c][i]=b}}
  const al=i=>bpp==3?raw[i*3+2]:0,fits=(v,i)=>{const r=v>>11,g=v>>5&63,b=v&31;return g>=lo[1][i]&&g<=hi[1][i]&&r>=lo[0][i]&&r<=hi[0][i]&&b>=lo[2][i]&&b<=hi[2][i]};
  const last=n-Math.ceil(5/bpp),startMax=n-Math.ceil(12/bpp)-1,win=Math.floor(65535/bpp),min=bpp==2?3:2;
  // longest run at i; a copy may overlap itself, so later pixels repeat the run's own start
  const find=i=>{let best=0,off=0;if(i>startMax)return[0,0];for(let j=i-1;j>=Math.max(0,i-win);j--){if(best&&(i+best>=last))break;
      const d=i-j,at=k=>cur[j+k%d];if(!fits(cur[j],i)||al(j)!==al(i))continue;if(best&&best<d&&!fits(cur[j+best],i+best))continue;
      let m=0;while(i+m<last&&fits(at(m),i+m)&&al(j+m%d)===al(i+m))m++;if(m>best){best=m;off=d}}return[best,off]};
  const dst=[],len=l=>{for(l-=15;l>=255;l-=255)dst.push(255);dst.push(l)};
  const seq=(a,b,off,m)=>{const L=(b-a)*bpp,ml=off?m*bpp-4:0;dst.push(Math.min(L,15)<<4|Math.min(ml,15));if(L>=15)len(L);for(let i=a;i<b;i++){dst.push(cur[i]&255,cur[i]>>8);if(bpp==3)dst.push(al(i))}if(off){dst.push(off*bpp&255,off*bpp>>8);if(ml>=15)len(ml)}};
  let lit=0,i=0,f=find(0);
  while(i<=startMax){if(f[0]<min){f=find(++i);continue}
    const g=f[0]<24?find(i+1):[0,0];if(g[0]>f[0]+1){i++;f=g;continue}
    const[m,off]=f;for(let k=0;k<m;k++)cur[i+k]=cur[i+k-off];seq(lit,i,off,m);i+=m;lit=i;f=find(i)}
  seq(lit,n,0,0);return Uint8Array.from(dst)}
