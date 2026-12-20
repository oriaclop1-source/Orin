import json, subprocess, re, numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('medium',compute_type='int8')
L=json.load(open('v6/lines.json'))
L[19]['dur']=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0','v6/l19.wav']))
def load(f):
    x=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',f,'-f','f32le','-ac','1','-ar','16000','-']),dtype=np.float32)
    return np.concatenate([np.zeros(8000,np.float32),x,np.zeros(8000,np.float32)])
extra={0:.25,5:.3,6:.25,7:.35,8:.5,10:.2,11:.6,12:.6,13:.9,14:.3,15:.6,16:.25,17:.6,18:.7,19:2.0,20:.4}
t=0.15; S=[]; D=[]; WORDS=[]
for i,l in enumerate(L):
    S.append(round(t,3)); D.append(l['dur'])
    sw=[w for w in l['text'].replace('...',' ').split() if w]
    segs,_=m.transcribe(load(f'v6/l{i}.wav'),language='he',word_timestamps=True)
    ww=[(max(0,x.start-0.5),max(0,x.end-0.5)) for s in segs for x in s.words]
    if len(ww)==len(sw): tm=ww
    else:
        a=ww[0][0] if ww else 0; b=ww[-1][1] if ww else l['dur']; b=min(b,l['dur'])
        tot=sum(len(w) for w in sw); c=a; tm=[]
        for w in sw: d=(b-a)*len(w)/tot; tm.append((c,c+d)); c+=d
        print('prop',i,len(ww),len(sw))
    for (a,b),w in zip(tm,sw): WORDS.append([round(S[i]+a,3),round(S[i]+b,3),w])
    t+=l['dur']+0.22+extra.get(i,0)
json.dump(WORDS,open('v3/words.json','w'),ensure_ascii=False)
json.dump({'S':S,'D':D,'total':round(t,3)},open('v3/timeline.json','w'))
print(S, t)
