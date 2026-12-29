# Quién es quién: qué avatar, qué piezas, qué foto y cómo se mueve. Los números son las piezas de islas.py. Grupos: 1 ropa, 2 zapatos, 3 manos y piel, 4 cabeza, 5 tocado, 6 segunda capa
import numpy as np
from gente import craneo as _cr,trozo,base,mascara,cabeza
def craneo(n): return _cr({'Male_Adult_21':'Male_Adult_20','Female_Adult_10':'Female_Adult_02','Female_Adult_06':'Female_Adult_02'}.get(n,n)) # los que iban tapados no tienen cráneo
QH=['m_quieto1','m_habla1','m_quieto2','m_oye']; QM=['f_quieto1','f_habla1','f_quieto2','f_oye']; SH=['m_sienta1','m_sienta2']; SM=['f_sienta1','f_sienta2']
CERCA={14:420,13:90,12:130,11:260,10:120,9:160,8:300,1:1500,2:260,3:640,4:1500,5:420,6:500}; LEJOS={14:170,13:10,12:20,11:24,10:20,9:20,8:48,1:220,2:44,3:44,4:170,5:50,6:84}
EU=['euro1','euro2','euro4','euro5','euro3','euro7','euro6','rif7']; RI=['rif1','rif3','rif5','rif4','rif7','rif8','rif2','rif6']; MAR=['rif7','euro2','rif5','euro6','rif8','euro3','rif2','euro1']; MU=['mujer1','mujer3','mujer5','mujer2','mujer4','mujer6','mujer7','mujer3']; VE=['velo1','velo2','velo1','mujer7','velo2','mujer1','velo1','mujer5']
PANT=[[.30,.29,.27],[.36,.33,.28],[.22,.23,.26],[.46,.42,.34],[.26,.22,.19],[.52,.50,.45]]; FAENA=[[.28,.33,.42],[.35,.32,.27],[.22,.25,.31],[.45,.42,.36],[.30,.27,.24],[.38,.42,.47]]
FALDA=[[.20,.22,.29],[.42,.33,.26],[.26,.27,.27],[.50,.24,.22],[.30,.36,.31],[.55,.50,.42]]; CORTO=[[.36,.34,.30],[.24,.26,.32],[.45,.39,.30],[.30,.26,.22],[.50,.48,.44],[.27,.31,.27]]
def rizo(x,y,k=1): return np.sin(x*12.99*k+np.sin(y*7.3*k)*2.1)*.5+np.sin(y*17.1*k+np.sin(x*9.7*k)*1.7)*.5
# ---------- tocados: se moldean sobre el cráneo de cada avatar ----------
def paja(c,n,ala=.145,copa=.085,uv=None,g=5,alto=1.0,sube=0,mas=.008):
    y0,f=craneo(n); y0+=sube; x,z,cz=f(.085); x+=mas; z+=mas; y=y0-.075; p=[(x+ala,z+ala,y-.022),(x+ala*.6,z+ala*.6,y-.006),(x+.012,z+.012,y+.004),(x,z,y+.012),(x*.95,z*.95,y+copa*.75*alto),(x*.80,z*.80,y+(copa+.012)*alto),(x*.42,z*.42,y+(copa+.020)*alto),(.001,.001,y+(copa+.016)*alto)]
    def forma(P,a,v): r=np.hypot(P[...,0],P[...,2]); P[...,1]+=np.where(v<.3,.012*np.sin(a*4*np.pi+.7)*(.3-v)/.3,0)+.006*np.sin(a*6.28*3)*(v<.3); P[...,2]+=cz; P[...,1]+=(P[...,2]-cz)*.05; return P
    U0,V0,L=uv; c.torno(p,lambda a,v:(U0+L*(np.abs((a*6)%2-1)),V0+L*(v*.98+.01)),5,g=g,n=22,forma=forma); q=[(.001,.001,y+.055),(x*.8,z*.8,y+.045),(x+.001,z+.001,y+.004),(x+ala*.6,z+ala*.6,y-.012),(x+ala,z+ala,y-.024)]; return c.torno(q,lambda a,v:(U0+L*np.abs((a*6)%2-1),V0+L*(.35-.3*np.abs(v))),5,g=g,n=22,forma=forma)
def boina(c,n,uv):
    y0,f=craneo(n); x,z,cz=f(.075); U0,V0,L=uv; p=[(x+.004,z+.004,y0-.072),(x+.010,z+.010,y0-.058),(x+.034,z+.034,y0-.036),(x+.036,z+.036,y0-.018),(x*.75,z*.75,y0+.010),(x*.3,z*.3,y0+.015),(.001,.001,y0+.014)]
    def forma(P,a,v): P[...,2]+=cz-.012*(v>.2); P[...,0]+=.016*np.clip(v*3-.4,0,1); P[...,1]-=P[...,0]*.22*(v>.15)+.004*np.sin(a*6.28*5)*(v>.2)*(v<.8)-(P[...,2]-cz)*.12; return P
    return c.torno(p,lambda a,v:(U0+L*np.abs((a*4)%2-1),V0+L*v),5,forma=forma,n=18)
