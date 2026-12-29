// ---------- the renderer: hidden mesh -> depth, shadow, mirror; one light value per stroke; then the strokes ----------
const PAPER=hex('#F1EADB');
const COMMON=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;
const float TAU=6.2831853;
uniform float uT,uOpen;uniform vec4 uP[8];uniform mat4 uM[24];uniform vec3 uSun;uniform vec4 uTr[48];uniform int uTn;
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
float h21(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float noi(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
vec3 unpack(float c){return vec3(floor(c/65536.),floor(mod(c,65536.)/256.),mod(c,256.))/255.;}
struct Surf{vec3 p,n,lit,shade;float sh,ao,glow;vec4 e;int kind;vec2 uv;float seed;};
`;
// movement: rigid part first, then the scene's own deform(). kind 1 is a breeze and always there
const MOVE=scene=>`
${scene.glsl||''}
void move(inout vec3 p,inout vec3 n,float id,vec4 e){int k=int(id+.01)/64,m=int(id+.01)-k*64;if(m>0){p=(uM[m]*vec4(p,1)).xyz;n=mat3(uM[m])*n;}
 if(k==1){float a=sin(uT*1.3+e.x)*.6+sin(uT*2.17+e.x*1.7)*.4;float h=e.w>0.?clamp((p.y-e.z)/e.w,0.,1.):1.;p.x+=a*e.y*h;p.z+=.4*e.y*h*sin(uT*1.7+e.x*2.3);}
 else if(k>1)deform(p,n,k,e);}
`;
const NO_DEFORM='void deform(inout vec3 p,inout vec3 n,int k,vec4 e){}';
const TONE_DEFAULT=`vec3 tone(Surf s){return basic(s,vec3(1.,.93,.76),.22);}`;
const LIGHT=`
uniform sampler2D uSh;uniform mat4 uSVP;uniform sampler2D uRef;uniform float uSoft;
float shadow(vec3 p,vec3 n,float sd,int taps){vec4 q=uSVP*vec4(p+n*.035,1);vec3 c=q.xyz*.5+.5;if(c.x<0.||c.x>1.||c.y<0.||c.y>1.)return 1.;float s=0.;float a0=sd*TAU;for(int i=0;i<8;i++){if(i>=taps)break;float r=sqrt((float(i)+.5)/float(taps)),a=a0+2.4*float(i);s+=texture(uSh,c.xy+vec2(cos(a),sin(a))*r*uSoft).r+.0016>c.z?1.:0.;}return s/float(taps);}
vec3 basic(Surf s,vec3 sunC,float hi){float l=max(dot(s.n,uSun),0.)*s.sh;float k=smoothstep(.03,.46,l);vec3 c=mix(s.shade,s.lit,k);c=mix(c,c*.72+sunC*.36,hi*smoothstep(.5,.98,l)*2.);c=mix(c,c*vec3(.50,.50,.66),.78*(1.-s.ao));return mix(c,s.lit,s.glow);}
`;
const MESH_VS=s=>COMMON+MOVE(s)+`in vec3 aP;in vec3 aN;in vec3 aL;in vec2 aS;in vec4 aE;uniform mat4 uVP;uniform float uPass;
out vec3 vP,vN;out vec3 vL,vS;out vec2 vK;out vec4 vE;flat out float vI;out float vG;
void main(){vec3 p=aP,n=aN;float id=floor(aS.x);move(p,n,id,aE);vP=p;vN=n;vL=unpack(aL.x);vS=unpack(aL.y);vG=aL.z;vE=aE;vI=id;gl_Position=uVP*vec4(p,1);vK=vec2(aS.y,gl_Position.w);if(uPass>.5&&uPass<1.5&&fract(aS.x)>.1)gl_Position=vec4(2,2,2,1);}`;
const MESH_FS=s=>COMMON+LIGHT+`${s.glsl||NO_DEFORM}
uniform float uPass,uLevel;uniform vec3 uEye;in vec3 vP,vN,vL,vS;in vec2 vK;in vec4 vE;flat in float vI;in float vG;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
${s.tone||TONE_DEFAULT}
${s.cut||'bool cut(vec3 p,int k){return false;}'}
void main(){if(vK.x<.10+.16*noi(vP.xz*7.))discard;if(cut(vP,int(vI)/64))discard;if(uPass>.5&&uPass<1.5){o0=vec4(1);return;}if(uPass>1.5&&vP.y<uLevel+.004)discard;
 Surf S;S.p=vP;S.n=normalize(vN);if(dot(S.n,S.n)<.5)S.n=vec3(0,1,0);if(dot(S.n,uEye-vP)<0.)S.n=-S.n;S.lit=vL;S.shade=vS;S.glow=vG;S.ao=1.;S.e=vE;S.kind=int(vI)/64;S.uv=vec2(0);S.seed=h21(floor(vP.xz*31.));S.sh=shadow(vP,S.n,noi(vP.xz*40.),4);
 o0=vec4(clamp(tone(S),0.,1.),1);o1=vec4(vK.y,0,0,1);}`;
const FULL_VS=`#version 300 es
in vec2 aP;out vec2 vP;void main(){vP=aP;gl_Position=vec4(aP,0,1);}`;
// one texel per stroke: its single flat colour and how much of it there is
const STROKE_IN=`uniform sampler2DArray uD;uniform int uTW;vec4 F(int i,int l){return texelFetch(uD,ivec3(i%uTW,i/uTW,l),0);}`;
const LIT_FS=s=>COMMON+STROKE_IN+LIGHT+MOVE({glsl:s.glsl||NO_DEFORM})+`uniform sampler2D uDp,uCol;uniform mat4 uVP;uniform vec3 uEye,uF,uR,uU;uniform float uK;uniform int uN;out vec4 o;
#define BEHIND 1
${s.tone||TONE_DEFAULT}
${s.live||'float live(Surf s){return 1.;}'}
${s.cut||'bool cut(vec3 p,int k){return false;}'}
float dep(vec2 q){return texture(uDp,q*.5+.5).r;}
void main(){int i=int(gl_FragCoord.y)*uTW+int(gl_FragCoord.x);if(i>=uN){o=vec4(0);return;}vec4 a=F(i,0),b=F(i,1),c=F(i,2),n4=F(i,3),d=F(i,4),e=F(i,5);
 vec3 p=b.xyz,n=n4.xyz,p0=a.xyz,p2=c.xyz,nn=n;move(p,n,b.w,e);nn=n4.xyz;move(p0,nn,b.w,e);nn=n4.xyz;move(p2,nn,b.w,e);n=normalize(n);if(dot(n,uEye-p)<0.)n=-n;
 vec4 q=uVP*vec4(p,1),q0=uVP*vec4(p0,1),q2=uVP*vec4(p2,1);vec2 s=q.xy/q.w;float tol=.10+d.w+a.w*1.2;
 if(q.w>dep(s)+tol&&q0.w>dep(q0.xy/q0.w)+tol&&q2.w>dep(q2.xy/q2.w)+tol){o=vec4(0);return;}
 Surf S;S.p=p;S.n=n;S.lit=unpack(d.x);S.shade=unpack(d.y);S.glow=d.z;S.e=e;S.kind=int(b.w+.01)/64;S.uv=s*.5+.5;S.seed=h1(float(i)*.37);
 float al=cut(p,S.kind)?0.:c.w*live(S);if(al<.01){o=vec4(0);return;}
 S.sh=shadow(p,n,S.seed,8);
 float oc=0.;for(int j=0;j<10;j++){float r=.34*sqrt((float(j)+.5)/10.),t=S.seed*TAU+2.4*float(j);vec2 k=s+vec2(cos(t),sin(t))*r*uK/q.w;float w=dep(k);if(w>900.)continue;vec3 Q=uEye+(uF+uR*k.x/uK+uU*k.y/uK)*w-p;float l=length(Q);oc+=max(0.,dot(n,Q)/(l+.02)-.12)*(1.-smoothstep(.25,.75,l));}
 S.ao=clamp(1.-oc*.26,0.,1.);o=vec4(clamp(tone(S),0.,1.),al);}`;
const STROKE_VS=s=>COMMON+STROKE_IN+MOVE(s)+`in vec2 aP;uniform sampler2D uL;uniform mat4 uVP;uniform vec3 uEye;uniform float uPx,uFlat;uniform vec4 uG;uniform int uBase;
out vec2 vUv;flat out vec4 vC;flat out vec2 vR;out float vW;flat out float vTol;
float key(vec2 s,float r){return .5+.5*(s.x*.90+s.y*.20)+.10*(noi(s*5.+3.)-.5)+.05*(r-.5);}
void main(){int i=gl_InstanceID+uBase;gl_Position=vec4(2,2,2,1);vec4 C=uFlat>.5?vec4(1):texelFetch(uL,ivec2(i%uTW,i/uTW),0);if(C.a<.004)return;
 vec4 a=F(i,0),b=F(i,1),c=F(i,2),n4=F(i,3),d=F(i,4),e=F(i,5);float wid=a.w;vec3 p0=a.xyz,p1=b.xyz,p2=c.xyz,N=n4.xyz,nn=N;move(p1,N,b.w,e);nn=n4.xyz;move(p0,nn,b.w,e);nn=n4.xyz;move(p2,nn,b.w,e);N=normalize(N);
 float u=aP.x;vec4 m=uVP*vec4(p1,1);if(uG.z>.5){float k=key(m.xy/m.w,h1(float(i)*.71));float g=uG.z<1.5?clamp((uG.x-k)/.075,0.,1.):clamp((k-uG.x)/.075,0.,1.);if(g<=0.)return;g=g*g*(3.-2.*g);u=uG.z<1.5?-1.+(u+1.)*g:1.-(1.-u)*g;wid*=.35+.65*g;}
 vec3 V=normalize(uEye-p1);vec3 pm=.5*(p0+p2);vec3 p=p1+.5*u*(p2-p0)+u*u*(pm-p1);vec3 tn=.5*(p2-p0)+2.*u*(pm-p1);vec3 sd=normalize(cross(mix(N,V,.45),tn)+vec3(1e-6));p+=sd*aP.y*wid;
 gl_Position=uVP*vec4(p,1);vW=gl_Position.w;vTol=.05+d.w+wid*1.1;
 vec3 ax=normalize(p2-p0+1e-6);vec4 k1=uVP*vec4(p1+ax*.01,1),k2=uVP*vec4(p1+sd*.01,1);vec2 da=(k1.xy/k1.w-m.xy/m.w)*100.,dc=(k2.xy/k2.w-m.xy/m.w)*100.;vec2 ls=vec2(-.75,.66);float L=length(p2-p0)*.5;
 float br=floor(n4.w+.01),fl=fract(n4.w)>.25?1.:-1.;vR=vec2(dot(normalize(da+1e-6),ls)/max(L*length(da)*uPx,1.),fl*dot(normalize(dc+1e-6),ls)/max(wid*length(dc)*uPx,1.));
 vec2 cell=vec2(mod(br,4.),floor(br/4.));vUv=(cell+vec2(.004)+vec2(aP.x*.5+.5,fl*aP.y*.5+.5)*.992)/vec2(4.,8.);vC=C;}`;
const STROKE_FS=`#version 300 es
precision highp float;uniform sampler2D uBr,uDp;uniform float uRel,uFlat;in vec2 vUv;flat in vec4 vC;flat in vec2 vR;in float vW;flat in float vTol;out vec4 o;
void main(){vec2 t=texture(uBr,vUv).rg;float a=t.r*vC.a;if(uFlat>.5){if(a<.5)discard;o=vec4(1);return;}if(a<.004)discard;
 float d=texelFetch(uDp,ivec2(gl_FragCoord.xy),0).r;a*=1.-smoothstep(vTol,vTol*1.4,vW-d);if(a<.004)discard;
 float h2=texture(uBr,vUv+clamp(vR,-.25,.25)/vec2(4.,8.)).g;float r=clamp((t.g-h2)*uRel,-.10,.12);vec3 c=vC.rgb*(1.+r*vec3(1.05,1.,.9));o=vec4(clamp(c,0.,1.)*a,a);}`;
const PAPER_FS=`#version 300 es
precision highp float;in vec2 vP;out vec4 o;float h(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=(vP*.5+.5)*720.;float g=n(p*.9)*.4+n(p*vec2(.35,1.5))*.35+n(p*vec2(1.5,.35)+9.)*.35+n(p*.05)*.5-.8;o=vec4(vec3(${PAPER.map(x=>x.toFixed(4))})+g*vec3(.020,.020,.022),1);}`;
// the flat underpainting, pulled in a little so that no hard mesh edge is ever seen
const UNDER_FS=`#version 300 es
precision highp float;in vec2 vP;uniform sampler2D uC;uniform vec4 uG;uniform vec2 uE;out vec4 o;
float h21(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float noi(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 u=vP*.5+.5;vec4 c=texture(uC,u);if(c.a<.5)discard;for(int i=0;i<8;i++){float a=float(i)*.7854;if(texture(uC,u+vec2(cos(a),sin(a))*uE).a<.5)discard;}
 if(uG.z>.5){float k=.5+.5*(vP.x*.90+vP.y*.20)+.10*(noi(vP*5.+3.)-.5)+.03*(noi(vP*60.)-.5);if(uG.z<1.5?uG.x-k<.075:k-uG.x<.05)discard;}o=vec4(c.rgb,1);}`;
const COMP_FS=`#version 300 es
precision highp float;in vec2 vP;uniform sampler2D uC;uniform vec4 uFg;uniform float uPr;out vec4 o;
void main(){vec3 c=texture(uC,vP*.5+.5).rgb;float r=length(vP-uFg.xy),R=.0262*(1.-.12*uPr),px=.0014;float a=1.-smoothstep(R-px,R+px,r),ring=smoothstep(R-.0062,R-.0035,r);
 float sh=(1.-smoothstep(R*.85,R*1.5,length(vP-uFg.xy-vec2(.004,-.007))))*(1.-a);c=mix(c,vec3(.25,.27,.40),sh*.22*uFg.z);c=mix(c,vec3(.985,.975,.955),a*mix(.50,.86,ring)*uFg.z);o=vec4(c,1);}`;
const SEG=3;
class Painter{
  constructor(canvas,size,SS=1){const gl=this.gl=canvas.getContext('webgl2',{antialias:false,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});if(!gl||!gl.getExtension('EXT_color_buffer_float'))throw new Error('This page needs WebGL2 with float targets.');gl.getExtension('OES_texture_float_linear');
    this.canvas=canvas;this.SS=SS;this.brush=brushSheet(gl);this.pr={paper:program(gl,FULL_VS,PAPER_FS),under:program(gl,FULL_VS,UNDER_FS),comp:program(gl,FULL_VS,COMP_FS)};
    const mk=(d)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null);return v};
    this.fullV=mk([-1,-1,3,-1,-1,3]);const q=[];for(let i=0;i<=SEG;i++)q.push(i/SEG*2-1,-1,i/SEG*2-1,1);this.quadV=mk(q);this.scenes=[];
    const SM=this.SM=1600;this.shT=this.tex(SM,SM,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,9728);this.shF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.shF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,this.shT,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);this.resize(size)}
  tex(w,h,int,fmt,type,filt){const gl=this.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,int,w,h,0,fmt,type,null);for(const[a,b]of[[10240,filt],[10241,filt],[10242,33071],[10243,33071]])gl.texParameteri(gl.TEXTURE_2D,a,b);return t}
  target(w,h,list,depth){const gl=this.gl,f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);const t=list.map((k,i)=>{const x=k=='f'?this.tex(w,h,gl.R32F,gl.RED,gl.FLOAT,9728):this.tex(w,h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,k=='n'?9728:9729);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,x,0);return x});gl.drawBuffers(t.map((_,i)=>gl.COLOR_ATTACHMENT0+i));
    let r=null;if(depth){r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,r)}return{f,t,r,w,h}}
  drop(q){const gl=this.gl;q.t.forEach(t=>gl.deleteTexture(t));gl.deleteFramebuffer(q.f);if(q.r)gl.deleteRenderbuffer(q.r)}
  resize(s){this.size=s;this.canvas.width=this.canvas.height=s;if(this.C){this.drop(this.C);this.drop(this.G);this.drop(this.Rf)}const S=this.S=Math.round(s*this.SS);this.C=this.target(S,S,['c']);this.G=this.target(S,S,['c','f'],true);this.Rf=this.target(S>>1,S>>1,['c','f'],true)}
  // scene: {cam, build(w), glsl, tone, live, sun, level, state(t)}
  add(scene){const gl=this.gl,w=new World(scene.cam,scene.seed??1);scene.build(w);const d=w.finish(),s={scene,...d};
    s.vao=gl.createVertexArray();gl.bindVertexArray(s.vao);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d.vb,gl.STATIC_DRAW);const lay=[[0,3,0],[1,3,3],[2,3,6],[4,4,9],[3,2,13]];for(const[l,n,o]of lay){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,60,o*4)}
    const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,d.ib,gl.STATIC_DRAW);gl.bindVertexArray(null);s.ni=d.ib.length;
    s.D=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,s.D);gl.texImage3D(gl.TEXTURE_2D_ARRAY,0,gl.RGBA32F,d.TW,d.TH,6,0,gl.RGBA,gl.FLOAT,d.D);for(const[a,b]of[[10240,9728],[10241,9728],[10242,33071],[10243,33071]])gl.texParameteri(gl.TEXTURE_2D_ARRAY,a,b);
    s.L=this.target(d.TW,d.TH,['n']);const g={...scene,glsl:scene.glsl||NO_DEFORM};s.p={mesh:program(gl,MESH_VS(g),MESH_FS(g)),lit:program(gl,FULL_VS,LIT_FS(g)),stroke:program(gl,STROKE_VS(g),STROKE_FS)};s.D_=s.vb=s.ib=null;s.strokes=d.n;this.scenes.push(s);return s}
  use(p,s,st){const gl=this.gl,u=p.u,cam=s&&s.scene.cam;gl.useProgram(p.p);const f=(n,v)=>u[n]&&gl.uniform1f(u[n],v),v3=(n,v)=>u[n]&&gl.uniform3fv(u[n],v),m4=(n,v)=>u[n]&&gl.uniformMatrix4fv(u[n],false,v);
    if(s){m4('uVP',cam.m);v3('uEye',cam.eye);v3('uF',cam.f);v3('uR',cam.r);v3('uU',cam.u);f('uK',cam.k);f('uT',st.t);f('uOpen',st.open??0);v3('uSun',s.sun);m4('uSVP',s.svp);f('uSoft',s.scene.soft??.0045);if(u.uP)gl.uniform4fv(u.uP,s.P);if(u.uM)gl.uniformMatrix4fv(u.uM,false,s.M);if(u.uTr)gl.uniform4fv(u.uTr,s.Tr);if(u.uTn)gl.uniform1i(u.uTn,s.Tn);if(u.uTW)gl.uniform1i(u.uTW,s.TW);if(u.uN)gl.uniform1i(u.uN,s.n);f('uLevel',s.scene.level??-99);f('uPx',this.S*.5)}
    let n=0;const t=(name,x,type=gl.TEXTURE_2D)=>{if(!u[name])return;gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(type,x);gl.uniform1i(u[name],n++)};return{u,f,v3,m4,t}}
  full(){this.gl.bindVertexArray(this.fullV);this.gl.drawArrays(this.gl.TRIANGLES,0,3)}
  to(q){const gl=this.gl;gl.bindFramebuffer(gl.FRAMEBUFFER,q?q.f:null);gl.viewport(0,0,q?q.w:this.size,q?q.h:this.size)}
  begin(){const gl=this.gl;this.to(this.C);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);this.use(this.pr.paper);this.full()}
  // grow: null, or {mode:1 painting in | 2 lifting off, x: 0..1 sweep}
  paint(s,st,grow){const gl=this.gl,sc=s.scene,cam=sc.cam,G=[grow?grow.x:0,0,grow?grow.mode:0,0];
    s.sun=V.norm(st.sun||sc.sun);const x=V.norm(V.cross([0,1,.01],s.sun)),y=V.cross(s.sun,x),r=sc.reach??7.2,c=sc.focus||cam.target,D=12,o=(a,k)=>[a[0]*k,a[1]*k,a[2]*k,-V.dot(a,c)*k],rows=[o(x,1/r),o(y,1/r),o(s.sun,-1/D),[0,0,0,1]];s.svp=new Float32Array(16);rows.forEach((q,j)=>q.forEach((v,i)=>s.svp[i*4+j]=v));
    s.P=new Float32Array(32);(st.p||[]).forEach((q,i)=>s.P.set(q,i*4));s.M=new Float32Array(24*16);for(let i=0;i<24;i++)s.M.set((st.parts&&st.parts[i])||M.id(),i*16);s.Tr=new Float32Array(192);s.Tn=0;(st.trail||[]).slice(-48).forEach((q,i)=>{s.Tr.set(q,i*4);s.Tn++});
    // shadow
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.shF);gl.viewport(0,0,this.SM,this.SM);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clearDepth(1);gl.clear(gl.DEPTH_BUFFER_BIT);let q=this.use(s.p.mesh,s,st);q.t('uSh',null);q.t('uRef',null);q.m4('uVP',s.svp);q.f('uPass',1);gl.bindVertexArray(s.vao);gl.drawElements(gl.TRIANGLES,s.ni,gl.UNSIGNED_INT,0);
    if(s.casts.length){q=this.use(s.p.stroke,s,st);q.t('uD',s.D,gl.TEXTURE_2D_ARRAY);q.t('uL',null);q.t('uBr',this.brush);q.t('uDp',null);q.m4('uVP',s.svp);q.v3('uEye',V.mul(s.sun,900));q.f('uFlat',1);gl.uniform4fv(q.u.uG,[0,0,0,0]);gl.bindVertexArray(this.quadV);for(const[b,n]of s.casts){gl.uniform1i(q.u.uBase,b);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,(SEG+1)*2,n)}}
    const mesh=(tg,pass,vp)=>{this.to(tg);gl.clearColor(0,0,0,0);gl.clearBufferfv(gl.COLOR,0,[0,0,0,0]);gl.clearBufferfv(gl.COLOR,1,[999,0,0,0]);gl.clear(gl.DEPTH_BUFFER_BIT);const q=this.use(s.p.mesh,s,st);q.t('uSh',this.shT);q.t('uRef',null);q.m4('uVP',vp);q.f('uPass',pass);gl.bindVertexArray(s.vao);gl.drawElements(gl.TRIANGLES,s.ni,gl.UNSIGNED_INT,0)};
    if(sc.level!==undefined){const h=sc.level;mesh(this.Rf,2,new Float32Array(M.mul(cam.m,[1,0,0,0,0,-1,0,0,0,0,1,0,0,2*h,0,1])))}
    mesh(this.G,0,cam.m);gl.disable(gl.DEPTH_TEST);
    // light, once per stroke
    this.to(s.L);q=this.use(s.p.lit,s,st);q.t('uD',s.D,gl.TEXTURE_2D_ARRAY);q.t('uSh',this.shT);q.t('uDp',this.G.t[1]);q.t('uRef',this.Rf.t[0]);q.t('uCol',this.G.t[0]);this.full();
    // underpainting, then strokes
    this.to(this.C);q=this.use(this.pr.under);q.t('uC',this.G.t[0]);gl.uniform4fv(q.u.uG,G);gl.uniform2f(q.u.uE,2.4/1080,2.4/1080);this.full();
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);q=this.use(s.p.stroke,s,st);q.t('uD',s.D,gl.TEXTURE_2D_ARRAY);q.t('uL',s.L.t[0]);q.t('uBr',this.brush);q.t('uDp',this.G.t[1]);q.f('uFlat',0);q.f('uRel',sc.relief??.15);gl.uniform4fv(q.u.uG,G);gl.uniform1i(q.u.uBase,0);gl.bindVertexArray(this.quadV);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,(SEG+1)*2,s.n);gl.disable(gl.BLEND)}
  // finger: {x,y in picture -1..1, a alpha, press}
  end(fg){const gl=this.gl;this.to(null);const q=this.use(this.pr.comp);q.t('uC',this.C.t[0]);gl.uniform4fv(q.u.uFg,fg?[fg.x,fg.y,fg.a,0]:[9,9,0,0]);q.f('uPr',fg?fg.press||0:0);this.full()}}
