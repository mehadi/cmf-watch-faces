// Runs inside the fmc.tools editor page: drives the editor's own controls to place the layers listed in assets/layers.json
window.K={files:{},log:[]};
{const z=t=>new Promise(r=>setTimeout(r,t)),as=()=>[...document.querySelectorAll('aside')],L=()=>as()[0],P=()=>as().at(-1);
const until=async(f,w,t=6000)=>{const e=Date.now()+t;for(;;){const v=f();if(v)return v;if(Date.now()>e)throw new Error('timeout '+w);await z(40)}};
const file=n=>{const s=atob(K.files[n]),u=Uint8Array.from(s,c=>c.charCodeAt(0));return new File([u],n,{type:n.endsWith('zip')?'application/zip':'image/png'})};
const give=(i,f)=>{const d=new DataTransfer;d.items.add(f);i.files=d.files;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))};
const btn=(r,t)=>[...r.querySelectorAll('button')].find(b=>b.textContent.includes(t));
const fld=n=>[...P().querySelectorAll('label.box')].find(l=>l.querySelector('.tag')?.textContent.trim()===n)?.querySelector('input');
const set=async(i,v)=>{if(+i.value===v)return;i.focus();Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,v);i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));i.blur();await z(60)};
const put=async(n,v)=>{const i=await until(()=>fld(n),'field '+n);await set(i,v);if(+fld(n).value!==v)throw new Error(n+' stayed '+fld(n).value+' wanted '+v)};
const opts=()=>[...document.querySelectorAll('[role=menuitemradio],[role=menuitem],[role=option]')].filter(e=>e.offsetParent);
const label=e=>e.textContent.replace(/\bchevron_right\b|\bcheck\b/g,'').trim();
const pick=async(b,want)=>{if(label(b)===want||label(b).startsWith(want+' '))return;b.click();const o=await until(()=>opts().find(e=>label(e)===want||label(e).startsWith(want+' (')||(want.startsWith('0x')&&label(e).includes('('+want+')'))),'option '+want);o.click();await until(()=>!opts().length,'menu close');await z(60)};
const srcBtn=()=>{const l=[...P().querySelectorAll('*')].find(e=>!e.children.length&&e.textContent.trim()==='source');let n=l;while(n&&!n.querySelector('button'))n=n.parentElement;return n.querySelector('button')};
const conds=()=>[...P().querySelectorAll('button')].filter(b=>b.ariaLabel==='Remove condition'||b.title==='Remove condition').map(b=>{let n=b.parentElement;while(n.querySelectorAll('button').length<3)n=n.parentElement;return n});
K.sel=()=>L().querySelector('[aria-selected=true],.selected,.active')?.textContent.trim();
K.rows=()=>[...L().querySelectorAll('button')].map(b=>b.textContent.trim()).filter(Boolean);
K.layer=async(face,a)=>{const n=K.rows().length,name=face+'_'+(a.file||a.n);
  if(a.t==='num'){L().querySelector('button').click();(await until(()=>opts().find(e=>/Number$/.test(e.textContent.trim())),'menu')).click()}
  else give(L().querySelectorAll('input[type=file]')[a.t==='hand'?1:0],file(name+'.png'));
  await until(()=>K.rows().length>n,'layer '+a.n);await until(()=>fld('x'),'panel');await z(150);
  if(a.src)await pick(srcBtn(),a.src==='sec'?'0x12':a.src);
  if(a.t==='num'){await put('digits',a.digits);const zero=[...P().querySelectorAll('input[type=checkbox]')].at(-1);if(zero.checked!==a.zero){btn(P(),'leading zeros').click();await z(80)}
    const i=[...P().querySelectorAll('input[type=file]')].find(e=>e.accept.includes('.zip'));give(i,file(name+'.zip'));await z(500)}
  for(const[k,v]of[['w',a.w],['h',a.h]])if(+fld(k).value!==v){const lk=[...P().querySelectorAll('button')].find(b=>/Aspect ratio locked/.test(b.ariaLabel||b.title));if(lk){lk.click();await z(80)}await put(k,v)}
  if(a.px!=null){await put('pivot x',a.px);await put('pivot y',a.py)}await put('x',a.x);await put('y',a.y);
  if(+fld('w').value!==a.w||+fld('h').value!==a.h)throw new Error('size '+fld('w').value+'x'+fld('h').value);
  for(const c of a.cond.filter(c=>c[0]==='slot 0 selection'))await K.bind(c[2]);const cs=a.cond.filter(c=>c[0]!=='slot 0 selection');
  for(let i=0;i<cs.length;i++){const[s,o,v]=cs[i];btn(P(),'add condition').click();await until(()=>conds().length>i,'condition');await z(80);const r=()=>conds()[i],b=()=>[...r().querySelectorAll('button')];
    await pick(b()[0],s);await pick(b()[1],o);await set(r().querySelector('input[type=number]'),v);if(+r().querySelector('input[type=number]').value!==v)throw new Error('cond value')}
  if(a.accent)await K.accent();
  K.log.push(a.n+':ok')};