def fez(c,n,uv,borla=[3]): # la borla, del negro de los zapatos
    b=trozo(n,borla)
    y0,f=craneo(n); x,z,cz=f(.060); U0,V0,L=uv; x+=.009; z+=.009; y=y0-.066; c.corta(4,lambda X,Y,Z:y+.012+.14*(Z-cz)-Y); p=[(x,z,y),(x*.95,z*.94,y+.05),(x*.88,z*.86,y+.112),(x*.80,z*.78,y+.117),(.001,.001,y+.118)]
    def forma(P,a,v): P[...,2]+=cz-(P[...,1]-y)*.10; P[...,1]+=(P[...,2]-cz)*.14; return P
    c.torno(p,lambda a,v:(U0+L*np.abs((a*2)%2-1),V0+L*v),5,forma=forma,n=20); 
    def cae(P,a,v): P[...,0]+=x*.62+.012; P[...,2]+=cz-.055; return P
    return c.torno([(.001,.001,y+.112),(.005,.005,y+.10),(.004,.004,y+.05),(.008,.008,y+.035),(.007,.007,y+.005),(.001,.001,y+.004)],lambda a,v:(b[0]+b[2]*a,b[1]+b[2]*v),0,forma=cae,n=5)
def turbante(c,n,uv,parte=5,grueso=.030,s=0): # vueltas de tela en diagonal, ceñidas a la frente
    y0,f=craneo(n); x,z,cz=f(.075); U0,V0,L=uv; T=np.linspace(0,1,17); p=[]
    for t in T: k=.004+grueso*np.sin(np.pi*min(1,t*1.15+.06))**.6*(t<.80 or 1); e=1 if t<.55 else max(0,1-((t-.55)/.45)**2.2)**.55; p.append((max(.001,(x+k)*e),max(.001,(z+k)*e),y0-.112+.136*t**.95))
    def forma(P,a,v):
        d=.42*np.cos(a*6.28+.5+s)+.13*np.sin(a*12.56+s*2); q=(v*3.6+d); k=np.abs(np.sin(q*np.pi))**.6; h=(v>.02)*(v<.97); r=1+h*.12*(k-.6); P[...,0]*=r; P[...,2]*=r; P[...,2]+=cz; P[...,1]+=(P[...,2]-cz)*.16+P[...,0]*.07*np.cos(s)-h*.004*(1-k); return P
    return c.torno(p,lambda a,v:(U0+L*np.abs((a*4)%2-1),V0+L*np.clip(v+.10*np.cos(a*6.28+.5+s),0,1)),parte,forma=forma,n=24)
def mono(c,n,alto=.095,r=.042): # moño en la nuca, con el pelo de cada cara
    y0,f=craneo(n); x,z,cz=f(alto); from caras import mapa
    def forma(P,a,v): P[...,2]+=cz-z-r*.45; P[...,0]*=1.15; return P
    T=np.linspace(-1,1,7); return c.torno([(max(.001,r*np.sqrt(max(0,1-t*t))),max(.001,r*.8*np.sqrt(max(0,1-t*t))),y0-alto+r*.85*t) for t in T],lambda a,v:tuple(np.moveaxis(mapa(np.stack([.06+.10*np.abs((a*2)%2-1),.72+.16*v],-1).reshape(-1,2)).reshape(*a.shape,2),-1,0)),4,g=5,foto=1,forma=forma,n=12)
def coleta(c,n,ids): # el pelo recogido del propio avatar, con el pelo de cada cara
    from caras import mapa
    k=len(c.p); c.de(n,{i:4 for i in ids},5)
    for i in range(k,len(c.p)): p=c.p[i]; a=np.abs(np.arctan2(p[...,0],p[...,2]+.155))/np.pi; v=(p[...,1]-p[...,1].min())/np.ptp(p[...,1]); c.uv[i]=mapa(np.stack([.06+.10*a,.72+.16*v],-1).reshape(-1,2)).reshape(-1,3,2)
    return c
def de_otro(c,n,ids,parte,g,uv,mueve=None): # una pieza de otro avatar, con la foto lisa de éste
    d=base(n); t=np.isin(d['I'],ids); P=d['V'][d['T'][t]].reshape(-1,3); lo,hi=P.min(0),P.max(0); U0,V0,L=uv; A=[0]
    def planta(u): return u
    k=len(c.p); c.de(n,{i:parte for i in ids},g,mueve=mueve)
    for i in range(k,len(c.p)):
        q=c.p[i]; a=np.arctan2(q[...,0],q[...,2]-(lo[2]+hi[2])/2); c.uv[i]=np.stack([U0+L*np.abs(np.abs(a)/np.pi),V0+L*np.clip((q[...,1]-lo[1])/(hi[1]-lo[1]),0,1)],-1); c.k[i][:]=parte*2
    return c
