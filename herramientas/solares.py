# Solares de 1965: parcela las manzanas y coloca los edificios sueltos del plano de 1943 -> repo/datos/casas.json
# --zona=x0,z0,x1,z1  sólo cambia las casas de ese rectángulo; las demás se quedan como están en casas.json, en su orden (así no baila el resto del pueblo)
# --retoques          no parcela nada: sólo aplica retoques() sobre casas.json
import json,math,os,random,subprocess,sys
import numpy as np,cv2
from shapely.geometry import Polygon,LineString,Point,MultiPolygon,MultiLineString,GeometryCollection,box
from shapely.ops import unary_union,substring,linemerge
from shapely import affinity,STRtree
R=os.path.expanduser('~/alh/');D=R+'repo/datos/';random.seed(1965)
subprocess.run(['node',R+'repo/herramientas/huellas.mjs'],check=True)
HU=json.load(open(R+'raw/huellas.json'));cl=lambda L:L['id']+':'+L['op']['variante'] if L.get('op') else L['id'];MZ=json.load(open(D+'manzanas.json'));CA=json.load(open(D+'calles.json'));LU=json.load(open(D+'lugares.json'))
HU.setdefault('cine',dict(h=[[[-9,-30],[9,-30],[9,0],[-9,0]]],a=[]));HU.setdefault('mercado',dict(h=[[[-19,-34],[19,-34],[19,0],[-19,0]]],a=[]))
# --- relieve
A=np.load(R+'raw/dem.npy',mmap_mode='r');n14=2**14;KX=111320*math.cos(math.radians(35.246));KY=110950
def alt(x,z):
    la=35.2460-z/KY;lo=-3.9330+x/KX
    u=((lo+180)/360*n14-8009)*256;v=((1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n14-6471)*256
    i=int(u);j=int(v);a=u-i;b=v-j;B=A[j:j+2,i:i+2];return float((B[0,0]*(1-a)+B[0,1]*a)*(1-b)+(B[1,0]*(1-a)+B[1,1]*a)*b)
def pend(x,z,e=10):return math.hypot(alt(x+e,z)-alt(x-e,z),alt(x,z+e)-alt(x,z-e))/(2*e)
def polis(g):
    if g.is_empty:return []
    if isinstance(g,Polygon):return [g]
    return [q for h in getattr(g,'geoms',[]) for q in polis(h)]
def mayor(g):return max(polis(g),key=lambda q:q.area,default=None)
def mundo(L,P):
    g=L['g'];e=L.get('e',1);c,s=math.cos(g)*e,math.sin(g)*e
    return Polygon([(L['x']+c*x+s*z,L['z']-s*x+c*z) for x,z in P]).buffer(0)
# --- calles
SEG=[(LineString(q['p']),q) for q in CA if len(q['p'])>1];ARB=STRtree([s for s,_ in SEG])
def calle(x,z):
    i=ARB.nearest(Point(x,z));p=Point(x,z);b=min((k for k in ARB.query(p.buffer(18))),key=lambda k:SEG[k][0].distance(p)-SEG[k][1]['w']/2,default=i);return SEG[b][1],SEG[b][0].distance(p)
BAN=unary_union([s.buffer(q['w']/2,cap_style='flat',join_style='mitre',mitre_limit=2) for s,q in SEG]+[Point(x,z).buffer(r) for x,z,_,r,_ in MZ['rot']])
NOB=['Calle Alhucemas','Calle del Soldado Español','Calle General Primo de Rivera','Avenida de José Antonio','Calle General Franco','Avenida del 23 de Septiembre','Avenida de Marruecos','Calle Cristóbal Colón','Calle de la Paz']
COM={'Calle Alhucemas':.78,'Calle del Soldado Español':.72,'Calle General Primo de Rivera':.6,'Calle General Franco':.5,'Avenida de José Antonio':.45,'Calle Cristóbal Colón':.4,'Avenida de Marruecos':.35,'Avenida del 23 de Septiembre':.3,'Calle de la Paz':.25,'Calle Teniente Cardeñosa':.3,'Calle Alférez Navas':.3}
RIF=(422,546) # la farola
# --- plano de 1943
K=cv2.imread(R+'raw/plano43_osm.png');BX,BZ=-1200,-1000;g=K.max(2)
neg=((g<120)*255).astype(np.uint8);neg[K.sum(2)==0]=0
neg=cv2.morphologyEx(neg,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8));neg=cv2.morphologyEx(neg,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
def negro(P):
    m=np.zeros(neg.shape,np.uint8);x0,z0,x1,z1=P.bounds;a,b=int((x0-BX)*2)-1,int((z0-BZ)*2)-1;c,d=int((x1-BX)*2)+2,int((z1-BZ)*2)+2
    if a<0 or b<0 or c>=neg.shape[1] or d>=neg.shape[0]:return 0
    m=np.zeros((d-b,c-a),np.uint8);cv2.fillPoly(m,[np.array([[(x-BX)*2-a,(z-BZ)*2-b] for x,z in P.exterior.coords],np.int32)],1);return float((neg[b:d,a:c]>0)[m>0].mean()) if m.any() else 0
# --- cine: esquina de la calle Alhucemas con fachada larga a la calle que la cruza
PLAZA=Polygon([(408.6,567.3),(390.3,540.2),(398.5,535.5),(415.6,525),(425.8,516.2),(430,508),(437,510.5),(441.2,550.3),(444.3,560),(436,561),(427.5,561),(419,566)]) # la plaza del Rif, de fachada a fachada
EXPL=Polygon([(437,510.5),(430,508),(441,486.5),(451,489),(454,508.7)]) # explanada de delante del mercado (foto 100)
hero=[];
def pon_heroes():
    hero.clear()
    for L in LU:
        if L.get('pendiente') or cl(L) not in HU:continue
        for h in HU[cl(L)]['h']:hero.append((L['id'],mundo(L,h)))
pon_heroes()
def lados(P):
    c=list(P.exterior.coords)[:-1];return [(c[i],c[(i+1)%len(c)]) for i in range(len(c))]
def ccw(P):
    c=list(P.exterior.coords)[:-1];a=sum(c[i][0]*c[(i+1)%len(c)][1]-c[(i+1)%len(c)][0]*c[i][1] for i in range(len(c)))
    return Polygon(c if a>0 else c[::-1])   # x derecha, z abajo: con a>0 la normal exterior de a->b es (dz,-dx)
def nor(a,b):
    l=math.dist(a,b) or 1;return ((b[1]-a[1])/l,-(b[0]-a[0])/l)
def limpia(P,t=.25):
    P=mayor(P.buffer(-.35,join_style='mitre').buffer(.35,join_style='mitre',mitre_limit=3));
    if P is None:return None
    P=ccw(P.simplify(t));return P if P.area>1 else None
cin=next(l for l in LU if l['id']=='cine');mejor=None # origen en la esquina redonda: bisectriz hacia fuera, 30 m a la derecha y 18 a la izquierda
for m in MZ['man']:
    if m['z'] not in('centro','este','sur') or m['area']<800:continue
    B=ccw(Polygon(m['p']).simplify(.5));c=list(B.exterior.coords)[:-1]
    for i in range(len(c)):
        v=c[i];u=c[i-1];w=c[(i+1)%len(c)]
        if math.dist(u,v)<30.5 or math.dist(v,w)<18.5:continue
        a,b=nor(u,v),nor(v,w);an=math.degrees(math.acos(max(-1,min(1,a[0]*b[0]+a[1]*b[1]))));bi=(a[0]+b[0],a[1]+b[1]);k=math.hypot(*bi);bi=(bi[0]/k,bi[1]/k)
        q,_=calle((u[0]+v[0])/2,(u[1]+v[1])/2);q2,_=calle((v[0]+w[0])/2,(v[1]+w[1])/2)
        if not 72<an<108 or 'Alhucemas' not in q['n']+q2['n']:continue
        o=(v[0]-bi[0]*2.3,v[1]-bi[1]*2.3);gi=math.atan2(*bi);H=mundo(dict(x=o[0],z=o[1],g=gi),HU['cine']['h'][0]);f=H.difference(B.buffer(.6)).area;k=sum(H.intersection(h).area for _,h in hero)
        s=-f*2-k*5-math.dist(o,RIF)*.12+min(q['w'],q2['w'])
        if mejor is None or s>mejor[0]:mejor=(s,o,gi,q['n']+' / '+q2['n'],round(f,1),round(k,1))
if 'clinica' in HU and not any(l['id']=='clinica' for l in LU): # esquina del borde que mira a la bahía
    best=None
    for m in MZ['man']:
        if m['z']not in('este','centro') or m['area']<500:continue
        B=ccw(Polygon(m['p']).simplify(.5))
        for a,b in lados(B):
            L=math.dist(a,b)
            if L<20.5:continue
            n=nor(a,b);t=((a[0]-b[0])/L,(a[1]-b[1])/L);g_=math.atan2(*n)
            for d in(11.2,L-9.2):
                o=(b[0]+t[0]*d-n[0]*3.7,b[1]+t[1]*d-n[1]*3.7);H=mundo(dict(x=o[0],z=o[1],g=g_),HU['clinica']['h'][0]);s=o[0]*.3-H.difference(B.buffer(.6)).area-sum(H.intersection(h).area for _,h in hero)*3-H.intersection(PLAZA).area*3-(abs(o[1]-420)*.15)
                if best is None or s>best[0]:best=(s,o,g_)
    LU.append(dict(id='clinica',x=round(best[1][0],2),z=round(best[1][1],2),g=round(best[2],3),n='Clínica Médico-Quirúrgica Española'));print('clinica',best)
if 'x' not in cin or '--cine' in sys.argv:print('cine',mejor);cin.update(x=round(mejor[1][0],2),z=round(mejor[1][1],2),g=round(mejor[2],3));cin.pop('pendiente',None) # ya puesto, no se mueve
open(D+'lugares.json','w').write('[\n'+',\n'.join(json.dumps(l,ensure_ascii=False,separators=(',',':')) for l in LU)+'\n]\n');pon_heroes()
HERO=unary_union([h for i,h in hero if i!='farola_rif']+[PLAZA.buffer(-.4)]);PARQ=[h for i,h in hero if i=='parque'][0]
def retoques(C): # correcciones a mano, que se pueden repetir sin daño
    cen=lambda o:Polygon(o['p']).centroid.coords[0];cerca=lambda o,x,z,r=3:math.dist(cen(o),(x,z))<r
    fuera=[(217.3,151.7,'comercio','la Junta era exenta (foto 94)'),(-190,-467.9,'nave','montada en otras dos'),(496,-33,'nave','tapa la llegada al Mohamed V (148)'),(480,-7,'nave','lo mismo')]
    for x,z,t,por in fuera:
        for o in [o for o in C if o['t']==t and cerca(o,x,z)]:C.remove(o);print('fuera',t,round(x),round(z),por)
    # alrededor de la plaza del Rif: el bloque de pisos de la 38 y la hilera de dos plantas de la calle de la izquierda (189)
    for x,z,pl,t in[(398,533,3,'vivienda'),(445,561,2,'comercio'),(446,569,2,'vivienda'),(447,577,2,'vivienda'),(448,587,2,'comercio'),(433,581,2,'vivienda'),(437,591,1,'comercio')]:
        o=min((o for o in C if o['t'] in('comercio','vivienda')),key=lambda o:Polygon(o['p']).distance(Point(x,z)))
        if Polygon(o['p']).distance(Point(x,z))<4:o['pl']=pl;o['t']=t;o.update(est='tejera',fijo=1) if pl==3 else None
    # la nave baja de teja que cierra esa calle al fondo (145 y 189); hoy OSM tiene ahí un bloque
    if not any(o.get('calle')=='Calle Ketama' and o['t']=='nave' for o in C):
        P=ccw(Polygon([(443.5,659),(471,646.8),(474.9,655.5),(447.4,667.7)]));L=lados(P);i=next(i for i in range(4) if nor(*L[i])[1]<-.8)
        if not any(Polygon(o['p']).intersection(P).area>1 for o in C):C.append(dict(t='nave',z='sur',p=[[round(x,2),round(z,2)] for x,z in list(P.exterior.coords)[:-1]],fr=[i],pl=1,s=1927,calle='Calle Ketama',w=30.1))
        else:print('no cabe la nave de teja',[(o['t'],o['p'][0]) for o in C if Polygon(o['p']).intersection(P).area>1])
    # lo que quede debajo de un edificio singular que se ha movido (la mezquita se corrió 5 m para no pisar dos calles)
    for n,h in hero:
        if n in('farola_rif','parque') or n.startswith(('quemado','puerto')):continue
        for o in [o for o in C if o['t'] not in('recinto','patio') and Polygon(o['p']).intersection(h).area>3]:C.remove(o);print('fuera',o['t'],[round(v) for v in cen(o)],'debajo de',n)
    # dos casas en el mismo sitio (pasa en el borde de --zona): se queda la mayor
    V=[(o,Polygon(o['p'])) for o in C if o['t'] in('vivienda','comercio','obrero','moro')]
    for i,(a,p) in enumerate(V):
        for b,q in V[i+1:]:
            if p.distance(q)<.1 and p.intersection(q).area>15 and a in C and b in C:
                o=a if p.area<q.area else b;C.remove(o);print('fuera',o['t'],[round(v) for v in cen(o)],'encima de otra')
    # tapia que cierra el callejón entre la iglesia y la escuela (foto 14)
    if not any(o['s']==25 and o['t']=='solar' for o in C):
        P=ccw(Polygon([(56.9,186.4),(56.6,187.35),(51.8,186.1),(52.1,185.15)]));L=lados(P);C.append(dict(t='solar',z='centro',p=[[round(x,2),round(z,2)] for x,z in list(P.exterior.coords)[:-1]],fr=[next(i for i in range(4) if nor(*L[i])[0]>.9)],calle='Calle General Dolla',s=25,pl=0))
    # naves pegadas y paralelas: misma altura, o el alero de una se clava en la otra
    N=[o for o in C if o['t']=='nave'];ej=lambda o:(lambda a,b:math.atan2(b[1]-a[1],b[0]-a[0]))(*max(lados(Polygon(o['p'])),key=lambda q:math.dist(*q)));n=0
    for i,a in enumerate(N):
        for b in N[i+1:]:
            if a['pl']!=b['pl'] and math.dist(cen(a),cen(b))<16 and Polygon(a['p']).distance(Polygon(b['p']))<.6 and abs(math.sin(ej(a)-ej(b)))<.05:a['pl']=b['pl']=1;n+=1
    print('naves igualadas',n)
    # ninguna nave sobre la calzada
    CZ=unary_union([s.buffer(q['c']/2+.6,cap_style='flat') for s,q in SEG])
    for o in N:
        P=Polygon(o['p'])
        if P.intersection(CZ).area<1:continue
        best=None
        for k in range(1,17):
            for g in range(16):
                dx,dz=k*.5*math.cos(g*math.pi/8),k*.5*math.sin(g*math.pi/8);Q=affinity.translate(P,dx,dz)
                if Q.intersection(CZ).area<.2 and not any(q is not o and q['t'] not in('recinto','patio') and Polygon(q['p']).distance(P)<12 and Polygon(q['p']).intersection(Q).area>Polygon(q['p']).intersection(P).area+.5 for q in C):best=(dx,dz);break
            if best:break
        print('nave en la calzada',[round(v) for v in cen(o)],best)
        if best:o['p']=[[round(x+best[0],2),round(z+best[1],2)] for x,z in o['p']]
    # casillas de pescadores en el camino de ribera (fotos 153, 129 y 138), del lado de tierra
    if not any(o.get('calle')=='Camino de la ribera' for o in C):
        rr=random.Random(53);l=LineString(RIBERA);t=14
        while t<l.length-12:
            w=rr.uniform(5.2,7.4);m=l.interpolate(t+w/2);e=l.interpolate(t+w/2+1);u=(e.x-m.x,e.y-m.y);n=(-u[1],u[0]) if tierra_a(m.x-u[1]*20,m.y+u[0]*20)>tierra_a(m.x+u[1]*20,m.y-u[0]*20) else (u[1],-u[0])
            f=rr.uniform(4.4,5.4);q=lambda a,b:(m.x+u[0]*a+n[0]*b,m.y+u[1]*a+n[1]*b);P=ccw(Polygon([q(-w/2,4.6),q(w/2,4.6),q(w/2,4.6+f),q(-w/2,4.6+f)]));L=lados(P);i=max(range(4),key=lambda i:-l.distance(Point((L[i][0][0]+L[i][1][0])/2,(L[i][0][1]+L[i][1][1])/2)))
            if P.minimum_clearance>3 and l.distance(P)>4:C.append(dict(t='cubo',z='campo',p=[[round(x,2),round(z,2)] for x,z in list(P.exterior.coords)[:-1]],fr=[i],pl=1,s=rr.randrange(10**6),calle='Camino de la ribera',w=round(w,2)))
            t+=w+rr.choice([.8,1.2,34,48,64])
        print('casillas',sum(o.get('calle')=='Camino de la ribera' for o in C))
RIBERA=[(752,-321),(775,-280),(805,-240),(838,-214),(812,-185),(800,-145),(804,-86)]
def tierra_a(x,z):return alt(x,z)
if '--retoques' in sys.argv:
    C=json.load(open(D+'casas.json'));retoques(C);json.dump(C,open(D+'casas.json','w'),ensure_ascii=False,separators=(',',':'));sys.exit()
C=[]
def pr(l):return [[round(x,2),round(z,2)] for x,z in list(l.exterior.coords)[:-1]]
def frentes(P,B,seg):
    f=[]
    for i,(a,b) in enumerate(lados(P)):
        n=nor(a,b);m=((a[0]+b[0])/2+n[0]*.7,(a[1]+b[1])/2+n[1]*.7)
        if math.dist(a,b)>1.2 and not B.contains(Point(m)):f.append(i)
    return f
def tiras(P,i,d):
    a,b=lados(P)[i];n=nor(a,b);t=((b[0]-a[0])/math.dist(a,b),(b[1]-a[1])/math.dist(a,b));e=40
    return Polygon([(a[0]-t[0]*e+n[0]*3,a[1]-t[1]*e+n[1]*3),(b[0]+t[0]*e+n[0]*3,b[1]+t[1]*e+n[1]*3),(b[0]+t[0]*e-n[0]*d,b[1]+t[1]*e-n[1]*d),(a[0]-t[0]*e-n[0]*d,a[1]-t[1]*e-n[1]*d)])
PL=dict(centro=[.5,.41,.09],este=[.5,.42,.08],sur=[.66,.32,.02],obrero=[1,0,0],moro=[.72,.28,0],haddu=[.85,.15,0],norte=[.6,.4,0],oeste=[.75,.25,0])
def aplaza(P,i): # ¿ese lado da a la plaza o a la explanada del mercado?
    a,b=lados(P)[i];n=nor(a,b);p=Point((a[0]+b[0])/2+n[0]*2,(a[1]+b[1])/2+n[1]*2);return PLAZA.contains(p) or EXPL.contains(p)
def casa(P,B,z,q,dens,k0=None):
    P=limpia(P)
    if P is None or P.area<24:return
    fr=frentes(P,B,None)
    if not fr:return dict(t='interior',P=P)
    L=lados(P);lon=lambda i:math.dist(*L[i]);mid=lambda i:((L[i][0][0]+L[i][1][0])/2,(L[i][0][1]+L[i][1][1])/2)
    rk={}
    for i in fr:s,_=calle(*mid(i));rk[i]=(lon(i)>3.4)*50+(s['n'] in NOB)*8+s['w']*.8+min(lon(i),14)*.35+aplaza(P,i)*30;
    fr.sort(key=lambda i:-rk[i]);s,_=calle(*mid(fr[0]));s=dict(s,n='Plaza del Rif') if aplaza(P,fr[0]) else s;cx,cz=P.centroid.coords[0];rif=math.dist((cx,cz),RIF)
    pls=PL.get(z,PL['sur']);pl=random.choices([1,2,3],pls)[0]
    if s['n'] in NOB and z in('centro','este') and pl==1 and random.random()<.4:pl=2
    if P.area<45:pl=min(pl,2)
    pc=max(COM.get(s['n'],.09),.8 if rif<85 else .55 if rif<150 else 0) if z not in('moro','haddu','obrero') else .1
    t='comercio' if random.random()<pc else {'moro':'moro','haddu':'moro','obrero':'obrero'}.get(z,'vivienda')
    if t=='vivienda' and z=='sur' and random.random()<.35:t='obrero' if pl==1 else 'vivienda'
    o=dict(z=z or 'campo',t=t,pl=pl,calle=s['n'],s=random.randrange(1,10**6))
    # chaflán en esquina de dos calles
    ch=None
    if z in('centro','este','sur') and len(fr)>1:
        c=list(P.exterior.coords)[:-1];n=len(c)
        for i in range(n):
            if i in fr and (i-1)%n in fr:
                a,b,d=c[i-1],c[i],c[(i+1)%n];v=(a[0]-b[0],a[1]-b[1]);w=(d[0]-b[0],d[1]-b[1]);lv,lw=math.hypot(*v),math.hypot(*w);an=math.degrees(math.acos(max(-1,min(1,(v[0]*w[0]+v[1]*w[1])/lv/lw))))
                if an<125 and lv>7 and lw>7 and random.random()<.5:
                    k=random.uniform(2.1,3.2);p=(b[0]+v[0]/lv*k,b[1]+v[1]/lv*k);r=(b[0]+w[0]/lw*k,b[1]+w[1]/lw*k);c[i:i+1]=[p,r];P2=Polygon(c)
                    if P2.is_valid:
                        P=P2;ch=i;fr=[j if j<i else j+1 for j in fr];o['ch']=i;fr.append(i)
                    break
    L=lados(P);o['fr']=fr
    # cuerpo y patio
    prof=min((mid_d(P,i) for i in fr[:1]),default=9);cu=None;an=None
    if prof>10.2 and P.area>95 and random.random()<(.45 if pl>1 and z=='centro' else .85):
        bd=random.uniform(6.6,8.6) if prof<14 else random.uniform(7.5,9.8);U=[tiras(P,i,bd if j==0 else random.uniform(4,5.2)) for j,i in enumerate(fr) if i!=o.get('ch')]
        H=mayor(P.intersection(unary_union(U)));Q=limpia(P.difference(H),.1) if H else None
        if Q is not None and Q.area>9 and Q.minimum_clearance>.8 and not H.interiors:
            H=ccw(H.simplify(.05));cu=Q
            if random.random()<.55:
                # cuarto del fondo: la tira más alejada de la fachada
                a,b=L[fr[0]];n=nor(a,b);d=[-(x-a[0])*n[0]-(y-a[1])*n[1] for x,y in Q.exterior.coords];w=random.uniform(2.1,2.8)
                an=limpia(Q.intersection(P.difference(tiras(P,fr[0],max(d)-w))),.1)
                if an is not None and (an.area<4 or an.area>Q.area*.62):an=None
            # frentes sobre la planta del cuerpo
            L2=lados(H);nf=[]
            for i in fr:
                a,b=L[i];n=nor(a,b);best=None
                for j,(c,d) in enumerate(L2):
                    m=((c[0]+d[0])/2,(c[1]+d[1])/2);n2=nor(c,d)
                    if n[0]*n2[0]+n[1]*n2[1]>.985 and abs((m[0]-a[0])*n[0]+(m[1]-a[1])*n[1])<.2:
                        if best is None or math.dist(c,d)>math.dist(*L2[best]):best=j
                if best is not None and best not in nf:nf.append(best);(o.__setitem__('ch',best) if i==o.get('ch') else 0)
            if nf:o['lote']=pr(P);P=H;o['fr']=nf
            else:cu=an=None
    o['p']=pr(P)
    if cu is not None:o['cu']=pr(cu)
    if an is not None:o['an']=pr(an)
    o['w']=round(math.dist(*lados(P)[o['fr'][0]]),2);return o
def mid_d(P,i):
    a,b=lados(P)[i];n=nor(a,b);return max(-(x-a[0])*n[0]-(y-a[1])*n[1] for x,y in P.exterior.coords)
def fondo(B,x,z,n):
    g=B.intersection(LineString([(x-n[0]*.3,z-n[1]*.3),(x-n[0]*60,z-n[1]*60)]));g=min(getattr(g,'geoms',[g]),key=lambda q:q.distance(Point(x,z)));return g.length+.3
ANC=dict(centro=(8.2,16),este=(7.6,14.5),sur=(7.6,14),obrero=(7.6,9),moro=(7,12.5),haddu=(7.5,13),norte=(8,13),oeste=(12,18))
def parcela(B,z,dmin=0,hueco=None,solo=None):
    B=ccw(B.simplify(.5));rest=B.difference(HERO.buffer(.25));c=lados(B);n=len(c);cad=[];used=set()
    for i in range(n): # cadenas de lados casi alineados
        a=nor(*c[i-1]);b=nor(*c[i])
        if a[0]*b[0]+a[1]*b[1]<math.cos(math.radians(16)) or not cad:cad.append([i])
        else:cad[-1].append(i)
    if len(cad)>1:
        a=nor(*c[-1]);b=nor(*c[0])
        if a[0]*b[0]+a[1]*b[1]>math.cos(math.radians(16)):cad[0]=cad.pop()+cad[0]
    E=[]
    for k in cad:
        p=[c[k[0]][0]]+[c[i][1] for i in k];l=LineString(p);m=l.interpolate(.5,normalized=True);q,d=calle(m.x,m.y);E.append((q['w']+(6 if q['n'] in NOB else 0)+min(l.length,60)*.12-(30 if d>q['w']/2+4 else 0),l,q))
    E.sort(key=lambda e:-e[0]);out=[]
    for _,l,q in E:
        dn=l.length
        if dn<4:continue
        t=0;P=[];lo,hi=ANC.get(z,(7,12))
        off=l.parallel_offset(.6,'left') if False else None
        # tramos libres
        libre=[];s0=None;pas=.5;N=int(dn/pas)
        def pt(s,k=0):
            a=l.interpolate(max(0,min(dn,s)));e=.4;a0=l.interpolate(max(0,s-e));b0=l.interpolate(min(dn,s+e));nn=nor((a0.x,a0.y),(b0.x,b0.y));return (a.x-nn[0]*k,a.y-nn[1]*k),nn
        for i in range(N+1):
            p,_=pt(i*pas,.8);f=rest.buffer(.05).contains(Point(p))
            if f and s0 is None:s0=i*pas
            if (not f or i==N) and s0 is not None:
                e=i*pas if f else (i-1)*pas+.25
                if e-s0>3.5:libre.append((max(0,s0-.5) if s0<=.5 else s0-.25,dn if dn-e<.9 else e))
                s0=None
        for a,b in libre:
            ww=b-a;m=random.uniform(lo,hi);k=max(1,round(ww/((lo+hi)/2)));v=[random.uniform(lo,hi) for _ in range(k)];f=ww/sum(v);v=[x*f for x in v];cor=[a]
            for x in v:cor.append(cor[-1]+x)
            for i in range(k):
                s1,s2=cor[i],cor[i+1];p1,n1=pt(s1);p2,n2=pt(s2);nn=nor(p1,p2);mm,_=pt((s1+s2)/2);W=fondo(B,*mm,nn)
                d=W if W<15.5 else W/2 if W<33 else random.uniform(12,16.5)
                if z=='obrero':d=W if W<9.5 else W/2 if W<30 else 11
                me=[l.interpolate(v) for v in [s for s in [l.project(Point(x)) for x in l.coords] if s1+.3<s<s2-.3]]
                PP=Polygon([p1]+[(x.x,x.y) for x in me]+[p2,(p2[0]-nn[0]*d,p2[1]-nn[1]*d),(p1[0]-nn[0]*d,p1[1]-nn[1]*d)]).buffer(0)
                PP=mayor(PP.intersection(rest))
                if PP is None or PP.area<24:continue
                rest=rest.difference(PP.buffer(.02));cx,cz=PP.centroid.coords[0];dens=negro(PP)
                pb=hueco(dens) if hueco else 1
                if pend(cx,cz)>.42 or alt(cx,cz)<3:continue
                if random.random()>pb:
                    S=limpia(PP)
                    if S is not None and dens<.9:out.append(dict(t='solar',z=z,p=pr(S),fr=frentes(S,B,None),calle=q['n'],s=random.randrange(10**6),pl=0))
                    continue
                o=casa(PP,B,z,q,dens)
                if o is None:continue
                if o.get('t')=='interior':o=dict(t='patio',z=z,p=pr(o['P']),fr=[],calle=q['n'],s=random.randrange(10**6),pl=0)
                out.append(o)
    for P in polis(rest):
        P=limpia(P)
        if P is None or P.area<14 or P.area>1500:continue
        fr=frentes(P,B,None);out.append(dict(t='patio' if not fr else 'solar',z=z,p=pr(P),fr=fr,calle='',s=random.randrange(10**6),pl=0))
    return out
RAS={0,21,49,62} # manzanas que en realidad son recintos: mandan las manchas del plano
OC=[]
for i,m in enumerate(MZ['man']):
    B=Polygon(m['p']).buffer(0);z=m['z'];cx,cz=B.representative_point().coords[0]
    if i==56 or B.intersection(PARQ).area>.5*B.area:continue
    if z=='oeste' or i==6:continue
    if i in RAS:
        continue
    h=dict(centro=lambda d:.985 if d>.4 else .94,este=lambda d:.98 if d>.4 else .95,sur=lambda d:.97 if d>.4 else .82,obrero=lambda d:1,moro=lambda d:.9,haddu=lambda d:.8,norte=lambda d:.9).get(z,lambda d:.7)
    C+=parcela(B,z or 'moro',hueco=h)
print('en manzanas',len(C))
# --- edificios sueltos del plano
def rects(P): # descompone una mancha en rectángulos orientados
    r=P.minimum_rotated_rectangle;c=list(r.exterior.coords);a=max(range(4),key=lambda i:math.dist(c[i],c[i+1]));an=math.degrees(math.atan2(c[a+1][1]-c[a][1],c[a+1][0]-c[a][0]))
    if P.area/r.area>.80:return [r]
    o=P.centroid;Q=affinity.rotate(P,-an,origin=o);x0,z0,x1,z1=Q.bounds;e=2;M=np.zeros((int((z1-z0)*e)+2,int((x1-x0)*e)+2),np.uint8)
    cv2.fillPoly(M,[np.array([[(x-x0)*e,(z-z0)*e] for x,z in Q.exterior.coords],np.int32)],1);out=[];tot=M.sum()
    for _ in range(8):
        H=np.zeros(M.shape[1],int);best=(0,)
        for j in range(M.shape[0]):
            H=np.where(M[j]>0,H+1,0);st=[]
            for i in range(len(H)+1):
                h=H[i] if i<len(H) else 0;s=i
                while st and st[-1][1]>=h:
                    s,hh=st.pop();ar=hh*(i-s)
                    if ar>best[0]:best=(ar,s,i,j-hh+1,j+1)
                st.append((s,h))
        if best[0]<max(100,tot*.06):break
        _,a0,a1,b0,b1=best;M[b0:b1,a0:a1]=0
        if min(a1-a0,b1-b0)>=8:out.append(affinity.rotate(box(x0+a0/e,z0+b0/e,x0+a1/e,z0+b1/e),an,origin=o))
        if M.sum()<tot*.1:break
    return out
ZP=[(q[0],Polygon(q[1])) for q in MZ['zonas']]
hechos=unary_union([Polygon(o.get('lote',o['p'])).buffer(.6) for o in C]+[Polygon(m['p']) for i,m in enumerate(MZ['man']) if i not in RAS and m['z']!='oeste'])
resto=unary_union([hechos,BAN.buffer(.6),HERO.buffer(1.5),Polygon([(540,40),(720,40),(720,105),(610,112),(600,400),(430,400),(430,120)])]) # en la cala ya no quedaba nada de 1943
ct,_=cv2.findContours(neg,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);sue=0
# cementerio: anillo de tapia
def cont(k):return Polygon([(p[0][0]/2+BX,p[0][1]/2+BZ) for p in k]).buffer(0)
CEM=Polygon([(23,-650),(76,-633),(61,-571),(10,-591)]);TAP=[] # recinto dibujado en el plano de 1943
for k in ct:
    if len(k)<12:continue
    P=mayor(cont(k));x,z=(P.centroid.x,P.centroid.y) if P else (0,0)
    if P is None or P.area<35 or x<-1020 or z<-765 or z>1000 or x>870:continue
    if CEM.buffer(6).contains(P.centroid):continue
    if 440<x<640 and 110<z<340:continue # hoy (1965) son los bungalós y la playa
    for Q in polis(P.simplify(.8).difference(resto).buffer(-1.6).buffer(1.6,join_style='mitre')):
        if Q.area<40:continue
        cx,cz=Q.centroid.coords[0];h=alt(cx,cz)
        if h<2.2 or pend(cx,cz)>.36:continue
        zo=next((n for n,G in ZP if G.contains(Point(cx,cz))),None);r=Q.minimum_rotated_rectangle;c=list(r.exterior.coords);a,b=sorted((math.dist(c[0],c[1]),math.dist(c[1],c[2])))
        if cx>420 and 330<cz<700 and Q.area>250 or (Q.area>420 and a>17 and cz<840 and cx>30 and not(cz<150)):
            ps=parcela(Q.simplify(1.5),'este' if cx>380 else (zo or 'sur'),hueco=lambda d:.95);C+=ps;continue
        RR=[]
        for r in rects(Q.simplify(1)): # lo muy ancho son varias naves pegadas
            c=list(r.exterior.coords);a=max(range(2),key=lambda i:math.dist(c[i],c[i+1]));p0,p1,p2,p3=[c[(a+i)%4] for i in range(4)];k=max(1,math.ceil(math.dist(p1,p2)/13-.05));mz=lambda p,q,t:(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t)
            for i in range(k):RR.append(Polygon([mz(p0,p3,i/k),mz(p1,p2,i/k),mz(p1,p2,(i+1)/k),mz(p0,p3,(i+1)/k)]))
        for r in RR:
            r=ccw(r);l=lados(r);k=max(range(4),key=lambda i:math.dist(*l[i]));L,W=math.dist(*l[k]),math.dist(*l[(k+1)%4])
            if W<3.6 or L<5:continue
            if W>17 and L>17 and False:continue
            i=k if calle((l[k][0][0]+l[k][1][0])/2,(l[k][0][1]+l[k][1][1])/2)[1]<calle((l[(k+2)%4][0][0]+l[(k+2)%4][1][0])/2,(l[(k+2)%4][0][1]+l[(k+2)%4][1][1])/2)[1] else (k+2)%4
            C.append(dict(t='nave' if L/W>1.7 or W>7 and L*W>150 else 'cubo',z='militar' if (cx<-150 and cz>400) or cz>820 or 60<cx<430 and -140<cz<170 or 'x'==zo else zo or 'campo',p=pr(r),fr=[i],pl=2 if W>9 and random.random()<.22 else 1,s=random.randrange(10**6),calle='',w=round(L,2)));sue+=1
print('sueltos',sue)
if CEM is not None:C.append(dict(t='cementerio',z='campo',p=pr(ccw(CEM.minimum_rotated_rectangle.buffer(-1,join_style='mitre'))),fr=[],pl=0,s=7,calle='',w=0));print('cementerio',CEM.centroid,CEM.area)
for i in(21,49):C.append(dict(t='recinto',z='militar',p=pr(ccw(Polygon(MZ['man'][i]['p']).buffer(-.3).simplify(.6))),fr=[],pl=0,s=i,calle='',w=0))
# --- casas con jardín al oeste y en los bordes de los recintos
oc=[Polygon(o.get('lote',o['p'])).buffer(3) for o in C if o['t'] not in('recinto','cementerio')]
def villas(B,cada,p,z='oeste',pr_=1):
    global oc;k=0;B=ccw(B.simplify(.6))
    for a,b in lados(B):
        L=math.dist(a,b);q,d=calle((a[0]+b[0])/2,(a[1]+b[1])/2)
        if L<13 or d>q['w']/2+3:continue
        n=nor(a,b);t=((b[0]-a[0])/L,(b[1]-a[1])/L);N=int((L-2)//cada)
        for i in range(max(1,N)):
            s=(L-max(1,N)*cada)/2+(i+.5)*cada;W=cada-.4;f=random.uniform(17,22);P=lambda u,v:(a[0]+t[0]*(s+u)-n[0]*v,a[1]+t[1]*(s+u)-n[1]*v)
            lot=Polygon([P(-W/2,0),P(W/2,0),P(W/2,f),P(-W/2,f)]);cx,cz=lot.centroid.coords[0]
            if not B.buffer(.7).contains(lot) or lot.intersects(HERO.buffer(1.5)) or any(lot.intersects(o) for o in oc) or random.random()>p or pend(cx,cz)>.3:continue
            w=random.uniform(9,min(12.5,W-3));de=random.uniform(8,10.5);r=random.uniform(3.4,5);u=random.uniform(-.8,.8);h=ccw(Polygon([P(u-w/2,r),P(u+w/2,r),P(u+w/2,r+de),P(u-w/2,r+de)]))
            fr=[j for j,(c,e) in enumerate(lados(h)) if nor(c,e)[0]*n[0]+nor(c,e)[1]*n[1]>.9]
            C.append(dict(t='villa',z=z,p=pr(h),lote=pr(ccw(lot)),fr=fr,pl=1 if random.random()<.7 else 2,s=random.randrange(10**6),calle=q['n'],w=round(w,2)));oc.append(lot);k+=1
    return k
M=[Polygon(m['p']).buffer(0) for m in MZ['man']]
print('villas',[villas(M[i],c,p) for i,c,p in((8,16,.8),(50,17,.55),(6,16,.8))],[villas(M[62],14,.8,'sur'),villas(M[0],15,.55,'moro')])
if '--zona' in ' '.join(sys.argv): # sólo ese rectángulo; lo demás, como estaba
    za=tuple(map(float,next(q for q in sys.argv if q.startswith('--zona='))[7:].split(',')));V=json.load(open(D+'casas.json'));den=lambda o:box(*za).contains(Polygon(o['p']).centroid)
    N=[o for o in C if den(o)];C=[]
    for o in V:
        if not den(o):C.append(o)
        elif N:C.append(N.pop(0)) # las nuevas ocupan el sitio de las viejas: el orden decide fachadas y rótulos
    C+=N
retoques(C)
json.dump(C,open(D+'casas.json','w'),ensure_ascii=False,separators=(',',':'))
from collections import Counter
print(len(C),Counter(o['t'] for o in C),Counter(o['pl'] for o in C if o['pl']),Counter(o['z'] for o in C))
# --- dibujo de control
if '--ver' in sys.argv:
    e=2.4;x0,z0,x1,z1=map(float,sys.argv[sys.argv.index('--ver')+1].split(','));I=np.full((int((z1-z0)*e),int((x1-x0)*e),3),235,np.uint8);T=lambda P:np.array([[(x-x0)*e,(z-z0)*e] for x,z in P],np.int32)
    for m in MZ['man']:cv2.fillPoly(I,[T(m['p'])],(215,225,230))
    for _,h in hero:
        for h in polis(h):cv2.fillPoly(I,[T(h.exterior.coords)],(120,120,240))
    col=dict(comercio=(90,170,255),vivienda=(150,210,150),moro=(90,200,230),obrero=(220,150,220),nave=(200,150,110),cubo=(200,180,110),villa=(170,240,120),solar=(190,190,190),patio=(200,215,220))
    for o in C:
        if 'lote' in o:cv2.fillPoly(I,[T(o['lote'])],(225,240,225));cv2.polylines(I,[T(o['lote'])],True,(120,140,120),1,cv2.LINE_AA)
        if o['t'] in col:cv2.fillPoly(I,[T(o['p'])],col[o['t']])
        if 'an' in o:cv2.fillPoly(I,[T(o['an'])],(170,170,150))
        cv2.polylines(I,[T(o['p'])],True,(60,60,60),1,cv2.LINE_AA)
        p=o['p']
        for i in o['fr'][:1]:cv2.line(I,*[tuple(int(v) for v in q) for q in T([p[i],p[(i+1)%len(p)]])],(0,0,220),2,cv2.LINE_AA)
    cv2.imwrite('/tmp/s.png',I)
