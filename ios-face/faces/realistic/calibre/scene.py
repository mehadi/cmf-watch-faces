# Calibre: an open-worked movement, modelled in dial pixels (centre 0,0, y up, 1 px = 0.01 Blender unit).
# Blender -b --factory-startup --python scene.py -- outdir ss samples layer [layer..]
# layers: bg hour minute cap cage wheel pr date digits aod
import bpy,sys,math,time,os
import numpy as np
from mathutils import Vector,Matrix
from mathutils.geometry import delaunay_2d_cdt
A=sys.argv[sys.argv.index('--')+1:];OUT,SS,SPP,LAYERS=A[0],int(A[1]),int(A[2]),A[3:]
HERE=os.path.dirname(os.path.abspath(__file__));FONT=os.path.join(HERE,'../../../fonts/GoogleSansFlex.ttf')
U=.01;D=16.;ZF=30.  # camera 16 units over the chapter ring plane (z=30 px)
T=(0,-109);B=(-70,74);R=(70,74);G1=(-100,-64);G2=(100,-64);W=(0,128)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene;COL={}
def coll(n):
  if n not in COL:COL[n]=bpy.data.collections.new(n);S.collection.children.link(COL[n])
  return COL[n]
CUR='bg'
# ---------- geometry ----------
def obj(name,verts,faces,mats,idx=None,loc=(0,0,0),smooth=False,sharp=None):
  m=bpy.data.meshes.new(name);m.from_pydata([(x*U,y*U,z*U) for x,y,z in verts],[],faces)
  for a in mats:m.materials.append(a)
  if idx is not None:m.polygons.foreach_set('material_index',np.asarray(idx,dtype=np.int32))
  if smooth:
    m.polygons.foreach_set('use_smooth',np.ones(len(m.polygons),dtype=bool))
    if sharp:m.set_sharp_from_angle(angle=math.radians(sharp))
  m.validate();m.update();o=bpy.data.objects.new(name,m);o.location=[c*U for c in loc];coll(CUR).objects.link(o);return o
ST=.5;_g=np.arange(-236,236+ST/2,ST);X,Y=np.meshgrid(_g,_g)
def circ(c,r):return r-np.hypot(X-c[0],Y-c[1])     # all fields: positive inside
def ann(c,a,b):h=np.hypot(X-c[0],Y-c[1]);return np.minimum(b-h,h-a)
def cap(p,q,r,r2=None):
  px,py=X-p[0],Y-p[1];bx,by=q[0]-p[0],q[1]-p[1];h=np.clip((px*bx+py*by)/(bx*bx+by*by),0,1)
  return (r+((r2 or r)-r)*h)-np.hypot(px-bx*h,py-by*h)
def box(c,w,h,r=0):
  qx,qy=np.abs(X-c[0])-w/2+r,np.abs(Y-c[1])-h/2+r;return -(np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-r)
def uni(k,*f):  # smooth union: fillets where parts meet
  a=f[0]
  for b in f[1:]:
    h=np.clip(.5+.5*(a-b)/k,0,1);a=b+(a-b)*h+k*h*(1-h)
  return a
def cut(a,*f):
  for b in f:a=np.minimum(a,-b)
  return a
def contours(F,lv):
  G=F-lv;G=np.where(np.abs(G)<1e-6,1e-6,G);s=G>0;n=G.shape[1];nxt={}
  c=s[:-1,:-1]*1+s[:-1,1:]*2+s[1:,1:]*4+s[1:,:-1]*8
  def pt(e):
    i,j,v=e
    if v:t=G[i,j]/(G[i,j]-G[i+1,j]);return(_g[j],_g[i]+t*ST)
    t=G[i,j]/(G[i,j]-G[i,j+1]);return(_g[j]+t*ST,_g[i])
  # inside on the left
  TB={1:[('b','l')],2:[('r','b')],3:[('r','l')],4:[('t','r')],5:[('b','r'),('t','l')],6:[('t','b')],7:[('t','l')],8:[('l','t')],9:[('b','t')],10:[('l','b'),('r','t')],11:[('r','t')],12:[('l','r')],13:[('b','r')],14:[('l','b')]}
  for i,j in zip(*np.nonzero((c>0)&(c<15))):
    i,j=int(i),int(j);E={'b':(i,j,0),'t':(i+1,j,0),'l':(i,j,1),'r':(i,j+1,1)}
    for a,b in TB[int(c[i,j])]:nxt[E[a]]=E[b]
  loops=[]
  while nxt:
    k,e=next(iter(nxt.items()));L=[k];del nxt[k]
    while e in nxt:L.append(e);e=nxt.pop(e)
    P=[pt(q) for q in L];Q=[P[0]]
    for p in P[1:]:
      if math.dist(p,Q[-1])>.3:Q.append(p)
    if len(Q)>3 and math.dist(Q[0],Q[-1])<.3:Q.pop()
    if len(Q)>5:loops.append(Q)
  return loops
def sample(F,p):
  x=(np.asarray(p)[:,0]+236)/ST;y=(np.asarray(p)[:,1]+236)/ST;i=np.clip(np.floor(y).astype(int),0,F.shape[0]-2);j=np.clip(np.floor(x).astype(int),0,F.shape[1]-2);u,v=x-j,y-i
  return F[i,j]*(1-u)*(1-v)+F[i,j+1]*u*(1-v)+F[i+1,j]*(1-u)*v+F[i+1,j+1]*u*v
def tri(loops,zs,inside):
  V=[];E=[];Z=[]
  for L,z in zip(loops,zs):
    b=len(V);V+=[Vector(p) for p in L];Z+=[z]*len(L);E+=[(b+i,b+(i+1)%len(L)) for i in range(len(L))]
  v,_,f,ov,_,_=delaunay_2d_cdt(V,E,[],0,1e-5);z=[Z[o[0]] if o else 0 for o in ov]
  c=np.array([[(v[a].x+v[b].x+v[d].x)/3,(v[a].y+v[b].y+v[d].y)/3] for a,b,d in f]);ok=inside(c)
  return[(p.x,p.y,q) for p,q in zip(v,z)],[tuple(t) for t,k in zip(f,ok) if k]
def wall(loops,z0,z1):
  V=[];Fc=[]
  for L in loops:
    b=len(V);n=len(L);V+=[(x,y,z1) for x,y in L]+[(x,y,z0) for x,y in L]
    Fc+=[(b+i,b+n+i,b+n+(i+1)%n,b+(i+1)%n) for i in range(n)]
  return V,Fc