def hueco(n,ids,S=1024): # el mayor cuadrado libre de la foto
    from scipy.ndimage import distance_transform_cdt as cdt
    m=np.zeros((S,S),bool) if not ids else mascara(n,ids,S,8); m[:3]=m[-3:]=True; m[:,:3]=m[:,-3:]=True; e=cdt(~m,metric='chessboard'); y,x=np.unravel_index(np.argmax(e),e.shape); r=min(int(e[y,x])-1,110); return (x-r)/S,1-(y+r)/S,2*r/S
def trenza(F,ids): # paja trenzada en el hueco: tiras de pleita cosidas
    u0,v0,L=hueco(F.n,ids,F.S); S=F.S; x0=int(u0*S); n=int(L*S); y0=int((1-v0)*S)-n; y,x=np.mgrid[:n,:n]/n; t=y*14; k=np.abs(np.sin(t*np.pi))**.4; w=.82+.18*np.sin(x*150+np.where(np.floor(t)%2>0,1,-1)*(t%1)*5); q=(k*w*(.93+.07*rizo(x*9,y*9)))[...,None]*np.array([.62,.46,.235]); F.a[y0:y0+n,x0:x0+n]=q; F.nuevo[y0:y0+n,x0:x0+n]=True; return F
# ---------- fotos ----------
CAM='Business_Male_06'; CAMT=[2,3,4,7,12,13,14]
def camisa(F): return trenza(F(CAM).tela(CAMT,crudo=.9).tela([5,6],de='Male_Adult_14',nivel=.8).piel([0,1]),range(15))
FAE='Male_Adult_08'
def faena(F): return trenza(F(FAE).tela([2,5,8,9,10,11,15,16],crudo=.9,nivel=.8).tela([3,4],crudo=.8,nivel=.8).piel([0,1]),range(17))
TRA='Business_Male_01'; CHA=[2,5,6,9,10,19,20,21,22,25,26]
def traje(F): return F(TRA).tela(CHA,crudo=.42,nivel=.70).tela([3,4],crudo=.2,nivel=.68,suave=3,rel=.55).tela([11,12,13,14,23,24,27],crudo=.8,nivel=.86,pint=np.array([.93,.92,.88])).tinta([15,18],[.10,.045,.05]).piel([0,1])
THO='Male_Adult_21'; THT=[4,5,6,7,8,9,10,11,14]
def lana(F): return F(THO).tela(THT,crudo=1.1,nivel=.82,rel=1.25).piel([0,1])
def rayas(F):
    def f(a,x,y,z,u,v): 
        s=u*1024; q=(s%34)/34; r=np.clip((.16-np.abs(q-.5))*30,0,1)*.62+np.clip((.035-np.abs(q-.13))*60,0,1)*.4+np.clip((.035-np.abs(q-.87))*60,0,1)*.4; t=.94+.06*np.sin(v*1024*2.2)*np.sin(s*2.4); return a*(1-r[...,None]*np.array([.62,.72,.80]))*t[...,None]
    return lana(F).pinta(THT,f)
KUR='Male_Adult_15'
def kurta(F): return F(KUR).tela([2,5,6,9,10,11,12,15,16],crudo=1,nivel=.84).tela([7,8],crudo=1,nivel=.8,pint=np.array([.90,.88,.82])).piel([0,1])
GUA='Police_Male_01'
def guardia(F):
    q=F(GUA).tela([2,3,4,5,6,7,15,16],crudo=.5,nivel=.80,suave=1,pint=np.array([.44,.34,.20])).piel([0,1]); return q
VES='Female_Adult_02'; VET=[0,3,8,9,10,13,14,15,24,25]; SPO='Sports_Female_01'
def _brazos(F): 
    q=F(VES).tela([0,3,8,14,15,24,25],crudo=.9,nivel=.88).tela([9,10,13],crudo=.6,nivel=.86,suave=5,rel=.8); q.pega([0,14,15],SPO,lambda x,y,z:np.abs(x)>.285); m=mascara(VES,[0,14,15])&(np.abs(q.sitio()[0])>.285); med=np.median(q.a[m],0); q.a[m]=np.clip(q.a[m]/med*.45,0,1); q.cod[m]=38; return q.piel([1,2]).piel([6,7]).piel([11,12])
