# Relieve de 1965 a 2 m: DEM abierto + costa rehecha + calles tendidas sin escalones + bancales, muelles y plataformas.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from costa65 import *
from shapely.ops import unary_union as U_
import scipy.ndimage as nd,scipy.sparse as sp,scipy.sparse.linalg as sl
S=REPO+'gen/salida/';X0=Z0=-1344;PS=2.;NX=1537;NZ=1441
X,Z=np.meshgrid(X0+np.arange(NX)*PS,Z0+np.arange(NZ)*PS)
def ras(g,sub=4,d=0): # polígono -> máscara antialias 0..1
    I=np.zeros((NZ,NX),np.uint8);gs=getattr(g,'geoms',[g])
    for q in gs:
        if q.is_empty:continue
        f=lambda r:np.round((np.array(r.coords)-[X0,Z0])/PS*16).astype(np.int32)
        cv2.fillPoly(I,[f(q.exterior)]+[f(r) for r in q.interiors],255,cv2.LINE_8,4)
    return I>127
def ruido(esc,sem,oct=3,cresta=False):
    r=np.random.default_rng(sem);o=np.zeros((NZ,NX),np.float32);a=1;s=0
    for k in range(oct):
        n=int(np.ceil(max(NX,NZ)*PS/esc*2**k))+4;q=cv2.resize(r.normal(0,1,(n,n)).astype(np.float32),None,fx=esc/2**k/PS,fy=esc/2**k/PS,interpolation=cv2.INTER_CUBIC)[:NZ,:NX]
        if cresta:q=1-2*np.abs(q)
        o+=q*a;s+=a;a*=.5
    return o/s
def desv(m,s):return nd.gaussian_filter(m.astype(np.float32),s)
print('dem');D=nd.gaussian_filter(np.clip(DEM,0,None),1.1);H=dem(X,Z,D).astype(np.float32);H0=dem(X,Z).astype(np.float32)
hoy=ras(Polygon(P+[(-2893,1730)]).buffer(0));T=ras(TODO);TI=ras(tierra)
dh=cv2.distanceTransform(hoy.astype(np.uint8),cv2.DIST_L2,5)*PS
ok=(dh>26)&(H>.7)&TI
fill=np.zeros_like(H);w=np.zeros_like(H)+1e-9 # hacia la costa se prolonga la meseta: el DEM la redondea
for s in(3,7,16,40):
    b=desv(ok,s);f=desv(H*ok,s);k=np.exp(-s/2.)*np.clip(b,0,1)+1e-9*b;fill+=f/np.maximum(b,1e-6)*k*(b>1e-4);w+=k*(b>1e-4)
B=np.where(ok,H,fill/w);m=desv(ok,1.5);B=desv(B,2)*(1-m)+B*m;B=desv(B,2)
d=cv2.distanceTransform(T.astype(np.uint8),cv2.DIST_L2,5)*PS;dm=cv2.distanceTransform((~T).astype(np.uint8),cv2.DIST_L2,5)*PS
pl=np.clip(desv(ras(PLAYA),3),0,1)
# otras playas de OSM
for i in(152078230,598553246):pl=np.maximum(pl,desv(ras(Polygon(O[i][1]).buffer(12)),3))
r1=ruido(34,1,3);r2=ruido(13,2,3);rc=ruido(26,3,4,True);rg=ruido(120,4,3)
da=np.maximum(0,d+(r1*5+r2*2.2)*np.clip(d/10,0,1))
cant=np.where(da<4,da*2.1,8.4+(da-4)*(2.1+.8*np.clip(rg,-1,1)))+.4
playa=np.where(d<8,d*.09,.72+(d-8)*.05);playa=np.where(d>62,playa+(d-62)*.7,playa)
lim=cant*(1-pl)+playa*pl
k=np.clip(3+B*.06,2,8);h=np.clip(.5+.5*(lim-B)/k,0,1);H=lim*(1-h)+B*h-k*h*(1-h) # mínimo suave
H=np.maximum(H,np.minimum(d*.15,.5))
# --- islotes
for n,g,alto in ISLOTES:
    m=ras(g);q=cv2.distanceTransform(m.astype(np.uint8),cv2.DIST_L2,5)*PS;t=np.minimum(q*1.9*(1+.25*r2),alto*(1+.16*r1+.12*r2));H=np.where(m,np.maximum(t,.4),H)
