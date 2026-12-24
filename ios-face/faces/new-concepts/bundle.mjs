// node bundle.mjs : packs assets into assets/kit.json for driver.js
import fs from'node:fs';const d=import.meta.dirname+'/assets/',files={};for(const f of fs.readdirSync(d))if(/\.(png|zip)$/.test(f))files[f]=fs.readFileSync(d+f).toString('base64');
fs.writeFileSync(d+'kit.json',JSON.stringify({files,lay:JSON.parse(fs.readFileSync(d+'layers.json'))}));
