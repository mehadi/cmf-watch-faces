# Downpour: small numpy optics kit. Units: screen px (466 wide); arrays are S times finer.
import numpy as np, zlib, struct, os
S=4; N=466; W=N*S
f32=np.float32
def srgb(h): c=np.array([int(h[i:i+2],16)/255 for i in(0,2,4)]); return (c**2.2).astype(f32)
def smooth(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def lum(c): return c[...,0]*.25+c[...,1]*.65+c[...,2]*.1
def png(path,a):
    a=np.asarray(a); a=(np.clip(a,0,1)*255+.5).astype(np.uint8) if a.dtype!=np.uint8 else a
    h,w,c=a.shape; raw=np.zeros((h,w*c+1),np.uint8); raw[:,1:]=a.reshape(h,-1)
    ck=lambda t,d: struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d))
    os.makedirs(os.path.dirname(path),exist_ok=True)
    open(path,'wb').write(b'\x89PNG\r\n\x1a\n'+ck(b'IHDR',struct.pack('>IIBBBBB',w,h,8,{3:2,4:6}[c],0,0,0))+ck(b'IDAT',zlib.compress(raw.tobytes(),6))+ck(b'IEND',b''))
def gauss(a,s):  # s in array px, reflected edges, separable FFT
    if s<=0: return a
    p=min(int(3.2*s)+1,min(a.shape[:2])-1); one=a.ndim==2
    x=np.arange(-p,p+1); k=np.exp(-x*x/(2*s*s)); k/=k.sum()
    for ax in(0,1):
        pad=[(0,0)]*a.ndim; pad[ax]=(p,p); q=np.pad(a,pad,mode='reflect'); n=q.shape[ax]+2*p; sh=[1]*a.ndim; sh[ax]=-1
        kf=np.fft.rfft(k,n).reshape(sh)
        r=np.fft.irfft(np.fft.rfft(q,n,axis=ax)*kf,n,axis=ax).astype(f32)
        sl=[slice(None)]*a.ndim; sl[ax]=slice(2*p,2*p+a.shape[ax]); a=r[tuple(sl)]
    return a