GX,GZ=1034,-221;e=((X-GX)/28)**2+((Z-GZ)/17)**2;H=np.where(e<1.5,7.5+(H-7.5)*np.clip((e-1)/.5,0,1),H);u=(X-GX)*.45+(Z-GZ)*.9;m=ras(GRANDE);H=np.where(m&(u>-6),np.minimum(H,7.5+np.maximum(0,-u)*.8),H) # la explanada se abre al sur; el peñón queda al norte
# --- relieve de roca y monte
gz,gx=np.gradient(desv(H,1.5),PS);pen=np.hypot(gx,gz)
roc=np.clip((pen-.5)/.5,0,1)*T;roc=np.maximum(roc,desv(ras(U_(ROCOSAS)),5)*np.clip((pen-.12)/.25,0,1)*.75);rf=ruido(8,12,2,True);rb_=ruido(19,13,2,True);cala=np.clip((X-560)/60,0,1)*(Z>-760)*(Z<700) # los cantiles de las dos calas y de Morro Nuevo, más rotos: crestas, canales y repisas (fotos 153, 51 y 147)
H+=roc*(rc*(2.6+1.9*cala)+r2*(1.0+.8*cala)+(rf*1.5+rb_*2.4)*cala)*np.clip(d/6,0,1)*np.clip(H/6,0,1)*(1-pl)
C=json.load(open(REPO+'datos/calles.json'));MZ=json.load(open(REPO+'datos/manzanas.json'))
urb=unary_union([Polygon(m['p']).buffer(14) for m in MZ['man']]);ur=np.clip(desv(ras(urb),5),0,1)
H=H*(1-ur)+desv(H,7)*ur
H+=(1-ur)*np.clip(d/12-.5,0,1)*(r1*.55+ruido(55,8,2,True)*.9)*(1-pl)*(1-ras(MUELLE.buffer(20)))
# --- los dos barrancos que bajan de la ciudad a la cala (vista aérea de 1942; foto 143)
for l_,h_,w_b in (([(350,231),(368,236),(385,238),(410,225),(440,200),(470,180),(500,165)],11.5,13.),([(366,331),(382,320),(400,305),(425,280),(455,265),(480,260)],11.,12.5)):
    BL=LineString(l_);T0=np.arange(0,BL.length,1.);Q_=np.array([[(p:=BL.interpolate(t)).x,p.y] for t in T0]);from scipy.spatial import cKDTree as K_
    ds_,i_=K_(Q_).query(np.c_[X.ravel(),Z.ravel()],distance_upper_bound=60);ds_=ds_.reshape(X.shape);i_=np.minimum(i_,len(T0)-1).reshape(X.shape);t_=T0[i_]/BL.length
    pr_=np.clip(t_/.28,0,1);pr_=pr_*pr_*(3-2*pr_)*np.clip((1-t_)/.38,0,1);H=H-np.where(ds_<60,h_*pr_*np.exp(-(ds_/(w_b*(1+.18*r1)))**2),0)
# --- bancales de la cala (fotos 50 y 51)
BAN=Polygon([(395,70),(455,40),(520,45),(548,70),(520,110),(505,190),(470,180),(462,250),(475,330),(560,400),(520,430),(440,400),(395,300),(385,180)])
bm=desv(ras(BAN),3)*.85;st=1.9;q=H/st+r1*.12;fr=q-np.floor(q);Hb=(np.floor(q)+np.clip((fr-.62)/.38,0,1))*st-r1*.12*st+.35;H=H*(1-bm)+Hb*bm
# --- el morro que mira al puerto: tajo de peña al pie, de 6 a 30 m de alto en unos 35 (fotos 147, 129 y 153)
sb=lambda a,b,v:(lambda u:u*u*(3-2*u))(np.clip((v-a)/(b-a),0,1))
PIE=[(672,-262),(700,-258),(720,-243),(738,-226),(748,-206),(757,-182),(753,-150),(758,-122),(774,-95),(780,-52)]
dq=cv2.distanceTransform((~ras(LineString(PIE).buffer(1.5))).astype(np.uint8),cv2.DIST_L2,5)*PS;m=ras(Polygon(PIE+[(600,-46),(600,-262)]))
fx=np.clip((-52-Z)/34,0,1)*np.clip((X-640)/56,0,1)*m;H=H+fx*(sb(1,30,dq)*(13+r1*4+r2*1.5)+(rc*5+r2*1.6)*sb(3,9,dq)*(1-sb(40,75,dq)))*(1-sb(46,125,dq))
for x,z,r,f,k_ in((106,205,56,78,.95),(441,580,24,45,.6)): # el parque y la plaza del Rif piden suelo casi llano
    q=np.hypot(X-x,Z-z);u=np.clip(1-(q-r)/f,0,1);u=u*u*(3-2*u)*k_;y=H[q<r].mean();H=H*(1-u)+y*u
