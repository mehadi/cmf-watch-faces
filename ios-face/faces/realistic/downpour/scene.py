# Downpour: the pane, the finger strokes and the camera. run.sh scene.py <outdir> [digits]
import sys,os,time; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from optics import *
CW,CH=140,184; CELLS=[(92,48),(232,48),(92,232),(232,232)]  # hour tens, ones, minute tens, ones
# one finger, lifted between strokes. centre lines in a 0..1 box
G={0:[[(.60,.02),(.28,.06),(.03,.34),(.03,.66),(.26,.97),(.62,.98),(.95,.70),(.97,.36),(.76,.07),(.50,.015)]],
1:[[(.20,.25),(.40,.13),(.58,.0),(.575,.35),(.56,.7),(.565,1.0)]],
2:[[(.06,.26),(.18,.07),(.48,.0),(.82,.09),(.90,.31),(.72,.54),(.38,.78),(.06,.985),(.09,1.0),(.45,.975),(.97,.985)]],
3:[[(.09,.14),(.32,.01),(.68,.02),(.89,.20),(.74,.41),(.42,.475),(.44,.48),(.78,.53),(.96,.74),(.76,.96),(.38,1.0),(.05,.86)]],
4:[[(.64,.0),(.42,.30),(.20,.54),(.02,.71),(.06,.725),(.5,.70),(1.0,.695)],[(.73,.40),(.725,.7),(.70,1.02)]],
5:[[(.90,.01),(.55,.02),(.20,.015),(.17,.04),(.14,.24),(.10,.46),(.13,.47),(.42,.375),(.78,.44),(.96,.68),(.80,.93),(.44,1.0),(.05,.89)]],
6:[[(.76,.0),(.42,.17),(.12,.47),(.03,.74),(.22,.97),(.58,1.0),(.92,.84),(.90,.58),(.60,.45),(.26,.52),(.08,.70)]],
7:[[(.04,.03),(.45,.03),(.90,.015),(.93,.035),(.75,.33),(.56,.66),(.42,1.01)]],
8:[[(.80,.13),(.52,.0),(.20,.10),(.16,.31),(.48,.47),(.86,.63),(.93,.84),(.58,1.0),(.17,.93),(.06,.73),(.32,.53),(.72,.35),(.85,.18),(.70,.05)]],
9:[[(.88,.20),(.60,.0),(.22,.06),(.06,.29),(.24,.51),(.58,.51),(.86,.30),(.91,.17),(.90,.45),(.82,.74),(.68,1.01)]]}
def spline(P,n=14):
    P=[np.array(p,float) for p in P]; P=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]; o=[]
    for i in range(1,len(P)-2):
        for t in np.arange(n)/n: a,b,c,d=P[i-1:i+3]; o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o+[P[-2]])
def strokes(d,slot,half=14.4):
    """list of (points px, half widths) in cell coordinates"""
    r=np.random.default_rng(100*slot+d); rot=np.radians(r.normal(0,1.3)); w,h=(85,122); out=[]
    for P in G[d]:
        q=spline(np.array(P)+r.normal(0,.010,(len(P),2)))-.5; q=q*[w,h]; q=np.c_[q[:,0]*np.cos(rot)-q[:,1]*np.sin(rot)-q[:,1]*.03,q[:,0]*np.sin(rot)+q[:,1]*np.cos(rot)]
        q=q+[CW/2+(-3 if d==1 else 0)+(2 if slot%2==0 else -2),22+h/2]
        L=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]; t=L/L[-1]
        hw=half*(1+.07*np.sin(t*7+r.uniform(0,6))+.05*np.sin(t*17+r.uniform(0,6)))*(.90+.10*smooth(0,.10,t))*(1-.10*smooth(.88,1,t)); out.append((q,hw,L))
    # whole glyph sits 9 px below the cell's top edge and at least 9 px from its sides, so no ink reaches a border
    top=min((q[:,1]-hw).min() for q,hw,_ in out); lf=min((q[:,0]-hw).min() for q,hw,_ in out); rt=max((q[:,0]+hw).max() for q,hw,_ in out)
    return [(q+[max(0,9-lf)-max(0,rt-(CW-9)),9-top],hw,L) for q,hw,L in out]
