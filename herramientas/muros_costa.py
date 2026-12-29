# Muros y pretiles de las carreteras que dan a la costa, sacados de las fotos y de la vista aérea de 1942 -> datos/muros_costa.json (los levanta gen/suelo.mjs) y datos/mas/muros_costa.json (pinos y árboles).
#  · tapia blanca que cierra el pinar del morro y rodea la explanada de la punta (fotos 143 y 153; el borde del pinar se ve en 1942)
#  · malecones sueltos en el borde de la bajada al Quemado (vista aérea de 1942: unos 3 m de muro cada 7,5)
#  · pretil del paseo de Miramar: un paño de balaustres y el resto calado con mechinales (foto 177)
#  · murete de piedra al pie de la ladera en la última curva de la bajada al puerto, sin árboles en la cuneta (foto 147)
# Va después de plano_objetos.py y antes de monte.mjs; se puede repetir.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from vida_base import *
from shapely.geometry import Polygon,LineString,Point
C={c['n']:c for c in json.load(open(D+'calles.json'))};M=[];r=random.Random(143)
def anda(L,paso):n=max(1,round(L.length/paso));return [L.interpolate(i/n,normalized=True).coords[0] for i in range(n+1)]
red=lambda P:[[round(x,2),round(z,2)] for x,z in P]
# tapia del pinar: de la linde de arriba a la explanada y vuelta por el sur hasta la carretera
TAPIA=LineString([(700,-139),(715,-134.5),(725,-126),(733,-115),(737.5,-101),(739.5,-88),(735,-73),(723,-59),(715,-41),(714,-28),(712.5,-13),(706,-3),(699,1.5)])
T=anda(TAPIA,3);y=np.array([alt(*t) for t in T]);k=np.array([1,2,3,4,3,2,1.])/16;cima=np.convolve(np.pad(y,3,'edge'),k,'valid')+1.5 # la albardilla no sigue cada bache de la roca
cima=np.maximum(cima,y+.7);M.append(dict(t='tapia',p=red(T),h=1.5,g=.3,y=[round(float(v),2) for v in cima]))
# malecones de la bajada, por el lado que cae
q=C['Bajada al Quemado'];p=q['p'];i0=min(range(len(p)),key=lambda i:math.dist(p[i],(697,-45)));i1=min(range(len(p)),key=lambda i:math.dist(p[i],(493.4,101.9)));L=LineString(p[i0:i1+1]);o=q['w']/2-.05
s=4
while s<L.length-3:
    a,b=[L.interpolate(s+k).coords[0] for k in(-1.5,1.5)];l=math.dist(a,b);n=(-(b[1]-a[1])/l,(b[0]-a[0])/l);m=((a[0]+b[0])/2,(a[1]+b[1])/2)
    cae=min((1,-1),key=lambda k:alt(m[0]+n[0]*k*9,m[1]+n[1]*k*9));Q=[(x+n[0]*o*cae,z+n[1]*o*cae) for x,z in(a,b)]
    if all(abs(L.distance(Point(x))-o)<.5 for x in Q) and TAPIA.distance(Point(m))>4:M.append(dict(t='malecon',p=red(Q),h=.62,g=.42))
    s+=7.5
# Miramar: por fuera de la acera, donde empieza la cuesta
W=[(347.5,315.0),(349.8,316.0),(375.2,341.2),(376.7,361.5),(370.5,388.9),(367.4,401)];L=LineString(W);fuera=6.1
E=L.parallel_offset(fuera,'left',join_style=1);E2=L.parallel_offset(fuera,'right',join_style=1);E=max((E,E2),key=lambda g:g.interpolate(.5,normalized=True).x);P=list(E.coords)
if P[0][1]>P[-1][1]:P=P[::-1]
E=LineString(P);T=[E.interpolate(k).coords[0] for k in np.arange(0,E.length,2.4)];k0=E.project(Point(384,352))
A=[t for t in T if E.project(Point(t))<k0-7];B=[t for t in T if k0-7<=E.project(Point(t))<=k0+7];Z=[t for t in T if E.project(Point(t))>k0+7]
M+=[dict(t='calado',p=red(A+B[:1]),h=.95,g=.24),dict(t='balaustres',p=red(B),h=.95,g=.24),dict(t='calado',p=red(B[-1:]+Z),h=.95,g=.24)]
# murete de piedra del puerto, por el lado del morro
q=C['Carretera del Puerto'];L=LineString(q['p']);d=[L.project(Point(x)) for x in((632,-309),(524,-277))];R=[L.interpolate(d[0]+(d[1]-d[0])*i/36).coords[0] for i in range(37)];LL=LineString(R)
S=max((LL.parallel_offset(q['c']/2+1.5,k) for k in('left','right')),key=lambda g:g.interpolate(.5,normalized=True).y);M.append(dict(t='piedra',p=red(anda(S,3)),h=1.5,g=.5))
json.dump(M,open(D+'muros_costa.json','w'),separators=(',',':'))
# árboles: el pinar llega hasta la tapia y a la explanada; fuera los eucaliptos de la última curva del puerto
O=json.load(open(D+'objetos.json'));X=[dict(id=o['id'],x=o['x'],z=o['z']) for o in O if o['id']=='eucalipto' and o['x']>512 and -330<o['z']<-255]
via=LineString(C['Bajada al Quemado']['p']).buffer(6.2);PIN=[Point(o['x'],o['z']) for o in O if o['id']=='pino' and 640<o['x']<770 and -170<o['z']<40];N=[]
den=[Polygon([(688,-139),(700,-137),(715,-132.5),(724,-124.5),(731.5,-114),(735.8,-101),(737.7,-88),(733.5,-74),(721.5,-60),(713.5,-46),(705,-40),(700,-90)]),Polygon([(705,-38),(713,-38),(711,-14),(705,-5),(694,1.5),(686,3),(696,-22)])]
for f,(pol,sep) in enumerate(zip(den,(4.6,6.2))):
    x0,z0,x1,z1=pol.bounds
    for i in range(int((x1-x0)/sep)+1):
        for j in range(int((z1-z0)/sep)+1):
            x,z=x0+i*sep+r.uniform(-1,1),z0+j*sep+r.uniform(-1,1);k=Point(x,z)
            if pol.contains(k) and not via.contains(k) and all(k.distance(t)>3.4 for t in PIN):N.append(dict(id='pino',x=round(x,2),z=round(z,2),g=round(r.uniform(0,6.28),2),e=round(r.uniform(.62,.95),2)));PIN.append(k)
json.dump(dict(quita=X,pon=N),open(D+'mas/muros_costa.json','w'),separators=(',',':'))
print([(m['t'],len(m['p']),m['p'][0],m['p'][-1]) for m in M if m['t']!='malecon'],sum(m['t']=='malecon' for m in M),'malecones;',len(X),'eucaliptos fuera;',len(N),'pinos')