def down(a,k):
    h,w=a.shape[0]//k*k,a.shape[1]//k*k; a=a[:h,:w]
    return a.reshape(h//k,k,w//k,k,*a.shape[2:]).mean((1,3)).astype(f32)
def bil(img,x,y):  # sample img (h,w[,c]) at float px, clamped
    h,w=img.shape[:2]; x=np.clip(x,0,w-1.001); y=np.clip(y,0,h-1.001); i=x.astype(np.int32); j=y.astype(np.int32); u=(x-i).astype(f32); v=(y-j).astype(f32)
    if img.ndim==3: u=u[...,None]; v=v[...,None]
    return (img[j,i]*(1-u)+img[j,i+1]*u)*(1-v)+(img[j+1,i]*(1-u)+img[j+1,i+1]*u)*v
def up(a,h,w):
    y,x=np.mgrid[0:h,0:w]; return bil(a,(x+.5)*a.shape[1]/w-.5,(y+.5)*a.shape[0]/h-.5)
def noise(rng,h,w,s):  # smooth unit-variance noise, feature size s array px
    k=max(1,int(s/3)); n=gauss(rng.standard_normal((h//k+4,w//k+4)).astype(f32),s/k); n=up(n,h,w) if k>1 else n[:h,:w]; return (n-n.mean())/n.std()
def wide(a,s,k=8): return up(gauss(down(a,k),s/k),a.shape[0],a.shape[1])  # cheap very wide blur

# ---------- the city -------------
AMB,WARM,RED,TEAL,GRN,BLU,MAG,WHT=[srgb(c) for c in('ff9420','ffc070','ff1c12','10d8c8','28e070','2a6cff','ff2a90','fff0dc')]
def city(rng):
    """Two views of one street at night: E = sharp, in direction space (sin angle, -1..1), what drops see; C = the same lights hugely out of focus, what clear glass shows."""
    n=1024; y,x=np.mgrid[0:n,0:n].astype(f32); sx=x/n*2-1; sy=y/n*2-1; E=np.zeros((n,n,3),f32)
    glow=np.exp(-np.abs(sy-.02)/.22)[...,None]; E+=glow*srgb('c0703c')*.16+srgb('1c3468')*.20*(sy<.05)[...,None]
    # street canyon: tall blocks left and right, windows lit
    for side in(-1,1):
        edge=.1
        while edge<1.05:
            wd=rng.uniform(.09,.2)*(1+edge); top=-rng.uniform(.25,.5)*(0.6+edge*1.1); m=(sx*side>edge)&(sx*side<edge+wd)&(sy>top)&(sy<.06+edge*.12)
            E[m]=srgb('10141f')*.25
            cx,cy=.016*(1+edge*1.5),.022*(1+edge*1.5); gx=((sx*side-edge)/cx); gy=(sy-top)/cy; lit=rng.random((90,90))<.42; tone=rng.random((90,90))
            ix=np.clip(gx.astype(int),0,89); iy=np.clip(gy.astype(int),0,89); wn=m&(gx%1>.25)&(gx%1<.8)&(gy%1>.25)&(gy%1<.75)&lit[iy,ix]
            c=np.where((tone[iy,ix]<.7)[...,None],srgb('ffb45c'),srgb('a8d8ff'))*(.35+1.6*tone[iy,ix]**3)[...,None]; E[wn]=c[wn]
            edge+=wd+rng.uniform(.0,.02)
    rp=noise(rng,n,n,5)*.5+noise(rng,n//8,n,4).repeat(8,0)[:n]*.0; rp=gauss(rng.standard_normal((n,n)).astype(f32),2.2); rp=wide(rp,6,2)*.5+np.apply_along_axis(lambda r:np.convolve(r,np.ones(41)/41,'same'),1,rp); RIP=np.clip(.55+.42*rp/rp.std(),.05,2)
    road=sy>.07; E[road]=E[road]*.45+srgb('3a3034')*.16
    def lamp(px,py,r,c,p,refl=True):
        d=np.hypot(sx-px,sy-py); E[...]+=(smooth(r,r*.6,d)*p+np.exp(-(d/(r*3))**2)*p*.06)[...,None]*c
        if refl: E[...]+=(np.exp(-((sx-px)/(r*1.1))**2)*smooth(.06,.12,sy)*np.exp(-(sy-.07)/.3)*p*.10*RIP)[...,None]*c
    for side in(-1,1):
        for k in range(8):
            z=1.0/(1+k*.55); lamp(side*(.03+.75*z),.02-.42*z,.007+.026*z,AMB,9)
    for _ in range(26):
        z=rng.random()**2; lamp((rng.uniform(-.05,.0)-.5*z),.07+.16*z,.006+.014*z,WHT,2.6 if _%2 else 0); z=rng.random()**2; lamp((rng.uniform(.01,.06)+.5*z),.07+.16*z,.007+.017*z,RED,4.5)
    for _ in range(34): lamp(rng.normal(0,.42),rng.uniform(-.34,.05),rng.uniform(.012,.034),[TEAL,AMB,WARM,AMB,RED,TEAL][rng.integers(6)],5)
    return E
def bokeh(L):
    """L: x,y,R,colour,power in screen px. Mechanical vignetting clips discs into cat's eyes off axis."""
    C=np.zeros((W,W,3),f32)
    for px,py,R,c,p,seed in L:
        r=np.random.default_rng(seed); m=R*1.08; x0,x1=[int(np.clip(v*S,0,W)) for v in(px-m,px+m)]; y0,y1=[int(np.clip(v*S,0,W)) for v in(py-m,py+m)]
        if x1-x0<2 or y1-y0<2: continue
        y,x=np.mgrid[y0:y1,x0:x1].astype(f32)/S; dx,dy=(x-px)/R,(y-py)/R; ox,oy=(px-233)/233,(py-233)/233
        r2,r3=r.uniform(-1,1,2)
        for ch,sc in enumerate((1.012,1.,.985)):   # slight lateral/axial colour at the rim
            d=np.hypot(dx,dy)/sc; e=np.hypot(dx+ox*.62,dy+oy*.62)/1.12/sc; q=np.maximum(d,e)
            a=smooth(1.0,.90,q)*(.70+.16*q**3+.22*np.exp(-((q-.90)/.05)**2)+.02*np.sin(q*38+seed))*(1+.22*(dx*r2+dy*r3))
            C[y0:y1,x0:x1,ch]+=a*c[ch]*p
    return C
def lights(rng):
    """One street, far out of focus: window columns, lamps marching to the vanishing point, signs, and pairs of head and tail lights on a wet road."""
    L=[]; add=lambda x,y,R,c,p: L.append((x,y,R,c*rng.uniform(.88,1.12,3).astype(f32),p,int(rng.integers(1e6))))
    for x0,x1,top in((4,62,60),(72,128,26),(138,186,120),(282,326,96),(338,396,40),(406,462,84)):
        for x in np.arange(x0+9,x1,19.):
            cold=rng.random()<.3; on=rng.uniform(.25,.7)
            for y in np.arange(top,262,23.):
                if rng.random()<on: add(x+rng.normal(0,.8),y+rng.normal(0,.8),9.2,srgb('9fd0ff') if cold else WARM,float(rng.uniform(.20,.75)))
    for sd in(-1,1):
        for k,z in enumerate((1.,.70,.50,.36,.25)): add(233+sd*(18+205*z),246-205*z,13.5-1.5*k*.6,AMB,1.5)
    for x,y,c,p in((112,150,TEAL,.9),(131,152,TEAL,.7),(300,205,TEAL,.9),(322,130,RED,.9),(168,205,RED,.8),(262,118,AMB,.8),(196,96,WARM,.6),(270,70,TEAL,.7),(352,196,AMB,.9),(140,84,RED,.7),(364,150,BLU,.9),(120,235,AMB,.9),(244,160,RED,.6),(210,226,AMB,.9),(286,246,AMB,.9)): add(x,y,12.5,c,p)
    for x,y,g,z in((205,272,17,.8),(168,292,26,1.),(118,330,38,1.25),(196,340,30,1.1),(60,372,46,1.4),(146,384,40,1.35)): [add(x+d*g/2,y,10.5+2*z,srgb('ffbe62'),.95*z) for d in(-1,1)]
    for x,y,g,z in((258,270,16,.8),(291,290,24,1.),(330,322,34,1.2),(272,334,28,1.1),(396,362,44,1.4),(318,376,38,1.3)): [add(x+d*g/2,y,10.5+2*z,RED,1.15*z) for d in(-1,1)]
    return L
def street(L):
    """the unlit part: night sky, darker blocks, wet road carrying smeared reflections"""
    y,x=np.mgrid[0:W,0:W].astype(f32)/S; B=(srgb('1a2c4c')*.34)*(1-.45*smooth(0,260,y))[...,None]+srgb('8a4a20')*.06*np.exp(-((y-255)/46)**2)[...,None]
    for x0,x1,top in((4,62,60),(72,128,26),(138,186,120),(282,326,96),(338,396,40),(406,462,84)): B*=(1-.55*smooth(x0-7,x0+7,x)*smooth(x1+7,x1-7,x)*smooth(top-16,top,y)*smooth(275,255,y))[...,None]
    for px,py,R,c,p,_ in L:
        if p>.6: B+=(np.exp(-((x-px)/(R*.75))**2)*smooth(262,300,y)*np.exp(-np.clip(y-max(py,262),0,None)/75)*(y>py-8)*p*.035)[...,None]*c
    return B

# ---------- water -------------
ETA=1/1.333; LAMP=np.array([-.36,-.50,.79]); LAMP=LAMP/np.linalg.norm(LAMP)
class Glass:
    """Everything stuck to the pane, composited in linear light."""
    def __init__(g,E,x0=0,y0=0,x1=N,y1=N):
        g.E=[E,gauss(E,3),gauss(E,8),gauss(E,20),gauss(E,46)]; g.box=(x0,y0,x1,y1); h,w=(y1-y0)*S,(x1-x0)*S; g.a=np.zeros((h,w),f32); g.c=np.zeros((h,w,3),f32); g.shade=np.ones((h,w),f32)
    def look(g,sx,sy,mip): n=1024; return bil(g.E[mip],(sx+1)*n/2,(sy+1)*n/2)
    def drop(g,px,py,r,sag=0.,asp=1.,rough=.11,angle=60,seed=0,gain=1.,spec=1.,flat=1.9,tint=None):
        rg=np.random.default_rng(seed); m=r*1.7*max(1,asp)+1; bx,by,ex,ey=g.box
        x0,x1=[int(np.clip((v-bx)*S,0,g.a.shape[1])) for v in(px-m,px+m)]; y0,y1=[int(np.clip((v-by)*S,0,g.a.shape[0])) for v in(py-m,py+m+r*sag)]
        if x1-x0<2 or y1-y0<2: return
        k=3 if r<5 else 2; hh,ww=(y1-y0)*k,(x1-x0)*k
        y,x=np.mgrid[0:hh,0:ww].astype(f32); x=(x+.5)/k/S+x0/S+bx-px; y=((y+.5)/k/S+y0/S+by-py)/asp
        t=np.arctan2(y,x); R=r*(1+sum(rough*rg.normal()/(i**.8)*np.cos(i*t+rg.uniform(0,6.28)) for i in(2,3,4,5)))
        # gravity: narrow shoulder, heavy belly
        R=R*(1-sag*.22*np.clip(-np.sin(t),0,1)**1.5+sag*.10*np.clip(np.sin(t),0,1)); q=np.hypot(x,y)/R
        if r>3.5 and rg.random()<.6:
            th=rg.uniform(-2.6,-.5); f=rg.uniform(.5,.72); q2=np.hypot(x-r*.62*np.cos(th),y-r*.62*np.sin(th))/(r*f); kk=9.; q=-np.log(np.exp(-kk*q)+np.exp(-kk*q2))/kk
        q=np.clip(q,0,None)
        a=smooth(1+.5/(r*S*k)*2,1-.5/(r*S*k)*2,q); gy,gx=np.gradient(q); gl=np.hypot(gx,gy)+1e-9
        sn=np.clip(q,0,1)**flat*np.sin(np.radians(angle)); nx,ny=gx/gl*sn,gy/gl*sn; ny=ny+.10*sag*(1-q); nz=np.sqrt(np.clip(1-nx*nx-ny*ny,.0004,1))
        ct=np.sqrt(1-ETA**2*(1-nz*nz)); kf=(ETA*nz-ct)/ETA; mip=3 if r>6.5 else 4
        T=np.array([.10,.12,.15],f32) if tint is None else tint; e=g.look(kf*nx,kf*ny,mip)*gain; tl=lum(T); e=e*.45+lum(e)[...,None]*(T/(tl+.02))*.55
        # a soft upside-down view: night sky and rim shade above, the lit street and pale mist gathered below
        vv=y/(R+1e-6); ramp=smooth(-.75,1.0,vv+.10*np.sin(x/r*2.2+seed)); col=T*(.04+1.10*ramp)[...,None]+e*(.24+.45*ramp)[...,None]
        fr=.02+.5*(1-nz)**5; col=col*(1-fr)[...,None]*(1-np.clip(.50-.42*vv,.12,.90)*smooth(.55,1.0,q))[...,None]
        hx,hy=LAMP[0]/np.sqrt(2+2*LAMP[2])*1.2,LAMP[1]/np.sqrt(2+2*LAMP[2])*1.2; w=.10 if r>4 else .16
        hl=smooth(1.5,.45,np.hypot((nx-hx)/w,(ny-hy)/(w*1.1))); col=col+(hl*(1.0 if r>4 else .55)*spec)[...,None]*srgb('eef2f6')
        if k>1: a,col=down(a,k),down(col,k)
        s=(slice(y0,y1),slice(x0,x1)); g.c[s]=g.c[s]*(1-a[...,None])+col*a[...,None]; g.a[s]=g.a[s]*(1-a)+a
def drophalo(shape,drops,box,grow=1.0,add=.15):
    """glass right beside a big drop is dry and clear: it drank the mist"""
    d=np.full(shape,9.,f32); bx,by=box[0],box[1]
    for D in drops:
        px,py,r=D[:3]; R=r*grow+add; m=R+4; x0,x1=[int(np.clip((v-bx)*S,0,shape[1])) for v in(px-m,px+m)]; y0,y1=[int(np.clip((v-by)*S,0,shape[0])) for v in(py-m,py+m)]
        if x1<=x0 or y1<=y0: continue
        y,x=np.mgrid[y0:y1,x0:x1].astype(f32)/S; q=np.hypot(x+bx-px,y+by-py)-R; d[y0:y1,x0:x1]=np.minimum(d[y0:y1,x0:x1],q)
    return d
class Fog:
    """Breath figure: tens of thousands of touching micro lenses. mod = light each pixel passes on, ids = which droplet owns it."""
    def __init__(o,rng):
        o.mod=np.full((W,W),.80,f32); o.ids=np.zeros((W,W),np.int32); P=[(0,0,0)]
        def layer(sp,lo,hi,keep):
            for j in range(int(N/sp)+2):
                for i in range(int(N/sp)+2):
                    if rng.random()<keep: P.append(((i+rng.uniform(-.42,.42)+.5*(j%2))*sp,(j+rng.uniform(-.42,.42))*sp*.9,sp*rng.uniform(lo,hi)))
        layer(1.3,.30,.52,.97); layer(2.2,.26,.50,.8); layer(4.6,.18,.30,.62); layer(8.5,.15,.23,.5); layer(17,.10,.16,.5)
        o.P=np.array(P,f32)
        for n,(px,py,r) in enumerate(P):
            if not n: continue
            x0,x1=max(0,int((px-r)*S)),min(W,int((px+r)*S)+2); y0,y1=max(0,int((py-r)*S)),min(W,int((py+r)*S)+2)
            if x1<=x0 or y1<=y0: continue
            y,x=np.mgrid[y0:y1,x0:x1].astype(f32); u,v=((x+.5)/S-px)/r,((y+.5)/S-py)/r; q=u*u+v*v; m=q<1
            # a lens of the street: bright band through the middle, dark above and at the rim, one pin highlight
            b=1.16-.40*q**2-.12*v+(1.1*np.exp(-((u+.35)**2+(v+.42)**2)/.05)+.55*np.exp(-((v-.35)/.3)**2-u*u)-.62*smooth(.45,1,q)-.25 if r>.78 else 0)
            s=(slice(y0,y1),slice(x0,x1)); o.mod[s][m]=b[m]*(.86+.28*((n*7919)%97)/97); o.ids[s][m]=n
def tone(c,ex=1.):
    c=c*ex; l=lum(c)[...,None]; c=c+(l-c)*.05; c=c+np.clip(l-.8,0,None)*.10; c=1-np.exp(-c*1.25)
    c=np.clip(c,0,1)**(1/2.2); return c+ (c*c*(3-2*c)-c)*.38
