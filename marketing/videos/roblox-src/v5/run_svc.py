import torch, sys, runpy, torchaudio, soundfile as sf
if not hasattr(torch.jit, 'script'): torch.jit.script = lambda f=None, *a, **k: f
def _save(path, wav, sr, *a, **k):
    w = wav.detach().cpu().numpy(); w = w.T if w.ndim == 2 else w; sf.write(path, w, sr)
torchaudio.save = _save
sys.argv = ['inference.py'] + sys.argv[1:]
runpy.run_path('inference.py', run_name='__main__')
