import re,subprocess,sys,json,numpy as np
from scipy.interpolate import LinearNDInterpolator as LI
D='/home/user/Orin/sites/demo/aderet/data/'
src=open('exp.py').read().replace("i>=11","True")
for k,o in(('coat','coat'),('cape','cape'),('dress','dress'),('turtle','turtle'),('sweat','knit'),('wide','wide'),('skirt','skirt'),('silk','silk')):
    sys.argv=['x',k,D+o+'.bin'];g={};exec(src,g)
    if k=='coat':
        P=g['P'][0];U=g['U'];F=g['F'];pid=g['D']['PID'];root=g['root'];fi=list(g['D']['names']).index('front');N=np.zeros_like(P);n=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])
        for q in range(3): np.add.at(N,F[:,q],n)
        N/=np.linalg.norm(N,axis=1)[:,None]+1e-12;m=pid==fi;a=np.linspace(-.046,.046,10);z=np.linspace(U[m][:,1].min()+.004,U[m&(np.abs(U[:,0])<.05)][:,1].max()-.006,70);u,v=np.meshgrid(a,z)
        X=LI(U[m],P[m]+N[m]*.0045)(u,v);ok=~np.isnan(X).any((1,2));X=X[ok];B=[]
        for h in(1.33,1.18,1.03,.88,.73):
            j=np.flatnonzero(m);j=j[np.argmin(U[j,0]**2+(U[j,1]-h)**2)];B.append((P[j]+N[j]*.007).round(4).tolist()+N[j].round(3).tolist())
        json.dump(dict(w=10,p=X.round(4).ravel().tolist(),uv=np.stack([u,v],-1)[ok].round(4).ravel().tolist(),b=B),open(D+'coat-front.json','w'))