for x,z,_,e in CASITAS: # cada casita, en su rellano
    q=np.hypot(X-x,Z-z);u=np.clip(1-(q-6*e)/6,0,1);u=u*u*(3-2*u);y=float(np.median(H[q<5]));H=H*(1-u)+(y+(H-y)*.12)*u
base=H.copy()
# --- plataformas de los edificios singulares: primera pasada, para que las calles las tengan en cuenta
HU=json.load(open(S+'huellas.json'))
def alt(A,x,z):return float(nd.map_coordinates(A,[[(z-Z0)/PS],[(x-X0)/PS]],order=1)[0])
def mundo(q,x,z):c,s=math.cos(q['g']),math.sin(q['g']);return q['x']+c*x+s*z,q['z']-s*x+c*z
# --- calles: cota a lo largo del eje, suave y con pendiente razonable
nod={};cad=[];xy=[];fij={}
def nodo(x,z):
    k=(round(x,1),round(z,1))
    if k not in nod:nod[k]=len(xy);xy.append((x,z))
    return nod[k]
for c in C:
    L=[nodo(*c['p'][0])]
    for a,b in zip(c['p'],c['p'][1:]):
        l=math.dist(a,b);n=max(1,round(l/4))
        for i in range(1,n+1):L.append(nodo(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))
    cad.append(L);c['L']=L
xy=np.array(xy);n=len(xy);suave=desv(base,6);h0=nd.map_coordinates(suave,[(xy[:,1]-Z0)/PS,(xy[:,0]-X0)/PS],order=1)
for c in C: # el muelle va llano y la bajada del Quemado muere en la arena
    if c['n']=='Muelle':
        for i in c['L']:
            if xy[i][0]>748:fij[i]=1.6
    if c['n']=='Bajada al Quemado':fij[c['L'][-1]]=3.2
    if c['n']=='Carretera de la playa':
        for i in c['L'][3:]:fij[i]=2.7
    if c['n']=='Camino de ribera':
        for i in c['L']:fij[i]=1.6 if xy[i][1]<-318 else 2.2
la_=np.full(n,.12)
for c in C:
    if c['z']==0:la_[c['L']]=np.minimum(la_[c['L']],.02 if c['n']!='Bajada al Quemado' else .008)
f=[];co=[];va=[];rh=[];r=0
def ec(ts,b):
    global r
    for i,v in ts:f.append(r);co.append(i);va.append(v)
    rh.append(b);r+=1
for i in range(n):
    if i in fij:ec([(i,30)],30*fij[i])
    else:ec([(i,la_[i])],la_[i]*h0[i])
for L in cad:
    for a,b,c in zip(L,L[1:],L[2:]):
        la=math.dist(xy[a],xy[b])+1e-6;lb=math.dist(xy[b],xy[c])+1e-6;ec([(a,4/la),(b,-4/la-4/lb),(c,4/lb)],0)
A=sp.csr_matrix((va,(f,co)),(r,n));hr=sl.spsolve((A.T@A).tocsc(),A.T@np.array(rh))
for c in C:
    L=c['L'];p=[abs(hr[a]-hr[b])/max(.5,math.dist(xy[a],xy[b])) for a,b in zip(L,L[1:])]
    if max(p)>.16:print('cuesta',c['n'],[(round(xy[i][0]),round(xy[i][1]),round(float(hr[i]),1)) for i in L[max(0,int(np.argmax(p))-3):int(np.argmax(p))+5]] if max(p)>.3 else '',round(max(p),2),[round(v) for v in xy[L[int(np.argmax(p))]]])
    c['y']=[round(float(hr[i]),2) for i in L]
