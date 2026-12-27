# Colocación de lo que se repite: árboles, farolas, postes y cables, bancos, coches aparcados, bungalows, matas -> datos/objetos.json y datos/cables.json. Después va vida.py.
# objetos.json = [{id,x,z,g,e,v?,c?,qx?,qz?,dy?,y?}...]  g: giro sobre y (local +z mira a (sen g, cos g)); e: escala; v: variante; c: color (0-1); qx,qz: cabeceo y balanceo (orden YXZ); dy: sobre el suelo; y: cota fija
from vida_base import *
from shapely.geometry import box
from shapely.ops import unary_union
from shapely import prepare
from shapely.affinity import rotate,scale
r=random.Random(22);O=[];CB=[];u=r.uniform;rg=lambda:u(0,2*pi)
def pon(id,x,z,g=0,e=1,**k):O.append(dict(id=id,x=round(x,2),z=round(z,2),g=round(g,3),e=round(e,2),**k))
SG=[s for s,_ in SEG];TS=STRtree(SG);TC=STRtree([s.buffer(c['c']/2+.15,cap_style='round') for s,c in SEG]);PZ=[Point(x,z).buffer(k) for x,z,_,k,_ in MZ['rot']]
GR={}
def lejos(x,z,d):a,b=int(x//10),int(z//10);return all((x-p)**2+(z-q)**2>=(d+e)**2/4 for i in(-1,0,1) for k in(-1,0,1) for p,q,e in GR.get((a+i,b+k),[]))
def libre(x,z,d,casa=.3,calz=True):
    p=Point(x,z);return not(len(TB.query(p.buffer(casa),'intersects')) or calz and len(TC.query(p,'intersects'))) and lejos(x,z,d)
def ocupa(x,z,d):GR.setdefault((int(x//10),int(z//10)),[]).append((x,z,d))
def intenta(id,x,z,d,g=0,e=1,casa=.3,calz=True,**k):
    if libre(x,z,d,casa,calz):ocupa(x,z,d);pon(id,x,z,g,e,**k);return True
    return False
COMER={'Calle Alhucemas','Calle del Soldado Español','Calle General Primo de Rivera','Avenida de José Antonio','Calle General Franco'}
NOB=COMER|{'Avenida del 23 de Septiembre','Avenida de Marruecos','Calle Cristóbal Colón','Calle de la Paz','Paseo de Miramar','Avenida del Soldado Marroquí','Calle Coronel Monasterio','Calle Málaga'}
def orilla(l,s,lado,off): # punto a un lado del eje: lado +1 derecha
    a=l.interpolate(max(0,s-.5));b=l.interpolate(min(l.length,s+.5));L=math.dist((a.x,a.y),(b.x,b.y)) or 1;t=((b.x-a.x)/L,(b.y-a.y)/L);p=l.interpolate(s);return p.x-t[1]*off*lado,p.y+t[0]*off*lado,t
def cruce(l,s,m):
    p=l.interpolate(s);return any(not SEG[k][0].equals(l) and SEG[k][0].distance(p)<SEG[k][1]['w']/2+m for k in TS.query(p.buffer(12)))
# --- lo que tiene que verse: delante de los edificios con nombre no se planta nada ni se clavan postes
VISTA=[];EJE=[]
for L in LU:
    if L['id'] in('parque','farola_rif','quemado_club','quemado_hotel','puerto_depositos','puerto_grua','villa_roca') or cl(L) not in HU:continue
    x0,x1,z0,z1=ancho(cl(L));VISTA.append(Polygon([mundo(L,*p) for p in((x0+1,z1),(x1-1,z1),(x1-1,z1+9),(x0+1,z1+9))]));EJE.append(LineString([mundo(L,0,z1),mundo(L,0,z1+15)]).buffer(6))
for c in CS: # comercios de las fotos
    if c['est'] in('singer','farmacia','navazo','bar_expres','foto_espana','casa_espana','club','volkswagen','concesionario','club_deportivo') and c['fr']:L=frente(c);w=L['w']/2;EJE.append(Polygon([mundo(L,*p) for p in((-w,0),(w,0),(w,7),(-w,7))]))
AP=C65.get('aparca') or [];SUELTO=[Point(a['x'],a['z']) for a in AP if a['donde']=='playa'];HOT=[Point(a['x'],a['z']) for a in AP if a['donde']!='playa'];VISTA+=[p.buffer(4) for p in SUELTO]+([unary_union(HOT).convex_hull.buffer(7)] if HOT else []) # ni árboles ni postes entre los coches
VIS=unary_union(VISTA+EJE+[PLAZA]);EJES=unary_union(EJE+[PLAZA]);prepare(VIS);prepare(EJES);tapa=lambda x,z:VIS.contains(Point(x,z))
# --- árboles. En 1965 el arbolado llevaba 15-30 años plantado (fotos 155, 94, 124): adultos. palma y laurel: variante 1; acacia y eucalipto: la 0
NOM={'palmera':'palma'};AD=dict(palma=1,laurel=1)
def arbol(es,x,z,d,e=None,joven=.0,**k):
    j_=r.random()<joven;v=AD.get(es,0) if not j_ else {'acacia':1,'eucalipto':1}.get(es,0);e=e if e else u(.9,1.25) if not j_ else u(.8,1.05);kw=dict(v=v) if v else {};return intenta(es,x,z,d,rg(),e,**k,**kw)
np_=0
for L in LU:
    A=HU.get(L['id'],{}).get('a',[]);nl=0
    for a in A:
        es=NOM.get(a[0],a[0]);x,z=mundo(L,a[1],a[2]);e=a[3] if len(a)>3 else 1;v=0
        if L['id']=='parque':
            if es=='palma':np_+=1;v=int(np_%7 not in(0,3,5));e=u(.72,.92) if v else u(.9,1.1)
            elif es=='laurel':nl+=1;v=int(nl%7 not in(1,4,6));e=u(1.0,1.25) if v else u(.85,1.05)
            elif es=='acacia':e=u(1.1,1.35)
        elif es=='palma':e,v=(u(1.1,1.25),0) if L['id']=='residencia_militar' else (max(e,.75),0) if L['id']=='intervenciones' else (u(.8,1),1)
        elif es in('eucalipto','pino','cipres','laurel'):v=AD.get(es,0);e=min(1.25,max(e*1.15,.8))
        pon(es,x,z,rg(),e,**(dict(v=v) if v else {}));ocupa(x,z,3)
def junto(k,lista): # árboles sueltos en metros locales de un edificio
    if k in POR:
        for es,a,b,e in lista:x,z=mundo(POR[k],a,b);arbol(es,x,z,3.4,e,casa=.8,calz=True)
_,_,rz0,rz1=ancho('residencia_militar');junto('residencia_militar',[('eucalipto',-31,3.4,1.15),('eucalipto',-23,4.2,1.1),('laurel',-14,3.6,1.25),('palma',9,-3,.8)])
_,_,jz0,_=ancho('junta');junto('junta',[('eucalipto',-12,jz0-5,.8),('eucalipto',-4,jz0-7,.95),('acacia',4,jz0-5,1.25),('eucalipto',11,jz0-6,.85),('laurel',19,-3,1.1),('acacia',20,-10,1.1),('laurel',-19,-5,1.15)])
gx0,_,gz0,_=ancho('grupo_escolar');junto('grupo_escolar',[('eucalipto',a,gz0-b,e) for a,b,e in((-14,7,1.05),(-5,10,1.15),(4,7,1.0),(12,11,1.1),(-20,13,1.12),(16,16,1.05))])
# por calle: especie y paso. Lo que no esté aquí, lo que diga calles.json
CALLE={'Calle del Soldado Español':('laurel',9),'Avenida del Soldado Marroquí':None,'Avenida del 23 de Septiembre':('palma',19),'Paseo de Miramar':('palma',14),'Calle de la Comandancia':('laurel',11),'Paseo de la Residencia':('palma',15)}
PASO={'palma':17,'laurel':10,'pino':9,'eucalipto':12,'acacia':10};PO=[]
def poste(x,z):return next((p for p in PO if math.dist(p[:2],(x,z))<21),None)
for l,c in SEG:
    n=c['n'];w=c['w'];off=c['c']/2+min(.55,(w-c['c'])/4);LG=l.length;nob=n in NOB
    if LG<9:continue
    # postes de madera, a un lado y arrimados al muro: uno cada 30-35 m; en los barrios se aprovecha el de la esquina
    lado=1 if sum(map(ord,n))%2 else -1;bar=n.startswith('Barrio')
    if (not c['a'] or c['z']==0) and n!='Muelle' and (c['t']=='tie' or not nob) and LG>(26 if c['z'] and not bar else 16):
        k=max(1,round(LG/(33 if c['z'] else 42)));P=[];od=w/2-.32 if c['z'] else off
        for i in range(k+1):
            s=min(LG-3,max(3,LG*i/k))
            for ds in(0,3,-3,6,-6,9,-9):
                ss=min(LG-1,max(1,s+ds));x,z,t=orilla(l,ss,lado,od);q=poste(x,z)
                if q:
                    if q not in P:P.append(q)
                    break
                if tapa(x,z):continue
                if intenta('poste_luz',x,z,1.4,math.atan2(t[0],t[1])+(0 if lado<0 else pi),1,casa=.1):P.append((x,z,t));PO.append((x,z,t));break
        for (x0,z0,t0),(x1,z1,t1) in zip(P,P[1:]):
            d=math.dist((x0,z0),(x1,z1))
            if d>62 or d<6 or LineString([(x0,z0),(x1,z1)]).crosses(EJES):continue
            for o in((-.8,.0,.8) if c['t']=='asf' else (-.8,.8)):
                k0=1 if t0[0]*t1[0]+t0[1]*t1[1]>=0 else -1;CB.append([round(x0+t0[1]*o,2),round(z0-t0[0]*o,2),round(x1+t1[1]*o*k0,2),round(z1-t1[0]*o*k0,2),7.12,7.12,round(d*.022,2),.012])
        for x,z,t in P: # acometida a la casa más cercana
            if r.random()<.6:
                i=TB.nearest(Point(x,z));b=BLO[i].exterior;p=b.interpolate(b.project(Point(x,z)))
                if 1<p.distance(Point(x,z))<14:CB.append([round(x,2),round(z,2),round(p.x,2),round(p.y,2),6.9,3.6,.25,.009])
    if c['t']=='asf' and c['z']==1:
        k=max(1,round(LG/27))
        for i in range(k):
            s=LG*(i+.5)/k;la=1 if i%2 else -1
            for ds in(0,3,-3,5,-5,8):
                x,z,t=orilla(l,min(LG,max(0,s+ds)),la,off);g=math.atan2(t[1]*la,-t[0]*la)
                if not tapa(x,z) and intenta('farola_globo' if n in('Paseo de Miramar',) else 'farola_brazo',x,z,3,g,1,casa=.15):break
    a_=CALLE[n] if n in CALLE else (NOM.get(c['a'],c['a']),PASO.get(NOM.get(c['a'],c['a']),9)) if c['a'] else None
    if a_:
        es,paso=a_;lados=(1,-1) if w>=11 or c['z']==0 else (1,)
        for la in lados:
            s=paso*(.5 if la>0 else .9)
            while s<LG-3:
                x,z,t=orilla(l,s,la,off if c['z'] else c['c']/2+u(1.6,3));s+=paso*u(.9,1.12)
                if cruce(l,s-paso,2.5) or VIS.contains(Point(x,z)) or n=='Calle General Dolla' and 135<z<245 or r.random()<.08:continue
                est=c['z'] and w<11;e=u(.8,1.0) if n=='Calle del Soldado Español' else u(.9,1.12) if c['z'] else None
                arbol(es,x,z,4.2,e,joven=1 if n=='Calle del Soldado Español' or est and es=='laurel' else .12,casa=(1.5 if es=='palma' else 1.1) if c['z'] else 2)
# --- coches aparcados: junto al bordillo, en el sentido de la marcha y con la inclinación de la cuesta
PINT=[(.86,.84,.78),(.1,.11,.13),(.35,.45,.5),(.55,.6,.52),(.6,.2,.16),(.78,.72,.58),(.25,.33,.42),(.72,.74,.76),(.42,.36,.3),(.82,.80,.70),(.30,.42,.38),(.9,.89,.85)]
PESO=dict(seat600=20,escarabajo=8,vw_t1=5,peugeot404=11,citroen2cv=11,citroen_ds=3,renault4=13,juvaquatre=6,land_rover=8,jeep=3,berlina_americana=3,berlina_30=3,camion=3)
GRIS=dict(citroen2cv=[(.55,.57,.58),(.42,.45,.47),(.60,.62,.60)],land_rover=[(.33,.38,.28),(.62,.60,.48),(.40,.46,.44)],jeep=[(.34,.36,.25),(.45,.44,.33)],berlina_30=[(.08,.08,.09),(.12,.10,.10)],camion=[(.30,.38,.42),(.45,.22,.16),(.36,.40,.30)],taxi=[(.09,.09,.10)])
SEMI=dict(seat600=.72,escarabajo=.8,vw_t1=.88,peugeot404=.84,citroen2cv=.76,citroen_ds=.9,renault4=.77,juvaquatre=.72,land_rover=.9,jeep=.79,berlina_americana=1.0,berlina_30=.91,camion=1.17,taxi=.93);LARGO=dict(seat600=3.3,camion=6,berlina_americana=5,berlina_30=5,citroen_ds=4.9);bolsa=[];ult=[];NC=[0]
def marca(chicos=False):
    while 1:
        if not bolsa:bolsa.extend(k for k,n in PESO.items() for _ in range(n));r.shuffle(bolsa)
        k=bolsa.pop()
        if k in ult[-2:] or chicos and k in('camion','jeep','vw_t1','berlina_30'):continue
        ult.append(k);return k
def coche(k,x,z,g,**kw):
    c=kw.pop('c',None) or r.choice(GRIS.get(k,PINT));L=LARGO.get(k,4.3);ocupa(x,z,4.2);NC[0]+=1;pon(k,x,z,g,1,c=[round(v,2) for v in c],**inclina(x,z,g,L*.3,SEMI.get(k,.8)*.8),**kw)
def asf(x,z):return clase(x,z) in('asfalto','plazatierra')
def bordillo(x,z,dx,dz,mx=16): # primera calzada que se encuentra andando en esa dirección
    for i in range(int(mx/.25)):
        if asf(x+dx*i*.25,z+dz*i*.25):return x+dx*i*.25,z+dz*i*.25
    return None
for l,c in SEG:
    if c['n'] in NOB and c['z']==1:
        LG=l.length;s=u(6,16);co=c['n'] in COMER
        while s<LG-8:
            la=r.choice((1,-1));x,z,t=orilla(l,s,la,0);s+=u(9,21) if co else u(16,34)
            if cruce(l,s,4.5) or PLAZA.buffer(4).contains(Point(x,z)):continue
            if r.random()<.72:
                k=marca(co);o=c['c']/2-SEMI.get(k,.8)-.3;x+=-t[1]*o*la;z+=t[0]*o*la;g=math.atan2(t[0],t[1])+(pi if la<0 else 0)
                if not asf(x+t[1]*0,z) or not lejos(x,z,5.6) or len(TB.query(Point(x,z).buffer(1.1),'intersects')):continue
                coche(k,x,z,g+u(-.025,.025))
            elif r.random()<.4:o=c['c']/2-.55;x+=-t[1]*o*la;z+=t[0]*o*la;g=math.atan2(t[0],t[1])+r.choice((0,pi));intenta(r.choice(('moto','vespa_moto','vespa_moto')),x,z,.8,g+u(-.25,.25),calz=False)
        s=u(4,14)
        while s<LG-4:
            la=r.choice((1,-1));x,z,t=orilla(l,s,la,c['w']/2-.45)
            if r.random()<.35:intenta('bici',x,z,.8,math.atan2(t[0],t[1])+r.choice((0,pi)),casa=.05,v=r.randrange(3))
            if c['n'] in('Paseo de Miramar','Avenida de José Antonio','Avenida del 23 de Septiembre') and r.random()<.6:x,z,t=orilla(l,s+4,la,c['c']/2+.95);intenta('banco',x,z,.3,math.atan2(t[1]*la,-t[0]*la),casa=.3)
            s+=u(16,34)
# Florido: fila de turismos junto a su acera izquierda (fotos 62 y 189); dos taxis al otro lado
F=POR['florido'];fx0,fx1,fz0,_=ancho('florido');fila=[]
def junto(P,ks): # coches en puntos dados respecto al Florido: (x, z, rumbo relativo); si no caben justo ahí, un poco al lado
    n=0;Q=sorted(((a,b) for a in np.arange(-3.5,3.6,.5) for b in(0,.7,-.7,1.4,-1.4,3,-3)),key=lambda q:abs(q[0])+abs(q[1]))
    def cabe(X,Z,f,R,firme,mx):
        for a,b in Q:
            x,z=X+f[1]*a+f[0]*b,Z-f[0]*a+f[1]*b
            if abs(a)<=mx and all(firme(x+f[0]*d+f[1]*l,z+f[1]*d-f[0]*l) for d in(-R*.8,0,R*.8) for l in(-.6,.6)) and lejos(x,z,4.4) and not len(TB.query(Point(x,z).buffer(1),'intersects')):return x,z
    for k,(lx,lz,gr) in zip(ks,P):
        g=F['g']+gr;f=(math.sin(g),math.cos(g));X,Z=mundo(F,lx,lz);R=LARGO.get(k,4.3)/2
        q=cabe(X,Z,f,R,asf,9) or cabe(X,Z,f,R,lambda x,z:clase(x,z) in('asfalto','losa','cemento','descampado','tierra'),1.5) # lo suyo es la calzada; si el suelo no la trae, el sitio del plano de la plaza
        if q:coche(k,*q,g,plaza=1,**({'c':(.1,.11,.13)} if n in(0,3) and k!='taxi' else {}));n+=1
    return n
print('coches junto al Florido',junto([(-9.01,-4.59,2.92),(-7.72,-10.15,2.92),(-6.25,-15.63,2.9),(-4.69,-21.06,2.88)],['peugeot404','seat600','citroen2cv','berlina_30']),'taxis',junto([(-10.28,5.58,3.77),(-14.08,10.13,2.82)],['taxi','taxi']))
# en batería: aparcamiento de la playa (foto 149) y explanada trasera del Hotel Mohamed V (foto 148), si hay firme donde ponerlos
def bateria(P,g,n,ok=lambda x,z:True):
    k=0
    for x,z in P:
        if k>=n:break
        if all(clase(x+math.sin(g)*d,z+math.cos(g)*d) in('asfalto','plazatierra','arcen','tierra','losa','cemento') for d in(-1.4,0,1.4)) and ok(x,z) and lejos(x,z,2.0) and not len(TB.query(Point(x,z).buffer(1.6),'intersects')):
            m=marca(True);c=r.choice(GRIS.get(m,PINT));ocupa(x,z,2.0);pon(m,x,z,g+u(-.05,.05)+r.choice((0,0,pi)),1,c=[round(v,2) for v in c],**inclina(x,z,g));k+=1
    return k
nb=0
def plazas(q,n,tramo=3.2): # las que marca el suelo, llenas a rachas
    P=[a for a in AP if a['donde']==q];r.shuffle(P);k=0;h=next(h for L,h in HER if L['id']=='hotel_mohamed_v')
    if q=='hotel':P.sort(key=lambda a:h.distance(Point(a['x'],a['z']))+u(0,3)) # primero la hilera pegada al hotel (foto 148)
    for a in P:
        if k<n:k+=bateria([(a['x'],a['z'])],a['g'],1)
    return k
if AP:nb=plazas('playa',19)
for l,c in SEG:
    if AP:break
    if 'Quemado' in c['n'] or 'playa' in c['n'].lower():
        for la in(1,-1):
            s=2
            while s<l.length-2 and nb<21:
                x,z,t=orilla(l,s,la,c['c']/2-1.9);s+=2.35
                if alt(x,z)<6 and x>540:nb+=bateria([(x,z)],math.atan2(-t[1]*la,t[0]*la)+pi,1)
M5=POR['hotel_mohamed_v'];mx0,mx1,mz0,_=ancho('hotel_mohamed_v');g=M5['g'];nh=plazas('hotel',20) if AP else sum(bateria([mundo(M5,x,z) for x in np.arange(mx0+2,mx1-4,2.5)],g,20-0,lambda x,z:True) for z in(mz0-13,))
print('playa',nb,'coches en batería; hotel',nh)
# --- señales y buzones
for l,c in SEG:
    if c['n'] in NOB and l.length>40:
        for s in(11,l.length-11):
            x,z,t=orilla(l,s,1 if s>11.1 else -1,c['c']/2+.4)
            if r.random()<.6 and not tapa(x,z):intenta('senal',x,z,.4,math.atan2(-t[0],-t[1]) if s>11.1 else math.atan2(t[0],t[1]),casa=.1,v=r.randrange(3))
def en_acera(id,x,z,d=.7,R=9,**k): # el sitio de acera más cercano, a medio metro del bordillo y mirando a la calle
    for q in np.arange(0,R,.4):
        for a in np.arange(0,6.28,.35):
            X,Z=x+math.cos(a)*q,z+math.sin(a)*q
            if clase(X,Z) in('losa','cemento') and not tapa(X,Z) and libre(X,Z,d,.35):
                b=min(((math.dist((X,Z),(X+math.cos(h)*e,Z+math.sin(h)*e)),h) for h in np.arange(0,6.28,.2) for e in(.4,.8,1.2,1.8) if asf(X+math.cos(h)*e,Z+math.sin(h)*e)),default=None)
                if b and b[0]>.35:h=b[1];return intenta(id,X,Z,d,math.atan2(math.cos(h),math.sin(h)),casa=.3,**k)
    return False
co_=POR['correos'];x1=ancho('correos')[1];print('buzones',[en_acera('buzon',*mundo(co_,x1-1.5,3.5),R=14),en_acera('buzon',*mundo(POR['oriente'],ancho('oriente')[1]+2,2.5),R=16),en_acera('buzon',181,287,R=16),en_acera('buzon',290,476)])
# quioscos: en su glorieta y junto al parque; en la plaza del Rif no había
pq=POR['parque'];hx=ancho('parque')[1]
for q in((356,408),mundo(pq,hx+3.2,0)):
    for d in((0,0),(3,0),(-3,0),(0,3),(0,-3),(6,3),(-6,-3),(0,8),(0,-8)):
        if clase(q[0]+d[0],q[1]+d[1]) in('losa','cemento','solar','descampado','isleta') and intenta('kiosco',q[0]+d[0],q[1]+d[1],4.4,math.atan2(-d[0],-d[1]) if d!=(0,0) else 0,casa=.9):break
# --- jardines de las villas, patios y fondos de manzana
for c in CS:
    if c['t']=='villa':
        P=Polygon(c['lote']).buffer(-1.1);H=Polygon(c['p']).buffer(1.1);n=0
        if P.is_empty:continue
        x0,z0,x1,z1=P.bounds
        for _ in range(26):
            x,z=u(x0,x1),u(z0,z1);p=Point(x,z)
            if not P.contains(p) or H.contains(p):continue
            es=r.choices(['laurel','adelfa','buganvilla','geranio','palma','cipres','pino','acacia'],[2,4,3,6,1.2,1,1,1])[0];d={'geranio':1.2,'adelfa':2,'buganvilla':2}.get(es,4.5)
            if d>3 and H.distance(p)<1.2:continue
            if all((x-a)**2+(z-b)**2>((d+e)/2)**2 for a,b,e in GR.get('v',[]) if abs(a-x)<8):GR.setdefault('v',[]).append((x,z,d));v=r.random()<.5 and AD.get(es,0);pon(es,x,z,rg(),u(.7,1.05),**(dict(v=v) if v else {}));n+=1
            if n>6:break
    elif 'cu' in c:
        P=Polygon(c['cu'])
        if P.area>26 and r.random()<.55:
            p=P.buffer(-1.2)
            if not p.is_empty:p=p.representative_point();es=r.choice(['laurel','acacia','buganvilla','adelfa','palma','laurel']);pon(es,p.x,p.y,rg(),u(.7,1.0),**(dict(v=1) if es=='palma' else {}))
UL=unary_union([p.buffer(.05) for p in BLO]);UC=unary_union([s.buffer(c['w']/2) for s,c in SEG]+PZ);PQ=next(h for L,h in HER if L['id']=='parque')
for i,m in enumerate(MZ['man']):
    B=Polygon(m['p']).buffer(0)
    if B.intersection(PQ).area>.4*B.area:continue
    G=B.difference(UL.buffer(1.2)).difference(PLAZA.buffer(4)).buffer(-1);oe=m['z'] in('oeste',) or i in(6,0,62);mil=i in(21,49)
    if G.is_empty:continue
    x0,z0,x1,z1=G.bounds;prepare(G);N=int(G.area/(150 if oe else 110 if not mil else 260))
    for _ in range(N*3):
        x,z=u(x0,x1),u(z0,z1)
        if not G.contains(Point(x,z)) or tapa(x,z):continue
        es=r.choices(['laurel','eucalipto','acacia','pino','palma','adelfa','matorral'],[3,1.5,3,3 if oe else .6,1,1,1.5])[0];N-=intenta(es,x,z,2.5,rg(),u(.7,1.1),casa=1) if es in('adelfa','matorral') else arbol(es,x,z,6,u(.8,1.15),joven=.3,casa=1)
        if N<=0:break
# --- bungalows de la ladera (fotos 51 y 143): en las filas que abancala SUELO; si aún no están, a voleo
BUN=C65.get('bungalows') or [];BUN=[(b['x'],b['z'],b.get('g'),b.get('y'),b.get('v',b.get('variante',0))) if isinstance(b,dict) else (*b,*[None]*(5-len(b))) for b in BUN];suelto=not BUN
if suelto:
    LAD=Polygon([(452,205),(500,196),(541,214),(545,300),(566,342),(556,384),(520,392),(478,352),(450,300)]);CARR=UC.buffer(1);prepare(CARR)
    for _ in range(9000):
        x,z=u(450,570),u(196,392)
        if LAD.contains(Point(x,z)) and 7<alt(x,z)<52 and all(math.dist((x,z),b[:2])>=15.5 for b in BUN) and not CARR.intersects(Point(x,z).buffer(6.5)) and not len(TB.query(Point(x,z).buffer(7),'intersects')):BUN.append((x,z,None,None,0))
        if len(BUN)>=27:break
hv=(lambda m:m.get('v',1))(nodo("const m=await import(process.cwd()+'/gen/heroes/bungalow.mjs');console.log(JSON.stringify({v:typeof m.variantes==='number'?m.variantes:1}))",{}));ys=sorted(alt(b[0],b[1]) for b in BUN);corte=ys[int(len(ys)*.6)] if ys else 0
for x,z,g,y,v in BUN:
    if g is None:gx=alt(x+5,z)-alt(x-5,z);gz=alt(x,z+5)-alt(x,z-5);g=math.atan2(1.0+max(0,-gx)*.25,max(-.5,min(.5,-gz*.12)))
    if y is None:y=max(alt(x+math.sin(g)*d+math.cos(g)*l,z+math.cos(g)*d-math.sin(g)*l) for d,l in((1.5,-3),(1.5,3),(-2,0)))+(.15 if suelto else .06)
    v=int(v or 0) or int(hv>1 and alt(x,z)>corte);pon('bungalow',x,z,g,1,y=round(y,2),c=[round(q,2) for q in r.choice([(.32,.45,.42),(.3,.42,.52),(.5,.36,.24),(.35,.5,.38)])],**(dict(v=v) if v else {}));ocupa(x,z,11)
print('bungalows',len(BUN),'a voleo' if suelto else 'en las filas de calles65')
# --- monte: pinares, ladera del Quemado, matas
rng=np.random.default_rng(5);import cv2
ru=cv2.resize(rng.normal(0,1,(60,60)).astype(np.float32),(1200,1200),interpolation=cv2.INTER_CUBIC);ruido=lambda x,z:float(ru[int((z+1200)/2.2)%1200,int((x+1200)/2.2)%1200])
UCA=UC.buffer(1.5);prepare(UC);prepare(UCA);campo=lambda x,z:clase(x,z) in('monte','campo','solar','arcen','descampado')
def pinar(P,N,d,e0,e1,cota=4,pm=.95,calvas=-1.1,tr=30,casa=2.2,es='pino'):
    x0,z0,x1,z1=P.bounds;prepare(P);n=0
    for _ in range(N*tr):
        if n>=N:break
        x,z=u(x0,x1),u(z0,z1)
        if P.contains(Point(x,z)) and alt(x,z)>=cota and pend(x,z)<=pm and ruido(x,z)>calvas and campo(x,z) and not UCA.contains(Point(x,z)):
            n+=intenta(es,x,z,d,rg(),u(e0,e1),casa=casa)
    return n
_P=lambda k,p:unary_union([Polygon(q).buffer(0) for q in C65[k]]) if C65.get(k) else Polygon(p)
LOMA=_P('pinar',[(330,-330),(520,-345),(640,-325),(690,-290),(690,-120),(640,-70),(600,-20),(540,20),(480,-60),(400,-140),(330,-190)]);MV=[mundo(M5,x,z) for x,z in((mx0-6,mz0-34),(mx1+6,mz0-34),(mx1+6,mz0),(mx0-6,mz0))];LOMA=LOMA.difference(Polygon(MV).buffer(6)).difference(Point(POR['villa_roca']['x'],POR['villa_roca']['z']).buffer(25))
BAJO=_P('pinar_hotel',[(495,35),(560,32),(600,70),(590,110),(520,105)]).difference(Polygon([mundo(M5,*p) for p in((mx0-3,mz0),(mx1+3,mz0),(mx1+3,26),(mx0-3,26))]))
IGL=Polygon([(-250,60),(-60,60),(-25,120),(-20,250),(-60,290),(-150,290),(-250,230)]);print('pinares: puerto',pinar(LOMA,1500,4.3,1.2,1.6,38),'oeste',pinar(Polygon([(-420,120),(-290,140),(-290,330),(-420,380)]),240,4.1,.8,1.2),'club',pinar(Polygon([(535,112),(612,112),(600,150),(588,192),(545,205),(530,160)]),70,3,.6,1,3,1.2,-9,90,1.2),'hotel',pinar(BAJO,170,2.9,.48,.8,3,1.4,-9,90,1.2),'iglesia',pinar(IGL,340,4.6,1.05,1.45,4,.95,-9,60),pinar(IGL,8,9,1.0,1.15,es='eucalipto'))
# ladera del Quemado (143, 149, 51): mata oscura en manchas y arbolillos en los barrancos
QU=_P('ladera',[(436,60),(470,40),(560,60),(612,112),(600,150),(585,200),(600,320),(612,400),(560,440),(480,420),(436,330)]);prepare(QU);n=nt=0;barr=lambda x,z,R=16:sum(alt(x+math.cos(a)*R,z+math.sin(a)*R) for a in np.arange(0,6.28,.785))/8-alt(x,z)
for _ in range(60000):
    if n>=2000 and nt>=150:break
    x,z=u(378,700),u(20,440);h=alt(x,z)
    if h<3.2 or not QU.contains(Point(x,z)) or not campo(x,z) or UC.contains(Point(x,z)):continue
    b=barr(x,z)
    if nt<150 and b>.9 and r.random()<.5:nt+=arbol(r.choice(('acacia','laurel','pino','laurel')),x,z,3,u(.45,.75),joven=1,casa=2.4)
    elif n<2000 and r.random()<(1 if ruido(x*2.3,z*2.3)>-.25 or b>.6 else .22):n+=intenta('matorral',x,z,1.15,rg(),1.15+r.random()**1.5*1.5,casa=.7)
print('ladera del Quemado',n,'matas',nt,'arbolillos')
TOW=UC.buffer(150);prepare(TOW);cu=dict(chumbera=0,pita=0,matorral=0);MA=dict(chumbera=430,pita=380,matorral=3000)
for _ in range(60000):
    x,z=u(-650,1350),u(-900,1050);h=alt(x,z)
    if h<2.5 or not campo(x,z):continue
    p=pend(x,z);cer=TOW.contains(Point(x,z));f=(.25 if p<.12 else .5 if p<.35 else 1)*(1 if cer else .3)
    if r.random()>f or p>1.5:continue
    es=r.choices(['matorral','chumbera','pita'],[6,1.1 if p>.12 else .5,1 if p>.2 else .3])[0]
    if cu[es]>=MA[es] or UC.contains(Point(x,z)) or ruido(x,z)<-.4 and r.random()<.8:continue
    cu[es]+=intenta(es,x,z,{'matorral':1.6,'chumbera':3,'pita':2}[es],rg(),u(.6,1.25),casa=.8)
    if es!='matorral' and r.random()<.6: # crecen en grupos
        for k in range(r.randrange(1,4)):a=rg();d=u(1.4,3.6);xx,zz=x+math.cos(a)*d,z+math.sin(a)*d;cu[es]+=alt(xx,zz)>2.5 and campo(xx,zz) and not UC.contains(Point(xx,zz)) and intenta(es,xx,zz,1.6,rg(),u(.5,1),casa=.6)
C=next(c for c in CS if c['t']=='cementerio')['p']
for a,b in zip(C,C[1:]+C[:1]):
    for t in(.12,.37,.63,.88):n=math.dist(a,b);x,z=a[0]+(b[0]-a[0])*t-(b[1]-a[1])/n*2.2,a[1]+(b[1]-a[1])*t+(b[0]-a[0])/n*2.2;intenta('cipres',x,z,3,0,u(.8,1.1),casa=0)
# --- ningún cable suelto: cada punta, en un poste o en un muro
Q=[(o['x'],o['z']) for o in O if o['id']=='poste_luz'];TQ=STRtree([Point(p) for p in Q]);sujeto=lambda x,z:len(TQ.query(Point(x,z).buffer(1.2),'intersects'))>0 or len(TB.query(Point(x,z).buffer(.4),'intersects'))>0
n=len(CB);CB=[c for c in CB if sujeto(*c[:2]) and sujeto(*c[2:4])]
open(D+'objetos.json','w').write('[\n'+',\n'.join(json.dumps(o,separators=(',',':')) for o in O)+'\n]\n');json.dump(CB,open(D+'cables.json','w'),separators=(',',':'))
from collections import Counter
print(len(O),dict(Counter(o['id'] for o in O)),len(CB),'cables;',n-len(CB),'sueltos quitados;',NC[0],'coches')
