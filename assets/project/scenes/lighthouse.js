// ---------- the light on the rock, at night. The finger turns the lamp; where the light goes the night has its colours back ----------
(()=>{
const cam=Camera({el:36,az:0,dist:27,target:[0,1.05,-.1],half:5.45});
const LAMP=[-1.62,4.02,-1.25],TW=[-1.62,.78,-1.25];
const edge=p=>{const a=Math.atan2((p[2]+.1)/3.85,p[0]/5.0),r=Math.hypot(p[0]/5.0,(p[2]+.1)/3.85);return(.99+.035*Math.sin(3*a+2)+.03*Math.sin(4*a+.7)+.045*(fbm(Math.cos(a)*3+9,Math.sin(a)*3+2,3,3)-.5)*2-r)*4};
// the island: height above the sea, negative under it
const isl=(x,z)=>{const a=Math.atan2((z+1.35)/1.25,(x+1.75)/2.3),r=Math.hypot((x+1.75)/2.3,(z+1.35)/1.25);return 1+.10*Math.sin(3*a+1)+.07*Math.sin(5*a)-r};
const H=(x,z)=>{const e=isl(x,z);return -.25+.95*ss(-.12,.30,e)+.20*ss(.3,.8,e)+.12*(fbm(x*1.5,z*1.5,5,3)-.5)};
const TH=[2.62,.66],ang=o=>mix(TH[0],TH[1],o),dirOf=a=>[Math.cos(a),Math.sin(a)];
const onSea=(o,d)=>{const[c,s]=dirOf(ang(o));const q=cam.project([LAMP[0]+c*d,.0,LAMP[2]+s*d]);return[q[0],q[1]]};
const path=[0,.25,.5,.75,1].map(o=>onSea(o,mix(2.7,3.9,o)));
const WH=[2.25,.12,1.25];
place({id:'lighthouse',seed:8,dur:8.0,cam,sun:[-.62,.62,.42],level:0,soft:.005,reach:7,path,
 open:t=>ss5(1.9,5.0,t),
 finger(t){const o=this.open(t),[x,y]=along(path,o),a=1-ss5(1.25,1.9,t);return{x:x-a*.10,y:y-a*.14,a:ss(1.25,1.7,t)*(1-ss(5.3,5.9,t)),press:ss(1.75,1.95,t)*(1-ss(5.1,5.3,t))}},
 state(t,o){const w=ss(.72,1,o),a=ang(o)+.02*Math.sin(t*.9);return{p:[[a,1,.12,0],[mix(-1.25,0,w)+.05*Math.sin(t*1.5)*w,ss(.93,1,o),.10*Math.sin(t*1.1)*w,0],[...LAMP,0]],
   parts:{1:M.about(LAMP,M.ry(-a)),2:M.all(M.t(0,mix(-2.3,.0,w)+.045*Math.sin(t*1.5),0),M.about(WH,M.rz(.05*Math.sin(t*1.1)-(1-w)*.35))),3:M.all(M.t(mix(-.5,0,w),mix(-1.4,.0,ss(.88,1,o))+.04*Math.sin(t*1.7+1),0)),4:M.about([.15,0,1.05],M.all(M.t(0,.02*Math.sin(t*1.6),0),M.rz(.03*Math.sin(t*1.3)))),5:M.about([-3.6,0,1.0],M.all(M.t(0,.02*Math.sin(t*1.4+2),0),M.rz(.03*Math.sin(t*1.2+1))))}}},
 glsl:`void deform(inout vec3 p,inout vec3 n,int k,vec4 e){if(k==4){p.y+=.022*sin(p.x*2.1+uT*1.5)+.018*sin(p.z*3.-uT*1.2+p.x);p.x+=.045*sin(uT*.8+e.x);n=normalize(vec3(.10*cos(p.x*2.1+uT*1.5),1.,.10*cos(p.z*3.-uT*1.2+p.x)));}
  if(k==6){float w=fract(uT*.42+e.x);p.y+=w*(2.1-1.5*w)*(.8+.5*e.w)+uP[1].x;p.x+=e.y*w*1.1;p.z+=e.z*w*.8;}}
 float beam(vec3 p,float soft){vec2 d=p.xz-uP[2].xz;float l=length(d),a=atan(d.y,d.x)-uP[0].x;a=mod(a+3.14159,TAU)-3.14159;return smoothstep(.36+soft,.25,abs(a))*smoothstep(.15,.7,l)*(1.-.30*smoothstep(3.,8.,l));}`,
 cut:`bool cut(vec3 p,int k){return k==7&&p.y<-.03;}`,
 live:`float live(Surf s){if(s.kind==6){float w=fract(uT*.42+s.e.x);return uP[1].y*smoothstep(0.,.12,w)*(1.-smoothstep(.55,1.,w));}return 1.;}`,
 tone:`vec3 tone(Surf s){float b=beam(s.p,.03*s.seed);vec3 day=basic(s,vec3(1.,.9,.7),.2);vec3 c;
  if(s.kind==4){float w=noi(s.p.xz*vec2(1.3,5.)+vec2(uT*.25,uT*.3)),g=noi(s.p.xz*vec2(3.,13.)+vec2(-uT*.5,uT*.6)+s.seed);vec2 q=s.uv+vec2(.010*(w-.5),.03*(g-.5));vec4 r=texture(uRef,q);
   vec3 nt=mix(s.shade,s.lit,smoothstep(.30,.72,w));if(r.a>.5)nt=mix(nt,r.rgb*vec3(.9,.95,1.05),.62);nt=mix(nt,vec3(.62,.72,.90),.75*smoothstep(.80,.95,g)*(1.-.6*r.a));
   vec3 dy=mix(vec3(.16,.47,.52),vec3(.42,.72,.67),smoothstep(.25,.75,w));if(r.a>.5)dy=mix(dy,r.rgb,.35);dy=mix(dy,vec3(1.,.95,.76),.8*smoothstep(.66,.88,g));c=mix(nt,dy,b*.93);c=mix(c,c*.75,.6*(1.-s.ao));return c;}
  vec3 nt=basic(s,vec3(.8,.9,1.),.10)*vec3(.47,.555,.76)+vec3(.0,.015,.055);nt=mix(nt,s.lit,s.glow);
  float toward=max(smoothstep(-.1,.6,dot(s.n,normalize(uP[2].xyz-s.p))),.85*smoothstep(.0,.6,dot(s.n,uSun)));vec3 lt=mix(s.shade*1.12,s.lit,.10+.90*toward)*vec3(1.08,1.02,.92);lt*=1.-.35*(1.-s.ao);c=mix(nt,lt,b*(1.-s.glow)*step(s.p.y,3.4));
  // lamp and windows warm what stands close to them
  float hl=exp(-pow(length(s.p-uP[2].xyz)/.75,2.));c=mix(c,s.lit*vec3(1.05,.92,.68),.55*hl*(1.-s.glow));float cw=exp(-pow(length(s.p-vec3(-.38,1.0,-.45))/.55,2.));c=mix(c,s.lit*vec3(1.05,.86,.58),.75*cw*(1.-s.glow));return c;}`,
 build(w){const R=w.R;
  const seaM=(p,n,u,v,R)=>{const q=fbm(p[0]*.6,p[2]*1.4,3,3);return[jit(V.mix(hex('#3F5F94'),hex('#4F79A2'),q),R,.045),jit(V.mix(hex('#26366B'),hex('#2B4A78'),q),R,.04)]};
  w.patch((u,v)=>[mix(-5.6,5.6,u),0,mix(-4.6,4.4,v)],{nu:70,nv:50,flip:true,mat:seaM,mask:p=>Math.min(edge(p),1.5*(.08-H(p[0],p[2]))+.35),kind:4,e:(p)=>[p[0]*.8+p[2]*2,0,0,0],dir:'u',coats:[[30,8,2.4,'bristle',.05],[24,5,2.2,'bristle',.07],[16,2.6,1.2,'bristle',.1],[9,1.4,.3,'bristle',.1]],cast:false});
  // the island
  w.group('island',-9e3);const land=(p,n,u,v,R)=>{const e=isl(p[0],p[2]),y=p[1],g=ss(.30,.52,e+.25*(fbm(p[0]*2,p[2]*2,9,3)-.5)),pa=ss(.13,.06,Math.abs(p[0]+1.05-.55*Math.sin((p[2]+.6)*1.6))-.02)*ss(-1.0,-.6,p[2]);let l=V.mix(hex('#C9B79F'),hex('#A99C95'),fbm(p[0]*3,p[2]*3+y*3,8,3)),s=hex('#6C6F90');l=V.mix(l,V.mix(hex('#8FA04E'),hex('#B7B765'),fbm(p[0]*2.4,p[2]*2.4,6,3)),g);s=V.mix(s,hex('#56706C'),g);l=V.mix(l,hex('#E2CDA6'),pa);s=V.mix(s,hex('#8B829A'),pa);l=V.mix(l,hex('#7F8368'),ss(.16,.03,y));return[jit(l,R,.05),jit(s,R,.035)]};
  w.patch((u,v)=>{const x=mix(-4.6,1.1,u),z=mix(-3.1,.5,v);return[x,H(x,z),z]},{nu:80,nv:54,flip:true,mat:land,mask:p=>(p[1]+.10)*4,dir:(p,n,u,v,R)=>n[1]<.75?(R()<.6?[0,1,0]:[n[2],0,-n[0]]):[1,0,(R()-.5)*.5],coats:COATS.normal});
  w.group('rocks',null);[[-3.95,-.55,.42],[-3.5,-.05,.36],[-2.7,.22,.40],[-1.9,.30,.30],[-1.15,.18,.34],[.25,-.45,.40],[.45,-1.15,.46],[.15,-1.9,.42],[-.35,-2.4,.4],[-3.95,-1.35,.5],[-3.4,-2.3,.5],[-.45,.02,.26],[-3.15,.35,.2],[.85,-.7,.22],[-2.2,.55,.16],[1.0,-1.7,.18]].forEach(([x,z,r],i)=>{w.group('rock',null);w.rock([x,.06,z],[r*1.2,r*(.8+.3*R()),r],{seed:i*7+3})});
  // tower: courses of red and white, gallery, lantern, dome
  w.group('tower',null);const[tx,ty,tz]=TW;const band=(p)=>{const v=(p[1]-ty)/2.85;return Math.floor(v*5)%2==0?['#EFE6D6','#8C93B4']:['#C4493A','#6E3E62']};
  w.lathe([tx,ty-.1,tz],[[.60,0],[.60,.16],[.52,.18],[.47,1.1],[.40,2.2],[.36,2.95]],{seg:24,rings:20,dir:(p,n,u,v,R)=>R()<.7?[n[2],0,-n[0]]:[0,1,0],coats:COATS.fine,mat:(p,n,u,v,R)=>{const[a,b]=band(p),q=.10*fbm(p[0]*5,p[1]*4+p[2]*5,3,2);return[jit(V.mul(hex(a),1-q),R,.04),jit(hex(b),R,.04)]}});
  w.lathe([tx,ty+2.82,tz],[[.36,0],[.56,.08],[.56,.15],[.05,.16]],{seg:22,rings:8,coats:COATS.small,mat:mat('#E7DDCC','#7E86AA')});
  for(let i=0;i<14;i++){const a=i/14*TAU,x=tx+Math.cos(a)*.53,z=tz+Math.sin(a)*.53;w.stroke([x,ty+2.97,z],[x,ty+3.22,z],.012,'#5C4A5E',{br:'solid'});const b=a+TAU/14;for(const h of[3.10,3.22])w.stroke([x,ty+h,z],[tx+Math.cos(b)*.53,ty+h,tz+Math.sin(b)*.53],.010,'#6B566A',{br:'solid'})}
  w.lathe([tx,ty+2.97,tz],[[.27,0],[.27,.50]],{seg:12,rings:3,dir:'v',coats:COATS.small,mat:()=>[hex('#FFE7A0'),hex('#FFD070'),1]});for(let i=0;i<9;i++){const a=i/9*TAU+.2,x=tx+Math.cos(a)*.28,z=tz+Math.sin(a)*.28;w.stroke([x,ty+2.97,z],[x,ty+3.47,z],.014,'#6A3F4E',{br:'solid',n:[Math.cos(a),0,Math.sin(a)]})}
  w.lathe([tx,ty+3.45,tz],[[.34,0],[.33,.06],[.22,.22],[.05,.33],[.04,.42],[0,.44]],{seg:16,rings:10,coats:COATS.small,mat:mat(['#C4493A','#B23F38'],'#6A3A5C')});w.stroke([tx,ty+3.8,tz],[tx,ty+4.15,tz],.012,'#4C4362',{br:'solid'});
  for(const y of[.55,1.35,2.15])w.stroke([tx+.10,ty+y,tz+.52-y*.045],[tx+.10,ty+y+.2,tz+.52-y*.045],.055,'#FFD98A',{br:'solid',glow:1,tol:.1});w.stroke([tx-.12,ty-.02,tz+.60],[tx-.12,ty+.34,tz+.57],.10,'#5A3B4E',{br:'solid',tol:.12});
  // the keeper's cottage
  w.group('cottage',null);{const x=-.38,z=-1.0,y=.80,wl=mat(['#EFE4CF','#E0D2BC'],['#8A8FB2','#7F86AC'],{scale:3});w.box([x,y-.2,z],[1.0,.72,.72],{mat:wl,coats:COATS.small});const a=y+.52,rf=mat(['#8C5E57','#A3705F','#7C5358'],'#54486C',{scale:4});
    w.patch((u,v)=>[x-.58+1.16*u,a-.05+v*.48,z+.44-v*.44],{mat:rf,nu:5,nv:3,coats:COATS.small});w.patch((u,v)=>[x+.58-1.16*u,a-.05+v*.48,z-.44+v*.44],{mat:rf,nu:5,nv:3,coats:COATS.small});for(const s of[-1,1])w.patch((u,v)=>[x+s*.5,a+v*.43,z+(u-.5)*.72*(1-v)*s*-1],{mat:wl,nu:2,nv:2,coats:COATS.small});
    for(let i=0;i<5;i++)w.stroke([x-.57,a-.03+i*.10,z+.445-i*.092],[x+.57,a-.03+i*.10,z+.445-i*.092],.012,'#5B4464',{br:'solid',a:.6});w.box([x+.28,a+.22,z-.05],[.17,.42,.17],{mat:mat('#B5897A'),coats:COATS.small});
    for(const q of[-.27,.27]){w.stroke([x+q,y+.08,z+.37],[x+q,y+.32,z+.37],.085,'#FFD27A',{br:'solid',glow:1,tol:.08});w.stroke([x+q,y+.08,z+.385],[x+q,y+.32,z+.385],.010,'#7A5540',{br:'solid',tol:.08});w.stroke([x+q-.08,y+.2,z+.385],[x+q+.08,y+.2,z+.385],.010,'#7A5540',{br:'solid',tol:.08})}w.stroke([x,y-.1,z+.37],[x,y+.30,z+.37],.08,'#3F6476',{br:'solid',tol:.08})}
  w.group('fence',null);for(let i=0;i<12;i++){const x=-3.35+i*.13,z=-.62+.10*Math.sin(i*.5);w.stroke([x,H(x,z)-.03,z],[x,H(x,z)+.22,z],.017,'#F0E8DA',{br:'solid'});if(i<11)w.stroke([x,H(x,z)+.14,z],[x+.13,H(x+.13,z)+.14,z+.02],.010,'#E3DACB',{br:'solid'})}
  w.group('grass',null,{sort:true,cast:true});for(let i=0;i<130;i++){const x=-4+R()*4.3,z=-2.5+R()*2.6;if(isl(x,z)<.38)continue;w.tuft(x,H(x,z)-.02,z,{h:.10+.13*R(),n:8,r:.07,w:1.6,cols:['#94A552','#B4B968','#6F8A50']})}
  // jetty and two boats
  w.group('jetty',null);{const wd=mat(['#A98564','#BC9A74','#93735C'],'#5F5777',{scale:4});for(let i=0;i<15;i++){const z=-.10+i*.115;w.box([-.62+.004*i,.30,z],[.52,.05,.095],{mat:wd,coats:COATS.small,size:.8})}for(const[x,z]of[[-.86,.4],[-.36,.4],[-.84,1.0],[-.34,1.0],[-.82,1.55],[-.32,1.55]])w.beam([x,-.25,z],[x,.46,z],.075,{mat:wd})}
  const boat=(x,z,L,c,part,yaw)=>{w.group('boat',null);const hull=(u,v)=>{const s=u*2-1,b=(1-Math.pow(Math.abs(s),2.4)),a=(v*2-1);return[s*L/2*(1+.05*Math.abs(a)),-.10+.26*Math.pow(Math.abs(a),1.7)+.10*s*s,a*.20*L*.95*Math.pow(b,.6)]};w.at(M.all(M.t(x,.02,z),M.ry(yaw)),w=>{w.patch(hull,{nu:14,nv:8,part,both:true,flip:true,dir:'u',coats:COATS.small,mat:(p,n,u,v,R)=>{const o=Math.abs(v*2-1)>.80;return[jit(o?hex(c):hex('#C9A57A'),R,.05),jit(o?V.mix(hex(c),hex('#4C4A78'),.6):hex('#6A5B78'),R,.04)]}});for(const s of[-.2,.12])w.box([s*L,.05,0],[.09,.03,.17*L*2],{part,mat:mat('#D8BA8C'),coats:COATS.small,size:.7});for(const a of[-1,1])for(let i=0;i<8;i++){const p=hull(i/8,a<0?0:1),q=hull((i+1)/8,a<0?0:1);w.stroke(p,q,.018,'#F1E4CB',{part,br:'solid'})}})};
  boat(.15,1.05,.95,'#3E7C8C',4,.35);boat(-3.6,1.0,.8,'#B8503E',5,-.5);
  // a mother whale and her calf
  const whale=(c,S,part,order,yaw)=>{w.group('whale',order);w.at(M.all(M.t(...c),M.ry(yaw),M.s(S)),w=>{
    // spine: chin low at the left, back high, going down into the water at the right
    const sp=s=>[-1.30+2.35*s,-.02+.30*Math.sin(Math.PI*clamp(.18+s*.80))-.40*ss(.60,1,s)+.16*ss(.34,0,s),0],rad=s=>.04+.44*Math.pow(Math.sin(Math.PI*Math.pow(clamp(s*.86+.045),.62)),.8);
    w.patch((u,v)=>{const a=u*TAU,q=sp(v),r=rad(v),fl=ss(.32,.0,v);return[q[0],q[1]+Math.sin(a)*r*(1-.26*fl),q[2]+Math.cos(a)*r*(.95-.08*fl)]},{nu:26,nv:34,wrap:true,flip:true,part,kind:7,dir:'v',coats:[[17,5,2.6,'bristle',.06],[11,2.8,1.6,'bristle',.08],[7,1.5,.5,'bristle',.12]],mat:(p,n,u,v,R)=>{const a=((u%1)+1)%1,bel=ss(.10,-.18,Math.sin(a*TAU)+.25*ss(.5,.9,v)-.1*ss(.4,.0,v)),gr=Math.sin(a*TAU*15)>.0?1:0;let l=V.mix(hex('#55809E'),hex('#86B2C4'),fbm(p[0]*3,p[2]*3+p[1]*2,5,3)),s=hex('#33466F');const b=bel*ss(.62,.45,v);l=V.mix(l,gr?hex('#EBE4D6'):hex('#A9B8C2'),b);s=V.mix(s,hex('#7F8DB0'),b);return[jit(l,R,.045),jit(s,R,.035)]}});
    const N=[-.2,.6,.75];// eye, mouth line, knobs on the snout, small back fin
    const pt=(s,a,k=1.02)=>{const q=sp(s),r=rad(s)*k,f=ss(.32,.0,s);return[q[0],q[1]+Math.sin(a)*r*(1-.26*f),Math.cos(a)*r*(.95-.08*f)]},E=pt(.235,.12);w.stroke(V.add(E,[-.022,0,0]),V.add(E,[.022,0,0]),.044,'#1A2034',{part,kind:7,br:'round',n:N,tol:.25});w.stroke(V.add(E,[-.004,.018,.03]),V.add(E,[.012,.018,.03]),.013,'#FFFFFF',{part,kind:7,br:'round',n:N,tol:.3,glow:1});w.stroke(V.add(E,[-.06,.055,.01]),V.add(E,[.05,.06,.01]),.012,'#D5E4E6',{part,kind:7,br:'solid',n:N,tol:.25});
    for(let i=0;i<6;i++){const a=i/6,b=(i+1.6)/6;w.stroke(pt(.01+.19*a,.10-.34*a),pt(.01+.19*b,.10-.34*b),.014,'#25375E',{part,kind:7,br:'solid',n:N,tol:.25})}
    for(let i=0;i<16;i++){const s=.03+.21*R(),q=sp(s),r=rad(s),a=.25+1.0*R();w.stroke([q[0]-.012,q[1]+Math.sin(a)*r*.8,Math.cos(a)*r*.92],[q[0]+.012,q[1]+Math.sin(a)*r*.8,Math.cos(a)*r*.92],.017,'#B9CBD2',{part,kind:7,br:'round',n:N,tol:.15})}
    w.patch((u,v)=>[.42+u*.30+v*.10,.20+v*.17*(1-u)-.10*u,.0+.03*(1-v)],{nu:4,nv:3,part,kind:7,both:true,mat:mat('#577C98','#33466F'),coats:COATS.small});
    // the long pale flipper resting on the water, and the tail held up behind
    w.patch((u,v)=>{const l=u;return[-.42+l*.38+.13*(v-.5)*(1-l*.6),-.02+.30*l-.32*l*l+.03*Math.sin(l*6),.36+l*.75]},{nu:8,nv:3,part,kind:7,both:true,mat:mat(['#E9E6DC','#CBD5DA'],'#7D8DB2',{scale:3}),coats:COATS.small,dir:'u'});
    w.tube([[1.05,-.55,-.05],[1.22,-.15,-.06],[1.36,.24,-.07],[1.44,.52,-.08]],s=>.17-.115*s,{part,kind:7,mat:mat(['#55809E','#86B2C4'],'#33466F'),coats:COATS.fine,seg:10});
    for(const s of[-1,1])w.patch((u,v)=>{const l=u;return[1.45+s*l*.62+.03*v,.50+.30*Math.pow(l,.8)-.10*l*l+v*(.24*(1-l*.85))-.07*Math.sin(l*Math.PI),-.09+s*l*.05-v*.05]},{nu:8,nv:3,part,kind:7,both:true,mat:(p,n,u,v,R)=>[jit(V.mix(hex('#557C97'),hex('#C9D6D8'),ss(.25,.05,v)*.4+.3*ss(.7,1,u)),R,.05),jit(hex('#3A4E78'),R,.03)],coats:COATS.small,dir:'u'})})};
  whale(WH,1.42,2,-23.5,.30);whale([3.0,.02,2.45],.62,3,-22,.42);
  // spray and rings of foam
  w.group('spout',5e2);for(let i=0;i<150;i++){const p=[WH[0]-.78+(R()-.5)*.04,.62,WH[2]+.25],a=(R()-.5)*1.3,s=.02+.035*R();w.stroke(V.add(p,[-s*.5,-s,0]),V.add(p,[s*.5,s,0]),s*.75,R()<.5?'#FFF8E6':'#CFE3E4',{kind:6,e:[R(),a*.8,(R()-.5)*.8,R()],br:'round',a:.75,glow:.75,shade:'#B9CCDA',tol:.4})}
  w.group('foam',-8e3);for(const[c,rx,rz,n]of[[[-1.75,-1.35],2.62,1.50,260]])for(let i=0;i<n;i++){const a=R()*TAU,k=1+.10*Math.sin(3*a+1)+.07*Math.sin(5*a),x=c[0]+Math.cos(a)*rx*k*(.97+.06*R()),z=c[1]+Math.sin(a)*rz*k*(.97+.07*R());if(H(x,z)>.02)continue;const t=[-Math.sin(a)*rx,0,Math.cos(a)*rz],d=V.mul(V.norm(t),.05+.08*R());w.stroke(V.sub([x,.02,z],d),V.add([x,.02,z],d),.012+.012*R(),'#F4F1E6',{shade:'#8FA6CC',n:[0,1,0],kind:4,e:[R()*6,0,0,0],br:'dry',a:.8,glow:0})}
  // the light itself: long dry strokes, hung on the lamp and turned with it
  w.group('beam',1e3);const[lx,ly,lz]=LAMP;for(let i=0;i<120;i++){const a=(R()-.5)*.52,r0=.35+3.2*R()*R(),r1=r0+1.5+2.6*R(),dn=-.50*(.75+.5*R()),q=r=>[lx+Math.cos(a)*r,ly+dn*r+.02,lz+Math.sin(a)*r];if(r1>7.2)continue;w.stroke(q(r0),q(r1),.05+.05*r0,'#FFF0B8',{part:1,br:'dry',a:.04+.04*R(),glow:1,tol:.6})}
  w.stroke([lx-.42,ly-.3,lz+.3],[lx+.42,ly-.3,lz+.3],.42,'#FFF1BE',{br:'round',a:.20,glow:1,tol:2});
 }})})();
