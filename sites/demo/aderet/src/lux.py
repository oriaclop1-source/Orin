"""Pattern pieces -> sewn garment. XPBD cloth, analytic body SDF. metres, z up, front = -y."""
import numpy as np, triangle as tr, sys, time
from numba import njit
H=float(sys.argv[2]) if len(sys.argv)>2 else .0105
LK=sys.argv[1]
KIND={'coat':'tee','dress':'tee','cape':'tee','turtle':'sweat','wide':'pants','skirt':'pants','silk':'tee'}.get(LK,LK)
CFG={'coat':dict(hem=.42,ux=.285,hx=.33,cl=.60,ww=.155,ch=.045),'dress':dict(hem=.27,ux=.265,hx=.46,cl=.585,ww=.16,ch=.012),'cape':dict(hem=.62,ux=.52,hx=.62,cl=0,ww=0,ch=.07),'silk':dict(hem=.80,ux=.28,hx=.29,cl=.24,ww=.19,ch=.012)}.get(LK,{})
# ---------- body: list of round cones (a, b, ra, rb, ysquash)
def body(kind):
    B=[]
    def c(a,b,ra,rb): B.append([*a,*b,ra,rb])
    if kind!='pants':
        for s in(-1,1):
            c((s*.060,.0,.66),(s*.062,.0,.95),.108,.106);c((s*.062,.0,.95),(s*.072,-.005,1.27),.105,.118)     # torso
            c((s*.072,.0,1.27),(s*.05,.012,1.36),.115,.095)
            c((s*.03,.015,1.40),(s*.175,.012,1.385),.062,.058)     # shoulder line
            S=np.array([s*.20,.012,1.375]);E=S+.29*np.array([s*.42,.0,-.905]);W=E+.27*np.array([s*.385,-.08,-.92])
            G=W+.14*np.array([s*.385,-.08,-.92]);c(S,E,.057,.044);c(E,W,.044,.034);c(W,G,.034,.036)
        if LK in('dress','coat'):
            for s in(-1,1): c((s*.06,0,.92),(s*.075,0,.2),.10,.06)
        c((0,.015,1.38),(0,-.005,1.56),.066,.057)
    else:
        for s in(-1,1):
            c((s*.055,0,1.05),(s*.075,.0,.93),.105,.112)
            c((s*.085,0,.92),(s*.105,-.005,.50),.088,.058)
            c((s*.105,-.005,.50),(s*.115,.012,.08),.056,.042)
    return np.array(B)
@njit(cache=True,fastmath=True)
def sdf(p,B,k):
    d=1e9;gx=gy=gz=0.;
    acc=0.
    for i in range(B.shape[0]):
        ax,ay,az,bx,by,bz,ra,rb=B[i]
        ux=bx-ax;uy=by-ay;uz=bz-az;vx=p[0]-ax;vy=p[1]-ay;vz=p[2]-az
        t=(ux*vx+uy*vy+uz*vz)/(ux*ux+uy*uy+uz*uz);t=min(1.,max(0.,t))
        qx=vx-t*ux;qy=vy-t*uy;qz=vz-t*uz
        l=(qx*qx+qy*qy+qz*qz)**.5+1e-9
        di=l-(ra+t*(rb-ra))
        w=np.exp(-di/k);acc+=w;gx+=w*qx/l;gy+=w*qy/l;gz+=w*qz/l
    n=(gx*gx+gy*gy+gz*gz)**.5+1e-12
    return -k*np.log(acc),gx/n,gy/n,gz/n
# ---------- pieces
def bez(p0,p1,p2,p3,n=200):
    t=np.linspace(0,1,n)[:,None];return (1-t)**3*p0+3*(1-t)**2*t*p1+3*(1-t)*t*t*p2+t**3*p3
