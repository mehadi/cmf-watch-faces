# Downpour: every picture the watch needs. run.sh assets.py [part ...]   parts: bg h0 h1 m0 m1 run drip aod text
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from scene import *
import multiprocessing as mp
A=os.path.dirname(os.path.abspath(__file__))+'/assets/'
P=None
def pane():
    global P
    if P is None:   # the same pane for every picture: worked out once, kept in the temp folder until the code changes
        import pickle,hashlib,tempfile; src=b''.join(open(os.path.join(A,'..',f),'rb').read() for f in('optics.py','scene.py')); f=os.path.join(tempfile.gettempdir(),'downpour-'+hashlib.md5(src).hexdigest()+'.pkl')
        if os.path.exists(f): P=pickle.load(open(f,'rb'))
        else: P=Pane(); pickle.dump(P,open(f+'.part','wb'),4); os.rename(f+'.part',f)
    return P
PLAIN={}   # undisturbed glass per crop, worked out once
def q8(a): return np.clip(a,0,1)
FIX=[(404,356,9.5,.8,1.16,501)]   # the drop that swallows the running one
def still(p,box,**k):
    st,tr,dr=k.pop('st',[]),k.pop('tr',[]),list(k.pop('dr',[])); return develop(p.render(st,dr+([] if k.get('nofix') else FIX),tr,box=box,**{a:b for a,b in k.items() if a!='nofix'}),box[0],box[1])
def ink_ok(st,tr,dr,x,y,w,h,d):
    """distance from ink (strokes, run-offs, drops) and from any visible change to each cell side; the outer 5 px are blended away"""
    P=np.concatenate([np.c_[q,hw+1.8] for q,hw,_ in st]+[np.c_[q,np.broadcast_to(hw,len(q))] for q,hw in tr]+[np.array([[a[0],a[1],a[2]*a[4]*1.1] for a in dr]).reshape(-1,3)])
    g=[(P[:,0]-P[:,2]).min()-x,(P[:,1]-P[:,2]).min()-y,x+w-(P[:,0]+P[:,2]).max(),y+h-(P[:,1]+P[:,2]).max()]
    v=np.argwhere(np.abs(d).max(-1)>.12); m=[v[:,1].min(),v[:,0].min(),w-1-v[:,1].max(),h-1-v[:,0].max()]
    print('MARGIN l t r b geometry',*[f'{a:.1f}' for a in g],'pixels',*m,'BAD' if min(g)<5 or min(m)<5 else 'ok',flush=True)
def patch(p,x,y,w,h,bgim,feather=5,pad=24,**k):
    """crop that equals the still picture along its border"""
    box=(max(0,x-pad),max(0,y-pad),min(N,x+w+pad),min(N,y+h+pad)); a=still(p,box,**k)
    if box not in PLAIN: PLAIN[box]=still(p,box)
    d=(a-PLAIN[box])[y-box[1]:y-box[1]+h,x-box[0]:x-box[0]+w]
    if 'st' in k: ink_ok(k['st'],k['tr'],k['dr'],x,y,w,h,d)
    j,i=np.mgrid[0:h,0:w]; e=np.minimum(np.minimum(i,w-1-i),np.minimum(j,h-1-j)); return q8(bgim[y:y+h,x:x+w]+d*smooth(0,feather,e)[...,None])
def bg():
    p=pane(); im=q8(still(p,(0,0,N,N))); np.save(A+'../.bg.npy',im); y,x=np.mgrid[0:N,0:N]; im=im.copy(); im[np.hypot(x-232.5,y-232.5)>234]=0; png(A+'bg.png',im)
BG=lambda: np.load(A+'../.bg.npy')
def digit(a):
    s,d=a; p=pane(); x,y=CELLS[s]; st,tr,dr=ink(d,s); png(A+f'd{s}/{d}.png',patch(p,x,y,CW,CH,BG(),st=st,tr=tr,dr=dr,seed=s*10+d))