def flores(F):
    r=np.random.RandomState(4); S=1024; o=np.zeros((S,S,2)); y,x=np.mgrid[:S,:S]
    for i in range(3800):
        cx,cy=r.rand(2)*S; k=r.rand(); R=6+7*r.rand(); g=int(R*2); a0,a1,b0,b1=max(0,int(cy)-g),min(S,int(cy)+g),max(0,int(cx)-g),min(S,int(cx)+g); X,Y=x[a0:a1,b0:b1]-cx,y[a0:a1,b0:b1]-cy; d=np.hypot(X,Y); p=R*(.72+.28*np.cos(5*np.arctan2(Y,X)+k*6)); o[a0:a1,b0:b1,0]=np.maximum(o[a0:a1,b0:b1,0],np.clip(p-d,0,1)*(k<.55)); o[a0:a1,b0:b1,1]=np.maximum(o[a0:a1,b0:b1,1],np.clip(p*.6-d,0,1)*(k>=.55)+np.clip(R*.24-d,0,1)*(k<.55))
    def f(a,x,y,z,u,v): c=a*(1-o[...,:1])+a*np.array([1.22,1.16,1.0])*o[...,:1]; return c*(1-o[...,1:])+a*np.array([.50,.34,.32])*o[...,1:]*1.0
    q=_brazos(F); m=np.abs(q.sitio()[0])<.30; a=q.a.copy(); q.pinta([0,8,9,10],f); q.a=np.where(m[...,None],q.a,a); return q
def falda(F): return _brazos(F)
def luto(F): # vestido oscuro de manga larga con lunares menudos: el tono lo pone el tinte
    y,x=np.mgrid[:1024,:1024]; k=np.floor(y/13)%2; d=np.hypot((x+k*6.5)%13-6.5,y%13-6.5); o=np.clip(2.6-d,0,1)[...,None]
    q=F(VES).tela([0,3,8,14,15,24,25],crudo=.8,nivel=.62).tela([9,10,13],crudo=.6,nivel=.62,suave=5,rel=.8).piel([1,2]).pinta([0,8,9,10],lambda a,x,y,z,u,v:a*(1+o*.55)); return q.tela([6,7,11,12],crudo=.5,nivel=.5,pint=np.array([.13,.11,.11]))
HAI='Female_Adult_10'; HAT=[2,3,4,5,8,9,10]
def haik(F): return F(HAI).tela(HAT,crudo=.55,nivel=.84,suave=1,rel=1.15).piel([0,1])
def rifena(F):
    def f(a,x,y,z,u,v): h=y; q=(h/.085)%1; r=np.maximum(np.clip((.085-np.abs(q-.5))*30,0,1),np.maximum(np.clip((.03-np.abs(q-.32))*50,0,1),np.clip((.03-np.abs(q-.68))*50,0,1)))[...,None]; return a*(1-r)+a*np.array([.50,.055,.06])*r
    q=F(VES).tela([0,3,8,14,15,24,25],crudo=.9,nivel=.88).tela([9,10,13],crudo=.6,nivel=.86,suave=5,rel=.8).piel([1,2]).piel([6,7]).piel([11,12]).pinta([9,10,13],f); return trenza(q,[0,1,2,4,5,6,7,8,9,10,11,12,13,14,15,*range(16,28)])
NIN='Male_Child_02'
def nino(F): 
    q=F(NIN); q.pinta([2],lambda a,x,y,z,u,v:np.where(((np.abs(x)<.12)&(y>.80)&(y<1.08))[...,None],np.median(a[mascara(NIN,[2])],0),a)); return trenza(q.tela([2,3,4,5,16],crudo=.6,suave=1).tela([6,7],crudo=.8,nivel=.8).piel([0,1]).piel([8,9]),range(27))
NNA='Female_Child_02'
def nina(F): return F(NNA).tela([2,9,10],crudo=.8,nivel=.86,suave=1).tela([3,6],crudo=.8,nivel=.86).piel([0,1])
def _lona(F,ids,f): # el trozo de cuerpo que tapa el bañador pasa a ser tela
    m=mascara(F.n,ids)&(f(*F.sitio())>-.004); from gente import relieve; r=relieve(F.n,F.S,f=.3); y,x=np.mgrid[:F.S,:F.S]; t=.80*np.clip(r,.6,1.15)*(.97+.03*np.sin(x*1.9)*np.sin(y*1.9)); F.a[m]=np.clip(t[m],0,1)[:,None]; F.cod[m]=20; return F
HOM='Sports_Male_01'
def banador_h(F): return _lona(F(HOM).piel([0,1]).piel([2]).piel([3,4]).piel([5,6]),[2,3,4],lambda x,y,z:np.minimum(1.045-y,y-.60))
def _traje(x,y,z): return np.minimum(np.minimum(y-.80,1.352-y+.030*np.sin(np.clip(np.abs(x)/.13,0,1)*np.pi)-.03*(z<-.03)),.155-np.abs(x)+.4*np.clip(1.24-y,0,1))
def banador_m(F): return _lona(F(SPO).piel([0,6]).piel([4,5]).piel([1,2]).piel([7,8]).tela([3,9,12,13,14],crudo=.0,rel=.3,nivel=.84),[0,4,5,6],_traje)
# ---------- personas ----------
def P(K,n,ropa,zap=(),manos=(0,1),mas=()):
    c=K(); c.de(n,ropa,1)
    if zap: c.de(n,{i:0 for i in zap},2)
    c.de(n,{i:3 for i in manos},3); return c.cabeza(n,mas=mas)