def ln(a,b): return np.linspace(a,b,50)
def rs(c,n):
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))];u=np.linspace(0,s[-1],n+1);return np.c_[np.interp(u,s,c[:,0]),np.interp(u,s,c[:,1])]
def L(c): return np.linalg.norm(np.diff(np.array(c),axis=0),axis=1).sum()
class P: pass
pieces=[];V2=[];V3=[];F=[];PID=[];SEW=[];off=0;SC=[]
def piece(name,edges,place,rib=(1,1)):
    """edges: list of (key, curve, n) closed ccw/cw; place(uv)->xyz"""
    global off
    pts=[];idx={}
    for k,c,n in edges:
        r=rs(np.array(c,float),n);idx[k]=np.arange(len(pts),len(pts)+n+1);pts+=list(r[:-1])
    m=len(pts)
    for k in idx: idx[k]=idx[k]%m
    pts=np.array(pts);seg=np.c_[np.arange(m),(np.arange(m)+1)%m]
    T=tr.triangulate(dict(vertices=pts,segments=seg),f'pq30Ya{H*H*.46:.8f}')
    v=T['vertices'];f=T['triangles']
    a=v[f[:,1]]-v[f[:,0]];b=v[f[:,2]]-v[f[:,0]];cr=a[:,0]*b[:,1]-a[:,1]*b[:,0]
    f[cr<0]=f[cr<0][:,::-1]
    X=place(v)
    p=P();p.name=name;p.off=off;p.n=len(v);p.e={k:i+off for k,i in idx.items()};p.rib=rib;p.uv=v;p.f=f+off
    p.bound=seg+off
    pieces.append(p);V2.append(v);V3.append(X);F.append(f+off);PID.append(np.full(len(v),len(pieces)-1));SC.append(np.tile(rib,(len(v),1)));off+=len(v);return p
def sew(a,b,top=1):
    if len(a)!=len(b): raise SystemExit(f'seam {len(a)} {len(b)}')
    if np.linalg.norm(X0(a[0])-X0(b[0]))+np.linalg.norm(X0(a[-1])-X0(b[-1]))>np.linalg.norm(X0(a[0])-X0(b[-1]))+np.linalg.norm(X0(a[-1])-X0(b[0])): b=b[::-1]
    SEW.append((a,b,top))
def X0(i): return np.vstack(V3)[i]
N=lambda l:max(3,int(round(l/H)))
A=np.array
def ring(cx,cy,rx,ry,z,frame=None,tilt=0):
    def f(v,L):
        th=v[:,0]/L*2*np.pi;return A([cx+rx*np.sin(th),cy+ry*np.cos(th),z+v[:,1]+tilt*np.cos(th)]).T
    return f
