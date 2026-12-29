# Corrige el plano del pueblo con la vista aérea de 1942, el plano de calles de 1950 y las fotos de los sesenta. Se pasa UNA vez sobre datos/{calles,manzanas,casas}.json
# (si ya está hecho, no toca nada; para repetirlo, recuperar antes esos tres ficheros de git). Reutiliza la parcelación de solares.py.
#  · abre la calle que faltaba: la prolongación del Campo de Deportes, de Bocoya a la Paz (1950), y parte en dos la manzana hueca que la tapaba
#  · los solares tapiados eran relleno: se vuelven casas. Los corazones de manzana, que estaban vacíos, se llenan de cuerpos traseros y patios
#  · borde este: fuera las dos hileras inventadas bajo el mirador (eran bancales con huerta y árboles) y dentro las casas que cuelgan sobre la cala
#  · camino de ribera y casillas, por la costa nueva
import os,sys,json,math,random
AQ=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,AQ);RP=AQ+'/../datos/'
J=lambda f:json.load(open(RP+f))
CS=J('casas.json')
if any(o.get('pl65') for o in CS):print('el plano ya está corregido');sys.exit()
import costa65
from shapely.geometry import Polygon,LineString,Point,box
from shapely.ops import unary_union,split
from shapely import affinity
esc=lambda f,o:open(RP+f,'w').write(json.dumps(o,ensure_ascii=False,**({} if f!='casas.json' else dict(separators=(',',':')))))
# --- calles
CA=J('calles.json');MZ=J('manzanas.json');cal=lambda n:next(c for c in CA if c['n']==n)
def nudo(c,p): # mete un vértice en la calle c, en el punto más cercano a p
    l=LineString(c['p']);s=l.project(Point(p));q=l.interpolate(s);v=[round(q.x,1),round(q.y,1)];k=next(i for i in range(1,len(c['p'])) if l.project(Point(c['p'][i]))>s);c['p'].insert(k,v);return v
A=nudo(cal('Calle de Bocoya'),(60,28.2));B_=nudo(cal('Calle de la Paz'),(35.5,142.4));NUE=[A,[round(A[0]-4.4,1),round(A[1]+17.4,1)],B_]
CA.append(dict(n='Prolongación del Campo de Deportes',w=9,t='asf',c=5.2,a=None,hoy=None,p=NUE,z=1))
r=cal('Camino de ribera');r['p']=[[740.,-373.9],[742.,-350.]]+[list(map(float,p)) for p in costa65.RIBERA]+[[806.,-87.]]
m=MZ['man'][4];T=[q for q in Polygon(m['p']).difference(LineString([NUE[0]]+NUE[1:]).buffer(4.5,cap_style='square',join_style='mitre')).geoms if q.area>300];T.sort(key=lambda q:-q.centroid.x)
P2=lambda g:[[round(x,2),round(z,2)] for x,z in list(g.exterior.coords)[:-1]]
assert len(T)==2;m['p']=P2(T[0]);m['area']=round(T[0].area);MZ['man'].append(dict(z='centro',p=P2(T[1]),area=round(T[1].area),nueva=1))
esc('calles.json',CA);esc('manzanas.json',MZ)
# --- fuera lo que estorba o era inventado
cen=lambda o:Polygon(o['p']).centroid;QU={}
def fuera(o,por):QU[id(o)]=por
ZB=[Polygon(MZ['man'][i]['p']).buffer(1) for i in(109,110)];NB=LineString(NUE).buffer(4.6,cap_style='square')
for o in CS:
    c=cen(o);P=Polygon(o['p']).buffer(0)
    if o['t']=='solar' and o['s']!=25:fuera(o,'solar inventado')
    elif o['t'] not in('recinto','cementerio') and any(z.contains(c) for z in ZB):fuera(o,'eran bancales')
    elif o['t'] not in('recinto','cementerio') and P.intersection(NB).area>1:fuera(o,'pisa la calle nueva')
    elif o['t']=='cubo' and c.x>700 and not costa65.TODO.contains(c):fuera(o,'en el agua')
    elif o.get('calle')=='Camino de la ribera':fuera(o,'casilla, se rehace')