def une(l,k): return {i:k for i in l}
def hcamisa(K): return P(K,CAM,{**une(CAMT,1),5:2,6:2},[8,9,10,11])
def _h(id,f,ropa,**r):
    def g(K,guarda): c=f(K); guarda(id,c,ropa,dict(dict(anda='m_anda',quieto=QH,caras=EU,ropa2=PANT),**r),CERCA,LEJOS)
    return g
T=lambda n,ids:trozo(n,ids)
def con_paja(K): return paja(hcamisa(K),CAM,uv=hueco(CAM,range(15)))
def gorra(c,n,uv): 
    y1=craneo(n)[0]; y0=craneo(GUA)[0]; return de_otro(c,GUA,[21,23,24,26,30,31,32],5,5,uv,lambda p,q:(p+[0,y1-y0+.004,0],q))
def con_gorra(K): return gorra(hcamisa(K),CAM,T(CAM,[2]))
def hfaena(K): return P(K,FAE,{**une([2,5,8,9,10,11,15,16],1),3:2,4:2,12:0},[6,7,13,14])
def hfaena_paja(K): return paja(hfaena(K),FAE,uv=hueco(FAE,range(17)))
def htraje(K): return P(K,TRA,{**une(CHA,1),3:1,4:1,**une([11,12,13,14,15,18,23,24,27],0)},[7,8,16,17])
def hboina(K): return boina(htraje(K),TRA,T(TRA,[2]))
def capucha(c,n,uv): return de_otro(c,'Male_Adult_20',[3],1,6,uv,lambda p,q:(p*[1.02,1,1.02]+q*.012+[0,.012,-.006],q))
def hlana(K): # el avatar 21 iba tapado hasta los hombros: no tiene cráneo ni espalda arriba. La cabeza es la del 20 y la espalda, la del 15 por dentro
    c=K(); c.de(THO,une(THT,1),1); c.corta(1,lambda x,y,z:np.maximum(np.maximum(z-.02,1.365-y),np.abs(x)-.20)); c.de(THO,une([2,3,12,13],0),2); c.de(THO,{0:3,1:3},3); u=T(THO,[9]); k=len(c.p); c.de(KUR,{2:1,5:1,6:1},12)
    for i in range(k,len(c.p)): p=c.p[i]; c.uv[i]=np.stack([u[0]+u[2]*np.clip(p[...,0]/.56+.5,0,1),u[1]+u[2]*np.clip((p[...,1]-1.2)/.4,0,1)],-1)
    return c.corta(12,lambda x,y,z:np.minimum(np.minimum(y-1.345,.035-z),.235-np.abs(x))).infla(12,.003).cabeza('Male_Adult_20')
def hturbante(K): return turbante(capucha(hlana(K),THO,T(THO,[8])),THO,T(THO,[9]))
def hturbante2(K): return turbante(hlana(K),THO,T(THO,[9]),s=2.2,grueso=.030)
def pelado(K): return capucha(hlana(K),THO,T(THO,[8]))
def hfez(K): return fez(P(K,KUR,{**une([2,5,6,9,10,11,12,15,16],1),7:0,8:0},[3,4,13,14]),KUR,T(KUR,[2]))
def hguardia(K): return gorra(P(K,GUA,une([2,3,4,5,6,7,8,15,16],0),[9,10,11,12,13,14]),GUA,T(GUA,[2]))
def _brazo(c): 
    c.corta(1,lambda x,y,z:.305-np.abs(x)); c.de(SPO,{0:3},7); c.corta(7,lambda x,y,z:np.abs(x)-.285)
    for i in range(len(c.g)): c.g[i][c.g[i]==7]=3
    return c
ZV=[4,5,*range(16,24)]
def vuelo(k): # la falda se abre hacia abajo
    def f(p,n): p=p.copy(); t=np.clip((.93-p[...,1])/.44,0,1); p[...,0]*=1+k*t; p[...,2]=(p[...,2]+.03)*(1+k*1.15*t)-.03; p[...,1]-=.03*t; return p,n
    return f
