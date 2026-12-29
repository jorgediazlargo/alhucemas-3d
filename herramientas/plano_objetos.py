# Lo que quedó debajo de las casas nuevas de plano65.py, en la calle nueva o en el agua de la costa nueva: se quita. Y los árboles de la huerta del mirador (vista aérea de 1942).
# -> datos/mas/plano.json. Va después de fotos.py y antes de monte.mjs; se puede repetir.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from vida_base import *
from shapely.geometry import Polygon,LineString,Point
from shapely.ops import unary_union
from shapely import prepare
from collections import Counter
import costa65
O=json.load(open(D+'objetos.json'));MA=[json.load(open(D+'mas/'+f)) for f in('coches.json','hotel.json') if os.path.exists(D+'mas/'+f)];O+=[o for m in MA for o in m.get('pon',[])]
CS_=json.load(open(D+'casas.json'));CA_=json.load(open(D+'calles.json'));N=[o for o in CS_ if o.get('pl65')]
SUELTO={'casa_ladera','bungalow'};ARB={'pino','laurel','eucalipto','acacia','cipres','palma'};AGUA={'gaviota','noray','boya'}
c0=unary_union([Polygon(o['p']).buffer(.45) for o in N if o['t']!='solar']);c1=c0.buffer(.9);nu=next(c for c in CA_ if c['n']=='Prolongación del Campo de Deportes');v=LineString(nu['p']);v0=v.buffer(nu['c']/2+.3);v1=v.buffer(nu['w']/2+.4)
rib=next(c for c in CA_ if c['n']=='Camino de ribera');rb=LineString(rib['p']).buffer(rib['c']/2);mu=unary_union([LineString(o['p']+[o['p'][0]]).buffer(.5) for o in N if o['t']=='solar']);[prepare(g) for g in(c0,c1,v0,v1,rb,mu)]
TODO=costa65.TODO.buffer(1.5);prepare(TODO);Q=[];por=Counter();raros=[]
for o in O:
    p=Point(o['x'],o['z']);id=o['id'];a=id in ARB
    if o.get('r') and id!='mancha' and id!='mujer_cubos':
        if (c0.contains(p)):raros.append((id,o['x'],o['z']))
    k='casa' if (c1 if a else c0).contains(p) else 'calle' if (v1 if a or id.startswith(('farola','poste')) else v0).contains(p) and o['x']<80 else 'ribera' if (a or id in('matorral','chumbera','pita','adelfa')) and rb.contains(p) else 'muro' if mu.contains(p) else None
    if not k and 600<o['x']<900 and -345<o['z']<100 and o.get('y') is None and id not in AGUA and not TODO.contains(p):k='agua'
    if k:Q.append(dict(id=id,x=o['x'],z=o['z']));por[k,id]+=1
print(por.most_common(40));print('puestos hoy encima de casas nuevas',raros)
bot=[(o['id'],o['x'],o['z']) for o in O if ('bote' in o['id'] or 'pesquero' in o['id'] or 'barca' in o['id']) and 600<o['x']<900 and -340<o['z']<100];print('barcas junto a la costa nueva',[(b,round(alt(b[1],b[2]),1)) for b in bot])
r=random.Random(1942);P=[];pon=lambda id,x,z,e,**k:P.append(dict(id=id,x=round(x,2),z=round(z,2),g=round(r.uniform(0,6.28),2),e=round(e,2),**k))
for i in range(9):s=i/8;pon('laurel' if i%3 else 'acacia',377.5+s*14.5+r.uniform(-.5,.5),415.2+s*5+r.uniform(-1,1),r.uniform(.55,.8))
for i in range(13):s=(i%7)/6.5;f=i//7;pon(('laurel','acacia','laurel','cipres')[i%4],404+s*50+r.uniform(-1.5,1.5),425.5+s*13+f*6*(1-s*.4)+r.uniform(-1,1),r.uniform(.5,.85))
HU_=Polygon([(400,419.4),(465,435.6),(462.6,443.4),(446,451.6),(399,428.4)]).buffer(-1.6) # lo plantado, en surcos
for f in range(6):
    for i in range(20):
        x,z=402+i*3.1+r.uniform(-.3,.3),421.5+i*.8+f*3.6
        if HU_.contains(Point(x,z)) and all(math.hypot(x-p['x'],z-p['z'])>1.5 for p in P):pon('adelfa',x,z,r.uniform(.35,.55)) # las matas de monte las quita monte.mjs
json.dump(dict(quita=Q,pon=P),open(D+'mas/plano.json','w'),separators=(',',':'));print(len(Q),'quitados',len(P),'puestos')
