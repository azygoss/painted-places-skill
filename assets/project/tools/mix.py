"""mix.py <sounds folder> <cues.json> <out.wav>: lays sounds on the closed loop. A sound that runs past the end comes in again at the start.
cues.json: {"length":41.2,"beds":[[file,start,end,dB],...],"hits":[[file,time,dB,pan],...]}; times are film seconds, beds fade 1 s at both ends"""
import sys,json,subprocess,numpy as np
d,cf,out=sys.argv[1:4];c=json.load(open(cf));SR=48000;L=round(c['length']*SR);mix=np.zeros((L,2),np.float32)
def load(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{d}/{f}.wav','-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).copy()
def add(a,t):i=(np.arange(len(a))+round(t*SR))%L;np.add.at(mix,i,a)
F=SR
for f,s,e,db in c['beds']:
    a=load(f);n=round((e-s)*SR)
    if len(a)<n:raise SystemExit(f'{f} is {len(a)/SR:.1f} s, needs {n/SR:.1f} s')
    a=a[:n];r=np.sin(np.linspace(0,np.pi/2,F))[:,None];a[:F]*=r;a[-F:]*=r[::-1];add(a*10**(db/20),s)
for f,t,db,pan in c['hits']:
    a=load(f);k=min(len(a),480);a[-k:]*=np.linspace(1,0,k)[:,None];add(a*10**(db/20)*np.array([min(1,1-pan),min(1,1+pan)],np.float32),t)
p=np.abs(mix).max();print('peak %.1f dB'%(20*np.log10(p)));mix*=min(1,10**(-2/20)/p)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-c:a','pcm_s24le',out],input=mix.tobytes(),check=True)
