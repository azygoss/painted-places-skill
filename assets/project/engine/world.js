// ---------- World: solid patches plus the brushstrokes that lie on them ----------
// Everything solid is a patch: a function (u,v) in 0..1 -> [x,y,z]. A patch gives (1) a hidden mesh that only
// supplies depth, shadow and a flat underpainting and (2) strokes that follow the surface and stop at its edges.
const NF=6*4;                       // six texels per stroke, see engine/render.js
// colours: a palette of lit colours, optional shade colours, mixed by slow noise, jittered a little per stroke
function mat(lit,shade,o={}){lit=[].concat(lit).map(col);shade=shade?[].concat(shade).map(col):lit.map(autoShade);const s=o.scale??.9,j=o.j??.035,sd=o.seed??Math.round(lit[0][0]*997+lit[0][2]*313);
  return(p,n,u,v,R)=>{const q=fbm(p[0]*s+p[1]*.7*s+sd,p[2]*s-p[1]*.9*s,sd,3),a=clamp((q-.28)/.44)*(lit.length-.001),i=Math.min(lit.length-1,Math.floor(a+(R()-.5)*.8+.0)),k=Math.max(0,i);
    return[jit(lit[k],R,j),jit(shade[k%shade.length],R,j)]}}
// shade is never grey or black: it leans to violet blue
const autoShade=c=>{const l=c[0]*.3+c[1]*.6+c[2]*.1;return V.mix(V.mul(c,.62),[.44*(.45+l*.62),.47*(.45+l*.62),.64*(.45+l*.62)],.46)};
class World{
  constructor(cam,seed=1){this.cam=cam;this.R=rng(seed);this.groups=[];this.stack=[M.id()];this.W=cam.half/540;this.vb=[];this.ib=[];this.nv=0;this.group('ground',-1e4)}
  // a group is drawn as one: far ones first. order: a number, or leave it out and the distance decides. sort: strokes far to near inside it
  group(name,order,o={}){this.g={name,order,sort:!!o.sort,cast:!!o.cast,s:[],n:0,d:0};this.groups.push(this.g);return this}
  push(m){this.stack.push(M.mul(this.stack.at(-1),m));return this}
  pop(){this.stack.pop();return this}
  at(m,fn){this.push(m);fn(this);this.pop();return this}
  X(p){return M.p(this.stack.at(-1),p)}
  // one free stroke, in the current frame. o: br brush kind, a alpha, kind/part/e for movement, n normal, bend, glow (0..1 ignores light)
  stroke(a,b,w,c,o={}){const p0=this.X(a),p2=this.X(b),m=o.mid?this.X(o.mid):V.mix(p0,p2,.5);const lit=col(c),shade=o.shade?col(o.shade):autoShade(lit);this.raw(p0,m,p2,o.n??this.cam.dir,w,lit,shade,o)}
  raw(p0,p1,p2,n,w,lit,shade,o){const R=this.R,g=this.g,b=BR[o.br??'bristle'],br=typeof b==='number'?b:b[0]+Math.floor(R()*(b[1]-b[0]+1)),e=o.e||[0,0,0,0];
    g.s.push(p0[0],p0[1],p0[2],w,p1[0],p1[1],p1[2],(o.part||0)+64*(o.kind||0),p2[0],p2[1],p2[2],o.a??1,n[0],n[1],n[2],br+(R()<.5?.5:0),pack(lit),pack(shade),o.glow??0,o.tol??0,e[0],e[1],e[2],e[3]);g.n++;g.d+=(p1[0]-this.cam.eye[0])*this.cam.f[0]+(p1[1]-this.cam.eye[1])*this.cam.f[1]+(p1[2]-this.cam.eye[2])*this.cam.f[2]}
  /* patch options
     nu,nv     grid cells                      mat    (p,n,u,v,R)=>[lit,shade] or mat(...)
     dir       'u' | 'v' | (p,n,u,v,R)=>vec    coats  [[length,width,cover,brush,jitterAngle,alpha],...] in 1/1080 of the picture
     size      multiplies stroke size          cover  multiplies the number of strokes
     part,kind,e(p,u,v)=>[4]  movement         both   true: seen from behind too (cloth, leaves, moving parts)
     mask      (p)=>number, cut where < 0      wrap   true: u closes on itself (lathes, tubes)
     mesh/cast/paint  false to leave one out   flip   turns the normal   over  overhang at the edges   */
  patch(f,o={}){const nu=o.nu??1,nv=o.nv??1,T=this.stack.at(-1),R=this.R,cam=this.cam,W=this.W,P=[],Nn=[],D=[];const m=o.mat||mat('#cccccc');
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(M.p(T,f(i/nu,j/nv)));
    const id=(i,j)=>j*(nu+1)+i,wr=o.wrap;
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const i0=wr?(i-1+nu)%nu:Math.max(0,i-1),i1=wr?(i+1)%nu:Math.min(nu,i+1),j0=Math.max(0,j-1),j1=Math.min(nv,j+1);
      let du=V.sub(P[id(i1,j)],P[id(i0,j)]),dv=V.sub(P[id(i,j1)],P[id(i,j0)]);if(V.len(du)<1e-6){const jj=j==0?1:j-1;du=V.sub(P[id(i1,jj)],P[id(i0,jj)])}
      let n=V.norm(V.cross(du,dv));if(o.flip)n=V.mul(n,-1);Nn.push(n)}
    if(o.out){const c=this.X(o.out);let s=0;P.forEach((p,i)=>s+=V.dot(Nn[i],V.sub(p,c)));if(s<0)for(const n of Nn){n[0]*=-1;n[1]*=-1;n[2]*=-1}}
    const E=o.e?(typeof o.e==='function'?o.e:()=>o.e):null,part=(o.part||0)+64*(o.kind||0),k=P.map(p=>o.mask?o.mask(p):9);
    if(o.mesh!==false){const base=this.nv;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=id(i,j),p=P[q],c=m(p,Nn[q],i/nu,j/nv,()=>.5),e=E?E(p,i/nu,j/nv):[0,0,0,0];
        this.vb.push(p[0],p[1],p[2],Nn[q][0],Nn[q][1],Nn[q][2],pack(c[0]),pack(c[1]),c[2]??0,e[0],e[1],e[2],e[3],part+(o.cast===false?.25:0),k[q]);this.nv++}
      for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=base+id(i,j);this.ib.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}}
    if(o.paint===false)return this;
    // how much of every cell the eye sees
    const cum=[];let A=0;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=P[id(i,j)],b=P[id(i+1,j)],c=P[id(i,j+1)],d=P[id(i+1,j+1)],x=V.cross(V.sub(d,a),V.sub(c,b)),area=V.len(x)/2;let n=V.norm(V.add(V.add(Nn[id(i,j)],Nn[id(i+1,j)]),V.add(Nn[id(i,j+1)],Nn[id(i+1,j+1)])));
      const q=V.mix(a,d,.5),view=V.norm(V.sub(cam.eye,q));let fc=V.dot(n,view);if(o.both)fc=.35+.65*Math.abs(fc);else fc=fc<.02?0:.12+.88*fc;if(o.mask&&Math.max(k[id(i,j)],k[id(i+1,j)],k[id(i,j+1)],k[id(i+1,j+1)])<-.1)fc=0;A+=area*fc;cum.push(A)}
    if(A<=0)return this;
    const G=(u,v,S)=>{if(wr)u=u-Math.floor(u);const x=clamp(u)*nu,y=clamp(v)*nv,i=Math.min(nu-1,Math.floor(x)),j=Math.min(nv-1,Math.floor(y)),s=x-i,t=y-j,a=S[id(i,j)],b=S[id(i+1,j)],c=S[id(i,j+1)],d=S[id(i+1,j+1)];const r=[0,0,0];for(let q=0;q<3;q++)r[q]=(a[q]*(1-s)+b[q]*s)*(1-t)+(c[q]*(1-s)+d[q]*s)*t;return r};
    const sz=o.size??1;for(const[len,wid,cov,br,ja,al]of o.coats||COATS.normal){const n=Math.min(o.max??60000,cov*(o.cover??1)*A/(W*W*len*wid*sz*sz*2.6)),nn=Math.floor(n)+(R()<n%1?1:0);
      for(let q=0;q<nn;q++){const x=R()*A;let lo=0,hi=cum.length-1;while(lo<hi){const h=lo+hi>>1;cum[h]<x?lo=h+1:hi=h}const i=lo%nu,j=(lo-i)/nu,u=(i+R())/nu,v=(j+R())/nv,p=G(u,v,P);let N=V.norm(G(u,v,Nn));
        const mk=o.mask?o.mask(p):9;if(mk<0)continue;if(o.keep&&R()>o.keep(p,N,u,v))continue;
        const eps=.5/nu,ep2=.5/nv,Tu=V.mul(V.sub(G(wr?u+eps:Math.min(1,u+eps),v,P),G(wr?u-eps:Math.max(0,u-eps),v,P)),1/(wr?2*eps:Math.min(1,u+eps)-Math.max(0,u-eps))),Tv=V.mul(V.sub(G(u,Math.min(1,v+ep2),P),G(u,Math.max(0,v-ep2),P)),1/(Math.min(1,v+ep2)-Math.max(0,v-ep2)));
        let d=o.dir==='v'?Tv:typeof o.dir==='function'?o.dir(p,N,u,v,R):Tu;d=V.norm(V.mad(d,N,-V.dot(d,N)));const an=(R()-.5)*2*(ja??.12),s=V.cross(N,d);d=V.add(V.mul(d,Math.cos(an)),V.mul(s,Math.sin(an)));
        const a=V.dot(Tu,Tu),b=V.dot(Tu,Tv),c=V.dot(Tv,Tv),x1=V.dot(d,Tu),x2=V.dot(d,Tv),det=a*c-b*b||1e-9;let du=(x1*c-x2*b)/det,dv=(a*x2-b*x1)/det;
        let L=len*W*sz*(.6+.8*R());if(o.mask&&mk<.5)L*=1+.5*(1-mk/.5);const ov=(o.over??2.2)*W;
        // stop at the edges of the patch: how far can it go each way
        const lim=s=>{let l=L;const f=(x,d)=>{if(Math.abs(d)<1e-9)return;const r=d>0?(1-x)/d:-x/d;l=Math.min(l,r+ov)};if(!wr)f(u,du*s);f(v,dv*s);return Math.max(0,l)};const l1=lim(1),l0=lim(-1);if(l0+l1<W*2.2)continue;
        const g=(l)=>{const U=u+du*l,VV=v+dv*l;let q=G(U,VV,P);if(!wr&&(U<0||U>1)||VV<0||VV>1){const cu=wr?U:clamp(U),cv=clamp(VV);q=V.add(q,V.add(V.mul(Tu,wr?0:U-cu),V.mul(Tv,VV-cv)))}return q};
        const p0=g(-l0),p2=g(l1),mid=(l1-l0)/2,p1=g(mid),cc=m(p1,N,clamp(u),clamp(v),R);let bb=br;if(o.mask&&mk<.35&&R()<.75)bb='dry';
        const w=Math.min(wid*W*sz*(.65+.7*R()),(l0+l1)*.55);
        this.raw(p0,p1,p2,N,w,cc[0],cc[1],{br:bb,a:al??1,part:o.part,kind:o.kind,glow:cc[2]??o.glow,tol:o.tol,e:E?E(p1,u,v):null})}}
    return this}
  quad(a,b,c,d,o={}){// corners counter-clockwise from lower left
    const L=Math.max(V.len(V.sub(b,a)),V.len(V.sub(c,d))),H=Math.max(V.len(V.sub(d,a)),V.len(V.sub(c,b)));return this.patch((u,v)=>V.mix(V.mix(a,b,u),V.mix(d,c,u),v),{nu:Math.max(1,Math.min(24,Math.ceil(L/.3))),nv:Math.max(1,Math.min(24,Math.ceil(H/.3))),dir:L>=H?'u':'v',...o})}
  // centre of the base, full sizes. taper shrinks the top. faces: which of 'xXyYzZ' to make
  box(c,s,o={}){const[x,y,z]=c,[a,h,b]=[s[0]/2,s[1],s[2]/2],t=o.taper??1,q=(i,j,k)=>[x+i*a*(j?t:1),y+j*h,z+k*b*(j?t:1)],F=o.faces||'xXYzZ'+(o.bottom?'y':''),mid=[x,y+h/2,z];
    const put=(k,...p)=>{if(F.includes(k))this.quad(...p,{...o,...(o[k]||{}),out:mid,e:o.e})};
    put('Y',q(-1,1,1),q(1,1,1),q(1,1,-1),q(-1,1,-1));put('y',q(-1,0,-1),q(1,0,-1),q(1,0,1),q(-1,0,1));
    put('z',q(1,0,-1),q(-1,0,-1),q(-1,1,-1),q(1,1,-1));put('x',q(-1,0,-1),q(-1,0,1),q(-1,1,1),q(-1,1,-1));put('X',q(1,0,1),q(1,0,-1),q(1,1,-1),q(1,1,1));put('Z',q(-1,0,1),q(1,0,1),q(1,1,1),q(-1,1,1));return this}
  // a bar between two points with a square section
  beam(a,b,w,o={}){const d=V.norm(V.sub(b,a));let s=V.norm(V.cross(d,Math.abs(d[1])>.9?[0,0,1]:[0,1,0])),t=V.cross(s,d);const h=o.h??w;const c=[[1,1],[-1,1],[-1,-1],[1,-1]].map(([i,j])=>V.add(V.mul(s,i*w/2),V.mul(t,j*h/2))),mid=V.mix(a,b,.5),hw=Math.min(w,h)/2/this.W,cb=hw<5?[[20,hw*.74,3.2,'solid',.0],[13,hw*.42,1.3,'bristle',.02]]:COATS.bar;
    for(let i=0;i<4;i++){const p=c[i],q=c[(i+1)%4];this.quad(V.add(a,p),V.add(b,p),V.add(b,q),V.add(a,q),{coats:cb,...o,out:mid,dir:'u'})}
    this.quad(...c.map(p=>V.add(a,p)),{coats:COATS.bar,...o,out:mid});this.quad(...c.map(p=>V.add(b,p)),{coats:COATS.bar,...o,out:mid});return this}
  // profile [[radius,height],...] turned round the y axis at c
  lathe(c,prof,o={}){const n=prof.length-1,L=[0];for(let i=0;i<n;i++)L.push(L[i]+Math.hypot(prof[i+1][0]-prof[i][0],prof[i+1][1]-prof[i][1]));const S=L[n],pr=v=>{const s=v*S;let i=0;while(i<n-1&&L[i+1]<s)i++;const t=clamp((s-L[i])/(L[i+1]-L[i]||1));return[mix(prof[i][0],prof[i+1][0],t),mix(prof[i][1],prof[i+1][1],t)]},wob=o.wob;
    return this.patch((u,v)=>{const[r0,y]=pr(v),a=-u*TAU,r=wob?r0*wob(a,y):r0;const k=o.lean?(y/(prof[n][1]||1))**1.6:0;return[c[0]+Math.cos(a)*r*(o.sx??1)+(k?o.lean[0]*k:0),c[1]+y,c[2]+Math.sin(a)*r*(o.sz??1)+(k?o.lean[1]*k:0)]},{nu:o.seg??18,nv:o.rings??Math.max(n,Math.min(24,n*2)),wrap:true,...o,out:null,flip:o.flip})}
  // a soft lump; r may be [x,y,z]
  blob(c,r,o={}){r=[].concat(r);if(r.length<3)r=[r[0],r[0],r[0]];const s=o.seed??Math.round(c[0]*37+c[2]*91),am=o.rough??.12;return this.patch((u,v)=>{const a=-u*TAU,b=(v-.5)*Math.PI,x=Math.cos(b)*Math.cos(a),y=Math.sin(b),z=Math.cos(b)*Math.sin(a),k=1+am*2*(fbm(x*1.6+s,z*1.6+y*1.3+3,s,2)-.5);return[c[0]+x*r[0]*k,c[1]+y*r[1]*k,c[2]+z*r[2]*k]},{nu:16,nv:10,wrap:true,...o,flip:false})}
  // an angular stone: flat faces, lighter on top
  rock(c,r,o={}){r=[].concat(r);if(r.length<3)r=[r[0],r[0]*.8,r[0]];const s=o.seed??Math.round(c[0]*53+c[2]*71+r[0]*200),Q=rng(s*31+7),pl=[];for(let i=0;i<8;i++){const a=i*2.4+Q()*.8,y=i==0?1:-.15+Q()*.75,k=Math.sqrt(Math.max(.05,1-y*y));pl.push([V.norm([Math.cos(a)*k*(i?1:.2),y,Math.sin(a)*k*(i?1:.2)]),.50+.26*Q()])}
    return this.patch((u,v)=>{const a=-u*TAU,b=o.closed?(v-.5)*Math.PI:(v*.92-.42)*Math.PI*.98,d=[Math.cos(b)*Math.cos(a),Math.sin(b),Math.cos(b)*Math.sin(a)];let k=1;for(const[n,h]of pl){const q=V.dot(d,n);if(q>.01)k=Math.min(k,h/q)}k+=.05*(fbm(d[0]*4+s,d[2]*4+d[1]*3,s,2)-.5);return[c[0]+d[0]*r[0]*k,c[1]+d[1]*r[1]*k,c[2]+d[2]*r[2]*k]},{nu:18,nv:12,wrap:true,coats:COATS.fine,mat:mat(['#CDBFAE','#B9ADA6','#DDD0BB'],['#7C7F9C','#6E7494'],{scale:3}),dir:(p,n,u,v,R)=>R()<.5?[n[2],0,-n[0]]:[.3,1,.2],...o,seed:undefined})}
  // a round bar through points
  tube(pts,r,o={}){const n=pts.length-1,rr=typeof r==='function'?r:()=>r;const fr=pts.map((p,i)=>{const d=V.norm(V.sub(pts[Math.min(n,i+1)],pts[Math.max(0,i-1)]));const s=V.norm(V.cross(d,Math.abs(d[1])>.95?[0,0,1]:[0,1,0]));return[p,s,V.cross(s,d)]});
    return this.patch((u,v)=>{const x=v*n,i=Math.min(n-1,Math.floor(x)),t=x-i,a=u*TAU,q=k=>V.add(fr[k][0],V.add(V.mul(fr[k][1],Math.cos(a)*rr(k/n)),V.mul(fr[k][2],Math.sin(a)*rr(k/n))));return V.mix(q(i),q(i+1),t)},{nu:o.seg??8,nv:n,wrap:true,dir:'v',coats:COATS.bar,...o})}
  // foliage: lumps [[x,y,z,r],...] give the dark inside and the shadow, leaves lie loosely over them
  leaves(lumps,o={}){const R=this.R,cols=[].concat(o.cols||['#5f8f3a','#86ad48','#b3c95e']).map(col),dk=col(o.dark||'#2f5238'),dn=o.density??1,sz=o.size??5,kind=o.kind??1;
    for(const[x,y,z,r]of lumps){const e=[x*1.7+z,o.sway??.03,y,0];this.blob([x,y,z],[r*.86,r*.78*(o.flat??1),r*.86],{rough:.3,mat:()=>[V.mix(dk,cols[0],.25),dk],coats:[[9,5,1.2,'bristle',1.5]],kind,e,part:o.part,cast:o.cast});
      const n=Math.round(17*dn*r*r/(this.W*sz)**2);for(let i=0;i<n;i++){const a=R()*TAU,b=Math.asin(R()*2-1)*.98,nn=[Math.cos(b)*Math.cos(a),Math.sin(b),Math.cos(b)*Math.sin(a)];const k=r*(.86+.26*R()*R()+.1*(fbm(nn[0]*2.4+x,nn[2]*2.4+nn[1]*2+y,5,2)-.5)*3),P=[x+nn[0]*k,y+nn[1]*k*(o.flat??1),z+nn[2]*k],wn=V.norm(M.p(this.stack.at(-1),nn).map((q,ii)=>q-this.stack.at(-1)[12+ii]));if(V.dot(wn,this.cam.dir)<-.25)continue;
        const h=clamp(.5+nn[1]*.42+(R()-.5)*.7),ci=Math.min(cols.length-1,Math.floor(h*cols.length)),c=jit(cols[ci],R,.05);let d=o.dir?o.dir(nn,R):V.norm([nn[0]+(R()-.5)*1.6,-.35+(R()-.5)*1.3,nn[2]+(R()-.5)*1.6]);const L=sz*this.W*(.7+.7*R());
        const N=V.norm(V.add(wn,[(R()-.5)*.9,(R()-.5)*.6+.12,(R()-.5)*.9]));this.stroke(V.mad(P,d,-L),V.mad(P,d,L),L*(o.fat??.42),c,{shade:V.mix(autoShade(c),dk,.45),br:o.br??'taper',n:N,kind,e,part:o.part,tol:.25})}}
    return this}
  // blades from a foot; o: h height, n count, r spread, cols
  tuft(x,y,z,o={}){const R=this.R,cols=[].concat(o.cols||['#7d9a48','#a9b85e','#5d7f46']).map(col),h=o.h??.35,n=o.n??14,r=o.r??.12;for(let i=0;i<n;i++){const a=R()*TAU,q=Math.sqrt(R())*r,px=x+Math.cos(a)*q,pz=z+Math.sin(a)*q*.7,H=h*(.55+.6*R()),l=(R()-.5)*(o.lean??.9)*H+(px-x)*.8,c=jit(cols[Math.floor(R()*cols.length)],R,.07);
      this.stroke([px,y,pz],[px+l,y+H,pz+(R()-.3)*.12],(o.w??1.7)*this.W*(.7+.6*R()),c,{mid:[px+l*.28,y+H*.6,pz],br:o.br??'taper',n:[-.3,.9,.3],kind:1,e:[x+i,.02*H,y,H],shade:o.shade})}return this}
  // joins all groups in drawing order; returns the stroke numbers and the hidden mesh
  finish(){for(const g of this.groups)g.key=g.order??-g.d/(g.n||1);this.groups.sort((a,b)=>a.key-b.key);const n=this.groups.reduce((a,g)=>a+g.n,0),TW=1024,TH=Math.max(1,Math.ceil(n/TW)),D=new Float32Array(TW*TH*NF),casts=[];let k=0;const f=this.cam.f;
    for(const g of this.groups){let id=null;if(g.sort){const d=new Float32Array(g.n);for(let i=0;i<g.n;i++)d[i]=-(g.s[i*NF+4]*f[0]+g.s[i*NF+5]*f[1]+g.s[i*NF+6]*f[2]);id=Array.from(d.keys()).sort((a,b)=>d[a]-d[b])}
      if(g.cast)casts.push([k,g.n]);for(let i=0;i<g.n;i++,k++){const s=(id?id[i]:i)*NF;for(let l=0;l<6;l++)for(let c=0;c<4;c++)D[(l*TW*TH+k)*4+c]=g.s[s+l*4+c]}g.s=null}
    const o={D,TW,TH,n,casts,vb:new Float32Array(this.vb),ib:new Uint32Array(this.ib)};this.vb=this.ib=null;return o}}
// length, half width, cover, brush, angle jitter, alpha. Broad under coats first, small marks last
const COATS={normal:[[22,8,2.2,'bristle',.10],[17,5,1.7,'bristle',.14],[11,2.9,.9,'bristle',.2],[6,1.7,.22,'bristle',.3]],
 fine:[[15,5,2.4,'bristle',.08],[10,3,1.4,'bristle',.12],[6,1.7,.5,'bristle',.2]],
 small:[[8,3,2.6,'bristle',.08],[6,1.8,1.2,'bristle',.15]],
 bar:[[9,2.6,2.6,'solid',.03],[8,1.5,1.0,'bristle',.05]],
 broad:[[34,12,2.2,'bristle',.10],[25,7.5,1.8,'bristle',.14],[15,4.2,.9,'bristle',.2],[8,2.2,.22,'bristle',.3]]};
