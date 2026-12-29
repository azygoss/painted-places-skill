"""check.py <folder of f0000.png ...> [first last]: finds pictures that jump. Each picture is held against the middle of its two neighbours, whole and in blocks;
the loop join is measured when the folder is complete. Values well above 3 deserve a look."""
import sys,glob,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
fs=sorted(glob.glob(sys.argv[1]+'/f*.png'));full=len(sys.argv)<4
if not full:fs=fs[int(sys.argv[2]):int(sys.argv[3])]
S=360;n=len(fs);print(n,'pictures',fs[0][-9:],fs[-1][-9:])
def rd(part):
    s=int(part[0][-8:-4]);return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-threads','1','-start_number',str(s),'-i',sys.argv[1]+'/f%04d.png','-frames:v',str(len(part)),'-vf',f'scale={S}:{S}:flags=area','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout,np.uint8).reshape(-1,S,S)
with ThreadPoolExecutor(4) as ex:a=np.concatenate(list(ex.map(rd,[fs[i:i+100] for i in range(0,n,100)]))).astype(np.float32)
ix=range(n) if full else range(1,n-1);st=np.array([np.abs(a[(i+1)%n]-a[i]).mean() for i in range(n)])
if full:print('step last->first %.3f, median step %.3f'%(st[-1],np.median(st)))
w=np.zeros(n);b=np.zeros(n);wh=[0]*n
for i in ix:
    e=np.abs(a[i]-(a[i-1]+a[(i+1)%n])/2);w[i]=e.mean();q=e.reshape(18,20,18,20).mean((1,3));b[i]=q.max();wh[i]=np.unravel_index(q.argmax(),q.shape)
med=lambda x:np.array([np.median(np.take(x,range(i-12,i+13),mode='wrap')) for i in range(n)])
for name,x,o in(('whole',w,.03),('block',b,.6)):
    q=x/(med(x)+o)
    for j in np.argsort(-q)[:7]:print(name,fs[j][-9:-4],'x%.1f'%q[j],'%.2f'%x[j],'at x,y',[round((v+.5)/18,2) for v in wh[j][::-1]] if name=='block' else '')