def top(kind):
    tee=kind=='tee'
    hem=.80 if tee else .862; ux=.29 if tee else .30; hx=.285 if tee else .29
    hem=CFG.get('hem',hem);ux=CFG.get('ux',ux);hx=CFG.get('hx',hx)
    nx=.098;nz=1.475; sx=.265;sz=1.415; uz=1.17
    if LK=='cape': sx=.40;sz=1.36;uz=1.05
    arm=lambda s:bez(A([s*sx,sz]),A([s*(sx-.03),sz-.09]),A([s*(sx-.03),uz+.06]),A([s*ux,uz]))
    if LK=='cape': arm=lambda s:ln([s*sx,sz],[s*ux,uz])
    la=L(arm(1))
    def panel(name,depth,y):
        nk=np.vstack([bez(A([nx,nz]),A([nx-.004,nz-depth*.65]),A([nx*.62,nz-depth]),A([0,nz-depth])),bez(A([0,nz-depth]),A([-nx*.62,nz-depth]),A([-nx+.004,nz-depth*.65]),A([-nx,nz]))[1:]])
        nn=2*N(L(nk)/2)
        def pl(v):
            # gently bowed around the chest
            return np.c_[v[:,0]*.985,y*(1-np.minimum(1,np.abs(v[:,0])/.36)**2*.55),v[:,1]+.045]
        return piece(name,[('neck',nk,nn),('shL',ln([-nx,nz],[-sx,sz]),N(.17)),('armL',arm(-1),N(la)),('sideL',ln([-ux,uz],[-hx,hem]),N(uz-hem)),('hem',ln([-hx,hem],[hx,hem]),2*N(hx)),('sideR',ln([hx,hem],[ux,uz]),N(uz-hem)),('armR',arm(1)[::-1],N(la)),('shR',ln([sx,sz],[nx,nz]),N(.17))],pl),L(nk),nn
    fr,lf,nf=panel('front',.085,-.185);bk,lb,nb=panel('back',.022,.185)
    sl={}
    for s,k in((-1,'L'),(1,'R')) if LK!='cape' else ():
        hw=.232 if not tee else .225; cap=.105
        cl=CFG.get('cl',.525 if not tee else .20); ww=CFG.get('ww',.135 if not tee else .195)
        c=lambda q:bez(A([0,0.]),A([q*hw*.42,0]),A([q*hw*.62,-cap]),A([q*hw,-cap]))
        ax0=A([s*.235,.012,1.375]);d=A([s*.40,-.03 if not tee else 0,-.915]);d/=np.linalg.norm(d)
        o=np.cross(d,[0,1,0]);o/=np.linalg.norm(o)
        if o[0]*s<0:o=-o
        yy=np.cross(d,o);yy*=np.sign(yy[1])
        def pl(v,s=s,ax0=ax0,d=d,o=o,yy=yy,ww=ww,hw=hw,cl=cl):
            w=np.interp(-v[:,1],[0,cap,cl],[hw,hw,ww]);th=v[:,0]/w*np.pi*.86;R=w/(np.pi*.86)
            return ax0+np.outer(-v[:,1]-.02,d)+(R*np.cos(th))[:,None]*o+(R*np.sin(th))[:,None]*yy
        hn=N(la);un=N(cl-cap)
        S=piece('sleeve'+k,[('capF',c(-1)[::-1],hn),('capB',c(1),hn),('uB',ln([hw,-cap],[ww,-cl]),un),('cuff',ln([ww,-cl],[-ww,-cl]),2*N(ww)),('uF',ln([-ww,-cl],[-hw,-cap]),un)],pl)
        sl[k]=S
    sew(fr.e['shL'],bk.e['shL']);sew(fr.e['shR'],bk.e['shR'])
    for k in'LR':
        if LK=='cape': sew(fr.e['side'+k],bk.e['side'+k],0);sew(fr.e['arm'+k],bk.e['arm'+k],0);continue
        S=sl[k];sew(fr.e['arm'+k],S.e['capF']);sew(bk.e['arm'+k],S.e['capB']);sew(S.e['uB'],S.e['uF'],0);sew(fr.e['side'+k],bk.e['side'+k],0)
    # collar rib
    def rng(name,n,Lr,h,fn,rib):
        r=piece(name,[('a',ln([0,0],[Lr,0]),n),('s1',ln([Lr,0],[Lr,h]),max(2,N(h))),('b',ln([Lr,h],[0,h]),n),('s2',ln([0,h],[0,0]),max(2,N(h)))],lambda v:fn(v,Lr),rib)
        sew(r.e['s1'],r.e['s2'],0);return r
    ch=CFG.get('ch',.022 if tee else .030)
    if LK=='turtle': ch=.115
    nn=nf+nb;Lc=lf+lb
    def cf(v,Lr):
        th=v[:,0]/Lr*2*np.pi
        return A([.080*np.sin(th),.004+.078*np.cos(th),1.475+.0*v[:,1]+.028*np.cos(th)+v[:,1]*.9]).T
    col=rng('collar',nn,Lc,ch,cf,(.80 if LK=='turtle' else .9 if LK=='coat' else .93,1))
    loop=lambda r,k:r.e[k][:-1]
    a=loop(col,'a')  # starts at back centre
    bn=bk.e['neck'];fn=fr.e['neck']
    # order around: back centre -> +x -> front centre -> -x
    hb=nb//2
    path=np.r_[bn[hb::-1],fn[1:],bn[-2:hb:-1]]
    SEW.append((a,path,1));
    ring_={'collar':a}
    if not tee:
        hm=rng('hem',4*N(hx),4*hx,.062,lambda v,Lr:A([.232*np.sin(v[:,0]/Lr*2*np.pi),.135*np.cos(v[:,0]/Lr*2*np.pi),hem-.06+v[:,1]]).T,(.85,1))
        q=N(hx);bh=bk.e['hem'];fh=fr.e['hem']  # -x..+x
        path=np.r_[bh[q:],fh[-2::-1],bh[1:q]]
        SEW.append((hm.e['b'][::-1][:-1],path,1))
        for s,k in((-1,'L'),(1,'R')):
            S=sl[k];d=A([s*.40,-.03,-.915]);d/=np.linalg.norm(d);o=np.cross(d,[0,1,0]);o/=np.linalg.norm(o)
            if o[0]*s<0:o=-o
            yy=np.cross(d,o);yy*=np.sign(yy[1]);d=A([s*.385,-.08,-.92]);o=np.cross(d,[0,1,0]);o/=np.linalg.norm(o);o*=np.sign(o[0]*s);yy=np.cross(d,o);yy*=np.sign(yy[1]);c0=A([s*.20,.012,1.375])+.29*A([s*.42,0,-.905])+.165*d
            n=2*N(ww)
            def cfn(v,Lr,c0=c0,d=d,o=o,yy=yy):
                th=v[:,0]/Lr*2*np.pi+np.pi;return c0+np.outer(.07-v[:,1],d)+.043*(np.cos(th)[:,None]*o+np.sin(th)[:,None]*yy)
            cu=rng('cuff'+k,n,2*ww,.065,cfn,(.70,1))
            e=cu.e['b'][::-1][:-1];p=S.e['cuff']
            # sleeve cuff runs +ww(back)->-ww(front); cuff theta from pi: goes to -yy(front) first
            P0=np.vstack(V3);best=min((p[:-1],p[::-1][:-1]),key=lambda q:np.linalg.norm(P0[q]-P0[e],axis=1).sum());SEW.append((e,best,1))
