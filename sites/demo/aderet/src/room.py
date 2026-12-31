import os;HERE=os.path.dirname(os.path.abspath(__file__))
import bpy,numpy as np,sys,math,json
# args: kind frame out w h spp view(deg) color hex  bg hex
a=sys.argv; kind,fr,out,w,h,spp,deg,col,bg=a[1],int(a[2]),a[3],int(a[4]),int(a[5]),int(a[6]),float(a[7]),a[8],a[9]
opt=json.loads(a[10]) if len(a)>10 else {}
lin=lambda c:[((int(c[i:i+2],16)/255+.055)/1.055)**2.4 if int(c[i:i+2],16)>10 else int(c[i:i+2],16)/255/12.92 for i in(0,2,4)]+[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
D=np.load(kind+'.npz',allow_pickle=True);X=D['fr'][fr].copy();U=D['U'];F=D['F'];PID=D['PID'];names=list(D['names']);sm=D['seams']
# weld seams
par=np.arange(len(X))
def find(i):
    while par[i]!=i: par[i]=par[par[i]];i=par[i]
    return i
if 1:
    for p,q,_,_ in sm:
        rp,rq=find(p),find(q)
        if rp!=rq: par[rp]=rq
root=np.array([find(i) for i in range(len(X))]);uq,inv=np.unique(root,return_inverse=True)
Y=np.zeros((len(uq),3));c=np.zeros(len(uq));np.add.at(Y,inv,X);np.add.at(c,inv,1);Y/=c[:,None]
F2=inv[F];ok=(F2[:,0]!=F2[:,1])&(F2[:,1]!=F2[:,2])&(F2[:,0]!=F2[:,2]);F2=F2[ok];Fo=F[ok]
NS_=np.zeros(len(Y),bool);NS_[inv[sm[:,0]]]=1
for _ in range(2):
    t_=NS_[F2].any(1);NS_[F2[t_].ravel()]=1
for it_ in range(14):
    A_=np.zeros_like(Y);cn=np.zeros(len(Y))
    for i_,j_ in((0,1),(1,2),(2,0),(1,0),(2,1),(0,2)): np.add.at(A_,F2[:,i_],Y[F2[:,j_]]);np.add.at(cn,F2[:,i_],1)
    k_=(NS_|(it_<(8 if opt.get('satin') else 3)))&(cn>0);Y[k_]=Y[k_]*.5+.5*A_[k_]/cn[k_][:,None]
me=bpy.data.meshes.new('g');me.from_pydata(Y.tolist(),[],F2.tolist());
uv=me.uv_layers.new(name='UV');uv.data.foreach_set('uv',U[Fo.ravel()].astype(np.float32).ravel())
rib=np.array([bool(opt.get('rib',0)) and n.startswith(('collar','hem','cuff','waist')) for n in names])
me.polygons.foreach_set('material_index',rib[PID[Fo[:,0]]].astype(np.int32));me.polygons.foreach_set('use_smooth',np.ones(len(F2),bool))
o=bpy.data.objects.new('g',me);sc.collection.objects.link(o)
m=o.modifiers.new('sub','SUBSURF');m.levels=m.render_levels=2 if opt.get('satin') else 1
if kind=='coat':
    # overlapping front with horn buttons
    fi=names.index('front');k_=(PID[Fo]==fi).all(1)&(np.abs(U[Fo][:,:,0]).max(1)<.05);Q=F2[k_]
    fnn=np.cross(Y[F2[:,1]]-Y[F2[:,0]],Y[F2[:,2]]-Y[F2[:,0]]);VN=np.zeros_like(Y)
    for q in range(3): np.add.at(VN,F2[:,q],fnn)
    VN/=np.linalg.norm(VN,axis=1)[:,None]+1e-12
    from scipy.interpolate import LinearNDInterpolator as LI
    m0=PID==fi;a0,a1=np.linspace(-.046,.046,12),np.linspace(U[m0][:,1].min()+.004,U[m0&(np.abs(U[:,0])<.05)][:,1].max()-.006,110)
    UU,ZZ=np.meshgrid(a0,a1);Pp=LI(U[m0],(Y[inv]+VN[inv]*.0045)[m0])(UU,ZZ).reshape(-1,3);bad=np.isnan(Pp).any(1);G_=np.arange(len(Pp)).reshape(UU.shape);qs=np.stack([G_[:-1,:-1],G_[:-1,1:],G_[1:,1:],G_[1:,:-1]],-1).reshape(-1,4);qs=qs[~bad[qs].any(1)];Pp[bad]=0
    pm_=bpy.data.meshes.new('pl');pm_.from_pydata(Pp.tolist(),[],qs.tolist());pu=pm_.uv_layers.new(name='UV');pu.data.foreach_set('uv',np.c_[UU.ravel(),ZZ.ravel()][qs.ravel()].astype(np.float32).ravel());pm_.polygons.foreach_set('use_smooth',np.ones(len(qs),bool));po=bpy.data.objects.new('pl',pm_);sc.collection.objects.link(po);po.rotation_euler[2]=math.radians(deg)
    q=po.modifiers.new('sub','SUBSURF');q.levels=q.render_levels=1;q=po.modifiers.new('s','SOLIDIFY');q.thickness=.004;q.offset=-1;PLK=pm_
    BT=[]
    for z in(1.33,1.18,1.03,.88,.73):
        j=np.flatnonzero((PID==fi));j=j[np.argmin((U[j,0])**2+(U[j,1]-z)**2)];BT.append((Y[inv[j]]+VN[inv[j]]*.008,VN[inv[j]]))
m=o.modifiers.new('sol','SOLIDIFY');m.thickness=opt.get('thick',.0028);m.offset=-1
def mat(name,tile,nor,strength,ribm):
    M=bpy.data.materials.new(name);M.use_nodes=True;n=M.node_tree.nodes;l=M.node_tree.links;b=n['Principled BSDF']
    tc=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1/tile,1/tile,1);l.new(tc.outputs['UV'],mp.inputs[0])
    def im(k,cs):
        t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(bpy.path.abspath(f'{HERE}/tex/{nor}_{k}.jpg'));t.image.colorspace_settings.name=cs;l.new(mp.outputs[0],t.inputs[0]);return t
    d=im('Diffuse','sRGB');bw=n.new('ShaderNodeRGBToBW');l.new(d.outputs[0],bw.inputs[0])
    px=np.array(d.image.pixels[:]).reshape(-1,4)[::97,:3].mean();
    mr=n.new('ShaderNodeMapRange');mr.inputs[1].default_value=max(0,px-.25);mr.inputs[2].default_value=px+.25;mr.inputs[3].default_value=opt.get('mel',.72);mr.inputs[4].default_value=2-opt.get('mel',.72);l.new(bw.outputs[0],mr.inputs[0])
    mx=n.new('ShaderNodeVectorMath');mx.operation='SCALE';mx.inputs[0].default_value=lin(col)[:3];l.new(mr.outputs[0],mx.inputs['Scale']);l.new(mx.outputs[0],b.inputs['Base Color'])
    nm=n.new('ShaderNodeNormalMap');nm.inputs[0].default_value=strength;l.new(im('nor_gl','Non-Color').outputs[0],nm.inputs[1])
    last=nm
    if ribm:
        sx=n.new('ShaderNodeSeparateXYZ');l.new(tc.outputs['UV'],sx.inputs[0]);mu=n.new('ShaderNodeMath');mu.operation='MULTIPLY';mu.inputs[1].default_value=2*math.pi/.0052;l.new(sx.outputs[0],mu.inputs[0])
        si=n.new('ShaderNodeMath');si.operation='SINE';l.new(mu.outputs[0],si.inputs[0]);bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=1;bp.inputs['Distance'].default_value=.0011;l.new(si.outputs[0],bp.inputs['Height']);l.new(nm.outputs[0],bp.inputs['Normal']);last=bp
    l.new(last.outputs[0],b.inputs['Normal'])
    b.inputs['Roughness'].default_value=.95;b.inputs['Specular IOR Level'].default_value=.12;b.inputs['Sheen Weight'].default_value=.10;b.inputs['Sheen Roughness'].default_value=.75
    if opt.get('satin'): b.inputs['Roughness'].default_value=opt['satin'];b.inputs['Specular IOR Level'].default_value=opt.get('sp',.3);b.inputs['Sheen Weight'].default_value=.25;b.inputs['Sheen Roughness'].default_value=.3
    return M