def track(p,k): return p.tracks[k]
def run(f):
    """a drop that sticks and slips down the right side, one pose a second, until the fat one below drinks it"""
    p=pane(); Y=[112,115,143,149,151,198,241,246,296,338][f]; q,hw=p.tracks[2]; r=np.random.default_rng(60); X=lambda y: float(np.interp(y,q[:,1],q[:,0])); rr=[5.2,5.6,6.1,6.3,6.5,6.6,6.8,7.0,7.0,6.6][f]
    ys=np.arange(84,Y,6.); tr=[(np.c_[[X(v) for v in ys],ys],np.full(len(ys),2.6)+.5*np.sin(ys*.21))]; fast=f in(2,5,6,8,9)
    dr=[(X(Y),Y,rr,.95,1.42 if fast else 1.22,700)]+[(X(v)+r.normal(0,.7),v,float(r.uniform(.8,2.1)),0,1.05,int(v)) for v in np.arange(90,340,9.)+r.uniform(-3,3,28) if v<Y-rr*2]
    big=(404,356+(1.2 if f==9 else 0),9.5+(.9 if f in(9,0) else 0),.8+(.2 if f==9 else 0),1.16,501)
    png(A+f'run/{f}.png',patch(p,380,72,48,304,BG(),tr=tr,dr=dr+[big],nofix=True,seed=5))
def drip(f):
    """lower left: a bead hangs, swells and lets go"""
    p=pane(); Y=[297,297.5,298,299,300,301.5,303,327,366,392][f]; rr=[4.6,5.1,5.6,6.1,6.6,7.1,7.6,7.2,6.8,6.2][f]; r=np.random.default_rng(61); q=p.tracks[0][0]; x=float(q[-1][0]); X=lambda y: x+1.3*np.sin((y-297)*.05)
    ys=np.arange(290,max(Y,291),5.); tr=[(np.c_[[X(v) for v in ys],ys],np.full(len(ys),2.4))] if f>6 else []
    dr=[(X(Y),Y,rr,.9,1.42 if f>6 else 1.12+.03*f,710)]+[(X(v),float(v),float(r.uniform(.8,1.8)),0,1,int(v)) for v in range(300,390,9) if f>6 and v<Y-14]+([(X(294),294,2.6,.2,1,3)] if f>6 else [])
    png(A+f'drip/{f}.png',patch(p,44,276,44,132,BG(),tr=tr,dr=dr,seed=6))
