# Reparto del suelo por teselas de 96 m: calzada, acera, solar, monte, muelle... y triangulación sin grietas. Lo levanta gen/suelo.mjs.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from costa65 import *
import triangle,shapely,scipy.ndimage as nd
from shapely.geometry import MultiPolygon,GeometryCollection,MultiLineString
from shapely.strtree import STRtree
S=REPO+'gen/salida/';J=json.load(open(S+'altura.json'));X0,Z0,PS,NX,NZ=J['x0'],J['z0'],J['paso'],J['nx'],J['nz']
C=json.load(open(REPO+'datos/calles.json'));M=json.load(open(REPO+'datos/manzanas.json'));HU=json.load(open(S+'huellas.json'));T=np.load(S+'cache/terreno.npy');H=T[0]
CL=['monte','asfalto','tierra','losa','solar','muelle','obra','cemento','campo','hueco','arcen','isleta','descampado'] # descampado: tierra pisada a ras de calle, alrededor de casas y naves
ALZ=[0,0,0,.14,.12,0,0,.10,.0,-.12,.0,.22,.0]
QM=json.load(open(S+'cache/quemado.json'));CS=json.load(open(REPO+'datos/casas.json'))
LADO=96;LEJ=1.2
U=unary_union
def lin(p,w,cap='round'):return LineString(p).buffer(w/2,cap_style=cap,join_style='round',quad_segs=4)
OB=U([OBRA]);SUE=U([tierra,ESCOLLERA]+[g for _,g,_ in ISLOTES])
pol=lambda m:Polygon(m['p'])
rot=[r for r in M['rot'] if r[4]!='Plaza del Rif']
barr=lambda c:c['n'].startswith('Barrio ')
asf=U([lin(c['p'],c['c']) for c in C if c['t']=='asf' and c['n']!='Muelle']+[lin(c['p'],c['c']).difference(MUELLE) for c in C if c['n']=='Muelle']+[Point(x,z).buffer(R_-2.2,24) for x,z,r,R_,_ in rot]+[pol(M['man'][56]).buffer(4.6),APARCA,PLACITA]+[Polygon(p) for p in QM['explanada']]);tie=U([lin(c['p'],c['c'] if not barr(c) else c['w']-.6).difference(MUELLE if 'ribera' in c['n'] else Point(0,0).buffer(.01)) for c in C if c['t']=='tie'])
cal=U([asf,tie]).buffer(2.8,quad_segs=4).buffer(-2.8,quad_segs=4) # esquinas redondeadas
asf=asf.buffer(2.8,quad_segs=4).buffer(-2.8,quad_segs=4);tie=cal.difference(asf)
isl=U([Point(x,z).buffer(r,24) for x,z,r,_,_ in rot]);islo=isl.buffer(-1.3)
blo=U([pol(m) for i,m in enumerate(M['man']) if i!=56])
flor=Polygon(HU['florido']['p'])
urb=[c for c in C if c['z']!=0 and not barr(c)]
TAPA={'recinto','cementerio','solar','patio'};EDI=U([Polygon(c['p']).buffer(0) for c in CS if c['t'] not in TAPA]+[Polygon(h['p']).buffer(0) for n,h in HU.items() if n!='farola_rif'])
SING=U([Polygon(h['p']).buffer(0) for n,h in HU.items() if n!='farola_rif' and not n.startswith(('quemado','puerto','hotel_m','villa'))]) # edificios de pueblo: la acera llega a su muro
# en las calles de tierra sólo hay acera donde hay casa, y estrecha (foto 36)
E1=EDI.buffer(1.0);ac=U([lin(c['p'],c['w'],'flat').intersection(E1) if c['t']=='tie' else lin(c['p'],c['w'],'flat') for c in urb]+[Point(x,z).buffer(R_,24) for x,z,_,R_,_ in rot]+[blo.buffer(.9).intersection(EDI.buffer(1.6))]).difference(U([cal,blo]))
acl=U([lin(c['p'],c['w'],'flat') for c in urb if c['t']=='asf']+[Point(x,z).buffer(R_,24) for x,z,_,R_,_ in rot]+[isl]);acl=ac.intersection(acl).union(isl.difference(islo));ac=ac.difference(acl)
RIF=pol(M['man'][56]).buffer(4.6);fr=U([ac,acl,cal]).buffer(5) # hasta la fachada: lo que quede de tierra entre un edificio singular, o la plaza del Rif, y su acera
losa=U([SING.buffer(4.5).intersection(fr),RIF.buffer(9).intersection(EDI.buffer(7))]).difference(U([cal,ac,EDI.buffer(-.3)])).buffer(-.8).buffer(.86)
acl=U([acl,losa,ATRIO.difference(blo)]).difference(U([cal,ac]))
arc=U([lin(c['p'],c['w'],'flat') for c in C if c['z']==0 and c['n']!='Muelle']).difference(U([cal,ac,acl,blo]))
campo=U([pol(m) for m in M['man'] if m.get('uso')=='campo' or m['z']=='oeste'])
hue=U([Polygon(h['p']).buffer(-.45) for n,h in HU.items() if n!='farola_rif' and not n.startswith('quemado')]).difference(U([asf.difference(flor.buffer(0)),tie]))
# de más a menos prioridad
def rota(g,e,a,sem): # borde irregular
    from numpy.random import default_rng
    q=default_rng(sem).normal(0,1,(260,260)).astype(np.float32);q=cv2.resize(q,None,fx=8,fy=8,interpolation=cv2.INTER_CUBIC)
    def f(r):
        c=np.array(shapely.segmentize(r,e).coords)[:-1];i=((c-[X0,Z0])/1.5).astype(int)%2000;n=np.roll(c,-1,0)-np.roll(c,1,0);n=np.c_[n[:,1],-n[:,0]]/np.maximum(1e-6,np.hypot(*n.T))[:,None];return c+n*(np.clip(q[i[:,1],i[:,0]],-2,2)*a)[:,None]
    return U([Polygon(f(p.exterior)).buffer(0) for p in getattr(g,'geoms',[g]) if p.area>30])