def plate(name,F,z0,z1,w,top,ch,side=None,LV=None):
  """a plate cut from the field F: striped top, rounded hand-bevelled edge (anglage) of width w, side wall"""
  LV=LV or [(0,1.),(.25,.53),(.6,.186),(1,0)];CL=[contours(F,w*a) for a,_ in LV]
  V,Fc=tri([l for c in CL for l in c],[z1-w*h for c,(_,h) in zip(CL,LV) for l in c],lambda c:(sample(F,c)>0)&(sample(F,c)<w*1.0))
  obj(name+'_ch',V,Fc,[ch],smooth=True)
  V,Fc=tri(CL[-1],[z1]*len(CL[-1]),lambda c:sample(F,c)>w);obj(name+'_top',V,Fc,[top])
  V,Fc=wall(CL[0],z0,z1-w);obj(name+'_side',V,Fc,[side or ch],smooth=True,sharp=40)
def pip(loops,c):
  s=np.zeros(len(c),bool)
  for L in loops:
    P=np.array(L);Q=np.roll(P,-1,0)
    for (x1,y1),(x2,y2) in zip(P,Q):
      if y1!=y2:s^=((c[:,1]>y1)!=(c[:,1]>y2))&(c[:,0]<(x2-x1)*(c[:,1]-y1)/(y2-y1)+x1)
  return s
def inset(L,c):  # material on the left of the direction of travel
  P=np.array(L,float);a=P-np.roll(P,1,0);b=np.roll(P,-1,0)-P;a/=np.linalg.norm(a,axis=1)[:,None]+1e-9;b/=np.linalg.norm(b,axis=1)[:,None]+1e-9
  n1=np.stack([-a[:,1],a[:,0]],1);n2=np.stack([-b[:,1],b[:,0]],1);m=n1+n2;d=np.maximum((m*m).sum(1)/2,.35);return[tuple(p) for p in P+m/d[:,None]*c]
def area(L):P=np.array(L);Q=np.roll(P,-1,0);return((P[:,0]*Q[:,1]-Q[:,0]*P[:,1]).sum())/2
def poly(name,loops,z0,z1,c,top,ch=None,loc=(0,0,0),rot=0):
  """first loop outer, the rest holes; chamfer c"""
  L=[(l if (area(l)>0)==(i==0) else l[::-1]) for i,l in enumerate(loops)];I=[inset(l,c) for l in L]
  V,Fc=tri(I,[z1]*len(I),lambda q:pip(I,q));o=[obj(name+'_t',V,Fc,[top],loc=loc)]
  V=[];Fc=[]
  for l,i in zip(L,I):
    b=len(V);n=len(l);V+=[(x,y,z1-c) for x,y in l]+[(x,y,z1) for x,y in i]+[(x,y,z0) for x,y in l]
    for k in range(n):q=(k+1)%n;Fc+=[(b+k,b+q,b+n+q,b+n+k),(b+2*n+k,b+2*n+q,b+q,b+k)]
  o.append(obj(name+'_c',V,Fc,[ch or top],loc=loc,smooth=True,sharp=30))
  for x in o:x.rotation_euler.z=rot
  return o
def circle(r,c=(0,0),n=96):return[(c[0]+r*math.cos(2*math.pi*i/n),c[1]+r*math.sin(2*math.pi*i/n)) for i in range(n)]
def lathe(name,prof,mat,loc=(0,0,0),n=128,sharp=28):
  V=[];Fc=[];m=len(prof)
  for i in range(n):
    a=2*math.pi*i/n;V+=[(r*math.cos(a),r*math.sin(a),z) for r,z in prof]
  for i in range(n):
    for j in range(m-1):q=((i+1)%n)*m;p=i*m;Fc.append((p+j,q+j,q+j+1,p+j+1))
  return obj(name,V,Fc,[mat],loc=loc,smooth=True,sharp=sharp)
def gear(name,c,rt,n,z0,z1,mat,ch,hub,rim,sp,sw=2.6,h=None,rot=0,club=False):
  h=h or 2*math.pi*rt/n*.62;rp=rt-h*.45;rr=rt-h;L=[]
  P=[(-.27,rr),(-.25,rp),(-.16,rp+h*.26),(-.05,rt),(.05,rt),(.16,rp+h*.26),(.25,rp),(.27,rr)] if not club else [(-.22,rr),(-.02,rt-.8),(-.06,rt),(.2,rt),(.16,rt-1),(.05,rr)]
  for i in range(n):
    for f,r in P:a=(i+f)*2*math.pi/n;L.append((r*math.cos(a),r*math.sin(a)))
  F=ann((0,0),hub,rim)
  for k in range(sp):
    a=2*math.pi*k/sp+math.pi/2;s=np.abs(-X*math.sin(a)+Y*math.cos(a));al=X*math.cos(a)+Y*math.sin(a);d=np.where(al>0,s-sw/2-(rim-np.hypot(X,Y))*.03,99);F=-uni(2.5,-F,-d)
  poly(name,[L]+contours(F,0),z0,z1,.45,mat,ch,(c[0],c[1],0),rot)
def screw(c,z,r=5.2,a=.6,m=None):
  k=[]
  for s in(0,1):
    t=[math.pi*s+math.asin(.17)+(math.pi-2*math.asin(.17))*i/28 for i in range(29)];k.append([(r*math.cos(q),r*math.sin(q)) for q in t])
  for s in k:poly('screw',[s],z-3,z,.75,m or M['blue'],m or M['blue'],(c[0],c[1],0),a)
  lathe('screwfloor',[(0,z-1.6),(r-.3,z-1.6)],M['blued'],(c[0],c[1],0),32)
def jewel(c,z,r=7.,gold=2.):
  lathe('chaton',[(r-.2,z-3),(r-.2,z-.5),(r+.5,z+.35),(r+gold-.9,z+.35),(r+gold,z-.6),(r+gold,z-5)],M['chaton'],(c[0],c[1],0))
  lathe('ruby',[(1.25,z-3.5),(1.25,z-.9),(1.9,z-1.),(3.2,z-.25),(r-1.4,z+.25),(r-.1,z-.5),(r-.1,z-3.5),(1.25,z-3.5)],M['ruby'],(c[0],c[1],0),sharp=50)
  lathe('rubyfloor',[(0,z-4.5),(r,z-4.5)],M['floor'],(c[0],c[1],0),32)
  lathe('pivot',[(0,z-.35),(.7,z-.45),(1.05,z-.9),(1.05,z-4)],M['steel'],(c[0],c[1],0),32)