T=opt.get('tex','jogging_melange')
me.materials.append(mat('body',.26,T,opt.get('ns',2.2),False));me.materials.append(mat('rib',.26,T,1.2,True))
me.update()
if kind=='coat':
    PLK.materials.append(me.materials[0]);from mathutils import Vector as V_
    hm=bpy.data.materials.new('horn');hm.use_nodes=True;hm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=lin('3b2416');hm.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.3
    from mathutils import Matrix
    for p_,n_ in BT:
        Rz=Matrix.Rotation(math.radians(deg),4,'Z')
        bpy.ops.mesh.primitive_torus_add(major_radius=.0105,minor_radius=.0028,location=Rz@V_(p_),rotation=(Rz.to_3x3()@V_(n_)).to_track_quat('Z','Y').to_euler());bpy.context.object.data.materials.append(hm)
        bpy.ops.mesh.primitive_cylinder_add(radius=.0105,depth=.003,location=Rz@V_(p_),rotation=(Rz.to_3x3()@V_(n_)).to_track_quat('Z','Y').to_euler());bpy.context.object.data.materials.append(hm)
# stitches as real thread
if opt.get('st',1):
    X2=Y[inv]
    for _ in range(opt.get('smooth',3)):
        pass
    N=np.zeros_like(Y);fn=np.cross(Y[F2[:,1]]-Y[F2[:,0]],Y[F2[:,2]]-Y[F2[:,0]])
    for k in range(3): np.add.at(N,F2[:,k],fn)
    N/=np.linalg.norm(N,axis=1)[:,None]+1e-12;N2=N[inv]
    I=D['stI'];Bc=D['stB'];P=(X2[I]*Bc[...,None]).sum(2);Nn=(N2[I]*Bc[...,None]).sum(2);Nn/=np.linalg.norm(Nn,axis=2)[:,:,None]+1e-9
    vv=[];ff=[];r_=.00042
    for (p0,p1),(n0,n1) in zip(P,Nn):
        t=p1-p0;t/=np.linalg.norm(t)+1e-9;b_=len(vv)
        for u,rr,h_ in((0,.35,-.0003),(.25,1,.0004),(.75,1,.0004),(1,.35,-.0003)):
            c_=p0+(p1-p0)*u+n0*h_;sd=np.cross(t,n0)
            for q in range(6): an=q*math.pi/3;vv.append(c_+(sd*math.cos(an)+n0*math.sin(an))*r_*rr)
        for a_ in range(3):
            for q in range(6): ff.append((b_+a_*6+q,b_+a_*6+(q+1)%6,b_+a_*6+6+(q+1)%6,b_+a_*6+6+q))
    sm_=bpy.data.meshes.new('st');sm_.from_pydata([tuple(x) for x in vv],[],ff);sm_.polygons.foreach_set('use_smooth',np.ones(len(ff),bool));so=bpy.data.objects.new('st',sm_);sc.collection.objects.link(so);so.rotation_euler[2]=math.radians(deg)
    SM=bpy.data.materials.new('st');SM.use_nodes=True;SM.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=lin(opt.get('thread',col));SM.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.6;sm_.materials.append(SM)