for x,z,t in((511,471,'nave'),(455,451,'nave'),(364,121,'nave'),(366,110,'nave'),(340,123,'comercio')):
    for o in CS:
        if o['t']==t and math.dist(cen(o).coords[0],(x,z))<4:fuera(o,'mal puesto en el borde de la cala')
from collections import Counter
print(Counter(QU.values()));SOL=[o for o in CS if QU.get(id(o))=='solar inventado'];CS=[o for o in CS if id(o) not in QU]
esc('casas.json',CS)
# --- la parcelación de solares.py, sin su cuerpo principal
src=open(AQ+'/solares.py').read();i=src.index("if '--retoques' in sys.argv:");j=src.index('C=[]\ndef pr(l)');k=src.index('RAS={');RB=costa65.RIBERA
G={'__name__':'solares','__file__':AQ+'/solares.py'};exec(src[:i]+src[j:k],G);G['RIBERA']=RB
random.seed(1942);pol=lambda q:Polygon(q).buffer(0);HERO0=G['HERO'];NEW=[];pr=G['pr'];polis=G['polis'];ccw=G['ccw'];CALZ=G['BAN']
def ocupa():return unary_union([pol(o.get('lote',o['p'])).buffer(.02) for o in CS+NEW if o['t'] not in('patio',)])
def pon(t,z,g,calle='',pl=1,fr=None,**k):
    g=ccw(g if isinstance(g,Polygon) else Polygon(g));L=G['lados'](g)
    if fr is None: # frente: el lado más cercano a una calle
        fr=[min(range(len(L)),key=lambda i:G['calle']((L[i][0][0]+L[i][1][0])/2,(L[i][0][1]+L[i][1][1])/2)[1]-min(3,math.dist(*L[i]))*.6)]
    o=dict(z=z,t=t,pl=pl,calle=calle,s=random.randrange(1,10**6),fr=fr,p=pr(g),pl65=1);o['w']=round(math.dist(*G['lados'](Polygon(o['p']))[fr[0]]),2) if fr else 0;o.update(k);NEW.append(o);return o
# --- borde este, sobre la cala
OC=ocupa();lib=lambda g:G['mayor'](Polygon(g).difference(unary_union([OC.buffer(.1),CALZ.buffer(.1),HERO0.buffer(.3)])))
# tejados de chapa clara, como se ven en la vista aérea
pon('nave','centro',[(342.4,89.4),(371,93.8),(369.4,106),(340.3,102)],'Avenida de José Antonio',s=1951);pon('nave','centro',[(338.9,109),(367,113.2),(365.2,125),(336.9,121)],'Avenida de José Antonio',s=1954)
pon('cubo','centro',[(371.8,97),(377.4,102.4),(374.8,126.6),(368.3,125.6)]);pon('cubo','centro',[(347.4,71.5),(353.6,73),(370.6,91.4),(344.8,87.6)],'Avenida de José Antonio')
pon('solar','centro',[(348,60.5),(383,81.5),(374,92.6),(371.2,91.6),(353.8,72.6),(347.2,71)],fr=[],h=1.6)
o=NEW[-1];o['fr']=[i for i,(a,b) in enumerate(G['lados'](Polygon(o['p']))) if not (max(math.dist(a,(371.2,91.6)),math.dist(b,(353.8,72.6)))<1 or max(math.dist(b,(371.2,91.6)),math.dist(a,(353.8,72.6)))<1)]
g=lib([(320.8,200.4),(336,203.4),(334,215.6),(317.6,211.4)]);print('casa del hueco',g.area,g.wkt[:200]);o=G['casa'](g,Polygon(g),'centro',None,1);o['pl65']=1;NEW.append(o)
for k in range(3): # el edificio largo de tres casas, con el jardín detrás
    e=lambda s,t:(336.6-5.6*s+8.6*t,275.8+31.4*s+2.*t);pon('vivienda','centro',lib([e(k/3+.002,0),e(k/3+.002,1),e((k+1)/3-.002,1),e((k+1)/3-.002,0)]),'Calle Tetuán',pl=2 if k!=1 else 1)