def spiral(name,c,r0,r1,turns,th,z0,z1,mat,p=1.,a0=0):
  N=int(turns*110);V=[];Fc=[]
  for i in range(N+1):
    t=i/N;a=a0+turns*2*math.pi*t;r=r0+(r1-r0)*t**p
    for q,z in((-th/2,z0),(-th/2,z1-.15),(-th/2+.15,z1),(th/2-.15,z1),(th/2,z1-.15),(th/2,z0)):V.append(((r+q)*math.cos(a),(r+q)*math.sin(a),z))
  for i in range(N):
    for j in range(5):b=i*6;Fc.append((b+j,b+j+1,b+7+j,b+6+j))
  return obj(name,V,Fc,[mat],loc=(c[0],c[1],0),smooth=True,sharp=30)
def coil(c,r0,r1,turns,th,z0,z1,mat):
  """a wound mainspring: turns crowd toward the wall, never quite evenly, and hang a little off centre"""
  N=int(turns*150);V=[];Fc=[];w0=turns*2*math.pi
  for i in range(N+1):
    t=i/N;a=w0*t+.6;e=math.sin(math.pi*min(1,t*1.02))
    r=r0+(r1-r0)*t**.80+e*(.95*math.sin(a-.7)+.45*math.sin(a*.43+1.)+.3*math.sin(a*2.03))
    for q,z in((-th/2,z0),(-th/2,z1-.25),(-th/2+.3,z1),(th/2-.3,z1),(th/2,z1-.25),(th/2,z0)):V.append(((r+q)*math.cos(a),(r+q)*math.sin(a),z))
  for i in range(N):
    for j in range(5):b=i*6;Fc.append((b+j,b+j+1,b+7+j,b+6+j))
  return obj('coil',V,Fc,[mat],loc=(c[0],c[1],0),smooth=True,sharp=30)
def text(s,x,y,z,size,mat,weight=None,ang=0,ax='CENTER',font=None):
  cu=bpy.data.curves.new('t','FONT');cu.font=FNT;cu.body=s;cu.size=size*U;cu.align_x=ax;cu.align_y='CENTER';cu.extrude=.0008;cu.offset=weight or 0
  o=bpy.data.objects.new('t',cu);o.location=(x*U,y*U,z*U);o.rotation_euler.z=ang;cu.materials.append(mat);coll(CUR).objects.link(o);return o
FNT=bpy.data.fonts.load(FONT)
# ---------- materials ----------
M={}
class N:
  def __init__(s,name):
    s.m=bpy.data.materials.new(name);s.m.use_nodes=True;s.t=s.m.node_tree;s.b=next(n for n in s.t.nodes if n.type=='BSDF_PRINCIPLED');s.co=s.n('ShaderNodeTexCoord').outputs['Object'];s.nm=s.n('ShaderNodeNewGeometry').outputs['Normal']
  def n(s,t,**k):
    x=s.t.nodes.new(t)
    for a,b in k.items():setattr(x,a,b)
    return x
  def set(s,i,v):
    if hasattr(v,'node'):s.t.links.new(v,i)
    else:i.default_value=v
  def ma(s,op,a,b=0,c=0):
    x=s.n('ShaderNodeMath',operation=op)
    for i,v in enumerate((a,b,c)):s.set(x.inputs[i],v)
    return x.outputs[0]
  def ve(s,op,a,b=(0,0,0),k=None):
    x=s.n('ShaderNodeVectorMath',operation=op);s.set(x.inputs[0],a);s.set(x.inputs[1],b)
    if k is not None:s.set(x.inputs['Scale'],k)
    return x.outputs['Value' if op in('DOT_PRODUCT','LENGTH') else 0]
  def noise(s,v,scale,detail=2,rough=.5):
    x=s.n('ShaderNodeTexNoise');s.set(x.inputs['Vector'],v);x.inputs['Scale'].default_value=scale;x.inputs['Detail'].default_value=detail;x.inputs['Roughness'].default_value=rough;return x.outputs[0]
  def comb(s,x,y,z=0):
    c=s.n('ShaderNodeCombineXYZ')
    for i,v in enumerate((x,y,z)):s.set(c.inputs[i],v)
    return c.outputs[0]
  def sep(s,v):x=s.n('ShaderNodeSeparateXYZ');s.set(x.inputs[0],v);return x.outputs
def metal(name,col,rough,aniso=0,brush=None,k=.0,ang=0,stripes=0,freq=70,var=.25,center=(0,0),wobble=.05):
  """brush: None | 'lin' (lines along ang) | 'rad' (lines around the object's centre) | 'ray' (lines from the centre)"""
  q=N(name);b=q.b;co=q.co;b.inputs['Metallic'].default_value=1
  g=q.noise(co,1.7,3);v=q.ma('MULTIPLY_ADD',g,var*1.4,1-var*.7)
  mix=q.ve('SCALE',col,k=v);q.set(b.inputs['Base Color'],mix)
  sm=q.noise(co,6,5,.7);fine=q.noise(q.ve('MULTIPLY',co,(60,9,1) if name[:1]=='h' else (9,60,1)),1,2)   # wiped-on haze and hair scratches
  q.set(b.inputs['Roughness'],q.ma('MULTIPLY',rough,q.ma('ADD',.55,q.ma('ADD',q.ma('MULTIPLY',sm,.6),q.ma('MULTIPLY',fine,.3)))))
  nm=q.nm
  if brush:
    if brush=='lin':
      al=(math.cos(ang),math.sin(ang),0);ac=(-math.sin(ang),math.cos(ang),0);u=q.ve('DOT_PRODUCT',co,al);w=q.ve('DOT_PRODUCT',co,ac);tg=al
    else:
      p=q.sep(q.ve('SUBTRACT',co,(center[0]*U,center[1]*U,0)));rd=q.ve('NORMALIZE',q.comb(p[0],p[1]));cr=q.comb(q.ma('MULTIPLY',q.sep(rd)[1],-1),q.sep(rd)[0]);r=q.ve('LENGTH',q.comb(p[0],p[1]));a=q.ma('ARCTAN2',p[1],p[0])
      if brush=='rad':u=q.ma('MULTIPLY',a,1.);w=r;tg=cr;ac=rd
      else:u=r;w=q.ma('MULTIPLY',a,.9);tg=rd;ac=cr
    ln=q.noise(q.comb(q.ma('MULTIPLY',u,1.6),q.ma('MULTIPLY',w,freq)),1,3,.75)
    nm=q.ve('ADD',nm,q.ve('SCALE',ac,k=q.ma('MULTIPLY',q.ma('SUBTRACT',ln,.5),k)))
    b.inputs['Anisotropic'].default_value=aniso;q.set(b.inputs['Tangent'],tg)
    if stripes:  # Geneva stripes: shallow scallops, each a soft sweep from bright to dark
      f=q.ma('FRACT',q.ma('DIVIDE',w,stripes*U));t=q.ma('SUBTRACT',f,.5);nm=q.ve('ADD',nm,q.ve('SCALE',ac,k=q.ma('MULTIPLY',t,.05)));q.set(b.inputs['Base Color'],q.ve('SCALE',mix,k=q.ma('ADD',1.,q.ma('MULTIPLY',t,.76))))
  if name=='cagetop':b.inputs['Roughness'].default_value=rough;[q.t.links.remove(l) for l in list(b.inputs['Roughness'].links)]
  # polished metal is never perfectly flat
  wob=q.noise(co,3.2,1);nm=q.ve('ADD',nm,q.ve('SCALE',(.7,.7,0),k=q.ma('MULTIPLY',q.ma('SUBTRACT',wob,.5),wobble)))
  q.set(b.inputs['Normal'],q.ve('NORMALIZE',nm));M[name]=q.m;return q