def field(sts,h,w,step=2):
    """signed distance to the wiped area, distance along, and side, at S/step resolution then upsampled"""
    y,x=np.mgrid[0:h:step,0:w:step].astype(f32)/S; D=np.full(x.shape,1e3,f32); A=np.zeros_like(D); U=np.zeros_like(D); off=0
    for q,hw,L in sts:
        for i in range(len(q)-1):
            a,b=q[i],q[i+1]; v=b-a; vv=v@v+1e-9; m=20; ya,yb=[int(np.clip(k*S/step,0,x.shape[0])) for k in(min(a[1],b[1])-m-12,max(a[1],b[1])+m+12)]; xa,xb=[int(np.clip(k*S/step,0,x.shape[1])) for k in(min(a[0],b[0])-m-12,max(a[0],b[0])+m+12)]
            if ya>=yb or xa>=xb: continue
            X,Y=x[ya:yb,xa:xb]-a[0],y[ya:yb,xa:xb]-a[1]; t=np.clip((X*v[0]+Y*v[1])/vv,0,1); d=np.hypot(X-t*v[0],Y-t*v[1])-(hw[i]*(1-t)+hw[i+1]*t); s=D[ya:yb,xa:xb]; m=d<s
            s[m]=d[m]; A[ya:yb,xa:xb][m]=(off+L[i]*(1-t)+L[i+1]*t)[m]; U[ya:yb,xa:xb][m]=((X*v[1]-Y*v[0])/np.sqrt(vv))[m]
        off+=400
    return [up(k,h,w) for k in(D,A,U)]

def thinning(r):
    y,x=np.mgrid[0:W,0:W].astype(f32)/S; d=np.hypot(x-233,y-233)/233; hold=np.exp(-((x-233)/92)**4-((y-28)/24)**4)+np.exp(-((x-228)/100)**4-((y-425)/20)**4)
    return smooth(.80,1.03,d+.050*noise(r,W,W,240)+.022*noise(r,W,W,70)-.13*hold)