print('nodos',n,'cambio medio',np.abs(hr-h0).mean().round(2))
# regresión con núcleo: en cada calle la cota no cambia de lado a lado
F=2;W=np.zeros((NZ*F,NX*F),np.float32);V=W.copy();DE=np.full((NZ,NX),1e4,np.float32)
for c in C:
    pts=[]
    for a,b in zip(c['L'],c['L'][1:]):
        m=max(1,int(math.dist(xy[a],xy[b])*2));t=(np.arange(m)+.5)/m;pts.append(np.c_[xy[a][0]+(xy[b][0]-xy[a][0])*t,xy[a][1]+(xy[b][1]-xy[a][1])*t,hr[a]+(hr[b]-hr[a])*t])
    p=np.vstack(pts);i=np.round((p[:,1]-Z0)*F/PS).astype(int);j=np.round((p[:,0]-X0)*F/PS).astype(int);ok_=(i>=0)&(j>=0)&(i<W.shape[0])&(j<W.shape[1]);i,j,p=i[ok_],j[ok_],p[ok_]
    np.add.at(W,(i,j),1);np.add.at(V,(i,j),p[:,2])
    I=np.full((NZ,NX),255,np.uint8);cv2.polylines(I,[np.round((np.array(c['p'])-[X0,Z0])/PS*16).astype(np.int32)],False,0,1,cv2.LINE_8,4);DE=np.minimum(DE,cv2.distanceTransform(I,cv2.DIST_L2,5)*PS-c['w']/2)
DE=np.minimum(DE,cv2.distanceTransform((~ras(unary_union([ATRIO,PLACITA]))).astype(np.uint8),cv2.DIST_L2,5)*PS-.5) # la placita del banco, a la cota de sus dos calles
DE=np.minimum(DE,cv2.distanceTransform((~ras(APARCA)).astype(np.uint8),cv2.DIST_L2,5)*PS-.5) # las plazas de coches van a la cota de la carretera
s=3.6*F/PS;g=lambda A,s:nd.gaussian_filter(A,s,truncate=7)
w=g(W,s)[::F,::F];v=g(V,s)[::F,::F];w2=g(W,s*3)[::F,::F];v2=g(V,s*3)[::F,::F];cal=np.where(w>1e-7,v/np.maximum(w,1e-12),v2/np.maximum(w2,1e-12))
def tiende(base,cal,dist,sub=1.0,baj=.7):e=np.maximum(0,dist-1.0);return np.where(dist<60,cal+np.clip(base-cal,-e*baj,e*sub),base)
H=tiende(base,cal,DE)
for o in json.load(open(REPO+'datos/casas.json')): # las casillas de la ribera, cada una en su rellano cortado en la peña
    if o.get('calle')=='Camino de la ribera':
        g=Polygon(o['p']);m=ras(g.buffer(1.3));dd=cv2.distanceTransform((~m).astype(np.uint8),cv2.DIST_L2,5)*PS;k=DE[ras(g.buffer(3.2))].min();y=float(np.median(cal[m])+.25) if k<1.5 else float(np.percentile(H[m],35));H=np.where((dd<16)&(DE>.4),y+np.clip(H-y,-dd*.7,dd*2.1),H)
# --- plataformas
lug={};ESP={'hotel_mohamed_v':52.,'villa_roca':60.5,'quemado_club':2.1,'quemado_hotel':2.6,'banco_estado':84.78}
SIN={'florido','farola_rif','oriente','bar_oriente'} # en estos, y=0 es la calzada o se dice aparte
for n_,q in HU.items():
    g=Polygon(q['p']).buffer(0)
    if n_ in ESP:y=ESP[n_]
    elif 'y0' in q:y=q['y0']
    elif n_=='parque':y=float(H[ras(g)].mean())
    else:y=max(alt(H,*mundo(q,a,1.5)) for a in(-6,0,6)) if n_ not in('farola_rif','florido') else alt(H,q['x'],q['z'])
    q['y']=y;m=ras(g.buffer(1.2));dd=cv2.distanceTransform((~m).astype(np.uint8),cv2.DIST_L2,5)*PS;e=np.maximum(0,dd);libre=np.clip(DE/2.5,0,1) if n_ not in('parque',) else np.clip((DE+4)/2,0,1)
    if n_=='farola_rif':lug[n_]=round(y,2);continue
    Hp=y+np.clip(H-y,-e*(.7 if n_!='hotel_mohamed_v' else .5),e*1.0)
    if n_=='hotel_mohamed_v': # por detrás, terraplén con muro hasta la calle
        c,s_=math.cos(q['g']),math.sin(q['g']);lz=(X-q['x'])*s_+(Z-q['z'])*c;lx=(X-q['x'])*c-(Z-q['z'])*s_;at=(lz<-19)&(lz>-46)&(lx>-34)&(lx<42);Hp=np.where(at,y+5.9+np.clip(H-y-5.9,-.5,np.maximum(0,-lz-34)*.6),Hp)
    H=np.where(dd<14,Hp*libre+H*(1-libre),H);lug[n_]=round(y+(0 if n_.startswith('puerto') or n_ in('florido','farola_rif','quemado_club','quemado_hotel','hotel_mohamed_v','villa_roca') else -.11 if n_=='parque' else .14),2) # el albero del parque va 12 cm por debajo de la calzada