AW,AH=112,148
def aod(a):
    p=pane()
    if a=='bg':
        im=np.zeros((N,N,3),f32); g=Glass(p.E)
        for q in [(404,356,9.5,.8,1.16,501),(66,300,7,.9,1.2,71),(403,150,5,.7,1.2,72),(233,447,4,.4,1.1,73),(48,190,3,.2,1,74),(60,240,2,0,1,75),(398,250,2.6,0,1,76),(233,226,3.2,.3,1.1,77),(330,424,2.2,0,1,78),(120,410,3,.2,1.1,79)]: g.drop(*q[:5],seed=q[5],gain=1.0,tint=p.T[int(q[1]),int(q[0])])
        return png(A+'aod_bg.png',np.clip(tone(down(g.c,S),.55)-.0,0,1))
    s,d=a; ox,oy=CELLS[s]; x0,y0=ox+14,oy+13; h,w=AH*S,AW*S
    st=[(q+[ox-x0,oy-y0],hw*.40,L) for q,hw,L in strokes(d,s)]; D,_,_=field(st,h,w); sl=(slice(y0*S,y0*S+h),slice(x0*S,x0*S+w)); D=D+p.edge[sl]*.5
    c=p.C[sl]*.55+p.K[sl]*.22; l=lum(c)[...,None]; c=c/(l+.012)*.26+srgb('ff9a3c')*.05; c=c*(.8+.5*np.clip(l,0,1))   # evened out so no part of a digit drops away
    body=smooth(.5,-.9,D)*(.62+.38*smooth(-5,-1,D)); im=c*body[...,None]+c*(np.exp(-np.clip(D,0,None)/2.6)*.16*(1-smooth(5,11,D)))[...,None]
    g=Glass(p.E,x0,y0,x0+AW,y0+AH); r=np.random.default_rng(s*10+d); pts=np.argwhere(np.abs(D-.8)<.1); n=0; low=pts[pts[:,0]>pts[:,0].max()-3*S] if len(pts) else pts
    for j in r.permutation(len(pts))[:26]: g.drop(pts[j][1]/S+x0,pts[j][0]/S+y0,.5+r.gamma(1,.45),seed=int(j),gain=1.,tint=p.T[y0+20,x0+20])
    if len(low): j=low[len(low)//2]; g.drop(j[1]/S+x0,j[0]/S+y0+1,3.2,.7,1.25,seed=4,gain=1.1,tint=p.T[y0+20,x0+20])
    im=im*(1-g.a[...,None])+g.c*.6; e=tone(down(im,S),.62); y,x=np.mgrid[0:AH,0:AW]; b=np.minimum(np.minimum(x,AW-1-x),np.minimum(y,AH-1-y)); e=np.clip(e-.02,0,1)*smooth(-.5,3,b)[...,None]
    png(A+f'a{s}/{d}.png',e)
# small writing: a fingernail in the mist. one stroke letters in a 0..1 box, width factor first
F={'A':(.86,[[(0,1),(.5,0),(1,1)],[(.2,.66),(.8,.66)]]),'B':(.74,[[(.05,1),(.05,0),(.6,.0),(.85,.22),(.6,.46),(.1,.47),(.7,.5),(1,.76),(.65,1),(.05,1)]]),'C':(.84,[[(1,.16),(.6,0),(.1,.24),(.02,.6),(.3,.95),(.7,1),(1,.84)]]),
'D':(.82,[[(.05,1),(.05,0),(.5,.02),(.95,.3),(.95,.7),(.5,.98),(.05,1)]]),'E':(.66,[[(1,0),(.03,0),(.03,1),(1,1)],[(.03,.48),(.85,.48)]]),'F':(.64,[[(1,0),(.03,0),(.03,1)],[(.03,.48),(.85,.48)]]),
'G':(.88,[[(.96,.16),(.6,0),(.1,.24),(.02,.6),(.3,.96),(.75,.98),(.98,.8),(.98,.56),(.6,.56)]]),'H':(.78,[[(.03,0),(.03,1)],[(.97,0),(.97,1)],[(.03,.49),(.97,.49)]]),'I':(.1,[[(.5,0),(.5,1)]]),'J':(.56,[[(.95,0),(.95,.72),(.7,.98),(.3,.98),(0,.78)]]),
'L':(.62,[[(.03,0),(.03,1),(1,1)]]),'M':(.98,[[(.02,1),(.08,0),(.5,.72),(.92,0),(.98,1)]]),'N':(.8,[[(.03,1),(.03,0),(.97,1),(.97,0)]]),'O':(.92,[[(.5,0),(.08,.25),(.08,.75),(.5,1),(.92,.75),(.92,.25),(.5,0)]]),'P':(.72,[[(.05,1),(.05,0),(.65,0),(.98,.27),(.65,.55),(.05,.56)]]),
'R':(.76,[[(.05,1),(.05,0),(.65,0),(.96,.26),(.65,.52),(.05,.53)],[(.5,.53),(1,1)]]),'S':(.72,[[(.95,.14),(.55,0),(.1,.14),(.12,.38),(.55,.5),(.95,.68),(.85,.92),(.45,1),(.02,.85)]]),'T':(.76,[[(0,0),(1,0)],[(.5,0),(.5,1)]]),
'U':(.78,[[(.03,0),(.03,.65),(.25,.97),(.75,.97),(.97,.65),(.97,0)]]),'V':(.84,[[(0,0),(.5,1),(1,0)]]),'W':(1.15,[[(0,0),(.25,1),(.5,.25),(.75,1),(1,0)]]),'Y':(.8,[[(0,0),(.5,.5),(1,0)],[(.5,.5),(.5,1)]])}
STRAIGHT=set('AEFHILMNTVWY')
def glyph(ch):
    if ch in F: w,ps=F[ch]; return w,ps,ch in STRAIGHT
    if ch=='heart': return 1.05,[[(.5,.28),(.32,.03),(.05,.12),(.05,.42),(.5,.98),(.95,.42),(.95,.12),(.68,.03),(.5,.28)]],False
    if ch=='foot': return .95,[[(.28,.02),(.10,.16),(.13,.40),(.26,.55),(.38,.40),(.42,.16),(.28,.02)],[(.24,.74),(.27,.80)],[(.72,.20),(.56,.34),(.60,.58),(.72,.73),(.86,.58),(.90,.34),(.72,.20)],[(.72,.92),(.74,.97)]],False
    return (.30 if ch=='1' else .70),([[(.0,.2),(.9,.0),(.9,1)]] if ch=='1' else G[int(ch)]),ch=='1'
def word(path,chs,w,h,H,hw=1.45,dim=1.,x=None,gap=.30):
    k=8; X,Y=np.mgrid[0:h*k,0:w*k][::-1].astype(f32)/k; ws=[glyph(c)[0]*H for c in chs]; tot=sum(ws)+gap*H*(len(chs)-1); cx=(w-tot)/2 if x is None else x; r=np.random.default_rng(sum(map(ord,''.join(chs)))); D=np.full(X.shape,99.,f32); y0=(h-H)/2
    for c,wd in zip(chs,ws):
        _,ps,st=glyph(c)
        for p in ps:
            q=np.array(p) if st else spline(p,8); q=q*[wd,H]+[cx,y0]+(r.normal(0,.12,(len(q),2)) if st else r.normal(0,.10,2)); t=r.uniform(.92,1.1)
            for a,b in zip(q[:-1],q[1:]): v=b-a; u=np.clip(((X-a[0])*v[0]+(Y-a[1])*v[1])/(v@v+1e-9),0,1); D=np.minimum(D,np.hypot(X-a[0]-u*v[0],Y-a[1]-u*v[1])-hw*t)
        cx+=wd+gap*H
    D=D+noise(r,h*k,w*k,10)*.07+noise(r,h*k,w*k,26)*.20; core=smooth(.42,-.42,D); n=noise(r,h*k,w*k,60); wet=np.clip(.90+.10*noise(r,h*k,w*k,30),.68,1)
    low=np.clip(np.roll(core,int(1.0*k),0)-core,0,1)*(.62+.25*np.clip(n,-1,1)); hal=np.exp(-np.clip(D,0,None)/.9)*.16*smooth(3.0,1.5,D); a=np.maximum(core*wet,np.maximum(hal,low))
    col=np.stack([np.full(X.shape,v,f32) for v in(1.,.90-.05*0,.76)],-1)*(1+.05*n)[...,None]*(1-.10*smooth(.3,1,(Y-y0)/H))[...,None]; col=col*dim; dark=np.array([.05,.045,.06],f32)
    ink=np.array([.060,.070,.11],f32)+(np.array([.62,.36,.10],f32)*(smooth(1.05,1.6,n)*(len(chs)>1)*.6)[...,None]); rim=np.array([.80,.86,.92],f32)*.9   # wiped through to the night, a wet edge around it
    rgb=ink*core[...,None]+rim*(1-core)[...,None] if dim==1. else col*core[...,None]+dark*(1-core)[...,None]; pm=down(rgb*a[...,None],k); al=down(a,k); png(path,np.concatenate([pm/np.maximum(al,1e-4)[...,None],al[...,None]],-1))
WD=['SUN','MON','TUE','WED','THU','FRI','SAT']; MO=['DEC','JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV']
def text():
    for pre,dim in(('',1.),('a',.62)):
        for i,s in enumerate(WD): word(A+f'{pre}wd/{i}.png',list(s),56,22,15,dim=dim)
        for i in range(31): word(A+f'{pre}day/{i}.png',list(str(i or 31)),32,22,15,dim=dim)
        for i,s in enumerate(MO): word(A+f'{pre}mo/{i}.png',list(s),56,22,15,dim=dim)
    for i in range(10): word(A+f'num/{i}.png',[str(i)],13,22,15)
    word(A+'heart.png',['heart'],20,22,13); word(A+'foot.png',['foot'],20,22,16,hw=1.05)
def job(j): f,*a=j; globals()[f](*a); return j
if __name__=='__main__':
    want=sys.argv[1:] or ['bg','d','run','drip','aod','text']; J=[]
    if 'bg' in want: bg()
    if 'text' in want: text()
    ns=[(s,d) for s,n in enumerate((3,10,6,10)) for d in range(n)]
    if 'd' in want: J+=[('digit',a) for a in ns]
    if 'run' in want: J+=[('run',f) for f in range(10)]
    if 'drip' in want: J+=[('drip',f) for f in range(10)]
    if 'aod' in want: J+=[('aod','bg')]+[('aod',a) for a in ns]
    if J:
        pane()   # once, before the workers look for it
        with mp.get_context('spawn').Pool(3) as pool:
            for j in pool.imap_unordered(job,J): print(*j,flush=True)
