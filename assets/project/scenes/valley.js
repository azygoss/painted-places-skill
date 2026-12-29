// ---------- the valley of stone chimneys. A pull upwards fills the cloth lying in the grass; the balloons take the morning up with them ----------
(()=>{
const cam=Camera({el:33,az:-8,dist:27,target:[.1,1.45,-.35],half:5.45});
const edge=p=>{const a=Math.atan2((p[2]+.2)/3.75,p[0]/5.0),r=Math.hypot(p[0]/5.0,(p[2]+.2)/3.75);return(.985+.045*Math.sin(3*a+1)+.03*Math.sin(5*a+2.2)+.05*(fbm(Math.cos(a)*3+5,Math.sin(a)*3+2,3,3)-.5)*2-r)*4};
const path=x=>1.55+.45*Math.sin(x*.75+.6)-.12*x;                         // z of the footpath
const H=(x,z)=>{const back=ss(-.7,-3.2,z+.35*Math.sin(x*1.1)),fl=Math.abs(Math.sin(x*2.1+.9*Math.sin(z*1.3)+fbm(x,z,4,2)*2.2));
  let h=.16*(fbm(x*.7,z*.7,11,3)-.45)+back*(1.05+.55*Math.sin(x*.9+2.1))*(1-.42*fl*fl)+ss(3.0,4.7,x)*.45+ss(-3.0,-4.6,x)*.35;return h-.05*ss(.34,.1,Math.abs(z-path(x)))};
const BAL=[// x, z, radius, height it climbs, start, colours, pattern
 [-2.05,1.15,1.02,3.05,.00,['#C9452F','#F3E3C0','#E39A33'],0],
 [1.35,1.55,.92,2.05,.10,['#2F7F86','#F4E8CC','#E8B94A'],1],
 [3.15,.10,.76,3.55,.20,['#7B4A8C','#E58A54','#F2D9A0'],2],
 [-.35,-1.95,.52,4.35,.16,['#D9623F','#F6E6C6','#3E6E8E'],1],
 [-3.65,-.55,.44,4.55,.28,['#E3A73C','#B73F3A','#F4E4C4'],0]];
// round, a little wider above the middle, drawn in to a mouth
const prof=v=>{const a=v*Math.PI;return[Math.sin(Math.pow(v,1.32)*Math.PI)+.17*(1-v)*(1-v),-1.22*Math.cos(a*.985)+.02]};
const STONE=['#E9CDB2','#E3BFA6','#EFDCC2','#D9AF9B'],STONES=['#A294AE','#9490AE','#B09DA8'];
place({id:'valley',seed:4,dur:8.2,cam,sun:[-.86,.42,.30],reach:7.6,soft:.004,
 open:t=>ss5(2.1,5.4,t),
 path:[[.02,-.42],[.05,-.20],[.02,.06],[.07,.34]],
 finger(t){const o=this.open(t),[x,y]=along(this.path,o);return{x:x-(1-ss5(1.3,2.0,t))*.10,y:y-(1-ss5(1.3,2.0,t))*.12,a:ss(1.3,1.8,t)*(1-ss(5.7,6.3,t)),press:ss(1.9,2.15,t)*(1-ss(5.5,5.7,t))}},
 state(t,o){const p=BAL.map(([x,z,r,up,st],i)=>{const f=ss(st,st+.52,o),l=ss(st+.34,1.22,o)*up+f*.05*Math.sin(t*1.1+i*2);return[f,l,.10*l*Math.sin(i*2.3+.5)+.03*Math.sin(t*.7+i)*f,0]});p.push([o,.75+.25*Math.sin(t*9)*Math.sin(t*5.3),0,0]);
   return{p,sun:[-.90+.16*o,.30+.26*o,.22+.10*o]}},
 glsl:`void deform(inout vec3 p,inout vec3 n,int k,vec4 e){vec4 b=uP[int(e.x+.1)];vec3 c=vec3(e.y,e.w,e.z);float f=b.x;
  if(k==2){vec3 q=p-c;float r=length(q.xz),a=atan(q.z,q.x);float s=mix(.085,1.,f);float cr=(1.-f)*(1.-f);
   q.xz*=mix(.94,1.,f)*(1.+cr*.12*sin(a*3.+e.x*2.)+cr*.05*sin(a*7.+1.));q.y=q.y*s+cr*(.05*sin(a*5.+r*7.+e.x)+.05*sin(q.x*9.+q.z*4.));q.x+=sin(q.y*2.4+uT*2.6+e.x)*.10*f*(1.-f)*3.;
   n=normalize(vec3(n.x,n.y/max(s,.22),n.z));n.x+=cr*.7*cos(a*5.+r*7.+e.x);n.z+=cr*.5*sin(q.x*9.);n=normalize(n);p=c+q;}
  p.y+=b.y;p.x+=b.z;}`,
 live:`float live(Surf s){if(s.kind==3)return smoothstep(.35,.7,uP[int(s.e.x+.1)].x);if(s.kind==2&&s.n.y<-.05)return smoothstep(.12,.4,uP[int(s.e.x+.1)].x);return 1.;}`,
 tone:`vec3 tone(Surf s){float d=uP[5].x;vec3 c=basic(s,vec3(1.,.90,.70),.26+.10*d);if(s.kind==2){vec4 b=uP[int(s.e.x+.1)];float g=b.x*(1.-smoothstep(-.2,1.1,s.p.y-b.y-s.e.w));c=mix(c,s.lit*vec3(1.10,.96,.72)+vec3(.10,.05,.0),g*.55*uP[5].y);}
  return c*mix(vec3(.90,.89,.99),vec3(1.025,1.0,.96),d);}`,
 build(w){const R=w.R;
  const ground=(p,n,u,v,R)=>{const[x,,z]=p,q=fbm(x*.8+3,z*1.1,21,3),bk=ss(-.4,-1.7,z+.3*Math.sin(x*1.3)),st=Math.sin(p[1]*13+fbm(x*2,z*2,8,2)*4);let l,s;
    if(Math.abs(z-path(x))<.20+.05*Math.sin(x*5)){l=V.mix(hex('#EBD6B4'),hex('#DDBE98'),q);s=hex('#A9A0B0')}
    else{const g=ss(.36,.60,q)*(1-bk);l=V.mix(V.mix(hex('#DDBB8C'),hex('#D2A584'),ss(.3,.7,fbm(x*2,z*2,31,2))),V.mix(hex('#A9A85C'),hex('#C6BC6E'),fbm(x*3,z*3,33,2)),g);s=V.mix(hex('#978B9C'),hex('#65807A'),g*.8);
      const rk=V.mix(V.mix(hex('#EBCFB6'),hex('#DDAE9A'),ss(.42,.62,q)),hex('#F3E3CC'),ss(.2,.9,st)*.55);l=V.mix(l,rk,bk);s=V.mix(s,hex('#9F93AF'),bk)}
    return[jit(l,R,.045),jit(s,R,.03)]};
  w.patch((u,v)=>{const x=mix(-5.5,5.5,u),z=mix(-4.5,4.1,v);return[x,H(x,z),z]},{nu:120,nv:90,flip:true,mat:ground,mask:edge,coats:COATS.broad,dir:(p,n,u,v,R)=>{const bk=ss(-.4,-1.7,p[2]);return R()<bk*.75?[n[0]*.3,-1,.5]:[1,0,-.10+.35*Math.cos(p[0]*.75+.6)*ss(1.2,.2,Math.abs(p[2]-path(p[0])))]}});
  // stone chimneys
  const chim=(x,z,h,r,cap,o={})=>{const y=H(x,z)-.12,s=x*7+z*3;w.group('chimney',null);const wob=(a,yy)=>1+.13*(fbm(Math.cos(a)*1.4+s,Math.sin(a)*1.4+yy*1.1,7,3)-.5)*2+.05*Math.sin(a*5+s+yy*1.5);
    const P=[[r*1.35,0],[r*1.10,h*.14],[r*.92,h*.36],[r*.70,h*.62],[r*.50,h*.80],[r*.44,h*.88]];w.lathe([x,y,z],cap?P:[...P.slice(0,4),[r*.34,h*.86],[r*.05,h]],{wob,seg:22,rings:14,mat:(p,n,u,v,R)=>{const b=Math.sin(p[1]*9+fbm(p[0]*2,p[2]*2,3,2)*5),q=fbm(p[0]*1.5+s,p[1]*2,9,3);return[jit(V.mix(hex(STONE[Math.floor(q*3.99)]),hex('#F5E7D0'),.45*ss(.2,.9,b)),R,.045),jit(hex(STONES[Math.floor(q*2.9)]),R,.035)]},dir:(p,n,u,v,R)=>R()<.86?[(R()-.5)*.3,1,0]:[n[2],0,-n[0]],coats:COATS.normal,lean:o.lean});
    if(cap){const q=o.cap??1,c=[[.05,h*.84],[r*.60,h*.85],[r*(.70+.12*q),h*.89],[r*.66,h*(.93+.02*q)],[r*.36,h*(.96+.07*q)],[r*.10,h*(1+.14*q)],[0,h*(1.005+.15*q)]];w.lathe([x+(o.lean?o.lean[0]*.86:.02),y,z+(o.lean?o.lean[1]*.86:0)],c,{wob:(a,yy)=>1+.16*(fbm(Math.cos(a)*1.7+s,Math.sin(a)*1.7+yy,17,2)-.5)*2,seg:18,rings:10,mat:mat(['#A98978','#8F7568','#C09E86'],['#5F5878','#54506F'],{scale:2}),dir:(p,n,u,v,R)=>R()<.6?[n[2],0,-n[0]]:[0,1,0]})}
    // doors and dovecotes cut into the stone
    const face=(yy,off)=>{const v=yy/h,i=P.findIndex(q=>q[1]>yy),a=P[Math.max(0,i-1)],b=P[Math.max(1,i)],rr=mix(a[0],b[0],clamp((yy-a[1])/(b[1]-a[1])))*1.03,an=Math.PI/2+off,lx=o.lean?o.lean[0]*(yy/P.at(-1)[1])**1.6:0;return[[x+lx+Math.cos(an)*rr,y+yy,z+Math.sin(an)*rr],[Math.cos(an),.1,Math.sin(an)]]};
    for(const[yy,off,sz]of o.win||[]){const[q,n]=face(yy,off);w.stroke(V.mad([q[0],q[1]-sz,q[2]],n,.02),V.mad([q[0],q[1]+sz,q[2]],n,.02),sz*.62,'#4B3F5C',{shade:'#3B3656',br:'solid',n,tol:.1});w.stroke(V.mad([q[0]-sz*.75,q[1]+sz*1.15,q[2]],n,.03),V.mad([q[0]+sz*.75,q[1]+sz*1.15,q[2]],n,.03),sz*.20,'#F8EBD2',{br:'solid',n,tol:.1});w.stroke(V.mad([q[0]-sz*.6,q[1]-sz*1.05,q[2]],n,.03),V.mad([q[0]+sz*.6,q[1]-sz*1.05,q[2]],n,.03),sz*.16,'#EBD3B4',{br:'solid',n,tol:.1})}};
  chim(-3.25,-1.75,2.7,.64,1,{cap:.5,lean:[-.12,0],win:[[.45,-.1,.17],[1.15,.25,.09],[1.15,-.15,.09],[1.55,.05,.07]]});chim(-2.3,-2.3,3.45,.70,1,{cap:1,lean:[.14,0],win:[[1.0,.1,.12],[1.5,-.1,.09],[1.5,.25,.09]]});chim(-1.45,-2.75,2.35,.72,0,{lean:[.1,0]});chim(-.75,-3.0,1.75,.60,0);
  chim(.45,-2.8,2.75,.62,1,{cap:.35,lean:[-.16,0],win:[[.95,-.2,.13],[.95,.2,.13],[1.5,0,.09]]});chim(1.5,-2.35,3.85,.80,1,{cap:.8,lean:[.10,0],win:[[.55,0,.20],[1.35,-.2,.11],[1.35,.2,.11],[1.85,0,.09],[2.3,.1,.07]]});chim(2.65,-2.6,2.9,.74,0,{lean:[.12,0],win:[[.9,0,.11],[1.3,.2,.08]]});chim(2.2,-2.95,3.2,.60,0,{lean:[-.05,0]});
  chim(3.65,-1.75,2.25,.66,1,{cap:.3,lean:[.2,0],win:[[.42,-.1,.17],[1.0,.1,.09]]});chim(-4.15,-.95,1.3,.46,1,{cap:.6,lean:[-.1,0]});chim(4.4,-.75,1.05,.42,0);chim(-.02,-1.35,1.1,.42,1,{cap:.4,lean:[.1,0],win:[[.4,0,.10]]});chim(-1.75,-1.75,1.3,.46,0);chim(3.05,-1.95,1.5,.5,0);
  // a stone house at the foot of the rocks, with a flat roof and a wooden ladder
  w.group('house',null);{const x=2.35,z=-1.05,y=H(x,z)-.1,ms=mat(['#EAD2AE','#DDBD95','#F1DFC0'],['#96839F','#8B7DA0'],{scale:3});w.box([x,y,z],[1.15,.85,.75],{mat:ms,coats:COATS.small});w.box([x,y+.85,z],[1.25,.09,.85],{mat:mat('#D9B48C'),coats:COATS.small});w.box([x+.72,y,z+.1],[.5,.5,.6],{mat:ms,coats:COATS.small});
    for(const[a,b,s]of[[-.25,.0,.3],[.22,.38,.15],[.72,.12,.17]]){const q=[x+a,y+b,z+.39+(a>.6?.03:0)];w.quad(q,V.add(q,[s*.75,0,0]),V.add(q,[s*.75,s*1.5,0]),V.add(q,[0,s*1.5,0]),{mat:mat('#5B6F86','#43476B'),coats:COATS.small,over:.3});w.stroke(V.add(q,[-.03,s*1.55,.02]),V.add(q,[s*.75+.03,s*1.55,.02]),.018,'#FBF0D8',{br:'solid'})}
    for(const s of[0,.16])w.beam([x-.72+s,y,z+.62],[x-.62+s,y+1.05,z+.44],.03,{mat:mat('#9A6B45')});for(let i=1;i<7;i++)w.stroke([x-.72+i*.0145,y+i*.15,z+.62-i*.026],[x-.55+i*.0145,y+i*.15,z+.62-i*.026],.012,'#A97A50',{br:'solid'})}
  // poplars and orchard trees
  const poplar=(x,z,h,c)=>{const y=H(x,z);w.group('poplar',null,{sort:true,cast:true});w.tube([[x,y-.05,z],[x,y+h*.4,z]],.035,{mat:mat('#8A6A55')});const l=[];for(let i=0;i<6;i++){const u=i/5;l.push([x+.03*Math.sin(i*2),y+h*(.22+.72*u),z,h*.135*(Math.sin(Math.PI*(.18+.76*u)))+.02])}w.leaves(l,{size:4.2,density:1.0,cols:c||['#6E8A3C','#94A848','#C5C566'],flat:1.35,sway:.03,dir:(n,R)=>[n[0]*.4+(R()-.5)*.5,1,n[2]*.4]})};
  [[-4.0,.35,1.45],[-3.72,.62,1.15],[4.15,.75,1.5],[3.9,1.0,1.1],[4.42,.45,1.2],[1.0,-1.5,1.35],[.78,-1.32,1.05]].forEach(q=>poplar(...q));
  const tree=(x,z,r)=>{const y=H(x,z);w.group('tree',null,{sort:true,cast:true});w.tube([[x,y-.05,z],[x+.04,y+r*.8,z],[x-.02,y+r*1.4,z]],.04,{mat:mat('#87675A')});w.leaves([[x,y+r*1.7,z,r],[x+r*.7,y+r*1.45,z+.05,r*.65],[x-r*.65,y+r*1.5,z,r*.7]],{size:4.2,cols:['#75893F','#9CAA4E','#CBC46C']})};
  [[-3.1,2.1,.24],[-.95,2.75,.22],[2.75,2.45,.25],[-1.0,-.55,.22],[.35,-.35,.20],[3.55,1.75,.2]].forEach(q=>tree(...q));
  // vine rows on the slope in front, tufts, stones along the path
  w.group('small',null,{sort:true,cast:true});for(let r=0;r<4;r++)for(let i=0;i<11;i++){const x=.0+i*.21-r*.10,z=2.45+r*.27-i*.030;if(edge([x,0,z])<.25)continue;w.tuft(x,H(x,z)-.02,z,{h:.17,n:11,r:.07,w:3.0,cols:['#7F9A45','#A3B254','#5F8147'],lean:1.6})}
  for(let i=0;i<190;i++){const x=(R()*2-1)*4.8,z=-.9+R()*4.2;if(edge([x,0,z])<.15||Math.abs(z-path(x))<.26)continue;w.tuft(x,H(x,z)-.01,z,{h:.09+.13*R(),n:7,r:.07,w:1.5,cols:R()<.3?['#C9A25A','#DDBE78']:['#99A14E','#BDB866','#738B4A']})}
  const f=['#D8593C','#F2D9A8','#C66A8B'];for(let i=0;i<150;i++){const x=(R()*2-1)*4.6,z=.2+R()*3;if(edge([x,0,z])<.2||fbm(x*1.3,z*1.3,77,2)<.52)continue;const y=H(x,z)+.05+.05*R();w.stroke([x-.018,y,z],[x+.018,y+.01,z],.016,f[i%3],{br:'round'})}
  for(let i=0;i<70;i++){const x=(R()*2-1)*4.7,z=path(x)+(R()<.5?-1:1)*(.24+.08*R()),s=.03+.045*R();if(edge([x,0,z])<.1)continue;w.blob([x,H(x,z)+s*.3,z],[s*1.3,s,s],{nu:7,nv:5,mat:mat(['#E9D8BE','#D2B9A4'],'#8D7FA2'),coats:COATS.small,size:.6})}
  // the balloons, each drawn full size where its cloth lies; deform() lets the air out
  BAL.forEach(([x,z,r,up,st,c,pt],i)=>{const y=H(x,z)+.07,cy=y+.0;c=c.map(hex);w.group('balloon'+i,i==3?-26.4:i==4?-25:-22+i*.05);const e=[i,x,z,cy],G=pt==1?14:12;
    const cl=(u,v)=>{const g=Math.floor(u*G);if(pt==0){if(v>.44&&v<.60)return c[2];return c[g%2]}if(pt==1){const zz=v+.07*Math.abs(((u*G)%1)*2-1);return zz>.72?c[0]:zz>.60?c[2]:zz>.46?c[1]:zz>.36?c[0]:zz>.29?c[1]:c[0]}return v>.80?c[1]:c[g%3]};
    // lifted by .9 r so that the lowest point is the mouth
    w.patch((u,v)=>{const[a,h]=prof(v),q=-u*TAU,b=1+.018*Math.abs(Math.sin(u*G*Math.PI));return[x+Math.cos(q)*a*r*b,cy+(h+1.22)*r*.98,z+Math.sin(q)*a*r*b]},{nu:G*3,nv:22,wrap:true,kind:2,e,both:true,mat:(p,n,u,v,R)=>{const k=cl((u%1+1)%1,v),s=((u*G)%1+1)%1,l=V.mix(k,V.mul(k,.82),.6*ss(.3,.0,Math.min(s,1-s)));return[jit(l,R,.045),jit(V.mix(V.mul(k,.60),hex('#5E5C92'),.42),R,.03)]},dir:'v',coats:[[13,5,2.6,'bristle',.05],[9,3.4,2.0,'bristle',.07],[6,2,.9,'bristle',.1]],tol:.02});
    const by=cy-.40*r,rp={kind:3,e,mat:mat(['#A56E3F','#C08B52'],'#6A5068'),coats:COATS.small,size:.8,cast:false};
    w.box([x,by-.10*r,z],[.34*r,.26*r,.30*r],rp);w.box([x,by+.15*r,z],[.38*r,.045*r,.34*r],{...rp,mat:mat('#6E4630')});for(const[a,b]of[[-1,1],[1,1],[1,-1],[-1,-1]])w.stroke([x+a*.16*r,by+.18*r,z+b*.14*r],[x+a*.17*r,cy+.08*r,z+b*.16*r],.009,'#6B5148',{kind:3,e,br:'solid'});
    w.stroke([x,by+.26*r,z+.05],[x,by+.50*r,z+.05],.05*r,'#FFE9A8',{kind:3,e,br:'taper',glow:1,a:.9})});
 }})})();