# --- delante del club y del hotel del Quemado la arena baja limpia hasta la orilla
for n_ in('quemado_club','quemado_hotel'):
    q=HU[n_];c,s_=math.cos(q['g']),math.sin(q['g']);lz=(X-q['x'])*s_+(Z-q['z'])*c;lx=(X-q['x'])*c-(Z-q['z'])*s_;P_=np.array(q['p']);l_=[(a-q['x'])*c-(b-q['z'])*s_ for a,b in P_];w0,w1=min(l_)-6,max(l_)+6;f=np.clip((lx-w0)/6+1,0,1)*np.clip((w1-lx)/6+1,0,1);H=np.where((lz>-3)&(lz<45)&(f>0)&T,np.minimum(H,q['y']+.1-np.clip(lz,0,60)*.03+(1-f)*4),H)
# --- bajada del Quemado a la cota de la terraza trasera del hotel: explanada con coches (foto 148)
q=HU['hotel_mohamed_v'];c,s_=math.cos(q['g']),math.sin(q['g']);w_=lambda x,z:(q['x']+c*x+s_*z,q['z']-s_*x+c*z)
BAJ=next(LineString(c_['p']) for c_ in C if c_['n']=='Bajada al Quemado');EXPLANADA=Polygon([w_(-36,-14),w_(41,-14),w_(41,-49),w_(-36,-49)]).intersection(BAJ.buffer(34)).difference(Polygon(q['p']).buffer(1.6)).buffer(0)
m=desv(ras(EXPLANADA.buffer(1)),1);t=np.clip((-((X-q['x'])*s_+(Z-q['z'])*c)-23)/19,0,1);y_=lug['hotel_mohamed_v']+5.9;H=H*(1-m)+(y_*(1-t)+cal*t)*m # llana junto al hotel y en rampa suave hasta la calle
# --- escalera de la calle del hotel a la playa: tramos tendidos y monte rebajado a los lados
E_=LineString(ESCALERA);n=int(E_.length/1.);pe=[E_.interpolate(E_.length*i/n) for i in range(n+1)];hb=np.array([alt(H,p.x,p.y) for p in pe]);de_=np.array([alt(DE,p.x,p.y) for p in pe]);hb[-1]=2.75;W_=np.where(de_<.6,1e3,.03);W_[[0,-1]]=1e3
D2=np.zeros((n-1,n+1));D2[np.arange(n-1),np.arange(n-1)]=1;D2[np.arange(n-1),np.arange(1,n)]=-2;D2[np.arange(n-1),np.arange(2,n+1)]=1;pf=np.linalg.solve(np.diag(W_)+D2.T@D2*6,W_*hb)
for _ in range(400): # ninguna cuesta de más de 38 grados
    for i in range(n):
        e=abs(pf[i+1]-pf[i])-.8*E_.length/n
        if e>0:
            sg=np.sign(pf[i+1]-pf[i]);a_=0 if W_[i]>1 else 1;b_=0 if W_[i+1]>1 else 1;t_=max(1,a_+b_);pf[i]+=sg*e*a_/t_;pf[i+1]-=sg*e*b_/t_