def flat(name,col,rough=.5,metalness=0,emit=0,coat=0,trans=0,ior=1.5):
  q=N(name);b=q.b;b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metalness;b.inputs['Coat Weight'].default_value=coat;b.inputs['Transmission Weight'].default_value=trans;b.inputs['IOR'].default_value=ior
  if emit:b.inputs['Emission Color'].default_value=(*col,1);b.inputs['Emission Strength'].default_value=emit
  M[name]=q.m;return q
SA=math.radians(-52)
metal('stripe',(.33,.335,.355),.25,.6,'lin',.07,SA,stripes=17,freq=130,var=.1,wobble=.015)
metal('angl',(.93,.93,.95),.075,var=.08)
metal('side',(.12,.12,.13),.45)
metal('steel',(.78,.78,.80),.10,var=.1)
metal('black',(.16,.165,.18),.14,var=.1)
metal('gold',(.62,.30,.115),.24,.7,'rad',.14,freq=80)
metal('goldp',(.90,.50,.22),.12,var=.1)
metal('chaton',(.95,.62,.30),.12,var=.1)
metal('ring',(.21,.215,.235),.24,.9,'rad',.10,freq=85,var=.12)
metal('ringedge',(.75,.75,.78),.10,var=.08)
metal('snail',(.045,.04,.038),.25,.8,'rad',.22,freq=60)
metal('well',(.055,.055,.062),.3,.85,'rad',.12,freq=70)
metal('spring',(.40,.42,.50),.2,var=.2)
metal('blue',(.035,.14,.78),.15,var=.35)
metal('blued',(.01,.02,.06),.4)
metal('hair',(.035,.15,.90),.18,var=.1)
metal('platem',(.045,.046,.052),.3,.6,'lin',.10,0,freq=90,var=.1)
metal('hbr',(.93,.93,.95),.27,.6,'lin',.05,math.pi/2,freq=110,var=.04,wobble=.01)
metal('hpol',(.95,.95,.97),.15,var=.03,wobble=.01)
flat('ruby',(.95,.012,.05),.02,trans=1,ior=1.77);_b=next(n for n in M['ruby'].node_tree.nodes if n.type=='BSDF_PRINCIPLED');_b.inputs['Emission Color'].default_value=(.8,.0,.03,1);_b.inputs['Emission Strength'].default_value=.02
metal('floor',(1,.75,.6),.35)
flat('dark',(.004,.004,.005),.6);flat('white',(.80,.80,.78),.5);flat('red',(.55,.03,.02),.45);flat('ink',(.006,.006,.008),.5)
q=flat('lume',(.80,.86,.74),.75);q.set(q.b.inputs['Base Color'],q.ve('SCALE',(.74,.86,.64),k=q.ma('ADD',.82,q.ma('MULTIPLY',q.noise(q.co,90,3),.36))))
q=flat('disc',(.030,.030,.034),.42)
def perlage():
  """dead flat plate, regular overlapping rows of round spots: circular micro-brushing shows as two opposite bright fans along the light"""
  n=2832;px=472/n;_a=np.arange(n)*px-236+px/2;v=np.full((n,n),.5,np.float32);rng=np.random.default_rng(4);P=16.;Rr=10.2;ro=P*.866;L=math.radians(128)
  for j,cy in enumerate(np.arange(-240,240,ro)):
    for cx in np.arange(-240+(P/2 if j%2 else 0),240,P):
      i0,i1=max(0,int((cy-Rr+236)/px)),min(n,int((cy+Rr+236)/px)+2);j0,j1=max(0,int((cx-Rr+236)/px)),min(n,int((cx+Rr+236)/px)+2)
      if i1<=i0 or j1<=j0:continue
      dx,dy=np.meshgrid(_a[j0:j1]-cx,_a[i0:i1]-cy);r=np.hypot(dx,dy);ph=np.arctan2(dy,dx)-L-rng.normal(0,.05)
      fan=np.exp(-(np.sin(ph)/.48)**2);b=.62+.52*fan*np.clip(r/1.5,0,1)+.35*np.clip(1-r/1.5,0,1)
      b=b*(1+.24*np.sin(r*2.45+2.)+.05*np.sin(r*7.7+rng.uniform(0,6)))*rng.uniform(.95,1.05)
      w=np.clip((Rr-r)/px,0,1);q=v[i0:i1,j0:j1];q[:]=q*(1-w)+b*w
  g=np.stack([v,v,v,np.ones_like(v)],-1).astype(np.float32);im=bpy.data.images.new('perl',n,n,alpha=True,float_buffer=True,is_data=True);im.pixels.foreach_set(g.ravel());im.update();im.pack()
  q=N('perlage');b=q.b;b.inputs['Metallic'].default_value=1;tn=q.n('ShaderNodeTexImage',image=im,interpolation='Linear');q.set(tn.inputs[0],q.ve('ADD',q.ve('SCALE',q.co,k=1/4.72),(.5,.5,0)));f=q.sep(tn.outputs[0])[0]
  q.set(b.inputs['Base Color'],q.ve('SCALE',(.185,.19,.208),k=f));b.inputs['Roughness'].default_value=.34;M['perlage']=q.m