def mvestido(K,partes=1): c=K(); c.de(VES,{0:1,8:1},1); c.de(VES,une([9,10,13],partes),6,mueve=vuelo(.34 if partes==1 else .16)); _brazo(c); c.de(VES,une(ZV,0),2); c.de(VES,une([1,2,6,7,11,12],3),3); return c.cabeza(VES)
def mvestido_mono(K): return mono(mvestido(K),VES)
def mfalda(K): return mono(mvestido(K,2),VES)
def mluto(K): # vestido por media pierna, medias negras y pañuelo negro sobre la cabeza y los hombros
    c=K(); c.de(VES,{0:1,8:1,14:1,15:1},1); f=vuelo(.26); c.de(VES,{9:1,10:1,13:1},6,mueve=lambda p,n:f(np.stack([p[...,0],np.where(p[...,1]<.9,.9-(.9-p[...,1])*1.28,p[...,1]),p[...,2]],-1),n)); c.de(VES,une(ZV,0),2); c.de(VES,{6:0,7:0,11:0,12:0},9); c.de(VES,{1:3,2:3},3); c.cabeza('Female_Adult_06'); return de_otro(c,'Female_Adult_06',[15,16,21,22,27,28],5,14,T(VES,[0]),lambda p,q:(p+q*.010,q)).quita_tapado([1],14)
def mhaik(K): return P(K,HAI,une(HAT,1),[*range(11,27)],[0,1,6,7])
def mrifena(K):
    c=K(); c.de(VES,{0:1,8:1,14:1,15:1},1); 
    def larga(p,n): p=p.copy(); y=p[...,1]; p[...,1]=np.where(y<.88,.88-(.88-y)*2.12,y); return p,n
    c.de(VES,{9:0,10:0,13:0},6,mueve=larga)
    for i in range(len(c.p)):
        if c.g[i][0]==6: # por debajo de la rodilla la falda sigue a las pantorrillas
            w=c.w[i]; k=np.clip((.52-c.p[i][...,1])/.12,0,1); 
            for a,b in ((14,15),(18,19)): w[...,b]+=w[...,a]*k; w[...,a]*=1-k
    c.de(VES,une(ZV,0),2); c.de(VES,une([1,2,11,12],3),3); c.cabeza('Female_Adult_06'); de_otro(c,'Female_Adult_06',[15,16,21,22,27,28],1,5,T(VES,[0]),lambda p,q:(p+q*.006,q)); return paja(c,VES,ala=.125,sube=.022,mas=.016,uv=hueco(VES,[0,1,2,4,5,6,7,8,9,10,11,12,13,14,15,*range(16,28)]),g=8,alto=1.05)
def cnino(K): return P(K,NIN,{**une([2,3,4,5,16],1),6:2,7:2},range(10,27),[0,1,8,9])
def cnino_paja(K): return paja(cnino(K),NIN,ala=.11,sube=.018,uv=hueco(NIN,range(27)))
def cnina(K):
    n='Female_Child_01'; c=K(); c.de(NNA,{2:1,9:1,10:1,3:1,6:1},1); c.corta(1,lambda x,y,z:.235-np.abs(x)); c.corta(1,lambda x,y,z:y-.42); d=base(NNA); u=trozo(NNA,[0]); 
    def flaco(p,q): # la manga se ciñe al brazo
        o=p.copy()
        for h in (7,8,11,12): 
            a,b=d['P'][h],d['P'][h+1]; e=b-a; t=np.clip(((p-a)@e)/(e@e),0,1); s=(np.sign(p[...,0])==np.sign(a[0]+1e-9))&((np.abs(p[...,0])<abs(b[0])) if h in(7,11) else (np.abs(p[...,0])>=abs(a[0]))); eje=a+t[...,None]*e; r=p-eje; L=np.linalg.norm(r,axis=-1,keepdims=True); R=(.027-.002*t if h in(7,11) else .027-.007*t)[...,None]; o=np.where(s[...,None],eje+r/(L+1e-9)*np.minimum(L,R),o)
        return o,q
    liso=lambda q:np.stack([u[0]+u[2]*(.5+.4*np.sin(q[...,0]*20)),u[1]+u[2]*(.5+.4*np.sin(q[...,1]*20))],-1)
    c.de(NNA,{3:3,6:3},7,uv=liso,mueve=flaco); c.corta(7,lambda x,y,z:np.abs(x)-.225); c.de(n,{3:3,4:3},3,uv=liso,mueve=lambda p,q:(p-q*.010,q)); c.corta(3,lambda x,y,z:.60-y)
    for i in range(len(c.g)): c.g[i][c.g[i]==7]=3
    c.de(NNA,{0:3,1:3},3); c.de(NNA,une([7,8,11,12],0),2); c.cabeza(n); coleta(c,n,[16,17]); V=base(n)['V'][np.unique(base(n)['T'][base(n)['I']==cabeza(n)[0]])]; q=V[(V[:,1]<1.215)&(np.abs(V[:,0])<.05)]; z=q[:,2].mean()
    def cue(P,a,v): P[...,2]+=z-.004; return P
    return c.torno([(.112,.062,1.050),(.110,.056,1.095),(.096,.050,1.132),(.072,.052,1.162),(.047,.050,1.190),(.036,.040,1.215)],lambda a,v:(u[0]+u[2]*np.abs((a*2)%2-1),u[1]+u[2]*v),3,hueso=3,g=10,n=14,forma=cue)
