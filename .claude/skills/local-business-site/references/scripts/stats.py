import json,statistics as st,collections as C,sys
def load(f): return [json.loads(x) for x in open(f) if 'd' in json.loads(x)]
def q(v): v=sorted(x for x in v if x); return f"n={len(v)} p25={v[len(v)//4]:.2f} med={st.median(v):.2f} p75={v[3*len(v)//4]:.2f}" if v else '-'
def lum(c):
    try:
        n=[int(x) for x in c[c.index('(')+1:c.index(')')].split(',')[:3]];return sum(n)/3
    except: return None
for f in ['g.jsonl','t.jsonl']:
    L=load(f);ok=[x for x in L if x['d'].get('h1') and x['d']['h1']['size']>14]
    print('\n=====',f,len(L),'with h1',len(ok))
    D=[x['d'] for x in ok];M=[x['m'] for x in ok if x.get('m') and x['m'].get('h1')]
    print('h1 desktop px',q([d['h1']['size'] for d in D]));print('h1 mobile px',q([m['h1']['size'] for m in M]))
    print('h1 line-height',q([d['h1']['lh'] for d in D]));print('h1 letter-spacing em',q([d['h1']['ls']+5 for d in D]),'(minus 5)')
    print('h1 weight',C.Counter(d['h1']['weight'] for d in D).most_common(6))
    print('h1 uppercase',sum(d['h1']['tt']=='uppercase' for d in D),'/',len(D));print('h1 words',q([d['h1']['words'] for d in D]))
    print('h1 fonts',C.Counter(d['h1']['font'] for d in D).most_common(15))
    P=[d['p'] for d in [x['d'] for x in L] if d.get('p')]
    print('p size',q([p['size'] for p in P]),'p lh',q([p['lh'] for p in P]),'p width',q([p['width'] for p in P]))
    print('p fonts',C.Counter(p['font'] for p in P).most_common(12))
    Bt=[x['d']['btn'] for x in L if x['d'].get('btn')];print('btn radius',q([b['radius']+0.01 for b in Bt]),'btn h',q([b['h'] for b in Bt]),'padX',q([b['padX'] for b in Bt]),'size',q([b['size'] for b in Bt]))
    print('btn pill(>=20)',sum(b['radius']>=20 for b in Bt),'square(<=2)',sum(b['radius']<=2 for b in Bt),'/',len(Bt),'upper',sum(b['tt']=='uppercase' for b in Bt))
    print('btn texts',C.Counter(b['text'].lower() for b in Bt).most_common(12))
    bg=[lum(x['d']['bg']) for x in L];bg=[b for b in bg if b is not None];print('bg dark(<60)',sum(b<60 for b in bg),'white(>=250)',sum(b>=250 for b in bg),'offwhite(235-249)',sum(235<=b<250 for b in bg),'/',len(bg))
    print('nav links',q([x['d']['navLinks']+0.01 for x in L]),'imgs',q([x['d']['imgs']+.01 for x in L]),'page height',q([x['d']['docH'] for x in L]))