def pants():
    # each leg: one front + one back panel, waist rib, cuffs
    W=1.00;cr=.70;hemz=.085
    if LK=='wide': hemz=.02
    legs={}
    for s,k in((-1,'L'),(1,'R')):
        for nm,y,ex in(('F',-.165,.045),('B',.175,.085)):
            q=lambda x,z:[s*x,z]
            crv=bez(A(q(.0,W)),A(q(-.0,W-.12)),A(q(.0,cr+.03)),A(q(-ex,cr)))
            inn=bez(A(q(-ex,cr)),A(q(-ex+.03,cr-.15)),A(q(.0,cr-.3)),A(q(.005,hemz)))
            out=bez(A(q(.232,hemz)),A(q(.275,cr-.2)),A(q(.275,cr)),A(q(.245,W)))
            if LK=='wide':
                hx=.292;inn=bez(A(q(-ex,cr)),A(q(-ex+.02,cr-.15)),A(q(-.02,cr-.3)),A(q(-.02,hemz)));out=bez(A(q(hx-.01,hemz)),A(q(.285,cr-.2)),A(q(.275,cr)),A(q(.245,W)))
            if LK=='skirt':
                hemz=.36;hx=.46;crv=ln(q(0,W),q(0,cr));inn=ln(q(0,cr),q(0,hemz));out=ln(q(hx,hemz),q(.30,W))
            if LK in('wide','skirt'):
                x0=inn[-1][0]*s
                e=[('rise',crv,N(.31)),('in',inn,N(.66)),('cuff',ln(q(x0,hemz),out[0]),N(hx)),('out',out,N(.97 if LK=='wide' else .65)),('waist',ln(out[-1],q(0,W)),N(.245))]
            else: e=[('rise',crv,N(.31)),('in',inn,N(.57)),('cuff',ln(q(.005,hemz),q(.232,hemz)),N(.22)),('out',out,N(.87)),('waist',ln(q(.245,W),q(0,W)),N(.245))]
            def pl(v,y=y,s=s): 
                X=np.abs(v[:,0]) ; return np.c_[v[:,0]+s*.012,y*(1-(np.maximum(0,X-.02)/.3)**2*.6)*np.ones(len(v)),v[:,1]]
            legs[nm+k]=piece(('front' if nm=='F' else 'back')+k,e,pl)
    g=legs
    for k in'LR':
        sew(g['F'+k].e['out'],g['B'+k].e['out'],0)
        if LK!='skirt': sew(g['F'+k].e['in'],g['B'+k].e['in'],0)
    if LK=='skirt': sew(g['FL'].e['in'],g['FR'].e['in'],0);sew(g['BL'].e['in'],g['BR'].e['in'],0)
    sew(g['FL'].e['rise'],g['FR'].e['rise']);sew(g['BL'].e['rise'],g['BR'].e['rise'])
    nq=N(.245);Lr=.98
    def rng(name,n,Lr,h,fn,rib):
        r=piece(name,[('a',ln([0,0],[Lr,0]),n),('s1',ln([Lr,0],[Lr,h]),max(2,N(h))),('b',ln([Lr,h],[0,h]),n),('s2',ln([0,h],[0,0]),max(2,N(h)))],lambda v:fn(v,Lr),rib)
        sew(r.e['s1'],r.e['s2'],0);return r
    wb=rng('waist',4*nq,Lr,.045,lambda v,L:A([.187*np.sin(v[:,0]/L*2*np.pi),.125*np.cos(v[:,0]/L*2*np.pi),W+.02+v[:,1]]).T,(.72,1))
    w=lambda k:g[k].e['waist'] # outer->centre
    path=np.r_[w('BR')[::-1],w('FR')[1:],w('FL')[::-1][1:],w('BL')[1:-1]]
    SEW.append((wb.e['a'][:-1],path,1))
    for s,k in((-1,'L'),(1,'R')) if LK not in('wide','skirt') else ():
        n=N(.22);cx=s*.127
        cu=rng('cuff'+k,2*n,.44,.06,lambda v,L,cx=cx:A([cx+.07*np.sin(v[:,0]/L*2*np.pi-np.pi/2),.07*np.cos(v[:,0]/L*2*np.pi-np.pi/2)+.01,hemz-.07+v[:,1]]).T,(.62,1))
        e=cu.e['b'][::-1][:-1]   # starts at -x, goes back(+y) , +x, front
        f=g['F'+k].e['cuff'];b=g['B'+k].e['cuff']
        if V2 and s==1: pth=np.r_[b,f[::-1][1:-1]]
        else: pth=np.r_[b[::-1],f[1:-1]]
        SEW.append((e,pth,1))