def _bano(K,n,cuerpo,cab,mas=()): c=K(); c.de(n,une(cuerpo,3),1); c.de(n,une(cab,3),3); return c.cabeza(n,mas=mas)
def bhombre(K):
    n=HOM; c=_bano(K,n,[2,3,4],[0,1,5,6,7,8]); u=trozo(n,[0]); h,_=cabeza(n); c.corta(4,lambda x,y,z:y-1.515); c.de(n,{h:3},9,uv=lambda q:np.stack([u[0]+u[2]*(.5+.4*np.sin(q[...,0]*7)),u[1]+u[2]*(.5+.4*np.sin(q[...,1]*7))],-1)); c.corta(9,lambda x,y,z:1.515-y); c.de(n,{2:1,3:1,4:1},6); c.corta(6,lambda x,y,z:1.045-y); c.corta(6,lambda x,y,z:y-.60-.0*x); return c.infla(6,lambda y:.008+.022*np.clip((.86-y)/.2,0,1))
def bmujer(K):
    c=_bano(K,SPO,[0,4,5,6],[1,2,7,8,10,11],(27,28)); u=trozo(SPO,[1]); h,_=cabeza(SPO); nuca=lambda x,y,z:y-1.462+.45*z; c.corta(4,nuca); c.de(SPO,{h:3,27:3,28:3},9,uv=lambda q:np.stack([u[0]+u[2]*(.5+.4*np.sin(q[...,0]*7)),u[1]+u[2]*(.5+.4*np.sin(q[...,1]*7))],-1)); c.corta(9,lambda x,y,z:-nuca(x,y,z)); c.de(SPO,{0:1,4:1,5:1,6:1},6); c.corta(6,_traje); c.de(SPO,{3:1,9:1,12:1,13:1,14:1},11); c.corta(1,lambda x,y,z:.014-_traje(x,y,z)); c.de(SPO,{0:1,6:1},13); c.corta(13,lambda x,y,z:np.minimum(np.minimum(y-1.16,1.275-y),.16-np.abs(x))); c.infla(13,.001); return c.infla(6,lambda y:.005+.010*np.clip((.95-y)/.12,0,1))