from scipy.spatial import cKDTree
tr=cKDTree([(p.x,p.y) for p in pe]);ds,ii=tr.query(np.c_[X.ravel(),Z.ravel()],distance_upper_bound=16);ds=ds.reshape(X.shape);ii=np.minimum(ii,n).reshape(X.shape);e=np.maximum(0,ds-2.4);y_=pf[ii]-1.0
H=np.where((ds<15)&(DE>.4),y_+np.clip(H-y_,-e*.7,e*1.5),H);ESC_Y=[[round(p.x,2),round(p.y,2),round(float(h),2)] for p,h in zip(pe,pf)];print('escalera',[v[2] for v in ESC_Y][::4])
# --- bungalows: cinco filas por curvas de nivel, cada uno en su bancal (fotos 143, 51 y 149). El de la casa mira al mar; +z de la pieza = hacia fuera
Hs=desv(H,2.6);gz_,gx_=np.gradient(Hs,PS);BUN=[];BP=[];estorba=unary_union([LineString(c_['p']).buffer(c_['w']/2) for c_ in C if c_['z']==0 and 'playa' not in c_['n']]+[Polygon(h_['p']) for h_ in HU.values()]+[E_.buffer(3)])
prep_=lambda x,z:(alt(gx_,x,z),alt(gz_,x,z))
for f_,(L_,x,z,sep,fin,des) in enumerate(((11.8,523,204,19.5,336,0),(15.6,494,206,20,340,9),(25.2,460,208,22,347,0),(32.5,452,222,25,352,10),(40,436,238,42,354,6))):
    rec=1e9 if not des else sep-des
    for _ in range(900):
        for _ in range(3):
            a_,b_=prep_(x,z);k_=(a_*a_+b_*b_) or 1e-6;d_=np.clip((L_-alt(Hs,x,z))/math.sqrt(k_),-1.5,1.5);x+=a_/math.sqrt(k_)*d_;z+=b_/math.sqrt(k_)*d_
        a_,b_=prep_(x,z);k_=math.hypot(a_,b_) or 1e-6
        if z>fin or x>575:break
        g_=math.atan2(-a_/k_+.9,-b_/k_*.8);ca,sa=math.cos(g_),math.sin(g_);ox,oz=x+sa*3.6,z+ca*3.6;loc=lambda u,v:(ox+ca*u+sa*v,oz-sa*u+ca*v)
        arr=f_>=2;pl_=Polygon([loc(u,v) for u,v in ([(-5.2,2.6),(6.2,2.6),(6.2,-9.2),(4.6,-10),(-3.6,-10),(-5.2,-9.2)] if not arr else [(6.3*math.cos(t)+.5,-3.4-7.2*math.sin(t)) for t in np.linspace(-.05,math.pi+.05,13)]+[(-5.6,2.4),(6.6,2.4)])]).buffer(0)
        if rec>=sep and not pl_.buffer(.8).intersects(estorba) and all(pl_.distance(o)>1.6 for o in BP):
            y_=round(float(L_+.12*((len(BUN)*7)%5-2)),2);BUN.append(dict(x=round(ox,2),z=round(oz,2),g=round(g_,3),y=y_,fila=f_+1));BP.append(pl_);rec=0
        x+=-b_/k_*.75*(1 if -b_*0+a_*0==0 else 1)*(-1 if a_<0 else 1);z+=a_/k_*.75*(-1 if a_<0 else 1);rec+=.75
print('bungalows',len(BUN),[sum(b['fila']==i for b in BUN) for i in range(1,6)])
MUROS=[]
for b,p in zip(BUN,BP):
    m=ras(p.buffer(1.3));dd=cv2.distanceTransform((~m).astype(np.uint8),cv2.DIST_L2,5)*PS;H=np.where(m,b['y']-.06,np.where((dd<22)&(DE>.5),b['y']+np.clip(H-b['y'],-dd*.75,dd*2.2),H))
for b,p in zip(BUN,BP): # muro detrás y a los lados, donde el monte queda por encima
    q_=p.exterior;n=int(q_.length/1.5);P_=[q_.interpolate(q_.length*i/n) for i in range(n)];o_=p.buffer(2.6).exterior;T_=[]
    for v in P_:
        w=o_.interpolate(o_.project(v));T_.append((v.x,v.y,b['y'],alt(H,w.x,w.y),w.x,w.y))
    k0=next((i for i in range(n) if T_[i][3]-b['y']<=.45),0);T_=T_[k0:]+T_[:k0+1];l_=[]
    for t in T_:
        if t[3]-b['y']>.45:l_.append([round(float(v),2) for v in(t[0],t[1],t[2]-.5,min(t[3]+.12,t[2]+3.2),t[4],t[5])])
        elif l_:
            if len(l_)>1:MUROS.append(l_)
            l_=[]
    if len(l_)>1:MUROS.append(l_)