NQ=LADERA.buffer(6) # la ladera del Quemado no se pisa entera
FUE=U([Polygon(c['p']).buffer(0) for c in CS if c['t'] not in TAPA])
des=U([FUE.buffer(14),U([lin(c['p'],c['w']+20) for c in C if c['z']!=0]),U([Polygon(c['p']).buffer(2) for c in CS if c['t'] in('recinto','solar','patio')])]).buffer(5).buffer(-7).buffer(2)
des=U([p if not p.interiors else Polygon(p.exterior,[r for r in p.interiors if Polygon(r).area>900]) for p in getattr(des,'geoms',[des])]).difference(NQ).difference(U([MUELLE.buffer(26),MORRO]))
des=U([rota(des,5,1.0,4),U([Polygon(p).buffer(1.5) for p in QM['plataformas']])]).difference(LineString([p[:2] for p in QM['escalera']]).buffer(1.5))
u_,v_=(-.863,.505),(-.505,-.863);mu=lambda s,t:(986+u_[0]*s+v_[0]*t,-483+u_[1]*s+v_[1]*t);LLANO=Polygon([mu(-4,36.6),mu(88,36.6),mu(88,80),mu(-4,80)]).intersection(MUELLE.buffer(-.02)).difference(U([EDI.buffer(1.5),cal])) # detrás de los mojones, tierra (fotos 147 y 129)
cap=[(9,hue),(12,LLANO),(5,MUELLE.difference(U([arc,cal]))),(6,OB.difference(MUELLE)),(11,islo),(1,asf.difference(isl)),(2,tie.difference(isl)),(3,acl),(7,ac),(8,campo),(4,blo.difference(campo)),(10,arc),(12,des)]
dentro=U([SUE,OB]);cap=[(k,g if k in(5,6) else g.intersection(dentro)) for k,g in cap]
lim=[];ya=None
for i,(k,g) in enumerate(cap):
    g=shapely.set_precision(g.simplify(.04),.02).buffer(0)
    if ya is not None:g=g.difference(ya)
    g=U([q for q in getattr(g,'geoms',[g]) if q.geom_type=='Polygon' and q.area>.6]);ya=g if ya is None else U([ya,g]);lim.append((k,g))
