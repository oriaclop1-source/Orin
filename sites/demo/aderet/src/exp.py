import numpy as np,json,sys,struct
k=sys.argv[1];only=len(sys.argv)>2
D=np.load(k+'.npz',allow_pickle=True);fr=D['fr'];F=D['F'];sm=D['seams'];U=D['U'];n=len(U)
par=np.arange(n)
def find(i):
    while par[i]!=i: par[i]=par[par[i]];i=par[i]
    return i
for p,q,_,_ in sm:
    a,b=find(p),find(q)
    if a!=b: par[a]=b
root=np.array([find(i) for i in range(n)])
def near_seam():
    m=np.zeros(n,bool);m[sm[:,0]]=m[sm[:,1]]=1
    for _ in range(2):
        t=m[F].any(1);m[F[t].ravel()]=1
    return m
NS=near_seam()
def smooth(X,w):
    # w: weld amount
    if w: 
        S=np.zeros_like(X);c=np.zeros(n);np.add.at(S,root,X);np.add.at(c,root,1);X=S[root]/c[root][:,None]
    G=F if not w else root[F]
    for it in range(12 if w else 3):
        A=np.zeros_like(X);c=np.zeros(n)
        for i,j in((0,1),(1,2),(2,0),(1,0),(2,1),(0,2)): np.add.at(A,G[:,i],X[G[:,j]]);np.add.at(c,G[:,i],1)
        Y=X.copy();m=(c>0)&(NS|(it<3));Y[m]=X[m]*.5+.5*A[m]/c[m][:,None];X=Y[root] if w else Y
    return X
ids=[len(fr)-1] if only else range(len(fr))
P=np.stack([smooth(fr[i],i>=11) for i in ids]).astype(np.float32)
lo=P.min((0,1));hi=P.max((0,1));q=np.round((P-lo)/(hi-lo)*65535).astype('<u2')
ul=U.min(0);uh=U.max(0);uq=np.round((U-ul)/(uh-ul)*65535).astype('<u2')
_,r2=np.unique(root,return_inverse=True)
arr=dict(pos=q,uv=uq,idx=F.astype('<u2'),root=r2.astype('<u2'),sti=D['stI'].astype('<u2'),stt=np.round(D['stT'][:,1]*65535).astype('<u2'),stp=D['stT'][:,0].astype('<u2'),stb=np.round(np.clip(D['stB'],0,1)*65535).astype('<u2'),pid=D['PID'].astype('<u2'))
h=dict(n=n,frames=len(P),lo=lo.tolist(),hi=hi.tolist(),ulo=ul.tolist(),uhi=uh.tolist(),names=[str(x) for x in D['names']],nst=len(D['stI']),arr={});o=0;b=b''
for a,v in arr.items(): h['arr'][a]=[o,v.size];b+=v.tobytes();o+=v.size
j=json.dumps(h).encode();j+=b' '*((-len(j))%4)
open(sys.argv[-1] if only else k+'.bin','wb').write(struct.pack('<I',len(j))+j+b);print(k,n,len(P),len(b)//1024,'KB')
