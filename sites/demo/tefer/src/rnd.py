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
if fr==-1 or fr>=11:
    for p,q,_,_ in sm:
        rp,rq=find(p),find(q)
        if rp!=rq: par[rp]=rq
root=np.array([find(i) for i in range(len(X))]);uq,inv=np.unique(root,return_inverse=True)
Y=np.zeros((len(uq),3));c=np.zeros(len(uq));np.add.at(Y,inv,X);np.add.at(c,inv,1);Y/=c[:,None]
F2=inv[F];ok=(F2[:,0]!=F2[:,1])&(F2[:,1]!=F2[:,2])&(F2[:,0]!=F2[:,2]);F2=F2[ok];Fo=F[ok]
NS_=np.zeros(len(Y),bool);NS_[inv[sm[:,0]]]=1
for _ in range(2):
    t_=NS_[F2].any(1);NS_[F2[t_].ravel()]=1
for it_ in range(12):
    A_=np.zeros_like(Y);cn=np.zeros(len(Y))
    for i_,j_ in((0,1),(1,2),(2,0),(1,0),(2,1),(0,2)): np.add.at(A_,F2[:,i_],Y[F2[:,j_]]);np.add.at(cn,F2[:,i_],1)
    k_=(NS_|(it_<3))&(cn>0);Y[k_]=Y[k_]*.5+.5*A_[k_]/cn[k_][:,None]
me=bpy.data.meshes.new('g');me.from_pydata(Y.tolist(),[],F2.tolist());
uv=me.uv_layers.new(name='UV');uv.data.foreach_set('uv',U[Fo.ravel()].astype(np.float32).ravel())
rib=np.array([n.startswith(('collar','hem','cuff','waist')) for n in names])
me.polygons.foreach_set('material_index',rib[PID[Fo[:,0]]].astype(np.int32));me.polygons.foreach_set('use_smooth',np.ones(len(F2),bool))
o=bpy.data.objects.new('g',me);sc.collection.objects.link(o)
m=o.modifiers.new('sub','SUBSURF');m.levels=m.render_levels=1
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
    return M
T=opt.get('tex','jogging_melange')
me.materials.append(mat('body',.26,T,opt.get('ns',2.2),False));me.materials.append(mat('rib',.26,T,1.2,True))
me.update()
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
cz=opt.get('cz',.55 if pants else 1.14)
W=bpy.data.worlds.new('w');sc.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);W.node_tree.nodes['Background'].inputs[1].default_value=opt.get('amb',.22)
def area(p,t,s,e,c=(1,1,1)):
    L=bpy.data.lights.new('a','AREA');L.size=s;L.energy=e;L.color=c;ob=bpy.data.objects.new('a',L);sc.collection.objects.link(ob);ob.location=p
    from mathutils import Vector
    ob.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler()
area((-2.2,-1.7,cz+1.5),(0,0,cz),.9,95);area((2.6,-1.6,cz+.2),(0,0,cz),2.2,16);area((1.6,2.0,cz+1.2),(0,0,cz),.8,60)
from mathutils import Vector
# backdrop wall
wm=bpy.data.meshes.new('w');wm.from_pydata([(-9,.9,-3),(9,.9,-3),(9,.9,6),(-9,.9,6)],[],[(0,1,2,3)]);wo=bpy.data.objects.new('w',wm);sc.collection.objects.link(wo)
M=bpy.data.materials.new('w');M.use_nodes=True;M.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=lin(bg);M.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=1;wm.materials.append(M)
if bg=='none' : wo.hide_render=True
o.rotation_euler[2]=math.radians(deg)
cam=bpy.data.cameras.new('c');cam.lens=opt.get('lens',85);cam.sensor_fit='VERTICAL';cam.sensor_height=36;co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co
span=opt.get('span',1.22 if pants else .98);dist=span*cam.lens/36
co.location=(opt.get('cx',0),-dist,cz+opt.get('dz',.06));co.rotation_euler=(Vector((opt.get('cx',0),0,cz))-co.location).to_track_quat('-Z','Y').to_euler()
sc.render.engine='CYCLES';sc.cycles.samples=spp;sc.cycles.use_denoising=True;sc.cycles.max_bounces=5;sc.render.threads_mode='FIXED';sc.render.threads=opt.get('th',4)
sc.view_settings.view_transform='Standard' if opt.get('std',1) else 'AgX';sc.render.resolution_x=w;sc.render.resolution_y=h;sc.render.film_transparent=bool(opt.get('alpha'))
if opt.get('alpha'): wo.hide_render=True
sc.render.image_settings.file_format='PNG' if out.endswith('png') else 'JPEG';sc.render.image_settings.quality=92;sc.render.filepath=out if out[0]=='/' else HERE+'/'+out
bpy.ops.render.render(write_still=True)