perlage()
# ---------- the movement (still) ----------
def movement():
  global CUR;CUR='bg'
  mir=lambda f:f[:,::-1]
  # main plate with the tourbillon well, the two train recesses and the barrel seat
  F=cut(circ((0,0),232),circ(T,62),circ(B,60));plate('main',F,-30,0,1.2,M['perlage'],M['black'],M['side'])
  lathe('under',[(0,-30),(236,-30)],M['dark'])
  # barrel: toothed drum, coiled mainspring, arbor
  gear('barrel',B,58.6,78,-6,-2,M['side'],M['side'],0.1,49.5,0);lathe('drumfloor',[(0,-13),(49.5,-13),(49.5,1)],M['snail'],(*B,0))
  coil(B,15.5,42.6,6.8,1.35,-12,-.6,M['spring'])
  n=38;L=[]
  for i in range(n):
    for f,q in((0,47.2),(.10,51.1),(.2,51.2),(.95,47.3)):t=(i+f)*2*math.pi/n;L.append((q*math.cos(t),q*math.sin(t)))
  poly('ratch',[L,circle(44.4)],-1,2.6,.5,M['gold'],M['goldp'],(*B,0))
  t=math.radians(168);p=(B[0]+58.6*math.cos(t),B[1]+58.6*math.sin(t))
  poly('click',contours(uni(3,circ((0,0),5.),cap((0,0),(9.6,-6.5),3.6,1.1)),0),17,20.5,.9,M['arb'],M['steel'],(*p,0),.12);screw(p,21.6,3.,.3)
  lathe('arbor',[(15.4,-12),(15.4,1),(14.8,1.6),(11,1.6),(10.4,1),(9,1),(8.4,2.4),(7.6,3)],M['arb'],(*B,0));lathe('arb2',[(0,3.0),(7.6,3.0)],M['arb'],(*B,0))
  poly('sq',[[(-3.4,-3.4),(3.4,-3.4),(3.4,3.4),(-3.4,3.4)]],2,7,.8,M['black'],M['steel'],(*B,0),.3)
  # train wheels
  gear('ratchet',W,31,42,3,7,M['gold'],M['goldp'],9.5,23.5,5,3.2,rot=.04)
  for c,r in((G1,1),(G2,-1)):
    gear('w3',c,36.5,60,3,6.5,M['gold'],M['goldp'],9,29.5,5,2.8,rot=.02*r);gear('pin',c,9,10,6,12,M['steel'],M['steel'],.1,1.4,0,h=3)
  gear('res',R,27,40,2,6,M['gold'],M['goldp'],8,20.5,5,2.6,rot=.3)
  gear('res2',(R[0]+20,R[1]-31),15,24,-1,2.5,M['gold'],M['goldp'],5,10.5,4,2.)
  lathe('wcap',[(0,9),(4.6,9),(5.4,8.3),(5.4,5)],M['arb'],(*W,0))
  # upper bridges: two mirrored wings, each a ring, an arm to the case and half of the centre ring
  half=np.minimum(1e9,-X-1.6)
  wing=uni(12,ann(B,51.5,65.5),cap((-46,0),(-196,0),16.5),cap((-104,112),(-134,142),11,13))
  wing=uni(9,wing,ann((0,0),35.5,47))
  aL=np.degrees(np.arctan2(Y-B[1],X-B[0]));gap=np.where((aL>12)&(aL<74),1,-1)
  wing=np.minimum(np.minimum(wing,half),-np.minimum(circ(B,80),np.minimum((X-B[0])*math.cos(math.radians(-70))+(Y-B[1])*math.sin(math.radians(-70))*-1-2,(Y-B[1])*.96-(X-B[0])*.27-2)*1.)) if 0 else np.minimum(wing,half)
  Lw=cut(wing,circ(B,51.5),circ((0,0),35.5),circ((-124,132),6.4),circ((-62,10),6.4) if 0 else circ((-178,0),6.2))
  Rw=cut(mir(wing),circ(R,51.5),circ((0,0),35.5),circ((124,132),6.4),circ((178,0),6.2))
  Lw=cut(Lw,box((-117,0),98,25,3));Rw=cut(Rw,box((128,0),38,26,3))
  for n,f in(('left',Lw),('right',Rw)):plate(n,f,4,17,3.3,M['stripe'],M['angl'],M['side'])
  for s in(-1,1):screw((s*124,132),14.6,a=.9*s);screw((s*178,0),14.6,a=1.2)
  # tourbillon bridge, a little lower
  t=uni(10,circ(T,75),cap((-60,-110),(-138,-112),10,12),cap((60,-110),(138,-112),10,12),cap((-100,-64),(-118,-112),11.5,9),cap((100,-64),(118,-112),11.5,9))
  t=cut(t,circ(T,62),circ(G1,9.2),circ(G2,9.2),circ((-138,-112),6.2),circ((138,-112),6.2),-circ((0,0),186));t=np.minimum(t,-(circ((0,0),49.5)))
  plate('tb',t,2,13,2.7,M['stripe'],M['angl'],M['side'])
  for s in(-1,1):screw((s*138,-112),10.6,a=.4*s-.3)
  jewel(G1,12.5);jewel(G2,12.5)
  # well of the tourbillon: fixed gold wheel, polished step, seconds track on the bridge ring
  lathe('wellfloor',[(0,-26),(62,-26)],M['well'],(*T,0));lathe('wellwall',[(61.9,-26),(61.9,0)],M['side'],(*T,0))
  for i in range(60):
    a=math.radians(i*6);L=5.2 if i%5==0 else 2.8;w=.55 if i%5 else .85;r1=72.2;c,s=math.sin(a),math.cos(a)
    P=[(T[0]+c*r+s*d,T[1]+s*r-c*d) for r,d in((r1-L,-w),(r1,-w),(r1,w),(r1-L,w))];
    if math.hypot(*P[0])>50.5 and math.hypot(*P[1])>50.5:poly('sec',[P],13,13.25,.05,M['white'])
  # power reserve: arc scale carried by the right ring
  F=np.minimum(ann(R,34,53),np.where(True,(Y-R[1])*.94+(X-R[0])*.34+6,0));F=uni(3,F);plate('scale',F,3,11,1.6,M['disc'],M['angl'],M['side'])
  for i in range(11):
    a=pra(i*10);L=7 if i%5==0 else 4.5;w=.9 if i%5==0 else .6;c,s=math.cos(a),math.sin(a);P=[(R[0]+c*r-s*d,R[1]+s*r+c*d) for r,d in((38,-w),(38+L,-w),(38+L,w),(38,w))];poly('prt',[P],11,11.25,.05,M['white' if i>2 else 'red'])
  a0,a1=pra(0),pra(20);P=[(R[0]+47.6*math.cos(a0+(a1-a0)*i/20),R[1]+47.6*math.sin(a0+(a1-a0)*i/20)) for i in range(21)]+[(R[0]+49.4*math.cos(a1+(a0-a1)*i/20),R[1]+49.4*math.sin(a1+(a0-a1)*i/20)) for i in range(21)];poly('prr',[P],11,11.25,.05,M['red'])
  lathe('prb',[(0,10),(4.4,10),(5,9.4),(5,2)],M['steel'],(*R,0))
  # steps plate and date window
  F=box((-117,0),96,23,2.2);plate('steps',F,8,13.6,1.1,M['platem'],M['angl']);
  F=cut(box((128,0),38,26,3),box((128,0),30,19.5,1.2));plate('datefr',F,8,19,1.5,M['goldp'],M['goldp'])
  poly('dateplate',[[(110,-12),(146,-12),(146,12),(110,12)]],5,7.5,.1,M['disc'])
  text('STEPS',-92,-.4,13.65,10.6,M['engr'],.0022)
  # centre: bush under the centre wheel
  # chapter ring, track, applied indices, rehaut
  F=ann((0,0),187,223);plate('chap',F,14,30,2.4,M['ring'],M['ringedge'],M['side'])
  for i in range(60):
    if i%5==0 :continue
    a=math.radians(i*6);c,s=math.sin(a),math.cos(a);poly('mt',[[(c*r+s*d,s*r-c*d) for r,d in((213,-.6),(219,-.6),(219,.6),(213,.6))]],30,30.25,.05,M['white'])
  for i in range(12):
    a=-math.radians(i*30)
    for off in((-6.2,6.2) if i==0 else (0,)):
      wi,wo=(4.6,5.4);Lr=(191.5,218);o=[(off-wi,Lr[0]),(off+wi,Lr[0]),(off+wo,Lr[1]),(off-wo,Lr[1])];h=[(off-wi+2.9,Lr[0]+3.6),(off+wi-2.9,Lr[0]+3.6),(off+wo-3.2,Lr[1]-3.6),(off-wo+3.2,Lr[1]-3.6)]
      poly('idx',[o,h],29,38,2.4,M['hpol'],M['hpol'],rot=a);poly('idl',[inset(h,-.15)],30,37.4,.4,M['lume'],rot=a)
  lathe('rehaut',[(223,30),(223.6,31),(238,58),(260,58)],M['reh'])
