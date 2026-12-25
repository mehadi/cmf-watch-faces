# Blender -b --factory-startup --python post.py -- renders assets ss : scales the renders down, adds shadows, writes assets/
import bpy,sys,os,math
import numpy as np
A=sys.argv[sys.argv.index('--')+1:];R,O,SS=A[0],A[1],int(A[2]);os.makedirs(O+'/pr',exist_ok=True);os.makedirs(O+'/date',exist_ok=True);os.makedirs(O+'/steps',exist_ok=True)
D=16.;T=(0,-109)
def load(n):
  i=bpy.data.images.load(f'{R}/{n}.png');i.colorspace_settings.name='Non-Color';i.alpha_mode='CHANNEL_PACKED';w,h=i.size;p=np.empty(w*h*4,np.float32);i.pixels.foreach_get(p);return p.reshape(h,w,4)[::-1].copy()
def save(n,p):
  h,w=p.shape[:2];q=np.ones((h,w,4),np.float32);q[...,:p.shape[2]]=np.clip(p,0,1);i=bpy.data.images.new('o',w,h,alpha=True);i.alpha_mode='CHANNEL_PACKED';i.colorspace_settings.name='Non-Color';i.pixels.foreach_set(q[::-1].ravel());i.filepath_raw=f'{O}/{n}.png';i.file_format='PNG';i.save()
lin=lambda v:v**2.2
srg=lambda v:np.clip(v,0,None)**(1/2.2)
def down(p,k=SS,al=True):  # in linear light, premultiplied
  h,w=p.shape[0]//k*k,p.shape[1]//k*k;p=p[:h,:w];a=p[...,3:] if al else np.ones((h,w,1),np.float32);c=lin(p[...,:3])*a
  f=lambda v:v.reshape(h//k,k,w//k,k,-1).mean((1,3));a2=f(a);c2=f(c);return np.concatenate([srg(np.where(a2>1e-4,c2/np.maximum(a2,1e-4),0)),a2],2)
def blur(a,s):
  r=int(s*3)+1;k=np.exp(-np.arange(-r,r+1)**2/(2*s*s));k/=k.sum();f=lambda m:np.convolve(m,k,'same');return np.apply_along_axis(f,0,np.apply_along_axis(f,1,a))
def shadow(p,pad,s,o):a=blur(np.pad(p[...,3],pad),s)*o;return np.dstack([np.zeros(a.shape+(3,)),a])
def sharp(p,k=.35):  # a touch of output sharpening after the reduction
  l=p[...,:3];b=np.dstack([blur(l[...,i],.8) for i in range(3)]);q=p.copy();q[...,:3]=np.clip(l+(l-b)*k,0,1);return q
def clean(p):
  p=p.copy();p[...,3]=np.where(p[...,3]<.02,0,p[...,3]);p[p[...,3]==0]=0;return p
yy,xx=np.mgrid[0:466,0:466];rr=np.hypot(xx-232.5,yy-232.5)
bg=sharp(down(load('bg'),al=False))[...,:3]
edge=np.clip((233.5-rr)/9,0,1);bg*=(edge*edge*(3-2*edge))[...,None]   # the flange falls away into black
# a dark, quiet movement under bright hands: everything inside the chapter ring is held down, the barrel most
X,Y=xx-232.5,232.5-yy;st=lambda v,a,b:np.clip((v-a)/(b-a),0,1)**2*(3-2*np.clip((v-a)/(b-a),0,1))
g=np.clip(1.02-.30*st((X-Y)/1.414,-40,190),0,1)*(1-.05*(1-st(rr,181,187)));tb=1-st(np.hypot(X,Y-T[1]*.984),64,76);g=g+(1.0-g)*.55*tb
keep=(st(X,-168,-164)*(1-st(X,-68,-66))+st(X,107,109)*(1-st(X,145,147)))*(1-st(abs(Y),12,14));g=g+(1-g)*keep;hi=st(bg.max(2),.55,.9);bg*=(g+(1-g)*hi*.8)[...,None]
save('bg',bg)
for n,pad,s,o in(('hour',12,3.2,.85),('minute',14,3.8,.8)):
  p=clean(sharp(down(load(n)),.25));p[...,:3]=np.clip(p[...,:3],0,1)**.92;save(n,p);save(n+'_sh',shadow(p,pad,s,o))
save('cap',clean(down(load('cap'))));w=clean(sharp(down(load('wheel'))));save('wheel',w)
q=load('cage');q[...,:3]=lin(q[...,:3])*q[...,3:]   # soft enough that its thin lines don't crawl while it turns
q=np.dstack([blur(q[...,i],1.4) for i in range(4)]);q[...,:3]=srg(q[...,:3]/np.maximum(q[...,3:],1e-4));c=clean(down(q,4));save('cage',c);save('cage_sh',shadow(c,4,2.6,.6))
# still light over the turning cage: shade from the well's upper left lip, a soft glint fixed in space
n=c.shape[0];y,x=np.mgrid[0:n,0:n]-(n-1)/2;r=np.hypot(x,y);t=(x*-.62+y*-.79);m=np.clip((59.5-r)/2,0,1)
sh=np.clip((np.hypot(x-5,y-6.5)-50)/11,0,1)*.62*m;save('cage_shade',np.dstack([np.zeros((n,n,3)),sh]))
for i in range(21):
  p=clean(sharp(down(load(f'pr{i}'))));a=np.roll(np.roll(blur(p[...,3],1.4),2,1),3,0)*.6;q=p[...,3];o=q+a*(1-q);save(f'pr/{i}',np.dstack([p[...,:3]*np.where(o>1e-3,q/np.maximum(o,1e-3),0)[...,None],np.where(o<.02,0,o)]))
for d in range(31):save(f'date/{d}',sharp(down(load(f'date{d}'),al=False))[...,:3])
# step figures: filled engraving, a dark upper lip and a light lower one
for d in range(10):
  a=down(load(f'g{d}'),16,al=False)[...,0]**2.2;a=a[2:22,7:17];u=np.roll(a,1,0);l=np.clip(np.roll(a,1,0)-a,0,1);k=np.clip(np.roll(a,-1,0)-a,0,1)
  al=np.clip(a+.35*l+.6*k,0,1);c0=np.array([.93,.90,.84]);col=(a[...,None]*c0+(.35*l)[...,None]*.75)/np.maximum(al,1e-3)[...,None];save(f'steps/{d}',np.dstack([col,np.where(al<.03,0,al)]))
# always-on
e=down(load('aod'),al=False)[...,:3];e*=np.clip((e[...,1:2]-e[...,0:1]-.05)*10,0,1)*np.clip((226-rr)/4,0,1)[...,None]   # lume only
for(cx,cy),q,v in((T,62.,.21),((-70,74),52,.15)):e+=(np.clip(1.05-abs(np.hypot(X-cx*.984,Y-cy*.985)-q*.984),0,1)*v)[...,None]*np.array([.9,1,1.])
save('aod',np.where(e<.03,0,e))
for n in('hour','minute','cap'):
  g=down(load('aod_'+n));a=g[...,3];
  if n!='cap':
    b=np.clip(blur(a,.6)*1.0,0,1);inner=np.clip((blur(a,1.1)-.62)/.3,0,1);line=np.clip(a-inner,0,1)[...,None];lum=np.clip((g[...,1:2]-g[...,0:1]-.02)*12,0,1);g[...,:3]=np.maximum(g[...,:3]*lum,line*np.array([.40,.45,.45]))
  else:g[...,:3]=g[...,:3]*.6
  save('aod_'+n,clean(g))