ROPA=dict(ropa_camisa=camisa,ropa_faena=faena,ropa_traje=traje,ropa_lana=lana,ropa_rayas=rayas,ropa_kurta=kurta,ropa_guardia=guardia,ropa_flores=flores,ropa_falda=falda,ropa_luto=luto,ropa_haik=haik,ropa_rifena=rifena,ropa_nino=nino,ropa_nina=nina,ropa_banador_h=banador_h,ropa_banador_m=banador_m)
PAJ=[[1,1,1],[.92,.90,.84],[1,.97,.90],[.85,.83,.80]]; BLA=[[.93,.91,.86],[.88,.85,.77],[.95,.94,.92],[.80,.72,.55]]; NEG=[[.13,.13,.14],[.17,.16,.16],[.12,.13,.18],[.20,.18,.16]]; ROJ=[[.55,.10,.10],[.48,.08,.10],[.60,.13,.11],[.42,.09,.11]]; AZU=[[.15,.18,.27],[.17,.19,.24],[.13,.16,.24],[.20,.22,.28]]; CAQ=[[.70,.62,.48]]*4; EE='h'
TIPOS={
 'hombre_camisa':_h('hombre_camisa',hcamisa,'ropa_camisa'),'camarero':_h('camarero',hcamisa,'ropa_camisa',ropa2=[[.13,.13,.14]],caras=['euro1','euro7','euro4','rif2']),
 'hombre_sentado':_h('hombre_sentado',hcamisa,'ropa_camisa',anda='m_sienta1',quieto=SH,sienta=1),
 'hombre_paja':_h('hombre_paja',con_paja,'ropa_camisa',anda='m_anda_red',toca=PAJ,caras=MAR,quieto=['m_quieto1_red']),'marinero_gorra':_h('marinero_gorra',con_gorra,'ropa_camisa',toca=AZU,caras=MAR,ropa2=FAENA),
 'pescador_balancin':_h('pescador_balancin',con_paja,'ropa_camisa',anda='m_anda_balancin',quieto=['m_quieto1_balancin'],toca=PAJ,caras=MAR,ropa2=FAENA),
 'pescador':_h('pescador',hfaena,'ropa_faena',caras=MAR,ropa2=FAENA),'marinero_red':_h('marinero_red',hfaena,'ropa_faena',anda='m_anda_red',quieto=['m_quieto1_red'],caras=MAR,ropa2=FAENA),
 'pescador_caja':_h('pescador_caja',hfaena,'ropa_faena',anda='m_anda_caja',quieto=['m_quieto1_caja'],caras=MAR,ropa2=FAENA),
 'pescador_redes':_h('pescador_redes',hfaena_paja,'ropa_faena',anda='m_sienta1_red_sentado',quieto=['m_sienta1_red_sentado'],caras=MAR,ropa2=FAENA,toca=PAJ,sienta=1),
 'hombre_traje':_h('hombre_traje',htraje,'ropa_traje',quieto=['m_quieto1','m_habla2','m_quieto3','m_oye']),
 'hombre_mayor_sentado':_h('hombre_mayor_sentado',hboina,'ropa_traje',anda='m_sienta1',quieto=SH,caras=['viejo1','euro3','viejo1','rif8','viejo1','euro6'],toca=NEG,sienta=1),
 'chilaba_turbante':_h('chilaba_turbante',hturbante,'ropa_lana',anda='m_paseo',caras=RI,toca=BLA),'chilaba_rayas':_h('chilaba_rayas',pelado,'ropa_rayas',anda='m_paseo',caras=['rif1','rif5','rif7','rif8','rif2','rif6']),
 'chilaba_sentado':_h('chilaba_sentado',hturbante2,'ropa_rayas',anda='m_sienta1',quieto=SH,caras=RI,toca=BLA,sienta=1),'vendedor_sentado':_h('vendedor_sentado',hturbante,'ropa_lana',anda='m_sienta1',quieto=SH,caras=RI,toca=BLA,sienta=1),
 'hombre_fez':_h('hombre_fez',hfez,'ropa_kurta',anda='m_paseo',caras=RI,toca=ROJ),'guardia_urbano':_h('guardia_urbano',hguardia,'ropa_guardia',caras=['rif2','rif5','euro1','rif7'],toca=[[.50,.42,.28]]*4),
 'mujer_vestido':_h('mujer_vestido',mvestido,'ropa_flores',esq='m',anda='f_anda',quieto=QM,caras=MU),'mujer_puerta':_h('mujer_puerta',mvestido_mono,'ropa_flores',esq='m',anda='f_quieto2_jarras',quieto=['f_quieto2_jarras'],caras=MU),
 'mujer_sentada':_h('mujer_sentada',mvestido_mono,'ropa_flores',esq='m',anda='f_sienta1',quieto=SM,caras=MU,sienta=1),'mujer_falda':_h('mujer_falda',mfalda,'ropa_falda',esq='m',anda='f_anda',quieto=QM,caras=MU,ropa2=FALDA),
 'mujer_cubos':_h('mujer_cubos',mfalda,'ropa_falda',esq='m',anda='f_anda_cubo',quieto=['f_quieto1_cubo'],caras=MU,ropa2=FALDA),'senora_mayor':_h('senora_mayor',mluto,'ropa_luto',esq='m',anda='f_lento',quieto=QM,caras=['mayora1','mayora2','mayora1','mayora1'],toca=[[.16,.15,.17],[.24,.22,.24],[.13,.13,.15],[.30,.27,.27]]),
 'mujer_haik':_h('mujer_haik',mhaik,'ropa_haik',esq='m',anda='f_lento',quieto=QM,caras=VE),'mujer_cesta':_h('mujer_cesta',mhaik,'ropa_haik',esq='m',anda='f_lento_cesta',quieto=['f_quieto1_cesta'],caras=VE),
 'rifena_sombrero':_h('rifena_sombrero',mrifena,'ropa_rifena',esq='m',anda='f_lento',quieto=['f_quieto1','f_habla1','f_quieto2'],caras=VE,toca=PAJ),
 'nino':_h('nino',cnino,'ropa_nino',esq='o',caras=['nino1','nino2','nino3','nino4'],ropa2=CORTO),'nino_cana':_h('nino_cana',cnino,'ropa_nino',esq='o',anda='m_anda_cana',quieto=['m_quieto1_cana'],caras=['nino1','nino2','nino3','nino4'],ropa2=CORTO),
 'nino_pescando':_h('nino_pescando',cnino_paja,'ropa_nino',esq='o',anda='m_quieto1_cana',quieto=['m_quieto1_cana'],caras=['nino1','nino2','nino3','nino4'],ropa2=CORTO,toca=PAJ),
 'nina':_h('nina',cnina,'ropa_nina',esq='a',anda='f_anda',quieto=['f_quieto1','f_quieto2','f_quieto3'],caras=['nina1','nina2','nina3']),
 'banista_hombre':_h('banista_hombre',bhombre,'ropa_banador_h',caras=['nadador','euro1','euro2','euro4','euro5','rif7','euro7','rif2']),
 'banista_mujer':_h('banista_mujer',bmujer,'ropa_banador_m',esq='m',anda='f_lento',quieto=QM,caras=MU),'banista_sentada':_h('banista_sentada',bmujer,'ropa_banador_m',esq='m',anda='f_sienta2',quieto=['f_sienta2','f_sienta1'],caras=MU,sienta=1),
}