metal('ratch',(.40,.405,.43),.2,.75,'rad',.12,freq=80)
metal('arb',(.12,.123,.14),.2,.8,'ray',.12,freq=40)
metal('engr',(.95,.66,.36),.3,var=.1)
def pra(p):return math.radians(205-p*1.9)-math.radians(20)   # 0% low left .. 100% low right, over the top
metal('ray',(.45,.45,.48),.24,.8,'ray',.14,freq=40);metal('reh',(.05,.05,.056),.3,.6,'rad',.1,freq=60)
DATEFR=cut(box((128,0),38,26,3),box((128,0),30,19.5,1.2))
# ---------- moving parts ----------
def cage(at=T):
  global CUR;CUR='cage';c=at;up=0
  # balance with timing screws
  lathe('bal',[(34,-6),(34,-1.4),(34.7,-.8),(40.2,-.8),(40.9,-1.4),(40.9,-6),(34,-6)],M['bal'],(*c,0))
  for k in range(3):
    a=2*math.pi*k/3+.5;poly('bsp',[[(4,-1.8),(36,-1.4),(36,1.4),(4,1.8)]],-5,-1.6,.4,M['bal'],M['goldp'],(*c,0),a)
  for k in range(12):
    a=2*math.pi*(k+.5)/12;o=lathe('ts',[(0,47),(1.9,47),(2.5,46.4),(2.5,43),(1.3,43),(1.3,40)],M['chaton'],(0,0,0),24);o.matrix_world=Matrix.Translation((c[0]*U,c[1]*U,-.034))@Matrix.Rotation(a,4,'Z')@Matrix.Rotation(math.pi/2,4,'X')@Matrix.Identity(4)
  spiral('hs',c,6.5,24,4.6,1.15,-1.5,1.2,M['hair'],1.,.4)
  # escape wheel, pallet fork
  e=(c[0]+15,c[1]-25);gear('esc',e,12.5,15,-15,-12.5,M['steel'],M['steel'],3,8.6,4,1.4,h=3.4,club=True);poly('fork',[[(-2,-9),(2,-9),(1.2,0),(7,8),(5,10),(0,4),(-5,10),(-7,8),(-1.2,0)]],-14,-11,.4,M['steel'],M['steel'],(c[0]-2,c[1]-19,0),-1.0)
  lathe('lower',[(17,-19),(17,-17),(18,-16.4),(20,-16.4),(20,-19)],M['steel'],(*c,0))
  # cage: lower and upper ring, three curved polished arms
  F=ann((0,0),51.6,57.6)
  for k in range(3):
    a=math.pi/2+2*math.pi*k/3
    pts=[(r*math.cos(a+.0+.34*math.sin(math.pi*r/56)),r*math.sin(a+.34*math.sin(math.pi*r/56))) for r in np.linspace(0,55,40)]
    for p,q2 in zip(pts,pts[1:]):F=np.maximum(F,cap(p,q2,2.6)) if 0 else uni(1.2,F,cap(p,q2,3.5))
    F=uni(5,F,circ(pts[-1],5.2))
  F=uni(6,F,circ((0,0),9.5));F=cut(F,circ((0,0),6.6))
  n=len(coll('cage').objects);plate('cg',F,3,8.6,2.45,M['cagetop'],M['cagetop'],M['cagetop'],[(1-math.cos(x),1-math.sin(x)) for x in np.linspace(.35,math.pi/2,8)] and [((1-math.cos(x))/1.,(1-math.sin(x))) for x in np.linspace(0,math.pi/2,9)])
  for o in list(coll('cage').objects)[n:]:o.location=(c[0]*U,c[1]*U,0)
  jewel(c,8,4.6,1.9)
  for k in range(3):a=math.pi/2+2*math.pi*k/3;screw((c[0]+55*math.cos(a),c[1]+55*math.sin(a)),9.0,3.3,a+.5)
  poly('ptr',[[(-1.9,57),(1.9,57),(0,61.4)]],4,8,.5,M['red'],M['red'],(*c,0))
metal('bal',(.72,.36,.125),.2,.6,'rad',.1,freq=80);metal('cagetop',(.88,.88,.92),.07,var=.03,wobble=.0)
def wheel():
  global CUR;CUR='wheel';gear('cw',(0,0),33.6,56,9,13,M['gold'],M['goldp'],10,27,5,3.)
  lathe('cwh',[(10,13),(10,15),(9.4,15.6),(0,15.6)],M['steel'])
