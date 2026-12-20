import json, subprocess, difflib, re, numpy as np, soundfile as sf
from faster_whisper import WhisperModel
L=json.load(open('v7/L.json'))
x,sr=sf.read('v7/full_Avri.wav')
m=WhisperModel('medium',compute_type='int8')
a16=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i','v7/full_Avri.wav','-f','f32le','-ac','1','-ar','16000','-']),dtype=np.float32)
segs,_=m.transcribe(np.concatenate([np.zeros(8000,np.float32),a16]),language='he',word_timestamps=True)
W=[(w.start-0.5,w.end-0.5,w.word.strip()) for s in segs for w in s.words]
norm=lambda w: re.sub(r'[^\u05d0-\u05ea]','',w)
sw=[];li=[]
for i,l in enumerate(L):
    for w in l.replace('...',' ').split(): sw.append(norm(w)); li.append(i)
hw=[norm(w[2]) for w in W]
sm=difflib.SequenceMatcher(None,sw,hw,autojunk=False)
mp={}
for a,b,n in sm.get_matching_blocks():
    for k in range(n): mp[a+k]=b+k
# first matched word of each line -> start, last matched -> end
starts=[];ends=[]
for i in range(len(L)):
    idx=[k for k in range(len(sw)) if li[k]==i and k in mp]
    if not idx: starts.append(None); ends.append(None); print('nomatch',i); continue
    starts.append(W[mp[idx[0]]][0]); ends.append(W[mp[idx[-1]]][1])
# fill gaps
for i in range(len(L)):
    if starts[i] is None: starts[i]=ends[i-1]+0.05; ends[i]=starts[i+1]-0.05
cuts=[0]+[ (ends[i-1]+starts[i])/2 for i in range(1,len(L))]+[len(x)/sr]
for i in range(len(L)):
    sf.write(f'v7/l{i}.wav', x[int(cuts[i]*sr):int(cuts[i+1]*sr)], sr)
print([round(c,2) for c in cuts])
print(len(sw),len(hw),sum(n for *_,n in sm.get_matching_blocks()))