(pants if KIND=='pants' else lambda:top(KIND))()
U=np.vstack(V2);X=np.vstack(V3).astype(np.float64);F=np.vstack(F).astype(np.int32);PID=np.concatenate(PID);SC=np.vstack(SC)
if LK=='dress': SC[(np.abs(U[:,1]-1.045)<.022)&(PID<2)]=(.62,1)
if LK=='skirt': SC[(U[:,1]>.975)&(PID<4)]=(.72,1)
print(LK,len(X),'verts',len(F),'tris',[p.name for p in pieces])
# ---------- constraints
from collections import defaultdict
ed=defaultdict(list)
for f in F:
    for i in range(3): ed[tuple(sorted((f[i],f[(i+1)%3])))].append(f[(i+2)%3])
E=np.array(list(ed.keys()),np.int32)
def rest(E,q=1): return np.linalg.norm((U[E[:,0]]-U[E[:,1]])*(1+(SC[E[:,0]]-1)*q),axis=1)
R=rest(E)
BE=np.array([v for v in ed.values() if len(v)==2],np.int32);BR=rest(BE)
S=np.unique(np.vstack([np.c_[a,b] for a,b,_ in SEW]),axis=0).astype(np.int32)
S=S[S[:,0]!=S[:,1]]
# bending across seams keeps the joint smooth
rng_=np.random.default_rng(1);pe=rng_.permutation(len(E));E,R=E[pe],R[pe];pb=rng_.permutation(len(BE));BE,BR=BE[pb],BR[pb]
nb_=defaultdict(set)
for a,b in E: nb_[a].add(b);nb_[b].add(a)
@njit(cache=True,fastmath=True)
def solve(X,V,W,E,R,BE,BR,S,SR,B,h,n,ae,ab,g,fr,damp,th):
    N=X.shape[0];P=X.copy()
    for _ in range(n):
        for i in range(N):
            V[i,2]-=g*h
            for k in range(3): V[i,k]*=damp;P[i,k]=X[i,k];X[i,k]+=V[i,k]*h
        for (C,Rr,al) in((E,R,ae),(BE,BR,ab)):
            for j in range(C.shape[0]):
                p=C[j,0];q=C[j,1];dx=X[p,0]-X[q,0];dy=X[p,1]-X[q,1];dz=X[p,2]-X[q,2];l=(dx*dx+dy*dy+dz*dz)**.5+1e-9
                a=al[j]/(h*h);c=(l-Rr[j]);s=c/(2+a)/l
                X[p,0]-=dx*s;X[p,1]-=dy*s;X[p,2]-=dz*s;X[q,0]+=dx*s;X[q,1]+=dy*s;X[q,2]+=dz*s
        for j in range(S.shape[0]):
            p=S[j,0];q=S[j,1];dx=X[p,0]-X[q,0];dy=X[p,1]-X[q,1];dz=X[p,2]-X[q,2];l=(dx*dx+dy*dy+dz*dz)**.5+1e-9
            if l>SR[j]:
                s=(l-SR[j])*.5/l
                X[p,0]-=dx*s;X[p,1]-=dy*s;X[p,2]-=dz*s;X[q,0]+=dx*s;X[q,1]+=dy*s;X[q,2]+=dz*s
        for i in range(N):
            d,gx,gy,gz=sdf(X[i],B,.012)
            if d<th:
                m=th-d;X[i,0]+=gx*m;X[i,1]+=gy*m;X[i,2]+=gz*m
                tx=X[i,0]-P[i,0];ty=X[i,1]-P[i,1];tz=X[i,2]-P[i,2];dn=tx*gx+ty*gy+tz*gz
                tx-=dn*gx;ty-=dn*gy;tz-=dn*gz;l=(tx*tx+ty*ty+tz*tz)**.5+1e-12
                s=min(1.,fr*m*4/l);X[i,0]-=tx*s;X[i,1]-=ty*s;X[i,2]-=tz*s
        for i in range(N):
            for k in range(3):V[i,k]=(X[i,k]-P[i,k])/h