# --- muretes de piedra seca de los bancales, siguiendo las curvas de nivel (fotos 51, 146 y 115)
from skimage import measure
BANC=[(Polygon([(408,64),(455,44),(484,52),(478,100),(478,150),(476,178),(466,196),(440,210),(418,230),(408,180),(400,120)]),np.arange(26,50,2.0)),(Polygon([(500,84),(545,66),(590,60),(612,80),(584,100),(566,122),(560,104),(541,94),(516,132),(500,150),(497,120)]),np.arange(11,24,1.9)),(Polygon([(410,250),(434,236),(446,262),(462,300),(480,330),(505,360),(545,372),(570,388),(520,404),(470,392),(430,340)]),np.arange(38,62,3.0))]
libre_=unary_union([PINAR_HOTEL.buffer(1),estorba.buffer(2)]+[p.buffer(5) for p in BP]);Hm=desv(H,1.2);BANCALES=[];rz=np.random.default_rng(3)
for po,ni in BANC:
    for L_ in ni:
        for ct in measure.find_contours(Hm[640:900,840:1010],L_):
            l=LineString([(X0+(840+b)*PS,Z0+(640+a)*PS) for a,b in ct]).simplify(.5).intersection(po).difference(libre_) if len(ct)>8 else LineString()
            for t in getattr(l,'geoms',[l]):
                if t.is_empty or t.length<9:continue
                s_=rz.uniform(0,4)
                while s_<t.length-6: # tramos rotos: un muro abandonado a trozos
                    f_=min(t.length,s_+rz.uniform(30,120));n=max(2,int((f_-s_)/3.2));q_=[t.interpolate(s_+(f_-s_)*i/n) for i in range(n+1)];al_=rz.uniform(.8,1.35)
                    BANCALES.append([[round(p.x,2),round(p.y,2),round(alt(H,p.x,p.y),2),round(al_*(.85+.3*rz.random()),2)] for p in q_]);s_=f_+rz.uniform(1,5)
print('muros de bancal',len(BANCALES),'tramos,',round(sum(len(b) for b in BANCALES)*3.2),'m')
def plazas(P,paso,des,ab):return [dict(x=round(P[0](s)[0],2),z=round(P[0](s)[1],2),g=round(P[0](s)[2],3)) for s in np.arange(ab[0],ab[1],paso)]
LC=LineString(CARRETERA)
def en(L,s,o): # punto a o metros a la derecha; g: morro hacia la calzada
    a,b=L.interpolate(max(0,s-1)),L.interpolate(min(L.length,s+1));m=math.dist((a.x,a.y),(b.x,b.y));p=L.interpolate(s);n=(-(b.y-a.y)/m,(b.x-a.x)/m);k=1 if o<0 else -1;return p.x+n[0]*o,p.y+n[1]*o,math.atan2(n[0]*k,n[1]*k)
AP=[dict(zip('xzg',[round(float(v),3) for v in en(LC,s,-6.1)]),donde='playa') for s in np.arange(34.5,91.5,2.6)]
q=HU['hotel_mohamed_v'];c,s_=math.cos(q['g']),math.sin(q['g']);PH=Polygon(q['p'])
for u_ in np.arange(-33,39,3.):  # en fila contra la baranda del hotel, como en la foto 148
    v_=next((v for v in np.arange(-34,-10,.25) if PH.distance(Point(w_(u_,v)))<5.2),None)
    if v_ and EXPLANADA.buffer(-1.2).contains(Point(w_(u_,v_))):x_,z_=w_(u_,v_);AP.append(dict(x=round(x_,2),z=round(z_,2),g=round(q['g'],3),donde='hotel'))
