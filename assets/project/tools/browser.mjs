// opens the page in headless Chrome. No graphics card needed: Mesa llvmpipe draws it. Set PWPATH / CHROME if they are elsewhere, GPU=1 to use a real card.
import {createRequire} from 'module';import path from 'path';import fs from 'fs';import os from 'os';
const req=createRequire(import.meta.url);let pw;for(const p of[process.env.PWPATH,'playwright','playwright-core'].filter(Boolean)){try{pw=req(p);break}catch{}}
if(!pw)throw new Error('playwright not found: npm i playwright, or set PWPATH');
export const root=path.resolve(import.meta.dirname,'..');
const shell=()=>{const d=os.homedir()+'/.cache/ms-playwright';if(!fs.existsSync(d))return;const k=fs.readdirSync(d).filter(x=>x.startsWith('chromium_headless_shell')).sort().at(-1);if(!k)return;const s=fs.readdirSync(`${d}/${k}`).find(x=>x.startsWith('chrome-headless-shell'));return s&&`${d}/${k}/${s}/chrome-headless-shell`};
export async function open(size,threads=8,query='',html=`${root}/painted-places.html`){const gpu=process.env.GPU;
  const b=await pw.chromium.launch({executablePath:process.env.CHROME||shell(),args:gpu?['--ignore-gpu-blocklist','--force-color-profile=srgb']:['--use-gl=angle','--use-angle=gl-egl','--ignore-gpu-blocklist','--disable-gpu-watchdog','--force-color-profile=srgb'],env:gpu?process.env:{...process.env,LIBGL_ALWAYS_SOFTWARE:'1',GALLIUM_DRIVER:'llvmpipe',EGL_PLATFORM:'surfaceless',LP_NUM_THREADS:String(threads)}});
  const p=await b.newPage({viewport:{width:size,height:size},deviceScaleFactor:1});p.on('console',m=>{if(process.env.V||m.type()=='error')console.log('  page:',m.text().slice(0,2500))});p.on('pageerror',e=>console.log('  error:',e.message));
  await p.goto(`file://${html}?hold=1&size=${size}${query}`,{waitUntil:'commit',timeout:120000});await p.waitForFunction('window.READY||window.FAIL',null,{timeout:300000});
  const f=await p.evaluate('window.FAIL');if(f){console.log(f.slice(0,3000));await b.close();process.exit(1)}return{b,p}}
// exact pixels after running a page expression, read straight from WebGL
export async function grab(p,code){const s=await p.evaluate(code=>{eval(code);const g=P.gl,n=P.size,d=new Uint8Array(n*n*4);g.readPixels(0,0,n,n,g.RGBA,g.UNSIGNED_BYTE,d);const o=new Uint8Array(n*n*3);for(let y=0;y<n;y++){let i=(n-1-y)*n*4,j=y*n*3;for(let x=0;x<n;x++,i+=4,j+=3){o[j]=d[i];o[j+1]=d[i+1];o[j+2]=d[i+2]}}let r='';for(let i=0;i<o.length;i+=32766)r+=btoa(String.fromCharCode.apply(null,o.subarray(i,i+32766)));return r},code);return Buffer.from(s,'base64')}
