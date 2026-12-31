import numpy as np,time,sys
from numba import njit
src=open('lux.py').read();ns={}
i=src.index("def body(kind):");j=src.index("# ---------- pieces");exec("import numpy as np\nfrom numba import njit\n"+"LK='dress'\n"+src[i:j].replace('cache=True,',''),ns)
sdf=ns['sdf'];B=ns['body']('tee')
# keep torso/neck/arms, add the dress volume
B=np.vstack([B,[0,0,1.0,0,0,.27,.145,.235]])
print(B.round(2)[:8],len(B));import sys as _s
for q in((0,0,1.4),(.0,0,1.58),(.2,0,1.44),(0,0,1.3)): print(q,sdf(np.array(q,float),B,.012)[0])
W,Ht=2.5,3.3;H=.018;nx,ny=int(W/H),int(Ht/H);n=nx*ny
gx,gy=np.meshgrid(np.linspace(-W/2,W/2,nx),np.linspace(-1.5,1.8,ny));X=np.c_[gx.ravel(),gy.ravel(),np.full(n,1.63)+.012*np.sin(gx.ravel()*7+gy.ravel()*3)]
id=np.arange(n).reshape(ny,nx)
def pr(a,b): return np.c_[a.ravel(),b.ravel()]
E=np.vstack([pr(id[:,:-1:1],id[:,1:]),pr(id[:-1],id[1:]),pr(id[:-1,:-1],id[1:,1:]),pr(id[:-1,1:],id[1:,:-1])]);BE=np.vstack([pr(id[:,:-2],id[:,2:]),pr(id[:-2],id[2:])])
rng=np.random.default_rng(3);E=E[rng.permutation(len(E))];BE=BE[rng.permutation(len(BE))]
L=lambda E:np.linalg.norm(X[E[:,0]]-X[E[:,1]],axis=1)
R,BR=L(E),L(BE)
@njit(fastmath=True)
def step(X,V,E,R,BE,BR,B,h,n,ae,ab,g,damp,fl,pin,pv,wx,wy,wz,fr):
    N=X.shape[0];P=X.copy()
    for _ in range(n):
        for i in range(N):
            V[i,2]-=g*h
            for k in range(3): P[i,k]=X[i,k]
            V[i,0]=V[i,0]*damp+wx*h;V[i,1]=V[i,1]*damp+wy*h;V[i,2]=V[i,2]*damp+wz*h
            if pin[i]: V[i,0]=pv[0];V[i,1]=pv[1];V[i,2]=pv[2]
            for k in range(3): X[i,k]+=V[i,k]*h
        for (C,Rr,al) in((E,R,ae),(BE,BR,ab)):
            a=al/(h*h)
            for j in range(C.shape[0]):
                p=C[j,0];q=C[j,1];wp=0. if pin[p] else 1.;wq=0. if pin[q] else 1.
                if wp+wq==0: continue
                dx=X[p,0]-X[q,0];dy=X[p,1]-X[q,1];dz=X[p,2]-X[q,2];l=(dx*dx+dy*dy+dz*dz)**.5+1e-9;s=(l-Rr[j])/(wp+wq+a)/l
                X[p,0]-=dx*s*wp;X[p,1]-=dy*s*wp;X[p,2]-=dz*s*wp;X[q,0]+=dx*s*wq;X[q,1]+=dy*s*wq;X[q,2]+=dz*s*wq
        for i in range(N):
            if pin[i]: continue
            if X[i,2]<1.75:
                d,gx,gy,gz=sdf(X[i],B,.012)
                if d<.036:
                    m=.036-d;X[i,0]+=gx*m;X[i,1]+=gy*m;X[i,2]+=gz*m
                    for k in range(2): X[i,k]-=(X[i,k]-P[i,k])*fr
            if X[i,2]<fl:
                X[i,2]=fl
                for k in range(2): X[i,k]-=(X[i,k]-P[i,k])*.35
        for i in range(N):
            for k in range(3): V[i,k]=(X[i,k]-P[i,k])/h
V=np.zeros_like(X);pin=np.linalg.norm(X[:,:2],axis=1)<.062;F=[];t0=time.time();z=np.zeros(3)
SET=int(sys.argv[1]) if len(sys.argv)>1 else 170
for f in range(SET): step(X,V,E,R,BE,BR,B,1/60/12,12,1e-9,1.2e-6,9.8,.9985 if f<SET-40 else .985,.0,pin,z,0,0,0,.02)
print('settled',round(time.time()-t0,1),'vmax',np.abs(V).max());F.append(X.astype(np.float32).copy())
# grab the cloth above the shoulder line and draw it up, then away to camera-left/back
top=np.argsort(-(X[:,2]+.25*np.abs(X[:,0]))) [:1];c=X[top[0]].copy();pin=np.linalg.norm(X-X[pin].mean(0),axis=1)<.075;print('grab',pin.sum())
T=int(sys.argv[2]) if len(sys.argv)>2 else 110
for f in range(T):
    u=f/60;a=min(1,u/.5);a=a*a*(3-2*a)
    b=min(1,max(0,(u-.35)/.7));pv=np.array([-2.7*b*a,.5*b,1.35*a*(1-.75*b)])
    step(X,V,E,R,BE,BR,B,1/60/12,12,1e-9,1.2e-6,9.8,.9988,.0,pin,pv,-1.2*a,.2,0,.004)
    if f%2==1: F.append(X.astype(np.float32).copy())
np.savez('veil.npz',F=np.array(F),nx=nx,ny=ny);print('done',round(time.time()-t0,1),len(F),'x range',X[:,0].min(),X[:,0].max())