@njit(cache=True)
def selfc(X,U,PID,r,NS):
    N=X.shape[0];M=1<<16;head=-np.ones(M,np.int64);nx=-np.ones(N,np.int64)
    def_h=1/r
    for i in range(N):
        a=int(np.floor(X[i,0]*def_h));b=int(np.floor(X[i,1]*def_h));c=int(np.floor(X[i,2]*def_h))
        k=((a*73856093)^(b*19349663)^(c*83492791))&(M-1);nx[i]=head[k];head[k]=i
    for i in range(N):
        a=int(np.floor(X[i,0]*def_h));b=int(np.floor(X[i,1]*def_h));c=int(np.floor(X[i,2]*def_h))
        for da in(-1,0,1):
            for db in(-1,0,1):
                for dc in(-1,0,1):
                    j=head[(((a+da)*73856093)^((b+db)*19349663)^((c+dc)*83492791))&(M-1)]
                    while j>=0:
                        if j>i and not(NS[i] and NS[j]):
                            if PID[i]==PID[j]: ok=(U[i,0]-U[j,0])**2+(U[i,1]-U[j,1])**2>(3*r)**2
                            else: ok=False
                            if ok:
                                dx=X[i,0]-X[j,0];dy=X[i,1]-X[j,1];dz=X[i,2]-X[j,2];l=(dx*dx+dy*dy+dz*dz)**.5+1e-9
                                if l<r:
                                    s=(r-l)*.5/l;X[i,0]+=dx*s;X[i,1]+=dy*s;X[i,2]+=dz*s;X[j,0]-=dx*s;X[j,1]-=dy*s;X[j,2]-=dz*s
                        j=nx[j]