nat=SUE.buffer(9).difference(OB).difference(OB.buffer(11).difference(SUE.buffer(.4)).difference(Point(800,-76).buffer(17))).difference(LineString(CANTIL).buffer(9).difference(SUE).buffer(.01)) # delante del cantil no hay monte: ahí va el muro. En la raíz del espigón la peña sí baja hasta el agua
def curv(n): # cuánto se equivoca una malla de paso n*2 m
    o=cv2.resize(cv2.resize(cv2.GaussianBlur(H,(0,0),n*.4),(NX//n+1,NZ//n+1),interpolation=cv2.INTER_LINEAR),(NX,NZ),interpolation=cv2.INTER_LINEAR);return nd.maximum_filter(np.abs(o-H),n)
ANI=[Polygon(p).buffer(3.4).exterior for p in QM['plataformas']]+[LineString([q[:2] for q in QM['escalera']]).buffer(2.3).exterior]
ORI=PLAYA.buffer(14);shapely.prepare(ORI)
E={n:curv(n) for n in(2,3,6,12)}
def val(A,p):p=np.asarray(p).reshape(-1,2);return nd.map_coordinates(A,[(p[:,1]-Z0)/PS,(p[:,0]-X0)/PS],order=1,mode='nearest')
def malla(tx,tz,lej,pr=.02):
    x0,z0=tx*LADO,tz*LADO;b=box(x0,z0,x0+LADO,z0+LADO);tot=U([nat,OB]).intersection(b)
    if tot.area<4:return None
    G=[]
    for k,g in lim:
        q=g.intersection(b)
        if lej:q=q.simplify(.55).buffer(0) if k not in(5,6) else q
        if q.area>(1 if not lej else 14):G.append((k,q))
    L=[b.exterior] if tot.area>LADO*LADO-1 else [b.exterior]
    ls=[g.boundary for _,g in G]+[b.boundary]
    if not lej:ls+=[tot.boundary]+[a.intersection(b) for a in ANI if a.intersects(b)]
    u=U([shapely.set_precision(l,pr) for l in ls]);paso=5. if not lej else 24.
    u=U([shapely.segmentize(u,paso)]);pts={};seg=set()
    borde=np.arange(0,LADO+.1,4.)
    def ip(p):
        k=(round(p[0],2),round(p[1],2))
        if k not in pts:pts[k]=len(pts)
        return pts[k]
    # borde de la tesela: mismos puntos en las dos vecinas
    ex={0:set(borde),1:set(borde),2:set(borde),3:set(borde)}
    if lej: # de lejos, un punto cada 24 m y los que hagan falta para no despegarse de la malla de cerca (acantilados)
        for e,q in enumerate(((x0,None),(x0+LADO,None),(None,z0),(None,z0+LADO))):
            h=val(H,np.array([(q[0],z0+v) if q[1] is None else (x0+v,q[1]) for v in borde]));si={0,6,12,18,24}
            if (q[0] not in(-1344,1728)) if q[1] is None else (q[1] not in(-1344,1536)):
                while True:
                    o=sorted(si);d_=np.abs(np.interp(np.arange(25),o,h[o])-h);k_=int(d_.argmax())
                    if d_[k_]<.6:break
                    si.add(k_)
            ex[e]={float(borde[i]) for i in si}
    for l in getattr(u,'geoms',[u]):
        c=[(round(x,2),round(z,2)) for x,z in l.coords]
        for a,bb in zip(c,c[1:]):
            on=[i for i,f in enumerate((lambda p:p[0]==x0,lambda p:p[0]==x0+LADO,lambda p:p[1]==z0,lambda p:p[1]==z0+LADO)) if f(a) and f(bb)]
            if on:
                continue
            for p in(a,bb):
                if p[0]==x0:ex[0].add(p[1]-z0)
                if p[0]==x0+LADO:ex[1].add(p[1]-z0)
                if p[1]==z0:ex[2].add(p[0]-x0)
                if p[1]==z0+LADO:ex[3].add(p[0]-x0)
            i,j=ip(a),ip(bb)
            if i!=j:seg.add((min(i,j),max(i,j)))
    for e,s in ex.items():
        s=sorted(round(v,2) for v in s);s=[v for i,v in enumerate(s) if i==0 or v-s[i-1]>.001];f=(lambda v:(x0,z0+v),lambda v:(x0+LADO,z0+v),lambda v:(x0+v,z0),lambda v:(x0+v,z0+LADO))[e]
        for a,bb in zip(s,s[1:]):
            i,j=ip(f(a)),ip(f(bb))
            if i!=j:seg.add((min(i,j),max(i,j)))
    # puntos interiores según lo movido que esté el relieve
    base=24 if lej else 12;X,Z=np.meshgrid(np.arange(x0+base/2,x0+LADO,base),np.arange(z0+base/2,z0+LADO,base));Q=[np.c_[X.ravel(),Z.ravel()]]
    for n,th in((12,.8),(6,1.3)) if lej else((6,.16),(3,.22),(2,.5)):
        s=n*2.;s=s/2 if not lej else s/2;X,Z=np.meshgrid(np.arange(x0+s/2,x0+LADO,s),np.arange(z0+s/2,z0+LADO,s));q=np.c_[X.ravel(),Z.ravel()];q=q+(np.random.default_rng((tx+50)*97+tz+50).random(q.shape)-.5)*s*.3;Q.append(q[val(E[n],q)>th])
    if not lej and ORI.intersects(b): # la orilla, fina
        X,Z=np.meshgrid(np.arange(x0+.8,x0+LADO,1.6),np.arange(z0+.8,z0+LADO,1.6));q=np.c_[X.ravel(),Z.ravel()];h=val(H,q);Q.append(q[(h>-.5)&(h<1.25)&shapely.contains(ORI,shapely.points(q))])
    Q=np.vstack(Q);bd=shapely.distance(shapely.points(Q),u.buffer(0) if False else u);Q=Q[bd>(1.0 if not lej else 4)]
    if len(Q)>1:
        from scipy.spatial import cKDTree
        t=cKDTree(Q);quita=set()
        for i,j in sorted(t.query_pairs(1.45 if not lej else 6)):
            if i not in quita:quita.add(j) if j not in quita else None
        Q=np.delete(Q,list(quita),0)
    for q in Q:ip(q)
    V=np.array(list(pts));r=triangle.triangulate(dict(vertices=V,segments=np.array(sorted(seg))),'pcQ');v=r['vertices'];t=r['triangles'];c=v[t].mean(1);cp=shapely.points(c)
    ar=np.abs(np.cross(np.c_[v[t[:,1]]-v[t[:,0]],np.zeros(len(t))],np.c_[v[t[:,2]]-v[t[:,0]],np.zeros(len(t))])[:,2])/2
    k=np.zeros(len(t),np.uint8);hecho=np.zeros(len(t),bool)
    for kk,g in G:
        shapely.prepare(g);m=shapely.contains(g,cp)&~hecho;k[m]=kk;hecho|=m
    sirve=hecho|shapely.contains(tot,cp) if not lej else (hecho|(val(H,c)>-3.))
    sirve&=(ar>.002)&b.contains(cp) if False else sirve&(ar>.0015)
    if not sirve.any():return None
    t=t[sirve];k=k[sirve];o=np.cross(np.c_[v[t[:,1]]-v[t[:,0]],np.zeros(len(t))],np.c_[v[t[:,2]]-v[t[:,0]],np.zeros(len(t))])[:,2];t[o>0]=t[o>0][:,[0,2,1]] # visto desde arriba, antihorario
    us=np.unique(t);mp=np.zeros(len(v),int);mp[us]=np.arange(len(us));return v[us].astype(np.float32),mp[t].astype(np.uint16),k
def tes(a):
    tx,tz=a
    r=[]
    for lej in(0,1):
        for pr in(.02,.05,.1,.25):
            try:r.append(malla(tx,tz,lej,pr));break
            except Exception as e:er=repr(e)
        else:return a,er,None
    return a,r[0],r[1]
if __name__=='__main__':
    from multiprocessing import Pool
    TT=[(x,z) for z in range(-14,16) for x in range(-14,18)]
    if len(sys.argv)>1:TT=[tuple(map(int,q.split(','))) for q in sys.argv[1:]]
    out=[];bl=[];off=0
    def mete(a):
        global off
        b=a.tobytes();b+=b'\0'*(-len(b)%4);r=off;bl.append(b);off+=len(b);return r
    with Pool(4) as p:
        for a,c,l in p.imap(tes,TT,8):
            if isinstance(c,str):print('fallo',a,c[:80]);continue
            if c is None and l is None:continue
            q=dict(tx=a[0],tz=a[1])
            for n,m in(('c',c),('l',l)):
                if m:q[n]=dict(nv=len(m[0]),nt=len(m[1]),v=mete(m[0]),t=mete(m[1]),k=mete(m[2]))
            q['urb']=int(any(g.intersects(box(a[0]*96-30,a[1]*96-30,a[0]*96+126,a[1]*96+126)) for g in(blo,cal)));out.append(q)
    f='suelo' if len(sys.argv)<2 else 'cache/suelo_prueba'
    open(S+f+'.bin','wb').write(b''.join(bl));_r=np.random.default_rng(12);_p=np.vstack([_r.uniform((655,-290),(835,70),(2600,2)),_r.uniform((600,380),(840,600),(2600,2)),_r.uniform((980,-760),(1330,-560),(2600,2))]);_h=val(H,_p);_g=np.hypot(val(H,_p+[2,0])-val(H,_p-[2,0]),val(H,_p+[0,2])-val(H,_p-[0,2]))/4;_a=unary_union([lin(c['p'],c['w']+5) for c in C]+[Polygon(h_['p']).buffer(4) for h_ in HU.values()]);_p=[(round(float(p[0]),1),round(float(p[1]),1),int(_r.integers(1,9e4)),round(float(.6+2.1*_r.random()**2.2),2)) for p,h,g_ in zip(_p,_h,_g) if h>3 and (g_>.38 if p[0]<840 and p[1]<80 else g_>.5) and (MORRO.contains(Point(p)) or p[1]>300 or p[0]>970) and not PINAR.contains(Point(p)) and not _a.contains(Point(p))]
    _p=[q for k in(lambda q:q[1]<80 and q[0]<840,lambda q:q[1]>300,lambda q:q[0]>970) for q in [q for q in _p if k(q)][:170]]
    json.dump(dict(penas=_p,cantil=CANTIL,ribera=RIBERA,carretera=CARRETERA,ladera=list(LADERA.exterior.coords[:-1]),pinar=list(PINAR.exterior.coords[:-1]),pinar_hotel=list(PINAR_HOTEL.exterior.coords[:-1]),muros=QM['muros'],bancales=QM['bancales'],escalera=QM['escalera'],lado=LADO,clases=CL,alza=ALZ,obras=[dict(p=[list(q) for q in g.exterior.coords[:-1]],y=y) for g,y in((MUELLE,1.6),(ESPIGON,2.2),(TERRAZA,2.6),(DIQUE,2.6))],dique=DIQUE_L,espigon=[(804,-86),(870,-124),(940,-164)],rocas=ROCAS,rocosas=[list(map(list,g.exterior.coords[:-1])) for g in ROCOSAS],escollera=[[list(q) for q in g.exterior.coords[:-1]] for g in getattr(ESCOLLERA,'geoms',[ESCOLLERA]) if g.area>5],t=out),open(S+f+'.json','w'))
    print(len(out),'teselas',sum(q.get('c',{}).get('nt',0) for q in out),'cerca',sum(q.get('l',{}).get('nt',0) for q in out),'lejos',off//1024,'KB')
    if len(sys.argv)<2:
        # clases a 0,5 m y polígonos definitivos para quien coloque cosas
        n=2/PS*2;W=int((NX-1)*4);HH=int((NZ-1)*4);I=np.full((HH,W),255,np.uint8)
        def pinta(g,k):
            f=lambda r:np.round((np.array(r.coords)-[X0,Z0])*2*16-8).astype(np.int32)
            for q in getattr(g,'geoms',[g]):
                if q.geom_type=='Polygon' and not q.is_empty:cv2.fillPoly(I,[f(q.exterior)]+[f(r) for r in q.interiors],k,cv2.LINE_8,4)
        pinta(SUE,0)
        for k,g in lim[::-1]:pinta(g,k)
        I.tofile(S+'clase.bin');m=np.isin(I,[1,2,3,4,7,8,9,10,12])[::4,::4];pd=cv2.distanceTransform((~m).astype(np.uint8),cv2.DIST_L2,5)*2;np.round(np.clip(1-pd/60,0,1)*255).astype(np.uint8).tofile(S+'pisado.bin') # cerca de lo pisado el monte se pela
        json.dump(dict(x0=X0,z0=Z0,paso=.5,nx=W,nz=HH,clases=CL,alza=ALZ,pisado=[m.shape[1],m.shape[0],2]),open(S+'clase.json','w'))
        P2=lambda g:[[[(round(x,2),round(z,2)) for x,z in r.coords[:-1]] for r in [q.exterior]+list(q.interiors)] for q in getattr(g,'geoms',[g]) if q.geom_type=='Polygon' and q.area>2]
        D=dict(lim);PM=lambda g:[[[round(x,2),round(z,2)] for x,z in q.exterior.coords[:-1]] for q in getattr(g,'geoms',[g]) if q.geom_type=='Polygon'];json.dump(dict(bungalows=[{k:b[k] for k in('x','z','g','y','fila')} for b in QM['bungalows']],aparca=QM['aparca'],pinar=PM(PINAR),pinar_hotel=PM(PINAR_HOTEL),ladera=PM(LADERA),morro=PM(MORRO),camino_ribera=RIBERA,escalera=QM['escalera'],descampado=P2(D[12]),calles=C,manzanas=M['man'],rot=rot,aceras=P2(U([D[3],D[7]])),calzadas=P2(U([D[1],D[2]])),bordes=[[(round(x,2),round(z,2)) for x,z in l.coords] for l in getattr(shapely.line_merge(D[1].union(D[2]).boundary.intersection(U([D[3],D[7]]).buffer(.05))),'geoms',[])],muelle=P2(MUELLE),obra=P2(OB),escollera=P2(ESCOLLERA),playa=P2(PLAYA),islotes={n:P2(g)[0][0] for n,g,_ in ISLOTES},plaza_rif=[(round(x,2),round(z,2)) for x,z in pol(M['man'][56]).buffer(4.6).exterior.coords]),open(S+'calles65.json','w'),ensure_ascii=False)