print('plazas de coche',len(AP),sum(a['donde']=='playa' for a in AP))
P3=lambda g:[[[round(x,2),round(z,2)] for x,z in q.exterior.coords[:-1]] for q in getattr(g,'geoms',[g]) if q.geom_type=='Polygon' and q.area>1]
json.dump(dict(bungalows=BUN,plataformas=[P3(p)[0] for p in BP],muros=MUROS,bancales=BANCALES,escalera=ESC_Y,aparca=AP,explanada=P3(EXPLANADA)),open(S+'cache/quemado.json','w'))
# --- el tajo de cantera detrás del muelle (fotos 147, 129 y 53)
TJ=LineString([(752,-392),(830,-452),(905,-497),(975,-535)]);dq=cv2.distanceTransform((~ras(TJ.buffer(1.5))).astype(np.uint8),cv2.DIST_L2,5)*PS;LD=(X-752)*(-(-535+392))+(Z+392)*(975-752) # lado de tierra: negativo
fx=np.clip((X-748)/22,0,1)*np.clip((985-X)/45,0,1);H=np.where((LD<0)&TI,H+fx*(sb(5,17,dq)*(15+r1*4)+rc*2.2*sb(6,12,dq)*(1-sb(20,34,dq)))*(1-sb(24,120,dq)),H)
# --- obra del puerto, a nivel
for g,y in((MUELLE,1.6),(ESPIGON,2.2),(TERRAZA,2.6),(DIQUE,2.6)):H=np.where(ras(g),y,H)
dq=cv2.distanceTransform((~ras(MUELLE)).astype(np.uint8),cv2.DIST_L2,5)*PS;H=np.where((dq<30)&(dq>0)&TI,1.6+np.clip(H-1.6,-dq*.5,dq*1.5),H)
H[ras(MUELLE)]=1.6
# --- fondo del mar
pr=1.2+dm*.11;ppl=np.clip(desv(ras(PLAYA.buffer(70)),14)*1.6,0,1);pp=.15+dm*.045;pr=pr*(1-ppl)+pp*ppl
pr=np.minimum(pr,40);pr=desv(pr,3)*np.clip(dm/12,0,1)+pr*(1-np.clip(dm/12,0,1));u=np.clip((dm-30)/60,0,1);pr=desv(pr,14)*u+pr*(1-u)
ho=np.clip(1-cv2.distanceTransform((~ras(U_([MUELLE,TERRAZA,DIQUE]))).astype(np.uint8),cv2.DIST_L2,5)*PS/16,0,1);pr=np.maximum(pr,5.2*np.minimum(1,ho*2.2));er=ras(ESCOLLERA);H=np.where(T,np.maximum(H,.25),-pr);de=cv2.distanceTransform((~ras(OBRA)).astype(np.uint8),cv2.DIST_L2,5)*PS
H=np.where(er&~ras(OBRA),np.maximum(H,1.7-de*.42+r2*.35),H)
rb=ras(LineString(RIBERA).buffer(9.6))&~T;H=np.where(rb,np.maximum(H,1.5-dm*.5+r2*.25),H) # escollera menuda del camino de ribera
lug['depositos']=7.5;lug['muelle']=1.6;lug['terraza_puerto']=2.6
H=H.astype('<f4');H.tofile(S+'altura.bin');json.dump(dict(x0=X0,z0=Z0,paso=PS,nx=NX,nz=NZ),open(S+'altura.json','w'));json.dump(lug,open(S+'lugares_y.json','w'),indent=0)
np.save(S+'cache/terreno.npy',np.stack([H,T,DE,pl,roc,ur,dm,d]).astype(np.float32));json.dump([dict(p=c['p'],pts=[[round(float(v),2) for v in xy[i]] for i in c['L']],y=c['y']) for c in C],open(S+'cache/ejes.json','w'))
print({k:v for k,v in lug.items()},H.min(),H.max())
g=np.gradient(H,2);s=np.clip((1-g[1]*.7-g[0]*.7)/np.sqrt(1+g[0]**2+g[1]**2)*.65,0,1)*255;I=np.stack([s]*3,-1);I[H<0]=I[H<0]*.4+np.array((150,90,40))*.6
for hh in range(10,260,10):
    c,_=cv2.findContours((H>hh).astype(np.uint8),cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE);cv2.drawContours(I,c,-1,(0,0,200) if hh%50==0 else (40,120,200),1)
cv2.imwrite('/tmp/t/h.png',I)
json.dump(dict(caja=[-1340,-1340,1720,1520]),open(S+'fondo.json','w'))
