// draws the whole loop as lossless pictures; pictures already there are skipped, so a repair costs only what it touches.
// film.mjs <folder> [size=1440] [browsers=4] [threads each=2] [step=1] [from] [to] [fps=60]
import {open,grab} from './browser.mjs';import {spawn} from 'child_process';import fs from 'fs';
const[,,dir,size='1440',nb='4',th='2',step='1',from='0',to,fps='60']=process.argv;fs.mkdirSync(dir,{recursive:true});
const first=await open(+size,+th,'&ss='+(process.env.SS||1.25)),L=await first.p.evaluate('filmLength()'),N=Math.round(L*fps),end=to===undefined||to==='-'?N-1:Math.min(N-1,+to);console.log('loop',L.toFixed(3),'s =',N,'pictures');
const todo=[];for(let i=+from;i<=end;i+=+step){const f=`${dir}/f${String(i).padStart(4,'0')}.png`;if(!fs.existsSync(f))todo.push([i,f])}
// neighbours go to different browsers in blocks, so every browser gets light and heavy places
let done=0,k=0;const n=todo.length,t0=Date.now(),B=20;const png=(d,f)=>new Promise((ok,no)=>{const p=spawn('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',`${size}x${size}`,'-i','-','-compression_level','2','-threads','1','-f','image2','-c:v','png','-update','1',f+'.part']);p.stdin.end(d);p.on('exit',c=>{if(c)return no(new Error('png '+f));fs.renameSync(f+'.part',f);ok()})});
await Promise.all(Array.from({length:+nb},async(_,j)=>{const{b,p}=j?await open(+size,+th,'&ss='+(process.env.SS||1.25)):first;let w=Promise.resolve();while(k<n){const part=todo.slice(k,k+=B);for(const[i,f]of part){const d=await grab(p,`film(${i/fps})`);await w;w=png(d,f);if(++done%100==0)console.log(done,'/',n,((Date.now()-t0)/1000/done).toFixed(2),'s each')}}await w;await b.close()}));
console.log('done',n,'pictures in',((Date.now()-t0)/60000).toFixed(1),'min');