CD=LineString(cal('Calle Cádiz')['p']);print('Cádiz',[p for p in CD.coords if p[0]>430])
def hilera(l,lado,s0,s1,anchos,fondos,z,calle,hueco=0,sep=0):
    s=s0;k=0
    while s<s1-4:
        w=anchos[k%len(anchos)];d=fondos[k%len(fondos)];a,b=l.interpolate(s),l.interpolate(min(s1,s+w));t=((b.x-a.x)/a.distance(b),(b.y-a.y)/a.distance(b));n=(t[1]*lado,-t[0]*lado);e=lambda u,v:(a.x+t[0]*u+n[0]*v,a.y+t[1]*u+n[1]*v);W=a.distance(b)
        g=lib([e(.03,sep),e(W-.03,sep),e(W-.03,sep+d),e(.03,sep+d)])
        if g is not None and g.area>22 and g.minimum_clearance>3:
            g=ccw(g.simplify(.1));L=G['lados'](g);pon('vivienda' if k%3 else 'comercio',z,g,calle,pl=[1,1,2,1,1,2,1][k%7],fr=[min(range(len(L)),key=lambda i:l.distance(Point((L[i][0][0]+L[i][1][0])/2,(L[i][0][1]+L[i][1][1])/2)))])
        s+=w+(hueco if k%4==3 else 0);k+=1
sx=lambda x:min((CD.project(Point(x,z)) for z in range(440,500)),key=lambda s:abs(CD.interpolate(s).x-x));w2=cal('Calle Cádiz')['w']/2
d0=1 if CD.interpolate(sx(520)).x>CD.interpolate(sx(480)).x else -1
hilera(CD if d0>0 else LineString(list(CD.coords)[::-1]),1,*( (sx(447),sx(551)) if d0>0 else (CD.length-sx(447),CD.length-sx(551))),[10.5,9,8,11,9.5,12,7.5],[13,8.5,10,9,12,9.5,8],'este','Calle Cádiz',2.6,w2)
hilera(CD if d0>0 else LineString(list(CD.coords)[::-1]),-1,*( (sx(488),sx(536)) if d0>0 else (CD.length-sx(488),CD.length-sx(536))),[9,11,8,10],[7,6.6,7.4],'este','Calle Cádiz',2,w2)
# --- bancales con huerta entre el mirador y la calle Cádiz: muros bajos de piedra, con el paso de la escalera
H1=[(371.6,412),(397,418.6),(395.6,424.4),(375.4,418.8)];H2=[(400,419.4),(465,435.6),(462.6,443.4),(446,451.6),(399,428.4)];H3=[(377,422.4),(394.8,427.6),(393.6,430.6),(379.6,425)]
for h in(H1,H2):pon('solar','este',h,'Calle del Mirador',fr=list(range(len(h))),h=.95)
pon('solar','este',[(372.5,402.9),(420.9,414.5),(467.5,426.6),(467.2,427.5),(420.7,415.4),(372.3,403.8)],'Calle del Mirador',fr=[],h=.7);o=NEW[-1];L=G['lados'](Polygon(o['p']));o['fr']=[i for i in range(len(L)) if math.dist(*L[i])>20 and G['nor'](*L[i])[1]<0]
# --- manzanas: huecos de fachada y corazones
LLENA={4,1,9,43,60,70,88,98,72,52,51,34,63,11,13,10,len(MZ['man'])-1};BL=[pol(m['p']) for m in MZ['man']]
for o in SOL:
    c=cen(o)
    for i,b in enumerate(BL):
        if b.buffer(1).contains(c):LLENA.add(i)
