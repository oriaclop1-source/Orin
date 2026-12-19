import sys, os, glob, json, subprocess, numpy as np, soundfile as sf
sys.path.insert(0, '/tmp/claude-0/s/628496023690/scratchpad/ov')
from openvoice.api import ToneColorConverter
R='/tmp/claude-0/s/628496023690/scratchpad/rbx'
c = ToneColorConverter('/tmp/claude-0/s/628496023690/scratchpad/ovck/converter/config.json', device='cpu', enable_watermark=False)
c.load_ckpt('/tmp/claude-0/s/628496023690/scratchpad/ovck/converter/checkpoint.pth')
os.makedirs(R+'/v4/ref', exist_ok=True)
v, sr = sf.read(R+'/sep/htdemucs/huss/vocals.wav'); v = v.mean(1) if v.ndim > 1 else v
refs=[]
for i in range(0, 78, 6):
    p=f'{R}/v4/ref/r{i}.wav'; sf.write(p, v[int(i*sr):int((i+6)*sr)], sr); refs.append(p)
tgt = c.extract_se(refs)
src = c.extract_se(sorted(glob.glob(R+'/v3/l*.wav')))
L=json.load(open(R+'/v3/lines.json'))
for tau in [float(sys.argv[1])] if len(sys.argv)>1 else [0.3]:
    for i in range(len(L)):
        c.convert(audio_src_path=f'{R}/v3/l{i}.wav', src_se=src, tgt_se=tgt, output_path=f'{R}/v4/c{i}.wav', tau=tau)
print('done')
