# Retoques sobre datos/objetos.json sacados de comparar con las fotos antiguas: bungalows de varios tipos, monte bajo en masas, puerto lleno.
# Va el último (objetos.py, vida.py, fotos.py) y se puede repetir: lo que pone lleva r=1 y lo primero que hace es quitarlo.
from vida_base import *
from costa65 import CASITAS
from shapely.geometry import box,Polygon,LineString,Point
from shapely.ops import unary_union
from shapely import prepare
import cv2
r=random.Random(65);u=r.uniform;rg=lambda:u(0,2*pi);OJ=D+'objetos.json';HM=json.load(open(S+'huellas.json'))
O=[o for o in json.load(open(OJ)) if not o.get('r') and o['id']!='bungalow'];N=[];QM=json.load(open(S+'cache/quemado.json'))
def pon(id,x,z,g=0,e=1,**k):N.append(dict(id=id,x=round(x,2),z=round(z,2),g=round(g,3),e=round(e,2),r=1,**{a:b for a,b in k.items() if b is not None and not(a=='v' and not b)}))
hu=lambda n:Polygon(HM[n]['p']).buffer(0)
al=alt
pen=lambda x,z:math.hypot(al(x+2,z)-al(x-2,z),al(x,z+2)-al(x,z-2))/4
hoya=lambda x,z,R=16:sum(al(x+math.cos(a)*R,z+math.sin(a)*R) for a in np.arange(0,6.28,.785))/8-al(x,z)
rng=np.random.default_rng(9);ru=cv2.resize(rng.normal(0,1,(70,70)).astype(np.float32),(1400,1400),interpolation=cv2.INTER_CUBIC);ruido=lambda x,z,e=1.7:float(ru[int((z+2000)/e)%1400,int((x+2000)/e)%1400])

# --- cala Quemado -----------------------------------------------------------------------------------------------------------------
QH,QC,QF=hu('quemado_hotel'),hu('quemado_club'),hu('quemado_fronton')
PLAT=unary_union([Polygon(p).buffer(1.2) for p in QM['plataformas']]);SECO=unary_union([QF.buffer(7),unary_union([QF,QH]).convex_hull.buffer(2)]) # entre el hotel y la plataforma de piedra no hay árboles (146)
ESC=LineString([p[:2] for p in QM['escalera']]).buffer(2.6);OCU=unary_union([QH.buffer(1),QC.buffer(1),QF.buffer(1)]);prepare(OCU);prepare(PLAT);prepare(SECO)
VEG={'matorral','pino','acacia','laurel','chumbera','pita','adelfa','geranio','buganvilla','eucalipto'};n0=len(O);P=[]
for o in O:
    p=Point(o['x'],o['z'])
    if OCU.contains(p):
        if o['id'] in VEG:continue
        o['x']=round(o['x']+9,2);p=Point(o['x'],o['z']) # lo de la playa, más hacia el agua
        if OCU.contains(p):continue
    if o['id'] in VEG and (PLAT.contains(p) or o['id'] not in('matorral',) and SECO.contains(p)):continue
    P.append(o)
O=P;print('quitados de encima de los edificios',n0-len(O))
for i,b in enumerate(QM['bungalows']):
    v=1 if b['fila']>=3 or i in(4,) else (0,2,0,3,0,0,2,0,3,0)[i%10]
    pon('bungalow',b['x'],b['z'],b['g']+(((i*37)%11)-5)*.022,1.0+((i*7)%5)*.035,y=round(b['y'],2),v=v,c=[(.32,.45,.42),(.3,.42,.52),(.5,.36,.24),(.35,.5,.38),(.62,.6,.5)][i%5])