pants=kind=='pants'
cz=opt.get('cz',1.14)
W=bpy.data.worlds.new('w');sc.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);W.node_tree.nodes['Background'].inputs[1].default_value=opt.get('amb',.22)
def area(p,t,s,e,c=(1,1,1)):
    L=bpy.data.lights.new('a','AREA');L.size=s;L.energy=e;L.color=c;ob=bpy.data.objects.new('a',L);sc.collection.objects.link(ob);ob.location=p
    from mathutils import Vector
    ob.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler()

from mathutils import Vector
import colorsys
def pbsdf(name,c,rough=.9,metal=0):
    M=bpy.data.materials.new(name);M.use_nodes=True;q=M.node_tree.nodes['Principled BSDF'];q.inputs['Base Color'].default_value=lin(c);q.inputs['Roughness'].default_value=rough;q.inputs['Metallic'].default_value=metal;return M
def box(x0,y0,z0,x1,y1,z1,M,bev=0):
    m_=bpy.data.meshes.new('b');v=[(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)];m_.from_pydata(v,[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]);ob=bpy.data.objects.new('b',m_);m_.materials.append(M);sc.collection.objects.link(ob)
    if bev: q=ob.modifiers.new('b','BEVEL');q.width=bev;q.segments=3
    return ob
o.rotation_euler[2]=math.radians(deg)
zmin=float(Y[:,2].min());wall=pbsdf('wall',bg,.95)
nt=wall.node_tree;ns=nt.nodes.new('ShaderNodeTexNoise');ns.inputs['Scale'].default_value=3.5;ns.inputs['Detail'].default_value=9;bm=nt.nodes.new('ShaderNodeBump');bm.inputs['Strength'].default_value=.18;bm.inputs['Distance'].default_value=.03;nt.links.new(ns.outputs[0],bm.inputs['Height']);nt.links.new(bm.outputs[0],nt.nodes['Principled BSDF'].inputs['Normal'])
fl=opt.get('floor',zmin-.17);PT=float(Y[:,2].max())-opt.get('pd',.09)
box(-6,opt.get('wy',.75),fl-1.5,6,2.9,5,wall);box(-6,-6,fl-1.6,6,.9,fl-(.003 if 'veil' in opt else .42),wall)
if 'veil' not in opt: box(-.62,-.36,fl-.42,.5,.36,fl,wall,.012);box(.5,-.3,fl-.42,1.15,.4,fl-.2,wall,.012)
brass=pbsdf('brass','8f7146',.32,1)
bpy.ops.mesh.primitive_cylinder_add(radius=.011,depth=PT-fl,location=(0,.01,(fl+PT)/2),vertices=24);bpy.context.object.data.materials.append(brass)
bpy.ops.mesh.primitive_cylinder_add(radius=.13,depth=.012,location=(0,.01,fl+.006),vertices=64);bpy.context.object.data.materials.append(brass)
S_=bpy.data.lights.new('sun','SUN');S_.energy=opt.get('sun',5.0);S_.angle=.02;S_.color=(1,.84,.64);so_=bpy.data.objects.new('sun',S_);sc.collection.objects.link(so_)
dr=Vector((1.0,1.25,-.62)).normalized();so_.rotation_euler=dr.to_track_quat('-Z','Y').to_euler()
# window gobo: opaque sheet with panes, standing between sun and room
gm=pbsdf('g','000000',1);ctr=Vector((opt.get('wx',0),0,cz+opt.get('wz',.1)))-dr*3.4;up=Vector((0,0,1));rt=dr.cross(up).normalized()
W2,H2,b_=.62,1.15,.05
def sheet(u0,v0,u1,v1):
    m_=bpy.data.meshes.new('q');P_=[ctr+rt*u+up*v for u,v in((u0,v0),(u1,v0),(u1,v1),(u0,v1))];m_.from_pydata([tuple(p) for p in P_],[],[(0,1,2,3)]);ob=bpy.data.objects.new('q',m_);m_.materials.append(gm);sc.collection.objects.link(ob);ob.visible_camera=False;ob.visible_diffuse=False;ob.visible_glossy=False