JUN=box(196,100,246,158);nue=0;tra=0;PAT0=[o for o in CS if o['t']=='patio']
for i in sorted(LLENA):
    m=MZ['man'][i];B=BL[i];z=m['z'] or 'moro'
    if i in(0,21,49,62,109,110) or z=='oeste':continue # recintos y bancales: mandan las manchas del plano
    oc=ocupa();G['HERO']=unary_union([HERO0,oc,JUN])
    for o in G['parcela'](B,z,hueco=lambda d:1):
        if o['t'] in('solar','patio'):continue
        o['pl65']=1;NEW.append(o);nue+=1
    # corazón: cuadrícula girada con la manzana, dos de cada tres celdas construidas
    F=B.buffer(-1.2).difference(unary_union([ocupa().buffer(.03),HERO0.buffer(3),JUN,CALZ]));r=B.minimum_rotated_rectangle;c=list(r.exterior.coords);k=max(range(4),key=lambda q:math.dist(c[q],c[q+1]));an=math.degrees(math.atan2(c[k+1][1]-c[k][1],c[k+1][0]-c[k][0]))
    for Q in polis(F):
        if Q.area<55:continue
        R=affinity.rotate(Q,-an,origin=(0,0));x0,z0,x1,z1=R.bounds;y=z0;fila=0
        while y<z1:
            d=random.uniform(6,8.6);x=x0-random.uniform(0,6)
            while x<x1:
                w=random.uniform(6.5,11.5);g=G['mayor'](R.intersection(box(x,y,x+w-.05,y+d-.05)));x+=w
                if g is None or g.area<22 or random.random()>.66:continue
                g=G['limpia'](g)
                if g is None or g.area<22 or g.minimum_clearance<2.6 or len(g.exterior.coords)>9:continue
                g=affinity.rotate(g,an,origin=(0,0));a=g.centroid
                if G['pend'](a.x,a.y)>.3:continue
                g=ccw(g);L=G['lados'](g);vec=ocupa() if False else None
                pon('trasera',z,g,'',pl=2 if random.random()<.12 else 1,fr=[max(range(len(L)),key=lambda q:math.dist(*L[q])+random.uniform(0,3))]);tra+=1
            y+=d;fila+=1
print('casas nuevas',nue,'cuerpos traseros',tra)
CS=[o for o in CS if not(o['t']=='patio' and any(b.contains(cen(o)) for i,b in enumerate(BL) if i in LLENA))]
# --- casillas del camino de ribera y el caserío al pie del morro (vista aérea)
CS+=NEW;G['HERO']=HERO0;rr=random.Random(53);l=LineString(RB);t=30;n=0
while t<l.length-16:
    w=rr.uniform(5.2,7.4);p=l.interpolate(t+w/2);e=l.interpolate(t+w/2+1);u=(e.x-p.x,e.y-p.y);n_=(-u[1],u[0])
    if costa65.tierra.contains(Point(p.x+u[1]*9,p.y-u[0]*9)) and p.x+u[1]*9<p.x+n_[0]*9:n_=(u[1],-u[0])
    f=rr.uniform(4.4,5.4);q=lambda a,b:(p.x+u[0]*a+n_[0]*b,p.y+u[1]*a+n_[1]*b);g=Polygon([q(-w/2,4.6),q(w/2,4.6),q(w/2,4.6+f),q(-w/2,4.6+f)])
    if g.minimum_clearance>3 and l.distance(g)>4 and costa65.tierra.contains(g) and not any(pol(o['p']).intersects(g) for o in CS if o['t']=='cubo'):CS.append(dict(t='cubo',z='campo',p=pr(ccw(g)),fr=[min(range(4),key=lambda i:l.distance(LineString(G['lados'](ccw(g))[i]).centroid))],pl=1,s=rr.randrange(10**6),calle='Camino de la ribera',w=round(w,2),pl65=1));n+=1
    t+=w+rr.choice([.8,1.2,34,48,64])
for x,z,g_ in((771,-199,.5),(770,-212,.9),(787,-203,.3),(762,-216,1.1)): # el caserío del recodo, entre la ribera y la peña
    g=affinity.rotate(box(x-3.1,z-2.6,x+3.1,z+2.6),math.degrees(g_),origin=(x,z));g=ccw(g);CS.append(dict(t='cubo',z='campo',p=pr(g),fr=[min(range(4),key=lambda i:l.distance(LineString(G['lados'](g)[i]).centroid))],pl=1,s=rr.randrange(10**6),calle='Camino de la ribera',w=6.2,pl65=1))
print('casillas',n,'total',len(CS),Counter(o['t'] for o in CS));esc('casas.json',CS)
