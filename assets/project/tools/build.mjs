// joins engine/ and scenes/ into one self-contained page. usage: build.mjs [out.html] [scene,scene,...]
import fs from 'fs';import path from 'path';const r=path.resolve(import.meta.dirname,'..');
const[,,out=`${r}/painted-places.html`,only]=process.argv;const order=only?only.split(','):JSON.parse(fs.readFileSync(`${r}/scenes/order.json`));
const js=[...['math','gl','world','render','play'].map(f=>`engine/${f}`),...order.map(f=>`scenes/${f}`)].map(f=>fs.readFileSync(`${r}/${f}.js`,'utf8').replace(/^/,`// === ${f} ===\n`)).join('\n');
fs.writeFileSync(out,fs.readFileSync(`${r}/engine/page.html`,'utf8').replace('/*SRC*/',()=>js));console.log('built',out,(js.length/1024|0)+' KB');