def dauphine(name,L,w,yw,tail,h,z,s0,s1,sw,hub,tw=1.9):
  """faceted hand pointing up: left half polished, right half brushed, lume in an open slot"""
  global CUR;CUR=name;wy=lambda y:w+(tw-w)*(y-yw)/(L-yw) if y>=yw else w*(y+tail)/(yw+tail)
  hz=lambda x,y:z+h/w*max(0,wy(y)-abs(x))
  ys0,ys1=s0,s1;sl=lambda y:sw*(1-.55*(y-s0)/(s1-s0))
  for sd,mt in((-1,M['hpol']),(1,M['hbr'])):
    k=[(0,L-.0),(sd*w,yw),(0,-tail),(0,ys0-1.5),(sd*sl(ys0),ys0),(sd*sl(ys1),ys1),(0,ys1+3)]
    V=[(x,y,hz(x,y)) for x,y in k];ns=48
    # triangulate through many rows so the slope stays true
    v=[];f=[]
    ys=sorted(set([-tail,ys0-1.5,ys0,ys1,ys1+3,L,yw]+list(np.linspace(-tail,L,ns))))
    for y in ys:
      i=0 if y<=ys0-1.5 or y>=ys1+3 else (sl(ys0)*(y-ys0+1.5)/1.5 if y<ys0 else sl(ys1)*(ys1+3-y)/3 if y>ys1 else sl(y));o=max(wy(y),i);c=min(1.1,o-i);v+=[(sd*i,y,hz(i,y)),(sd*(o-c),y,hz(o-c,y)),(sd*(o-c),y,hz(o-c,y)),(sd*o,y,z-.9),(sd*o,y,z-3),(sd*i,y,hz(i,y)),(sd*i,y,hz(i,y)-2.4)]
    for j in range(len(ys)-1):
      a=j*7;f+=[(a,a+1,a+8,a+7),(a+2,a+3,a+10,a+9),(a+3,a+4,a+11,a+10),(a+6,a+5,a+12,a+13)]
    if sd>0:f=[t[::-1] for t in f] if 0 else f
    obj('facet',v,f,[mt,M['angl'],M['side']],[0,1,2,2]*(len(ys)-1))
  v=[];f=[];Y5=np.linspace(ys0-1,ys1+2,40)
  for y in Y5:i=sl(min(max(y,ys0),ys1))*(1 if ys0<=y<=ys1 else .55)-.55;q=hz(i,y)-.9;v+=[(-i,y,q-.2),(-i*.6,y,q),(i*.6,y,q),(i,y,q-.2)]
  for j in range(39):
    for k in range(3):f.append((j*4+k,j*4+k+1,j*4+k+5,j*4+k+4))
  obj('hl',v,f,[M['lume']],smooth=True)
  poly('hfl',[[(-sl(ys0)-.3,ys0-1),(sl(ys0)+.3,ys0-1),(sl(ys1)+.3,ys1+2),(-sl(ys1)-.3,ys1+2)]],z-3,z-1.5,.1,M['dark'])
  lathe('hub',[(0,z+h+.6),(hub-1,z+h+.6),(hub,z+h-.3),(hub,z-2)],M['ray'] if name=='hour' else M['hpol'])
def hands():
  dauphine('hour',114,13.6,24,27,4.2,41,40,94,4.6,13.5);dauphine('minute',188,10.4,36,36,4.,50,46,164,3.5,11)
  global CUR;CUR='cap';lathe('capm',[(6.8,54),(6.8,56.6),(6.2,57.3),(4.6,57.3),(4.2,56.6)],M['hpol']);lathe('cape',[(4.2,56.6),(3.6,57.4),(2,58),(0,58.2)],M['blue'])
def prhand():
  global CUR;CUR='pr';o=poly('ph',[[(-2.6,-11),(2.6,-11),(2.1,8),(.9,43),(-.9,43),(-2.1,8)]],13,15.4,.5,M['prh'],M['prh'],(*R,0))
  lathe('phb',[(5.2,13),(5.2,15.2),(4.6,15.9),(2.6,15.9),(2.2,15.2),(0,15.2)],M['prh'],(*R,0));return o
flat('prh',(.92,.90,.86),.3,coat=.5)
# ---------- light: softboxes in a dark studio ----------
def soft(p,w,h,e,col=(1,1,1),at=(0,0,0),grad=.7,name='key'):
  m=bpy.data.materials.new('L');m.use_nodes=True;t=m.node_tree;t.nodes.clear();n=t.nodes.new
  tc=n('ShaderNodeTexCoord');sp=n('ShaderNodeSeparateXYZ');t.links.new(tc.outputs['Generated'],sp.inputs[0])
  def edge(o):
    a=n('ShaderNodeMath');a.operation='SUBTRACT';a.inputs[1].default_value=.5;t.links.new(o,a.inputs[0]);b=n('ShaderNodeMath');b.operation='ABSOLUTE';t.links.new(a.outputs[0],b.inputs[0]);c=n('ShaderNodeMapRange');c.interpolation_type='SMOOTHSTEP';c.inputs[1].default_value=.5;c.inputs[2].default_value=.5-grad/2;t.links.new(b.outputs[0],c.inputs[0]);return c.outputs[0]
  x=n('ShaderNodeMath');x.operation='MULTIPLY';t.links.new(edge(sp.outputs[0]),x.inputs[0]);t.links.new(edge(sp.outputs[1]),x.inputs[1]);y=n('ShaderNodeMath');y.operation='MULTIPLY';y.inputs[1].default_value=e;t.links.new(x.outputs[0],y.inputs[0])
  em=n('ShaderNodeEmission');em.inputs[0].default_value=(*col,1);t.links.new(y.outputs[0],em.inputs[1]);o=n('ShaderNodeOutputMaterial');t.links.new(em.outputs[0],o.inputs[0])
  me=bpy.data.meshes.new('L');me.from_pydata([(-w/2,-h/2,0),(w/2,-h/2,0),(w/2,h/2,0),(-w/2,h/2,0)],[],[(0,1,2,3)]);me.materials.append(m);ob=bpy.data.objects.new(name,me);ob.location=p;d=(Vector(at)-Vector(p));ob.rotation_euler=d.to_track_quat('-Z','Y').to_euler();ob.visible_camera=False;coll('lights_'+name).objects.link(ob)
def handlight():soft(pol(182,57,10),5,6,7,(1,.985,.96),grad=.6,name='hand')
def pol(az,el,d):a,e=math.radians(az),math.radians(el);return(d*math.cos(e)*math.cos(a),d*math.cos(e)*math.sin(a),d*math.sin(e))
def lights():
  soft(pol(128,46,10),7,4,11,(1,.965,.92));soft(pol(62,30,10),1.1,7,13,(1,.98,.95),grad=.3);soft(pol(8,34,10),1.2,6,8,(.86,.92,1),grad=.3)
  soft(pol(200,24,10),1.5,5,6,(.95,.97,1),grad=.4);soft(pol(292,28,10),4,1.1,6,(.9,.94,1),grad=.4);soft((-2.2,2.8,17.2),9,9,5.2,(1,.965,.92),grad=1.);soft((5,-6,17.2),8,7,2.2,(.84,.91,1),grad=1.)
  for k in range(9):soft(pol(k*40+8,40,9),1.5,3.0,2.6+1.0*math.cos(math.radians(k*40-120)),grad=.4,name='ring')
  soft((.7,T[1]*U+.9,17.5),9,9,1.25,grad=.7,name='ring')
  w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.10,.115,.14,1);w.node_tree.nodes['Background'].inputs[1].default_value=.35
