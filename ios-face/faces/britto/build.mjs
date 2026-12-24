// node build.mjs : page.html + kit.js + art.js + font -> mockup.html (one self-contained file)
import fs from 'node:fs';const d=import.meta.dirname,r=f=>fs.readFileSync(d+'/'+f,'utf8'),b=fs.readFileSync(d+'/../../fonts/GoogleSansFlex.ttf').toString('base64');
// the font is embedded once and registered twice: rounded and plain
const font=`{const u=URL.createObjectURL(new Blob([Uint8Array.from(atob('${b}'),c=>c.charCodeAt(0))])),s=document.createElement('style');s.textContent=[['FaceRound',100],['FaceSans',0]].map(([n,r])=>'@font-face{font-family:'+n+';src:url('+u+');font-weight:1 1000;font-variation-settings:"ROND" '+r+'}').join('');document.head.append(s)}\n`;
const anek=fs.readFileSync(d+'/../../fonts/anek-bangla/AnekBangla.ttf').toString('base64');
const bn=`document.head.insertAdjacentHTML('beforeend','<style>@font-face{font-family:AnekBangla;font-weight:100 800;src:url(data:font/ttf;base64,${anek})}</style>');\n`;
fs.writeFileSync(d+'/mockup.html',r('page.html').replace('/*FONT*/','').replace('/*KIT*/',()=>font+bn+r('../../kit.js').replace('const S=1,','const S=2,').replace('`${w} 40px FaceSans`]','`${w} 40px FaceSans`,`${w} 40px AnekBangla`]')).replace('/*ART*/',()=>r('art.js')));
