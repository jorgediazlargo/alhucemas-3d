"""Lo que el tiempo le hace a una pared encalada: manchas, churretes, desconchones y revoco a mano.
python3 gen/pisos/muro.py <carpeta de texturas CC0> -> web/pub/t/muro.webp (r: tono de las manos de cal, g: churretes, b: por dónde se cae antes) y muro_n.webp (rg: relieve, b: grano)
Un cuadro son 6 m y se repite sin costura."""
import sys,numpy as np
from PIL import Image,ImageFilter
S=1024;R=sys.argv[1];rg=np.random.default_rng(65)
def ruido(fx,fy=None,oct=5,p=.55):
    fy=fy or fx;a=np.zeros((S,S));k=1.
    for o in range(oct):
        gx,gy=int(fx*2**o),int(fy*2**o)
        if max(gx,gy)>S:break
        g=rg.random((gy,gx));y=np.arange(S)/S*gy;x=np.arange(S)/S*gx;y0=y.astype(int);x0=x.astype(int);fY=(y-y0)[:,None];fX=(x-x0)[None];fY=fY*fY*(3-2*fY);fX=fX*fX*(3-2*fX)
        G=lambda j,i:g[np.ix_((y0+j)%gy,(x0+i)%gx)];a+=k*((G(0,0)*(1-fX)+G(0,1)*fX)*(1-fY)+(G(1,0)*(1-fX)+G(1,1)*fX)*fY);k*=p
    a=(a-a.mean())/a.std();return a
def blur(a,s):
    lo,hi=a.min(),a.max();q=np.tile((a-lo)/(hi-lo+1e-9)*255,(3,3)).astype('uint8');q=np.asarray(Image.fromarray(q).filter(ImageFilter.GaussianBlur(s))).astype(float)[S:2*S,S:2*S];return q/255*(hi-lo)+lo
def lee(n,f,s=S):
    im=Image.open(f'{R}/{n}/{f}.jpg').convert('RGB').resize((s,s),Image.LANCZOS);return np.asarray(im).astype(float)/255
def plano(a):  # sin manchas grandes
    return a/(blur(a,S/7)+1e-3)
# manos de cal: brochazos anchos, unos encima de otros, con canto
liso=plano(lee('encalado-liso-a','color').mean(-1));des=lee('encalado-desconchado-a','color');gris=plano(des.mean(-1))
mano=np.zeros((S,S))
for f,k in((3,.5),(5,.4),(9,.3)):n=ruido(f,f*.8 if f>3 else 2,5,.6);mano+=k*np.tanh((n-.1)*5)
tono=.5+.10*mano+.055*ruido(2,3,6,.62)+1.3*(liso-1)+.35*(np.clip(gris,.8,1.2)-1)
# churretes: hilos que nacen de golpe arriba y se apagan hacia abajo
ch=np.zeros((S,S));Y=np.arange(S)
for i in range(420):
    c=rg.random()<.72;L=(rg.random()**2*2.6+.25)*S/6;w=(rg.random()**2*.05+.008)*S/6;x=rg.random()*S;y=rg.random()*S;fz=(.25+.75*rg.random())*(1 if w<S/6*.03 else .55)
    if c:  # en corros, como debajo de una repisa
        q=rg.integers(9);x=(q*.111+.05+rg.normal()*.035)*S;y=((q*.37)%1+rg.normal()*.008)*S
    n=int(L);t=np.arange(n)/n;des_=np.cumsum(rg.normal(size=n)*.12);an=w*(1-.55*t)+.6
    al=fz*np.minimum(t*14,1)*(1-t)**1.25*(.75+.25*np.interp(np.arange(n),np.arange(0,n+40,40),rg.random(len(np.arange(0,n+40,40)))))
    for j in range(n):
        X=x+des_[j];x0=int(X-3*an[j]);xs=np.arange(x0,int(X+3*an[j])+2);g=al[j]*np.exp(-((xs-X)/an[j])**2);f=int(y+j)%S;xi=xs%S;ch[f,xi]=1-(1-ch[f,xi])*(1-g)
ch=np.clip(ch*(.7+.3*np.clip(gris,.5,1.5)),0,1)
# caída: rodales grandes con el canto roto de la foto
d=ruido(4,4,7,.6);foto=np.clip((des[...,0]-des[...,2])*6,0,1);cae=np.clip(.5+.17*d+.25*blur(foto,1.2),0,1)
sal=np.stack([np.clip(tono,0,1),ch,cae],-1);Image.fromarray((sal*255+.5).astype('uint8')).save('web/pub/t/muro.webp',quality=88,method=6)
# relieve: el paño a mano (bultos de medio metro), las pasadas de llana y las piedras que se adivinan debajo
pied=1-lee('mamposteria-a','ao').mean(-1);pied=blur(pied/(pied.std()+1e-6),5)
h=ruido(9,7,3,.5)*.010+ruido(28,16,4,.6)*.0028+pied*.0016+ruido(90,70,3,.6)*.0007
nm=lee('encalado-desconchado-a','normal')*2-1
gx=(np.roll(h,-1,1)-np.roll(h,1,1))/(2*6/S);gy=(np.roll(h,1,0)-np.roll(h,-1,0))/(2*6/S)  # pendientes reales
nx=-gx+nm[...,0]*.22;ny=-gy+nm[...,1]*.22;print('pendiente media',np.abs(gx).mean())
l=np.sqrt(nx*nx+ny*ny+1);N=np.stack([nx/l*.5+.5,ny/l*.5+.5,np.clip(.5+(gris-1)*1.2,0,1)],-1);Image.fromarray((np.clip(N,0,1)*255+.5).astype('uint8')).save('web/pub/t/muro_n.webp',quality=90,method=6)
