// ---------- template: a stone on a hill rolls aside and shows a small warm hollow. Copy, rename, replace piece by piece ----------
// sentence: on a [hill] you roll the [stone], and [a lit hollow] appears, because [the stone covered it]
(()=>{
const cam=Camera({el:34,az:-8,dist:27,target:[0,.3,0],half:4.4});
// 1. outline of the painted patch: > 0 inside. Change the phases for every place
const edge=p=>{const a=Math.atan2(p[2]/3.0,p[0]/4.1),r=Math.hypot(p[0]/4.1,p[2]/3.0);return(.985+.045*Math.sin(3*a+.6)+.03*Math.sin(5*a+1.9)+.05*(fbm(Math.cos(a)*3+2,Math.sin(a)*3+6,3,3)-.5)*2-r)*4};
// 2. ground height, one source of truth for everything that stands on it
const HOLE=[.2,.75],H=(x,z)=>.95*Math.exp(-((x-.2)**2/5+(z+.4)**2/3))+.10*(fbm(x,z,3,3)-.5)-.42*ss(.62,.30,Math.hypot(x-HOLE[0],z-HOLE[1]));
const ST=[HOLE[0],H(HOLE[0]+.7,HOLE[1])+.30,HOLE[1]+.05];
// 3. the moving thing as a function of open, and the finger's path taken from it
const roll=o=>1.55*ss(.05,1,o),at=o=>[ST[0]+roll(o),ST[1]-.10*roll(o),ST[2]+.12*roll(o)];
const path=[0,.25,.5,.75,1].map(o=>{const p=at(o),q=cam.project([p[0],p[1]+.25,p[2]+.3]);return[q[0],q[1]]});
place({id:'_template',seed:2,dur:8,cam,sun:[-.8,.52,.32],reach:6,path,
 open:t=>ss5(1.9,4.8,t),
 finger(t){const o=this.open(t),[x,y]=along(path,o),a=1-ss5(1.25,1.85,t);return{x:x-a*.08,y:y-a*.12,a:ss(1.25,1.65,t)*(1-ss(5,5.6,t)),press:ss(1.75,1.95,t)*(1-ss(4.8,5,t))}},
 state(t,o){const p=at(o);return{p:[[ss(.25,.9,o),.92+.08*Math.sin(t*2.3),0,0]],parts:{1:M.all(M.t(p[0]-ST[0],p[1]-ST[1],p[2]-ST[2]),M.about(ST,M.rz(-roll(o)/.62)))}}},
 // 4. light: daylight, plus the warmth from the hollow once it is open
 tone:`vec3 tone(Surf s){vec3 c=basic(s,vec3(1.,.93,.76),.24);float d=length(s.p-vec3(${HOLE[0]},.55,${HOLE[1]}));c=mix(c,s.lit*vec3(1.25,1.02,.66)+vec3(.12,.06,0.),.85*exp(-d*d*3.2)*uP[0].x*uP[0].y);return mix(c,s.lit,s.glow);}`,
 build(w){const R=w.R;
  const ground=(p,n,u,v,R)=>{const q=fbm(p[0]*1.1+3,p[2]*1.2,7,3),h=ss(.62,.42,Math.hypot(p[0]-HOLE[0],p[2]-HOLE[1]));let l=V.mix(hex('#97A957'),hex('#C3C274'),q),s=hex('#5F7D72');l=V.mix(l,hex('#A9825F'),h);s=V.mix(s,hex('#6B5268'),h);return[jit(l,R,.05),jit(s,R,.035)]};
  w.patch((u,v)=>{const x=mix(-4.7,4.7,u),z=mix(-3.6,3.6,v);return[x,H(x,z),z]},{nu:110,nv:84,flip:true,mask:edge,mat:ground,coats:COATS.normal,dir:(p,n,u,v,R)=>[1,0,(R()-.5)*.6]});
  // the secret: three tiny lamps and mushrooms in the hollow
  w.group('secret',-26.4);for(const[a,b,r]of[[-.16,.02,.05],[.12,.10,.04],[.02,-.14,.045]]){const x=HOLE[0]+a,z=HOLE[1]+b,y=H(x,z);w.stroke([x,y,z],[x,y+.16,z],.018,'#F3E4C2',{br:'solid'});w.lathe([x,y+.14,z],[[r*1.9,0],[r*1.6,.04],[r*.8,.08],[0,.09]],{seg:12,rings:6,coats:COATS.small,size:.6,mat:()=>[hex('#F0703C'),hex('#9A4458'),.35]});w.stroke([x-.02,y+.02,z+.10],[x+.02,y+.02,z+.10],.03,'#FFE79A',{br:'round',glow:1})}
  // the stone; it turns, so both sides are painted and the underside is closed
  w.group('stone',-25.8);w.rock(ST,[.66,.56,.58],{part:1,both:true,closed:true,seed:5});
  // small things: trees, grass, a few flowers, always inside the outline and out of the stone's way
  for(const[x,z,r]of[[-2.2,-.9,.42],[-2.8,-.3,.30],[2.3,-1.2,.38]]){const y=H(x,z);w.group('tree',null,{sort:true,cast:true});w.tube([[x,y-.05,z],[x+.05,y+r*1.5,z]],.05,{mat:mat('#87675A')});w.leaves([[x,y+r*2.2,z,r],[x+r*.8,y+r*1.8,z,r*.7],[x-r*.8,y+r*1.9,z,r*.7]],{size:4.4,cols:['#6F8A3E','#98AC4E','#CCCB6E']})}
  w.group('grass',null,{sort:true,cast:true});for(let i=0;i<260;i++){const x=(R()*2-1)*4,z=(R()*2-1)*2.9;if(edge([x,0,z])<.2||Math.hypot(x-HOLE[0],z-HOLE[1])<.7||(x>0&&x<2.4&&Math.abs(z-.8)<.6))continue;w.tuft(x,H(x,z)-.01,z,{h:.10+.12*R(),n:7,r:.07,w:1.5});if(R()<.25)w.stroke([x-.015,H(x,z)+.17,z],[x+.015,H(x,z)+.18,z],.02,['#F2E3B8','#D86A8A','#F0B84A'][i%3],{br:'round'})}
 }})})();