RB=np.array([p.name.startswith(('collar','hem','cuff','waist')) for p in pieces])[PID];NS=np.zeros(len(X),bool);NS[S.ravel()]=1
for _ in range(3):
    m_=NS[E].any(1);NS[E[m_].ravel()]=1
AB={'dress':6e-6,'silk':5e-6,'skirt':3e-6,'wide':2.5e-6,'cape':9e-7,'coat':8e-7}.get(LK,1.6e-6)
B=body(KIND);V=np.zeros_like(X)
gap0=np.linalg.norm(X[S[:,0]]-X[S[:,1]],axis=1)
print('initial gap max',gap0.max())
def pre(e):
    Y=X.copy()
    for p in pieces:
        i=slice(p.off,p.off+p.n);n=p.name;v=p.uv
        sg=-1 if n.endswith('L') else 1
        if KIND=='pants':
            if n=='waist':Y[i,2]+=.12*e
            elif n[:4]=='cuff':Y[i,2]-=.10*e;Y[i,0]+=sg*.13*e
            elif n[:5]=='front':Y[i,1]-=.12*e;Y[i,0]+=sg*.07*e
            else:Y[i,1]+=.10*e;Y[i,0]+=sg*.30*e
            continue
        if n=='front':Y[i,1]-=.26*e;Y[i,1]=Y[i,1]*(1-e)+e*(-.44)
        elif n=='back':Y[i,1]=Y[i,1]*(1-e)+e*.30;Y[i,2]+=.05*e
        elif n=='collar':Y[i,2]+=.15*e
        elif n=='hem':Y[i,2]-=.10*e
        elif n[:4]=='cuff':
            Y[i]+=A([sg*.24,-.06,-.12])*e
        elif n[:6]=='sleeve':
            tee=KIND=='tee';hw=.225 if tee else .232;cap=.105;cl=.20 if tee else .525;ww=.195 if tee else .135
            ax0=A([sg*.235,.012,1.375]);d=A([sg*.40,0 if tee else -.03,-.915]);d/=np.linalg.norm(d);o=np.cross(d,[0,1,0]);o/=np.linalg.norm(o)
            if o[0]*sg<0:o=-o
            yy=np.cross(d,o);yy*=np.sign(yy[1]);t=e*1.35;o2=o*np.cos(t)-yy*np.sin(t);y2=yy*np.cos(t)+o*np.sin(t)
            w=np.interp(-v[:,1],[0,cap,cl],[hw,hw,ww]);c=max(1e-3,1-.93*e);th=v[:,0]/w*np.pi*.86*c;R1=w/(np.pi*.86*c);R0_=w/(np.pi*.86)
            Y[i]=ax0+np.outer(-v[:,1]-.02,d)+(R1*np.cos(th)-R1+R0_)[:,None]*o2+(R1*np.sin(th))[:,None]*y2+A([sg*.27,-.10,.02])*e
    return Y
frames=[X.copy()];t0=time.time()
SEWF=70;TOT=int(sys.argv[3]) if len(sys.argv)>3 else 260
for f in range(TOT):
    k=min(1,f/SEWF);k=k*k*(3-2*k);SR=gap0*(1-k)
    if f>=SEWF: SR[:]=0
    q=min(1,max(0,(f-SEWF+8)/40));R=rest(E,q);BR=rest(BE,q);abv=np.where(RB[BE[:,0]],1e-8,AB)
    solve(X,V,None,E,R,BE,BR,S,SR,B,1/60/14,14,np.full(len(E),2e-9),abv,(-1.2 if f<SEWF-8 else 9.8),.35,(.992 if f<SEWF else .9985 if f<TOT-60 else .985),.004)
    if f>SEWF+4: selfc(X,U,PID,H*.8,NS)
    if f+1 in (10,20,30,40,50,60,70,84,104,130): frames.append(X.copy())