class Pane:
    def __init__(o,seed=5):
        o.E=city(np.random.default_rng(seed)); L=lights(np.random.default_rng(11)); C=bokeh(L); B=street(L); o.C=gauss(C,1.2)*.92+wide(C,9)*.03+B
        g=wide(C,17); o.G=down(g,S); o.K=g/(lum(g)[...,None]+.05)   # colour of the light in each place, for lenses and always-on
        g=wide(C,34)*.6+wide(C,13)*.4; l=lum(g)[...,None]; hue=g/(l+.03); o.F=srgb('b9cadb')*(.32+.55*l)+hue*(.13+.95*l)   # mist: white scatter plus the colour of what is behind it
        o.T=down(o.F,S)*.62+o.G*.5; o.fog=Fog(np.random.default_rng(3)); r=np.random.default_rng(8)
        o.dens=np.clip(1+.16*noise(r,W,W,160)+.07*noise(r,W,W,40),.6,1.4)
        o.edge=noise(r,W,W,64)*.45+noise(r,W,W,150)*.5; o.rag=noise(r,W,W,12)*.6+noise(r,W,W,30)*.6; o.thin=thinning(r); o.film=[noise(r,W,W,s) for s in(5,12)]
        o.oldt=np.clip(.75+.35*noise(r,W,W,60),0,1); o.rain=[]   # x,y,r,sag,aspect,seed : lenses that never move
        for k,(n,lo,hi) in enumerate([(6,8,14),(12,4,7),(34,1.4,3.2)]):
            t=0
            if k==1:
                for q,hw,xs in o.runs(): o.rain.append((*q,*xs))
            while t<n:
                x,y=r.uniform(8,458,2)
                rr=r.uniform(lo,hi)
                if any(a-rr<x<b+rr and c-rr<y<d+rr for a,b,c,d in KEEP): continue
                m=rr*1.7+4   # a drop lies wholly in one digit cell or in none: strokes may wipe it away
                if (92-m<x<372+m and min(abs(y-v) for v in(48,232,416))<m) or (48-m<y<416+m and min(abs(x-v) for v in(92,232,372))<m): continue
                if np.hypot(x-233,y-233)>232 or (k==0 and abs(x-233)<128 and 60<y<400): continue
                if all(np.hypot(x-q[0],y-q[1])>rr+q[2]+2.5 for q in o.rain): o.rain.append((x,y,rr,.75 if rr>7 else .4 if rr>4 else .1,1+.010*rr*r.uniform(.2,1.6),int(r.integers(1e6)))); t+=1
    def runs(o):
        """old rain tracks: a head drop, and the cleared path above it with beads left behind"""
        r=np.random.default_rng(77); o.tracks=[]; out=[]
        for x,y0,y1,rr in((64,70,296,7.),(38,150,222,4.),(403,84,340,5.)):
            n=int((y1-y0)/7)+3; t=np.linspace(0,1,n); wx=np.cumsum(r.normal(0,.55 if x!=234 else .3,n)); q=np.c_[x+wx,y0+t*(y1-y0)]; hw=(rr*.22+.5)*(1+.35*np.sin(t*9+x)+.2*r.normal(size=n))*(.25+.75*t**.6); o.tracks.append((q,hw))
            if x not in(403,64): out.append(((q[-1][0],q[-1][1],rr),0,(.9,1.22,int(x))))
            for i in range(1,n-2):
                if r.random()<.62: out.append(((q[i][0]+r.normal(0,rr*.12),q[i][1]+r.uniform(-3,3),float(np.clip(rr*r.uniform(.10,.36),.6,3))),0,(.2,1.05,int(r.integers(1e6)))))
        return out
    def render(o,sts=(),drops=(),trails=(),box=(0,0,N,N),seed=0,rain=None,keep=lambda q:True):
        """linear picture of the pane inside box. sts in screen px"""
        x0,y0,x1,y1=box; h,w=(y1-y0)*S,(x1-x0)*S; sl=(slice(y0*S,y1*S),slice(x0*S,x1*S)); r=np.random.default_rng(seed)
        loc=[(q-[x0,y0],hw,L) for q,hw,L in sts]; far=np.full((h,w),99.,f32); D,A,U=field(loc,h,w) if loc else (far,far*0,far*0)
        T=far; trails=list(trails)+o.tracks
        if trails: T,_,_=field([(q-[x0,y0],hw,np.arange(len(q))*1.) for q,hw in trails],h,w)
        e=o.edge[sl]; low=np.clip(np.gradient(gauss(D,4),axis=0)*S,0,1)**2*(D<40); Dn=np.where(D<50,D+e*.7+o.rag[sl]*low*.8,D); Tn=T+e*.35; clear=np.minimum(Dn,Tn)
        rain=o.rain if rain is None else rain; at=lambda M,px,py: M[int(np.clip((py-y0)*S,0,h-1)),int(np.clip((px-x0)*S,0,w-1))]
        live=[q for q in rain if x0-20<q[0]<x1+20 and y0-20<q[1]<y1+20 and at(Dn,q[0],q[1])>q[2]+1.2 and keep(q)]+list(drops)
        # beads: water the finger pushed aside, heavier low down and where the stroke ends
        beads=[]; edgepts=np.argwhere((np.abs(D-1.1)<.12)) if loc else []
        if len(edgepts):
            for j in r.permutation(len(edgepts))[:2200]:
                py,px=edgepts[j]; px,py=px/S+x0,py/S+y0; low=float(np.clip((at(D,px,py+3)-at(D,px,py-3))/6,0,1)); lump=float(at(e,px+7,py-5))
                if r.random()>.04+.85*low**2.5*(lump>-.2)+.10*(lump>1.0): continue
                rr=float(np.clip(.4+r.gamma(.9,.55)*(1+1.5*low),.4,3.9)); q=(px+r.normal(0,.7),py+r.normal(0,.5)+rr*.2,rr,.5 if rr>2 else .1,r.uniform(.85,1.2),int(r.integers(1e6)))
                if all(np.hypot(q[0]-b[0],q[1]-b[1])>max(q[2],b[2])*1.05 for b in beads): beads.append(q)
            ins=np.argwhere(D<-3)
            for j in r.permutation(len(ins))[:16]: # strays the finger left behind
                py,px=ins[j]; beads.append((px/S+x0,py/S+y0,.45+r.gamma(1.3,.33),0,1,int(r.integers(1e6))))
        halo=drophalo((h,w),[(q[0],q[1],q[2]*.97) for q in live],box)
        clear=np.minimum(clear,halo+e*.15)
        # which mist droplets survive: judged whole, by their centre
        P=o.fog.P; ids=o.fog.ids[sl]; cx=np.clip((P[:,0]-x0)*S,0,w-1).astype(int); cy=np.clip((P[:,1]-y0)*S,0,h-1).astype(int); kp=clear[cy,cx]>P[:,2]*.8; kp[0]=False
        whole=kp[ids]|(ids==0); m=np.maximum(smooth(-.45,.45,clear),np.where(ids>0,kp[ids],False)); m=m.astype(f32)
        m=np.maximum(m,np.where((D>1.5)&(T<8),.42*o.oldt[sl],0))   # old tracks have begun to mist over again
        th=o.thin[sl]; m=m*(1-np.clip(th*1.25-.25*(o.fog.mod[sl]-.6),0,1)*.96)   # toward the rim the breath thins out, unevenly, and the night shows
        # clear glass: defocused city through a wavy film of water the finger dragged along
        Y,X=np.mgrid[y0*S:y1*S,x0*S:x1*S].astype(f32); inside=smooth(.5,-1.5,clear)
        k=np.random.default_rng(seed+1); prof=sum(k.normal()*np.sin(U*fq+k.uniform(0,6.28)+A*k.normal(0,.012))*a for fq,a in((.25,1.2),(.5,.8),(.9,.45),(1.7,.16),(2.9,.07)))/2
        thick=prof*(.55+.45*np.sin(A*.05+k.uniform(0,6)))+.25*o.film[1][sl]; gy,gx=np.gradient(gauss(thick.astype(f32),5))
        cl=bil(o.C,X+gx*S*28*inside,Y+gy*S*28*inside); lap=np.gradient(gx,axis=1)+np.gradient(gy,axis=0)
        cl=cl*np.clip(1-lap*15*inside,.74,1.4)[...,None]*1.12
        rim=np.exp(-((clear+1.0)/.9)**2)*(D<40); sm=np.clip(prof*.5+.3*o.film[1][sl]+.25*np.sin(A*.03)-.25,0,1)*inside*(D<40); cl=cl*(1-.2*sm[...,None])+o.F[sl]*(sm*.085)[...,None]   # smear: a breath of mist left in the streaks
        gyD=np.gradient(gauss(clear,3),axis=0)*S; cl=cl*(1-.45*rim)[...,None]+(np.exp(-((clear+.55)/.38)**2)*(D<40)*np.clip(gyD,0,1)**2)[...,None]*o.F[sl]*.75          # meniscus: the water edge bends light away
        fogc=o.F[sl]*(o.fog.mod[sl]*o.dens[sl])[...,None]*FOG+srgb('9fb4c8')*AIR*(o.fog.mod[sl]*.5+.5)[...,None]
        fogc=fogc*(1+.45*np.exp(-np.clip(Dn-.3,0,None)/1.5))[...,None]    # mist is thickest beside the stroke
        c=cl*(1-m[...,None])+fogc*m[...,None]
        g=Glass(o.E,*box)
        for q in live+beads: g.drop(q[0],q[1],q[2],q[3],q[4],seed=q[5],gain=1.25,tint=o.T[int(np.clip(q[1],0,465)),int(np.clip(q[0],0,465))])
        # soft contact shadow below each lens
        sh=gauss(g.a,2.2*S/2); sh=np.roll(sh,int(.9*S),0); c=c*(1-.35*sh*(1-g.a))[...,None]
        return c*(1-g.a[...,None])+g.c
