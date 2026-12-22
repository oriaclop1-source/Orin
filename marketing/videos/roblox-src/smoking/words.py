import json, re, subprocess, difflib, numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('medium',compute_type='int8')
SEC=json.load(open('sec.json'))
norm=lambda w: re.sub(r'[^\u05d0-\u05eaA-Za-z0-9]','',w)
GAP=0.7; t=0.3; S=[]; D=[]; WORDS=[]
for i,txt in enumerate(SEC):
    clean=re.sub(r'\[[^\]]*\]','',txt); sw=clean.split()
    x=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',f's{i}.wav','-f','f32le','-ac','1','-ar','16000','-']),dtype=np.float32)
    dur=len(x)/16000
    segs,_=m.transcribe(np.concatenate([np.zeros(8000,np.float32),x]),language='he',word_timestamps=True)
    W=[(w.start-0.5,w.end-0.5,w.word.strip()) for s in segs for w in s.words]
    print(i,' '.join(w[2] for w in W))
    sm=difflib.SequenceMatcher(None,[norm(w) for w in sw],[norm(w[2]) for w in W],autojunk=False)
    mp={}
    for a,b,n in sm.get_matching_blocks():
        for k in range(n): mp[a+k]=b+k
    tm=[None]*len(sw)
    for k in mp: tm[k]=[W[mp[k]][0],W[mp[k]][1]]
    # interpolate
    known=[k for k in range(len(sw)) if tm[k]]
    for k in range(len(sw)):
        if tm[k]: continue
        p=max([j for j in known if j<k],default=None); n=min([j for j in known if j>k],default=None)
        a=tm[p][1] if p is not None else 0; b=tm[n][0] if n is not None else dur
        cnt=(n if n is not None else len(sw))-(p if p is not None else -1)-1; idx=k-(p if p is not None else -1)-1
        tm[k]=[a+(b-a)*idx/cnt, a+(b-a)*(idx+1)/cnt]
    S.append(round(t,3)); D.append(round(dur,3))
    for (a,b),w in zip(tm,sw): WORDS.append([round(t+max(0,a),3),round(t+b,3),w,i])
    t+=dur+GAP
json.dump(WORDS,open('words.json','w'),ensure_ascii=False)
json.dump({'S':S,'D':D,'total':round(t,3)},open('timeline.json','w'))
print(S,t)