frames.append(X.copy())
print('sim',round(time.time()-t0,1),'s; residual gap',np.linalg.norm(X[S[:,0]]-X[S[:,1]],axis=1).max(),'stretch',np.percentile(np.linalg.norm(X[E[:,0]]-X[E[:,1]],axis=1)/R,[1,50,99]))
FN=np.zeros(len(pieces))
for f in F:
    a,b,c=X[f];n=np.cross(b-a,c-a);m=(a+b+c)/3;_,gx,gy,gz=sdf(m,B,.012);FN[PID[f[0]]]+=n@A([gx,gy,gz])
print('orient',FN.round(3))
fl=FN[PID[F[:,0]]]<0;F[fl]=F[fl][:,::-1]
# stitches: twin rows inside every top-stitched edge, in pattern space
from scipy.spatial import cKDTree
ST=[]
def rows(ix,pid,offs,closed=False):
    p=pieces[pid];u=U[ix];tf=p.f;cent=U[tf].mean(1);tree=cKDTree(cent)
    if closed: u=np.vstack([u,u[-1:]+(u[-1:]-u[-2:-1])])
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(u,axis=0),axis=1))]
    for d in offs:
        n=int(s[-1]/.0044)
        for k in range(n):
            pr=[]
            for q in((k+.12)/n*s[-1],(k+.88)/n*s[-1]):
                z=A([np.interp(q,s,u[:,0]),np.interp(q,s,u[:,1])]);z2=A([np.interp(min(q+.004,s[-1]),s,u[:,0]),np.interp(min(q+.004,s[-1]),s,u[:,1])]);z1=A([np.interp(max(0,q-.004),s,u[:,0]),np.interp(max(0,q-.004),s,u[:,1])]);t=z2-z1;t/=np.linalg.norm(t)+1e-9;nn=A([-t[1],t[0]])
                best=None
                for sg in(1,-1):
                    c=z+nn*sg*d
                    for j in tree.query(c,10)[1]:
                        T=U[tf[j]];M=np.c_[T[1]-T[0],T[2]-T[0]];l=np.linalg.solve(M,c-T[0])
                        if l.min()>=-.02 and l.sum()<=1.02: best=(tf[j],A([1-l.sum(),*l]));break
                    if best:break
                if best is None:break
                pr.append(best)
            if len(pr)==2: ST.append((pid,k/n,pr))
pid_=lambda ix:PID[ix[0]]
for a,b,t in SEW:
    if not t: continue
    for ix in(a,b):
        nm=pieces[pid_(ix)].name
        if nm.startswith(('collar','hem','cuff','waist')): continue
        # split path on piece change
        cut=np.flatnonzero(np.diff(PID[ix]))+1
        for seg in np.split(ix,cut):
            if len(seg)>2: rows(seg,pid_(seg),(.0045,.0085) if KIND!='pants' else (.0045,.0085))
if KIND=='tee' and LK not in('cape',):
    for p in pieces:
        for k in('hem','cuff'):
            if k in p.e: rows(p.e[k],pieces.index(p),(.019,.023))
stI=np.array([[q[0] for q in s[2]] for s in ST],np.int32);stB=np.array([[q[1] for q in s[2]] for s in ST],np.float32);stT=np.array([[s[0],s[1]] for s in ST],np.float32)
print('stitches',len(ST))
sl=np.concatenate([np.c_[a,b,np.full(len(a),i),np.full(len(a),t)] for i,(a,b,t) in enumerate(SEW)])
np.savez(LK+'.npz',stI=stI,stB=stB,stT=stT,U=U,F=F,PID=PID,fr=np.array(frames),S=S,seams=sl,names=[p.name for p in pieces],bound=np.vstack([p.bound for p in pieces]))
