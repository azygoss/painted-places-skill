// ---------- playing: one place on its own, or all of them as one endless picture ----------
const PLACES=[];                    // every scenes/*.js pushes itself here
const place=s=>{PLACES.push(s);return s};
// a gesture: the finger follows path (picture points -1..1) while "open" goes 0..1. t0..t1 pull, t2..t3 letting go
const along=(path,k)=>{const n=path.length-1,x=clamp(k)*n,i=Math.min(n-1,Math.floor(x)),t=x-i,g=j=>path[clamp(j,0,n)],a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);return[0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t))};
const nearest=(path,x,y)=>{let b=0,bd=9;for(let i=0;i<=120;i++){const p=along(path,i/120),d=Math.hypot(p[0]-x,p[1]-y);if(d<bd){bd=d;b=i/120}}return b};
// film: each place keeps the stage for its own dur, the finger sweeps the next one in during SWEEP seconds
const SWEEP=1.25;
const filmLength=()=>PLACES.reduce((a,s)=>a+s.dur,0);
const FILM_AT0=1.6;                 // the film starts with the first place already painted
function filmAt(T){const L=filmLength();T=((T+FILM_AT0)%L+L)%L;let a=0;for(let i=0;i<PLACES.length;i++){const s=PLACES[i];if(T<a+s.dur){const t=T-a,p=PLACES[(i+PLACES.length-1)%PLACES.length];return{i,t,prev:t<SWEEP?(i+PLACES.length-1)%PLACES.length:-1,tp:p.dur+t}}a+=s.dur}}
const sweepX=t=>-.10+1.28*(t/SWEEP);
function stateOf(s,t,live){const o=live?live.open:s.open(t);return{t,open:o,...s.state(t,o,live)}}
function fingerOf(s,t){const f=s.finger(t);return f}
function drawFilm(P,built,T){const q=filmAt(T),s=PLACES[q.i];P.begin();if(q.prev>=0)P.paint(built[q.prev],stateOf(PLACES[q.prev],q.tp),{mode:2,x:sweepX(q.t)+.02});P.paint(built[q.i],stateOf(s,q.t),q.prev>=0?{mode:1,x:sweepX(q.t)}:null);
  let f=s.finger(q.t);if(q.prev>=0){const x=sweepX(q.t)*2-1,y=-.30+.16*Math.sin(q.t/SWEEP*Math.PI);f={x,y,a:ss(.02,.16,q.t)*(1-ss(SWEEP-.22,SWEEP-.02,q.t)),press:1}}P.end(f)}
function drawPlace(P,b,t,live){const s=b.scene;P.begin();P.paint(b,stateOf(s,t,live));P.end(live?live.finger:s.finger(t))}
