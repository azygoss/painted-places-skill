// ---------- small maths, noise, colour, camera ----------
const TAU=Math.PI*2;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, mix=(a,b,t)=>a+(b-a)*t;
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const ss5=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*x*(x*(6*x-15)+10)};
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const h2=(x,y,s=0)=>{let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1274126177)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
function vn(x,y,s=0){const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);
  return mix(mix(h2(i,j,s),h2(i+1,j,s),u),mix(h2(i,j+1,s),h2(i+1,j+1,s),u),v)}
const fbm=(x,y,s=0,o=4)=>{let a=.5,r=0,n=0;for(let i=0;i<o;i++){r+=a*vn(x,y,s+i);n+=a;a*=.5;x=x*2.03+7.1;y=y*2.03+3.7}return r/n};
const V={add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
 mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
 len:a=>Math.hypot(a[0],a[1],a[2]),norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},
 mix:(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)],
 mad:(a,b,s)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s]};
// 4x4 matrices, column major. M.of(T, R, S) style helpers, multiplied left to right: M.mul(parent, child)
const M={id:()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],
 mul:(a,b)=>{const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o},
 all:(...m)=>m.reduce((a,b)=>M.mul(a,b)),
 t:(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],s:(x,y=x,z=x)=>[x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1],
 rx:a=>{const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]},
 ry:a=>{const c=Math.cos(a),s=Math.sin(a);return[c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]},
 rz:a=>{const c=Math.cos(a),s=Math.sin(a);return[c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]},
 // rotation m (a plain matrix) about the point p
 about:(p,m)=>M.all(M.t(...p),m,M.t(-p[0],-p[1],-p[2])),
 p:(m,v)=>[m[0]*v[0]+m[4]*v[1]+m[8]*v[2]+m[12],m[1]*v[0]+m[5]*v[1]+m[9]*v[2]+m[13],m[2]*v[0]+m[6]*v[1]+m[10]*v[2]+m[14]]};
const hex=h=>[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];
const col=c=>typeof c==='string'?hex(c):c;
const pack=c=>Math.round(clamp(c[0])*255)*65536+Math.round(clamp(c[1])*255)*256+Math.round(clamp(c[2])*255);
const jit=(c,R,a)=>{const v=(R()-.5)*a,h=(R()-.5)*a*.7,g=(R()-.5)*a*.4;return[c[0]+v+h,c[1]+v+g,c[2]+v-h]};

// el/az in degrees, half = half the picture's width in world units at the target
function Camera({el=40,az=0,dist=26,target=[0,0,0],half=5.6}){el*=Math.PI/180;az*=Math.PI/180;
  const dir=[Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)],eye=V.mad(target,dir,dist),f=V.mul(dir,-1),r=V.norm(V.cross(f,[0,1,0])),u=V.cross(r,f),k=dist/half,near=6,far=70;
  const A=(far+near)/(near-far),B=2*far*near/(near-far),row=(a,s)=>[a[0]*s,a[1]*s,a[2]*s,-V.dot(a,eye)*s],r0=row(r,k),r1=row(u,k),w=row(f,1),r2=w.map((x,i)=>-x*A+(i==3?B:0));
  const m=new Array(16);[r0,r1,r2,w].forEach((q,j)=>q.forEach((x,i)=>m[i*4+j]=x));
  const project=p=>{const d=w[0]*p[0]+w[1]*p[1]+w[2]*p[2]+w[3];return[(r0[0]*p[0]+r0[1]*p[1]+r0[2]*p[2]+r0[3])/d,(r1[0]*p[0]+r1[1]*p[1]+r1[2]*p[2]+r1[3])/d,d]};
  const ray=(x,y)=>V.norm(V.add(f,V.add(V.mul(r,x/k),V.mul(u,y/k))));
  // where the sight line through picture point x,y (-1..1) meets a plane given by a point and a normal
  const hit=(x,y,p=[0,0,0],n=[0,1,0])=>{const d=ray(x,y);return V.mad(eye,d,V.dot(V.sub(p,eye),n)/V.dot(d,n))};
  return{eye,f,r,u,k,m,dir,half,target,project,ray,hit}}