# ---------- camera and render ----------
def cam(center=(0,0),span=466,ss=SS,f=.26):
  c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);S.collection.objects.link(o);c.sensor_width=36;c.lens=36*D/(span*U);o.location=(center[0]*U,center[1]*U,D+ZF*U);c.dof.use_dof=f>0;c.dof.focus_distance=D-.02;c.dof.aperture_fstop=c.lens/1000/(2*max(f,.01));S.camera=o;S.render.resolution_x=S.render.resolution_y=span*ss
def show(*n):
  for l in S.view_layers[0].layer_collection.children:l.exclude=l.name not in n
def render(name,transp=False):
  S.render.film_transparent=transp;S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA' if transp else 'RGB';S.render.image_settings.color_depth='8';S.render.filepath=os.path.join(OUT,name+'.png');t=time.time();bpy.ops.render.render(write_still=True);print('RENDER',name,round(time.time()-t,1),flush=True)
def crop(x0,y0,x1,y1,span=466):  # dial px, y up
  S.render.use_border=S.render.use_crop_to_border=True;S.render.border_min_x=(x0+span/2)/span;S.render.border_max_x=(x1+span/2)/span;S.render.border_min_y=(y0+span/2)/span;S.render.border_max_y=(y1+span/2)/span
def nocrop():S.render.use_border=S.render.use_crop_to_border=False
def setup():
  p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='METAL';p.get_devices()
  for d in p.devices:d.use=True
  S.render.engine='CYCLES';S.render.use_persistent_data=True;c=S.cycles;c.device='GPU';c.samples=SPP;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.caustics_reflective=False;c.caustics_refractive=False;c.max_bounces=10;c.glossy_bounces=6;c.transmission_bounces=8;c.sample_clamp_indirect=4;c.filter_width=1.2;c.use_adaptive_sampling=True;c.adaptive_threshold=.01
  S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=EXPO
EXPO=.55
def proxies():
  """what turns still shades the plate under it: camera-blind rings in the still picture"""
  global CUR;CUR='proxy'
  for c,a,b,z0,z1 in((T,52.5,57.5,3,8),(T,35.5,40.6,-6,-1),((0,0),27,33,9,13),((0,0),0,10,9,15)):
    lathe('px',[(a+.01,z0),(b,z0),(b,z1),(a+.01,z1),(a+.01,z0)],M['gold'],(*c,0)).visible_camera=False
if __name__=='__main__':
  t0=time.time();setup();lights();handlight();os.makedirs(OUT,exist_ok=True);movement();wheel();hands();ph=prhand();cage();proxies();print('BUILD',round(time.time()-t0,1),flush=True)
  if 'test' in LAYERS:  # everything at 10:09 in one picture, for judging the light
    for n,a in(('hour',-(10+9.6/60)*30),('minute',-9.6*6)):
      for o in coll(n).objects:o.rotation_euler.z=math.radians(a)
    for o in ph:o.rotation_euler.z=pra(72)-math.pi/2
    cam();show('bg','wheel','cage','hour','minute','cap','pr','lights_key');render('test')
    for n in('hour','minute'):
      for o in coll(n).objects:o.rotation_euler.z=0
  if 'bg' in LAYERS:cam();show('bg','proxy','lights_key');render('bg')
  for n,(x0,y0,x1,y1) in dict(hour=(-20,-40,20,130),minute=(-20,-50,20,200),cap=(-12,-12,12,12),wheel=(-44,-44,44,44)).items():
    S.view_settings.exposure=EXPO+(.25 if n in('hour','minute') else 0)   # the hands sit higher and catch more light
    if n in LAYERS:cam();crop(x0,y0,x1,y1);show(n,'lights_key',*(['lights_hand'] if n in('hour','minute') else []));render(n,True);nocrop()
  S.view_settings.exposure=EXPO
  if 'cage' in LAYERS:cam(T,140,ss=4,f=.05);show('cage','lights_ring');render('cage',True)
  if 'pr' in LAYERS:
    cam();crop(26,30,114,118);show('pr','lights_key')
    for i in range(21):
      for o in ph:o.rotation_euler.z=pra(i*5)-math.pi/2
      render('pr%d'%i,True)
    nocrop()
  if 'date' in LAYERS:
    CUR='date';plate('datefr',DATEFR,8,19,1.5,M['goldp'],M['goldp']);poly('dateplate',[[(110,-12),(146,-12),(146,12),(110,12)]],5,7.5,.1,M['disc']);cam(f=.06);crop(113,-9,141,9);show('lights_key','date')
    for d in range(1,32):
      o=text(str(d),128,-.3,7.6,17.5,M['white'],.0022);o.data.space_character=1.1;render('date%d'%(d%31));bpy.data.objects.remove(o)
    nocrop()
  if 'glyph' in LAYERS:  # flat masks for the engraved step digits, 8x
    CUR='glyph';show('glyph');S.cycles.use_denoising=False;S.view_settings.view_transform='Standard';S.view_settings.look='None';S.view_settings.exposure=0;S.world.node_tree.nodes['Background'].inputs[1].default_value=0
    flat('gw',(1,1,1),emit=1);cam((0,0),24,16,f=0)
    for d in range(10):o=text(str(d),0,0,30,15.5,M['gw'],.003);render('g%d'%d);bpy.data.objects.remove(o)
  if 'aod' in LAYERS:  # the movement in the dark: lume glowing, a trace of light along the edges
    CUR='lights_aod';b=next(n for n in M['lume'].node_tree.nodes if n.type=='BSDF_PRINCIPLED');b.inputs['Emission Color'].default_value=(.16,.72,.46,1);next(n for n in M['ruby'].node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs['Emission Strength'].default_value=0;b.inputs['Emission Strength'].default_value=.20
    soft(pol(128,20,10),6,1.2,6,(.8,.9,1),name='aod');soft(pol(-40,20,10),6,1.,3,(.8,.9,1),name='aod');S.world.node_tree.nodes['Background'].inputs[1].default_value=0
    cam();show('bg','lights_aod');render('aod')
    for n,(x0,y0,x1,y1) in dict(hour=(-20,-40,20,130),minute=(-20,-50,20,200),cap=(-12,-12,12,12)).items():crop(x0,y0,x1,y1);show(n,'lights_aod');render('aod_'+n,True);nocrop()