for q in((-9,-9,-W2,9),(W2,-9,9,9),(-W2,H2,W2,9),(-W2,-9,W2,-H2),(-b_/2,-H2,b_/2,H2),(-W2,-.02,W2,.03),(-W2,.62,W2,.67)): sheet(*q)
W.node_tree.nodes['Background'].inputs[0].default_value=(1,.95,.88,1);W.node_tree.nodes['Background'].inputs[1].default_value=opt.get('amb',.42)
area((-2.4,-1.8,cz+1.0),(0,0,cz),1.8,opt.get('key',34),(1,.93,.84))
cam=bpy.data.cameras.new('c');cam.lens=opt.get('lens',85);cam.sensor_fit='VERTICAL';cam.sensor_height=36;co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co
span=opt.get('span',1.22 if pants else .98);dist=span*cam.lens/36
co.location=(opt.get('cx',0),-dist,cz+opt.get('dz',.06));co.rotation_euler=(Vector((opt.get('cx',0),0,cz))-co.location).to_track_quat('-Z','Y').to_euler()
sc.render.engine='CYCLES';sc.cycles.samples=spp;sc.cycles.use_denoising=True;sc.render.use_persistent_data=True;sc.cycles.use_adaptive_sampling=True;sc.cycles.adaptive_threshold=opt.get('nt',.02);sc.cycles.max_bounces=5;sc.render.threads_mode='FIXED';sc.render.threads=opt.get('th',4)
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=opt.get('ev',.15);sc.render.resolution_x=w;sc.render.resolution_y=h;sc.render.film_transparent=bool(opt.get('alpha'))

sc.render.image_settings.file_format='PNG' if out.endswith('png') else 'JPEG';sc.render.image_settings.quality=92;sc.render.filepath=out if out[0]=='/' else HERE+'/'+out
if 'veil' in opt:
    VZ=np.load('veil.npz');nx,ny=int(VZ['nx']),int(VZ['ny']);g_=np.arange(nx*ny).reshape(ny,nx);fc=np.stack([g_[:-1,:-1],g_[:-1,1:],g_[1:,1:],g_[1:,:-1]],-1).reshape(-1,4)
    vm=bpy.data.meshes.new('veil');vm.from_pydata(VZ['F'][0].tolist(),[],fc.tolist());vm.polygons.foreach_set('use_smooth',np.ones(len(fc),bool));vo=bpy.data.objects.new('veil',vm);sc.collection.objects.link(vo)
    q=vo.modifiers.new('sm','SMOOTH');q.factor=.5;q.iterations=3;q=vo.modifiers.new('sub','SUBSURF');q.levels=q.render_levels=1
    vmat=pbsdf('veil',opt.get('vc','e6d9c3'),.46);b_=vmat.node_tree.nodes['Principled BSDF'];b_.inputs['Specular IOR Level'].default_value=.45;b_.inputs['Sheen Weight'].default_value=.3;b_.inputs['Sheen Roughness'].default_value=.3;vm.materials.append(vmat)
    for f_ in opt['veil']:
        vm.vertices.foreach_set('co',VZ['F'][f_].ravel());vm.update()
        sc.render.filepath=(HERE+'/'+out)%f_
        if os.path.exists(sc.render.filepath): continue
        bpy.ops.render.render(write_still=True)
else: bpy.ops.render.render(write_still=True)