KEEP=[(146,320,8,48),(138,326,404,440),(392,414,84,372),(54,74,284,404)]   # date, health line, the two running drops
FOG,AIR=.98,.010
def develop(c,x0=0,y0=0):
    """lens and film: halation, vignette, grain, curve. c linear at S"""
    a=down(c,2); hi=np.clip(a-.75,0,3); a=a+wide(hi,5*S/2,4)*.10+wide(a,16*S/2,8)*.025; h,w=a.shape[:2]; y,x=np.mgrid[0:h,0:w].astype(f32); s=S/2
    d=np.hypot(x/s+x0-233,y/s+y0-233)/233; a=a*(1-.55*smooth(.86,1.03,d))[...,None]*(1-.18*d*d)[...,None]
    a=down(a,int(s)); r=np.random.default_rng(1).standard_normal((N,N)).astype(f32)[y0:y0+a.shape[0],x0:x0+a.shape[1]]; o=tone(a,1.25); return np.clip(o+(r*.010*(1-.5*lum(o)))[...,None],0,1)
def written(p,ds):
    st,tr,dr=[],[],[]
    for s,d in enumerate(ds):
        if d is None: continue
        a,b,c=ink(d,s); st+=a; tr+=b; dr+=c
    return st,tr,dr
def ink(d,slot):
    """finger strokes plus the water that ran out of them, on screen"""
    ox,oy=CELLS[slot]; st=[(q+[ox,oy],hw,L) for q,hw,L in strokes(d,slot)]; r=np.random.default_rng(900+slot*10+d); tr,dr=[],[]
    # lowest points of the outline, at most two, apart
    c=sorted([(q[i][1]+hw[i],q[i][0]) for q,hw,_ in st for i in range(len(q))],reverse=True); pick=[]
    for y,x in c:
        if y<c[0][0]-9: break
        if all(abs(x-p[1])>20 for p in pick): pick.append((y,x+r.uniform(-2,2)))
        if len(pick)>1: break
    end=oy+CH-9
    for n,(y,x) in enumerate(pick):
        L=(end-y)*(r.uniform(.72,1.) if n==0 else r.uniform(.25,.6)); t=np.linspace(0,1,16); q=np.c_[x+np.cumsum(r.normal(0,.28,16)),y-5+t*(L+3)]; w=1.5+.5*(1-t)**3*4+r.uniform(0,.4)
        rr=r.uniform(3.1,4.0) if n==0 else r.uniform(2.3,3.1); tr.append((q,w)); dr.append((q[-1][0],q[-1][1]-rr*.4,rr,.8,1.22,int(r.integers(1e6))))
        for _ in range(4): i=r.integers(4,14); dr.append((q[i][0]+r.normal(0,.5),q[i][1],r.uniform(.6,1.1),0,1,int(r.integers(1e6))))
    return st,tr,dr
if __name__=='__main__':
    out,ds=sys.argv[1],[int(c) for c in(sys.argv[2] if len(sys.argv)>2 else '1009')]; t=time.time(); p=Pane(); print('pane',time.time()-t)
    st,tr,dr=written(p,ds); im=p.render(st,dr,tr); print('render',time.time()-t); im=develop(im); y,x=np.mgrid[0:N,0:N]; im[np.hypot(x-232.5,y-232.5)>233]=0; png(out,im); print('done',time.time()-t)
    big=im[60:260,90:290].repeat(4,0).repeat(4,1); png(out.replace('.png','_z.png'),big); png(out.replace('.png','_y.png'),im[190:350,20:260].repeat(4,0).repeat(4,1)); png(out.replace('.png','_s.png'),down(im.astype(f32),2))