// show the selected layer only for choice v of the face's widget slot ("widget slot binding"; it isn't in the condition list)
K.bind=async v=>{const l=await until(()=>[...P().querySelectorAll('*')].find(e=>!e.children.length&&/slot binding/i.test(e.textContent)),'slot binding');let n=l;while(!n.querySelector('button'))n=n.parentElement;n.querySelector('button').click();const o=await until(()=>opts().length>v+1&&opts().filter(e=>/slot 0/i.test(e.textContent))[v],'slot choice');const t=label(o);o.click();await until(()=>!opts().length,'menu close');await z(100);K.log.push('bind '+v+' '+t)};
K.accent=async()=>{const b=await until(()=>btn(P(),'tints with device accent'),'accent switch'),c=b.parentElement.querySelector('input,[role=switch]'),on=()=>c.checked??c.ariaChecked==='true';if(!on()){b.click();await until(on,'accent on')}};
// change the source of every condition on this screen, e.g. K.recond('hour','hour (24h)')
K.recond=async(from,to)=>{const R=()=>[...L().querySelectorAll('button')].filter(b=>/drag_indicator/.test(b.textContent)&&!/deployed_code/.test(b.textContent)),all=R().length;let n=0;for(let i=0;i<all;i++){if(!R()[i].textContent.includes(from))continue;R()[i].click();await z(120);for(let j=0;j<conds().length;j++){const b=conds()[j].querySelector('button');if(label(b)===from){b.click();const o=await until(()=>opts().find(e=>label(e).startsWith(to)),'option '+to);o.click();await until(()=>!opts().length,'menu close');await z(80);n++}}}return n};
// style picker: a widget slot with three choices whose pictures are <face>_slot0..3.png, and the watch setting that lets the wearer change it
K.slot=async face=>{const n=K.rows().length;L().querySelectorAll('button')[2].click();await z(200);L().querySelector('button').click();(await until(()=>opts().find(e=>/slot/i.test(e.textContent)),'menu')).click();await until(()=>K.rows().length>n,'slot');await z(400);return K.slotArt(face)};
K.slotArt=async face=>{const x=()=>[...P().querySelectorAll('button')].filter(b=>/Remove|metric/i.test(b.title)&&b.textContent.trim()==='close');while(x().length>3){x().at(-1).click();await z(250)}
  const f=()=>[...P().querySelectorAll('input[type=file]')];if(f().length!==4)throw new Error('slot pictures '+f().length);for(const[i,k]of[[0,1],[1,2],[2,3],[3,0]]){give(f()[i],file(face+'_slot'+k+'.png'));await z(500)}
  const c=[...document.querySelectorAll('.customization button')][0];if(!/Functions/.test(c.textContent)){c.click();(await until(()=>opts().find(e=>/Functions/.test(e.textContent)),'customization')).click();await z(400)}return document.querySelector('.customization').textContent.trim()+' '+fld('w').value+'x'+fld('h').value+' metrics '+x().length};
K.only=async(face,scr,re)=>{K.state='run';try{for(const a of K.lay[face].filter(a=>a.scr===scr&&re.test(a.n))){K.now=a.n;await K.layer(face,a)}K.state='done'}catch(e){K.state='FAIL '+K.now+': '+e.message}return K.state};
K.run=async(face,scr,from=0,to=99)=>{const l=K.lay[face].filter(a=>a.scr===scr).slice(from,to);K.state='run';try{for(const a of l){K.now=a.n;await K.layer(face,a)}K.state='done'}catch(e){K.state='FAIL '+K.now+': '+e.message}return K.state};
K.thumb=async face=>{const u=URL.createObjectURL(file(face+'_preview.png')),im=new Image;im.src=u;await im.decode();const c=document.createElement('canvas');c.width=c.height=270;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.fillStyle='#000';g.fillRect(0,0,270,270);g.drawImage(im,0,0,270,270);const b=await new Promise(r=>c.toBlob(r));
  const row=t=>[...L().querySelectorAll('button')].filter(x=>x.textContent.includes('deployed_code')&&x.textContent.includes(t)).at(-1);if(!row('preview'))row('Preview').click();await z(400);if(!row('preview')){row('Preview').querySelector('*').dispatchEvent(new MouseEvent('click',{bubbles:true}));await z(400)}
  row('preview').click();await z(400);give(P().querySelector('input[type=file]'),new File([b],'preview.png',{type:'image/png'}));await z(600);return fld('w').value+'x'+fld('h').value};
K.tab=async n=>{[...document.querySelectorAll('[role=tab]')].find(e=>new RegExp('^\\s*'+n,'i').test(e.textContent)).click();await z(700)};
K.sim=async(t,st)=>{const s=(i,v)=>{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,v);i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))};s(P().querySelector('input[type=datetime-local]'),'2026-12-24T'+t);if(st!=null)s(P().querySelector('input[type=number]'),st);await z(500);return'ok'};
K.name=async v=>{const i=[...document.querySelectorAll('input')].find(e=>/Watchface name/.test(e.title+e.ariaLabel+e.placeholder)||e.value==='Custom');i.focus();Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,v);i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));i.blur();await z(200);return i.value};
K.load=async()=>{const j=JSON.parse(await document.getElementById('kitin').files[0].text());K.files=j.files;K.lay=j.lay;return Object.keys(j.files).length}}
