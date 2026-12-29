// ---------- GL helpers and the brush sheet ----------
function program(gl,vs,fs){const mk=(t,s)=>{const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(h)+'\n'+s.split('\n').map((l,i)=>(i+1)+' '+l).join('\n'));return h};
  const p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,vs));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,fs));
  ['aP','aN','aL','aS','aE','aI'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
  const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const a=gl.getActiveUniform(p,i),n=a.name.replace('[0]','');u[n]=gl.getUniformLocation(p,a.name)}return{p,u}}
// brush sheet: 4 x 8 brushes, R = paint, G = paint thickness
const BR={bristle:[0,15],solid:[16,20],taper:[21,25],dry:[26,30],round:31};
function brushSheet(gl){const CW=512,CH=128,W=CW*4,H=CH*8,d=new Uint8Array(W*H*4);
  for(let b=0;b<32;b++){const R=rng(b*77+9),nb=34,br=[];
    for(let i=0;i<=nb;i++)br.push({a:R(),z:R(),h:R(),k:R(),g:R()});
    const type=b<=15?0:b<=20?1:b<=25?2:b<=30?3:4,ox=(b%4)*CW,oy=(b>>2)*CH,wob=R()*6,skew=(R()-.5)*.10;
    for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){const u=(x+.5)/CW,v0=((y+.5)/CH*2-1)*1.12;
      let v=v0+(.10*Math.sin(u*3.4+wob)+.05*Math.sin(u*8+wob*2))*(type==4?0:1);let a=0,h=0;const s=clamp((v*.5+.5))*nb,i=Math.min(nb-1,Math.floor(s)),f=s-i,sf=f*f*(3-2*f),B=br[i],C=br[i+1],m=k=>mix(B[k],C[k],sf);
      const grain=vn(u*46,(v+2)*21,b),ridge=.5+.5*Math.cos(f*TAU);
      if(type==4){const r=Math.hypot((u*2-1)*1.1,v0*1.0);a=1-ss(.80,.98,r+.06*(vn(u*9,v0*5,b)-.5));h=.6+.2*m('h')}
      else if(type==2){const w=Math.pow(Math.sin(Math.PI*clamp((u-.03)/.94)),.62)*(1-.55*u)*1.05;a=(1-ss(w-.20,w,Math.abs(v)))*ss(.02,.07,u)*(1-ss(.93,.985,u));h=.45+.35*m('h')+.2*(1-Math.abs(v)/(w+.01))}
      else{const e=type==3?.20:.085,st=.045+e*m('a')+.07*v*v+skew*v,en=.955-e*1.5*m('z')-.09*v*v+skew*v;
        const side=1-ss(.86-.10*m('k'),.97-.06*m('k'),Math.abs(v));
        a=ss(st-.012,st+.02,u)*(1-ss(en-.05,en+.012,u))*side;
        if(type==0){const dry=ss(.35,1.,u)*ss(.55,.95,m('g'))*.75;a*=1-dry*ss(.35,.6,grain)}
        if(type==3){const dry=(.25+.75*ss(.1,.9,u))*ss(.30,.72,m('g'));a*=1-dry*ss(.25,.55,grain);a*=.95}
        h=.34+.34*m('h')+.16*ridge+.16*grain;h+=.22*ss(.62,.86,Math.abs(v))*side;h*=.4+.6*ss(st,st+.05,u)}
      const o=((oy+y)*W+ox+x)*4;d[o]=clamp(a)*255;d[o+1]=clamp(h)*clamp(a)*255;d[o+3]=255}}
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LOD,6);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t}