# --- monte bajo en masas: hoyas y umbrías cerradas, bancales y lomas claros (51, 143, 146, 149 y 153)
CASAS=json.load(open(D+'casas.json'));CAL=json.load(open(D+'calles.json'));VIA=unary_union([LineString(c['p']).buffer(c['w']/2+2.2) for c in CAL if len(c['p'])>1]);CASA=unary_union([Polygon(h['p']).buffer(3.5) for h in HM.values()]+[PLAT,ESC,SECO]+[Polygon(c['p']).buffer(0).buffer(3) for c in CASAS]);prepare(VIA);prepare(CASA)
BANCAL=Polygon([(400,55),(520,45),(505,190),(470,240),(395,240)]);GR={}
def cabe(x,z,d):
    a,b=int(x//8),int(z//8)
    if any((x-p)**2+(z-q)**2<d*d for i in(-1,0,1) for k in(-1,0,1) for p,q in GR.get((a+i,b+k),[])):return False
    GR.setdefault((a,b),[]).append((x,z));return True
def monte(caja,N,umbral,d=3.6,cota=5,pm=1.7,ralo=None):
    n=0;x0,z0,x1,z1=caja
    for _ in range(N*40):
        if n>=N:break
        x,z=u(x0,x1),u(z0,z1);h=al(x,z)
        if h<cota or clase(x,z) not in('monte','arcen'):continue
        p=pen(x,z)
        if p>pm or p<.12:continue
        q=ruido(x,z)*.55+min(1.6,max(-1.2,hoya(x,z)))*.75+(-.55 if BANCAL.contains(Point(x,z)) else 0)
        if q<umbral+u(-.25,.25) or VIA.contains(Point(x,z)) or CASA.contains(Point(x,z)) or not cabe(x,z,d*(1.5 if BANCAL.contains(Point(x,z)) else 1)):continue
        pon('mancha',x,z,rg(),u(.7,1.35)*(.8 if p>1 else 1),v=int(r.random()<.4 or p>.95));n+=1
    print('manchas',caja,n)
monte((378,20,700,440),620,.12);monte((590,380,900,640),330,.0,cota=6);monte((600,-300,850,60),260,.25,cota=6);monte((900,-800,1340,-520),300,.1,cota=8);monte((560,640,1000,1100),260,.25,cota=8)

# --- puerto (147, 153, 129 y 136): barcos en batería con la popa pegada al cantil, el gentío en el borde, barcas y trastos en tierra, casitas en la ladera ---
MU0=(769,-356);DM=(.863,-.505);NM=(-.505,-.863);PR=math.atan2(-NM[0],-NM[1]);mu=lambda s,t:(MU0[0]+DM[0]*s+NM[0]*t,MU0[1]+DM[1]*s+NM[1]*t) # t: metros hacia tierra; PR: proa al agua
ST=lambda o:((o['x']-MU0[0])*DM[0]+(o['z']-MU0[1])*DM[1],(o['x']-MU0[0])*NM[0]+(o['z']-MU0[1])*NM[1])
GENTE={'pescador','hombre_camisa','chilaba_rayas','hombre_traje','hombre_fez','chilaba_turbante','pescador_redes','nino','mujer_vestido','senora_mayor','rifena_sombrero'}
en=lambda o,s0,s1,t0,t1:s0<ST(o)[0]<s1 and t0<ST(o)[1]<t1
O=[o for o in O if not(o['id'] in('pesquero_traina','pesquero_chico') and en(o,-20,215,-34,3)) and not(o['id'] in GENTE and o.get('y') is not None and en(o,-20,215,-34,0))] # fuera la fila de antes y su tripulación
PALETA=[(.86,.86,.82),(.24,.42,.6),(.72,.24,.18),(.3,.5,.36),(.9,.88,.8),(.2,.3,.46),(.93,.92,.88),(.93,.92,.88)];ROPA=[(.93,.92,.88),(.82,.78,.68),(.35,.42,.52),(.55,.48,.4),(.72,.4,.34),(.45,.55,.5),(.66,.74,.82),(.3,.28,.27)]
tripula=['pescador','pescador','marinero_gorra','marinero_red','pescador_caja','hombre_camisa']
def barco(s,t0,grande,k,g=0):
    e=u(.86,1.1);id='pesquero_traina' if grande else 'pesquero_chico';x,z=mu(s,-(t0+(6.7 if grande else 4.7)*e));G=PR+g+u(-.05,.05)
    if al(x,z)>-.9:return 0
    v=(0 if k%7==2 else 1) if grande else 1;pon(id,x,z,G,e,y=0,c=r.choice(PALETA),v=v)
    for i in range(r.choice((0,1,1,2,3))):
        a,b=u(-.7,.7)*e,(u(-1.2,3.4) if grande else u(-.6,2.2))*e;pon(r.choice(tripula),x+math.cos(G)*a+math.sin(G)*b,z-math.sin(G)*a+math.cos(G)*b,rg(),1,y=round((.36 if grande else .22)*e,2),c=r.choice(ROPA))
    return (4.35 if grande else 3.0)*e
s=47;k=0
while s<184: # hombro con hombro, con algún hueco para entrar
    k+=1;s+=(barco(s,u(.5,1.2),r.random()<.62,k) or 3)+u(.05,.45)
    if k%9==0:s+=u(2.5,5)
for i,s in enumerate((58,71,76,92,104,109,127,141,146,163,176)):barco(s,u(15.5,18),i%3>0,i+3,u(-.3,.3)) # segunda fila, abarloados por fuera
# el gentío: lo que había repartido por la explanada se arrima al borde, donde se descarga (147)
bor=[o for o in O if o['id'] in GENTE and o.get('y') is None and en(o,-5,235,.3,40)];OC=[]
PASO=LineString([(934,-459),(917,-455),(909.7,-442),(904.5,-439)]) # por aquí va la cámara del paseo guiado
def hueco(x,z,d):
    if PASO.distance(Point(x,z))<1.9+d/2:return False
    if any((x-a)**2+(z-b)**2<((d+c)/2)**2 for a,b,c in OC):return False
    OC.append((x,z,d));return True
for o in O:
    if en(o,-10,240,-2,45) and not(o in bor):OC.append((o['x'],o['z'],{'camion':5,'red_seca':4,'redes':3,'renault4':4,'juvaquatre':4}.get(o['id'],1.3)))
def borde(ancho=6.5): # racimos a lo largo de la fila de barcos
    for _ in range(60):
        s=r.gauss(r.choice((58,72,88,101,117,131,146,160,176)),5.5);t=.9+abs(r.gauss(0,ancho*.55))
        if s<44 or s>190 or t>ancho*2.4:continue
        x,z=mu(s,t)
        if hueco(x,z,.62):return x,z,s,t
    return None
mira=lambda s,t:PR+u(-.9,.9) if r.random()<.55 else rg()
for i,o in enumerate(bor):
    if i%5==0 and PASO.distance(Point(o['x'],o['z']))>2:continue
    q=borde()
    if q:o['x'],o['z'],o['g']=round(q[0],2),round(q[1],2),round(mira(q[2],q[3]),3)
NUEVA=['pescador_caja']*13+['pescador_balancin']*6+['marinero_red']*10+['marinero_gorra']*13+['hombre_paja']*10+['mujer_cesta']*7+['pescador']*4
for id in NUEVA:
    q=borde(8 if 'mujer' in id or id=='hombre_paja' else 5)
    if q:pon(id,q[0],q[1],mira(q[2],q[3]),u(.95,1.04),c=r.choice(ROPA))
for s in(24,27,28.4,33,192,195.5,197):x,z=mu(s,.36);pon('nino_cana',x,z,PR+u(-.15,.15),u(.94,1.04),c=r.choice(ROPA))
for x,z,g in((452,496,1.1),(431,481,2.4),(-22,-118,.6),(96,-60,2.2),(676,-279,2.9),(726,-219,2.6)):
    if clase(x,z):pon('mujer_cubos',x,z,g,u(.95,1.04),c=r.choice(ROPA)) # la mujer del cubo, por el mercado, los barrios y las casitas de la ladera
# trastos al pie de los barcos: cajas, redes a secar, cestos, barriles
for id,n,d,t0,t1 in(('cajas_pescado',26,1.7,1.4,7),('cestos',16,1.1,1.2,7),('barriles',7,1.2,2,9),('redes',9,2.8,2.2,9),('red_seca',5,4.2,6,14),('bidones',6,1.4,3,14)):
    for i in range(n):
        for _ in range(40):
            s=u(46,186);t=u(t0,t1);x,z=mu(s,t)
            if hueco(x,z,d):pon(id,x,z,PR+pi/2+u(-.3,.3) if id=='red_seca' else rg(),1,v=i%2,c=r.choice([(.25,.4,.5),(.55,.2,.14),(.3,.36,.28)]) if id=='bidones' else None);break
# en tierra, frente a la lonja: barcas subidas, carros y camiones esperando (153 y 147)
for id,x,z,g,v in(('barca_varada',850,-422,1.1,0),('barca_varada',853.5,-425.5,1.25,0),('barca_varada',866,-434,.9,0),('barca_varada',829,-395.5,2.2,0),('barca_varada',888,-447.5,1.3,0),('carro',861,-429.5,.4,0),('camion',743,-380,2.3,0),('camion',735,-369,2.6,0),('camion',805,-408,2.1,0)):
    if hueco(x,z,3.5):pon(id,x,z,g,1,v=v,c=r.choice([(.3,.38,.42),(.45,.22,.16),(.36,.4,.3)]) if id in('camion','land_rover','juvaquatre') else r.choice(PALETA) if 'barca' in id else None)
# casitas de la ladera del morro y del recodo de la ribera, mirando cuesta abajo; sitios medidos en las fotos 147 y 153 con la cámara calibrada
CP=unary_union([Polygon(h['p']).buffer(.6) for h in HM.values()]+[Polygon(c['p']).buffer(0) for c in CASAS]);HC=[]
for x,z,v,e in CASITAS:
    gx,gz=al(x-4,z)-al(x+4,z),al(x,z-4)-al(x,z+4);g=math.atan2(gx,gz);f=(x+math.sin(g)*2.2*e,z+math.cos(g)*2.2*e)
    p=Polygon([(x+(a*math.cos(g)+b*math.sin(g))*e,z+(-a*math.sin(g)+b*math.cos(g))*e) for a,b in((-5,-4.8),(5,-4.8),(5,2),(-5,2))])
    if CP.intersects(p) or VIA.intersects(p) or any(p.intersects(q) for q in HC):print('casita sin sitio',x,z);continue
    HC.append(p.buffer(1.2));pon('casa_ladera',x,z,g,e,y=round(max(.8,(al(*f)+al(x,z))/2),2),v=v)
HU=unary_union(HC);O=[o for o in O if not(o['id'] in VEG|{'poste_luz'} and HU.contains(Point(o['x'],o['z'])))];N=[o for o in N if not(o['id']=='mancha' and HU.contains(Point(o['x'],o['z'])))]
for p in HC: # chumberas, pitas y mata alrededor de cada casa
    for i in range(7):
        a=rg();q=p.centroid;R=u(6.5,11);x,z=q.x+math.cos(a)*R,q.y+math.sin(a)*R
        if not HU.contains(Point(x,z)) and not VIA.contains(Point(x,z)) and not CP.contains(Point(x,z)) and al(x,z)>1.5:pon(('mancha','mancha','matorral','chumbera','mancha','pita','mancha')[i],x,z,rg(),u(.7,1.15),v=i%2 if i in(0,1,4,6) else 0)
# pretil blanco de la carretera que rodea la cumbre del morro (153)
for a,b in(((738,-80),(731,-104)),((731,-104),(716,-119)),((716,-119),(701,-129))):
    l=math.dist(a,b);n=max(1,round(l/6))
    for i in range(n):f=(i+.5)/n;x,z=a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f;pon('pretil_blanco',x,z,math.atan2(-(b[1]-a[1]),b[0]-a[0]),l/n/6)

open(OJ,'w').write('[\n'+',\n'.join(json.dumps(o,separators=(',',':')) for o in O+N)+'\n]\n')
from collections import Counter
print(len(O),'de antes;',len(N),'nuevos',dict(Counter(o['id'] for o in N)))
