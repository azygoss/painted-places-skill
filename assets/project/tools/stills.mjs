// stills.mjs <folder> <scene|film> <times> [size] [open]   e.g. stills.mjs out/s valley 1,4,6 1080   |   stills.mjs out/s film 0,1.2 1080
import {open,grab,root} from './browser.mjs';import {spawnSync} from 'child_process';import fs from 'fs';
const[,,dir,id,times,size='1080',op]=process.argv;fs.mkdirSync(dir,{recursive:true});const html=`${dir}/.${id}.html`;
if(id!='film')spawnSync('node',[`${root}/tools/build.mjs`,html,id]);const{b,p}=await open(+size,+(process.env.TH||8),'&ss='+(process.env.SS||1.25),id=='film'?undefined:fs.realpathSync(html));
console.log(id,'strokes',await p.evaluate('B.map(b=>b&&b.strokes).join()'),'triangles',await p.evaluate('B.map(b=>b&&b.ni/3).join()'),'build ms',await p.evaluate('BUILD|0'));
for(const t of times.split(',')){const a=Date.now(),d=await grab(p,id=='film'?`film(${t})`:`show('${id}',${t}${op?','+op:''})`);console.log(' ',t,Date.now()-a,'ms');spawnSync('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',`${size}x${size}`,'-i','-',`${dir}/${id}-${(+t).toFixed(2).padStart(5,'0')}.png`],{input:d})}
await b.close();
