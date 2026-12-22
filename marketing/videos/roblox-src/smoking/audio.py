import json, subprocess, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR=44100; TL=json.load(open('smk/timeline.json')); S=TL['S']; TOT=TL['total']+1.5; N=int(TOT*SR)
WD=json.load(open('smk/words.json')); rng=np.random.default_rng(2)
def at(sec,w,n=0):
    c=0
    for a,b,x,s in WD:
        if s==sec and x.strip('.,:?!').startswith(w):
            if c==n: return a
            c+=1
    return S[sec]
def load(f): return np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-']),dtype=np.float32).astype(float)
def add(buf,x,t,g=1.0):
    i=int(t*SR); x=x[:max(0,N-i)]; buf[i:i+len(x)]+=x*g
bp=lambda x,lo,hi: sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),x)
T=lambda d: np.arange(int(d*SR))/SR
vo=np.zeros(N)
for i,s in enumerate(S): x=load(f'smk/s{i}.wav'); add(vo,x/(np.abs(x).max()+1e-9)*0.9,s)
sfx=np.zeros(N)
def coughs(t,n=3,g=0.5):
    for k in range(n):
        d=0.22; x=bp(rng.standard_normal(int(d*SR)),300,2500)*np.exp(-T(d)*14); add(sfx,x,t+k*0.33,g)
def pop(t,g=0.4): tt=T(0.09); add(sfx,np.sin(2*np.pi*(500+900*tt/0.09)*tt)*np.exp(-tt*40),t,g)
def whoosh(t,d=0.6,g=0.4): n=int(d*SR); x=bp(rng.standard_normal(n),500,4000)*np.sin(np.linspace(0,np.pi,n)); add(sfx,x,t,g)
def boom(t,g=0.7): tt=T(0.8); f=45+90*np.exp(-tt*25); add(sfx,np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*5),t,g)
def creak(t,g=0.3): tt=T(0.9); add(sfx,np.sign(np.sin(2*np.pi*(90+40*np.sin(tt*9))*tt))*bp(rng.standard_normal(len(tt)),200,1500)*0.5*np.exp(-tt*2),t,g)
boom(0.05,0.6); whoosh(S[1]+0.1)
boom(at(1,'אבל')+2.0,0.8); whoosh(at(1,'תכירו'),0.5,0.5)
for w in ['ניקוטין','זפת','ופחמן']: pop(at(1,w),0.45)
coughs(at(2,'אבל')+1.2,4,0.35); coughs(at(2,'הליחה')+1.0,5,0.55); whoosh(at(2,'בכניסה'),0.7,0.4); whoosh(S[3],0.8,0.4)
for k in range(10): pop(at(3,'אבל')+1+k*0.55,0.3)
coughs(at(3,'דני')+2.2,3,0.4)
for n in range(3): t0=at(4,'דלת',n); creak(t0+0.6,0.35); boom(t0+0.1,0.35)
coughs(at(5,'זה')+0.2,3,0.3); boom(S[6]+4,0.5)
for k in range(5): whoosh(S[7]+0.4+k*0.6,0.4,0.25); pop(S[7]+1.3+k*0.6,0.3)
for w,n in [('לא',1),('לבקש',0),('לעשות',1),('להתרחק',0),('לאוורר',0),('ואם',0)]: pop(at(7,w,n),0.35)
bx=load('sep/htdemucs/huss/no_vocals.wav'); seg_=bx[int(1*SR):int(49*SR)]; xf=SR; loop=seg_.copy()
while len(loop)<N+SR:
    f=np.linspace(0,1,xf); loop[-xf:]=loop[-xf:]*(1-f)+seg_[:xf]*f; loop=np.concatenate([loop,seg_[xf:]])
bed=loop[:N]; bed=bed/(np.sqrt(np.mean(bed**2))+1e-9)*0.12
g=np.ones(N); a,b=int(S[6]*SR),int(S[7]*SR); g[a:b]=0.35; g=fftconvolve(g,np.ones(int(0.4*SR))/int(0.4*SR),'same'); g[-int(1.5*SR):]*=np.linspace(1,0,int(1.5*SR))
venv=np.clip(fftconvolve(np.abs(vo)>0.02,np.ones(int(0.25*SR))/int(0.25*SR),'same')*4,0,1); duck=1-0.55*venv
mix=bed*g*2.0*0.42*duck+sfx*0.55+vo
mix=np.tanh(mix*1.1)*0.9; st=np.stack([mix,mix],1).astype(np.float32)
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar','44100','smk/mix.wav'],input=st.tobytes(),check=True); print('ok',TOT)
