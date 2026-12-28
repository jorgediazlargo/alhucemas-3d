# Movimientos de la gente: de las capturas de actores de Microsoft Rocketbox (MIT) a datos/gente/huesos.bin. python -I herramientas/modelos/huesos.py <carpeta con los .npz de clip.py y avatar.py>
# Guarda el giro de cada hueso respecto al mundo, así el mismo andar vale para el hombre, la mujer y los niños: web/src/huesos.js le pone a cada uno sus medidas.
import sys,json,struct,numpy as np
from scipy.spatial.transform import Rotation as Ro
C=sys.argv[1]+'/'; esq={'h':'Business_Male_06','m':'Female_Adult_02','o':'Male_Child_01','a':'Female_Child_01'}
E={k:np.load(C+v+'.npz') for k,v in esq.items()}
S='gestic_talk_'; CL={}
for s in 'mf': CL.update({f'{s}_anda':(f'{s}_walk_neutral_01',1),f'{s}_lento':(f'{s}_walk_slow_01',1),f'{s}_paseo':(f'{s}_walk_stroll_01',1),f'{s}_quieto1':(f'{s}_idle_neutral_01',3),f'{s}_quieto2':(f'{s}_idle_neutral_02',3),f'{s}_quieto3':(f'{s}_idle_neutral_0'+('9' if s=='m' else '3'),3),f'{s}_habla1':(f'{s}_{S}relaxed_01',3),f'{s}_habla2':(f'{s}_{S}neutral_01',3),f'{s}_oye':(f'{s}_gestic_listen_neutral_01',4),f'{s}_sienta1':(f'{s}_sit_chair_idle_neutral_01',4),f'{s}_sienta2':(f'{s}_sit_chair_idle_relaxed_01',4),f'{s}_cuclillas':(f'{s}_crouch_idle',3)})
def apunta(R,P,b,h,d): # giro del hueso b para que su hijo h quede en la dirección d
    v=P[h]-P[b]; return (Ro.align_vectors([d],[v/np.linalg.norm(v)])[0].as_matrix())@R[b]
L,RA=(7,8,9),(11,12,13)
def brazo(lado,brz,ante): return lambda R,P: {b:apunta(R,P,b,h,np.array(d)/np.linalg.norm(d)) for b,h,d in ((lado[0],lado[1],brz),(lado[1],lado[2],ante))}
def mano(f,lado): # la mano sigue al antebrazo
    def g(R,P): q=f(R,P); q[lado[2]]=q[lado[1]]@R[lado[1]].T@R[lado[2]]; return q
    return g
def dos(a,b): return lambda R,P:{**a(R,P),**b(R,P)}
iz=lambda u,a:mano(brazo(L,u,a),L); de=lambda u,a:mano(brazo(RA,u,a),RA)
CARGA={'caja':dos(iz((.62,.42,.22),(-.32,.94,.02)),de((-.62,.42,.22),(.32,.94,.02))),'cesta':de((-.70,.40,.15),(.42,.90,.02)),'red':iz((.35,-.86,.35),(-.25,.62,.75)),'balancin':iz((.42,-.55,.72),(-.35,.78,.52)),'cana':de((-.22,-.93,.28),(.05,-.12,.99)),'red_sentado':dos(iz((.25,-.90,.36),(-.42,-.12,.90)),de((-.25,-.90,.36),(.42,-.02,.90))),'cubo':iz((.16,-.98,.06),(.05,-.99,.08)),'jarras':dos(iz((.55,-.80,-.15),(-.62,-.62,.35)),de((-.12,-.98,.02),(0,-.98,.15)))}
EX=[('m_anda','caja'),('m_quieto1','caja'),('f_lento','cesta'),('f_quieto1','cesta'),('m_anda','red'),('m_quieto1','red'),('m_anda','balancin'),('m_quieto1','balancin'),('m_anda','cana'),('m_quieto1','cana'),('m_sienta1','red_sentado'),('m_sienta1','cana'),('f_anda','cubo'),('f_quieto1','cubo'),('f_quieto2','jarras')]
sale={}; hay={}
for k,(f,paso) in CL.items():
    d=np.load(C+f+'.npz'); G=d['G']; p=d['P'][:,0].copy(); n=len(G); t=np.linspace(0,1,n); z=0.0
    if paso==1: z=p[-1,2]-p[0,2]; p[:,2]-=z*t
    p-=np.outer(t,p[-1]-p[0]); q=G.copy()
    for b in range(22): e=Ro.from_matrix(G[0,b]@G[-1,b].T).as_rotvec(); q[:,b]=np.einsum('nij,njk->nik',Ro.from_rotvec(np.outer(t,e)).as_matrix(),G[:,b]) # cierra el bucle
    i=np.unique(np.round(np.linspace(0,n-1,max(2,(n-1)//paso+1))).astype(int)); hay[k]=(q[i],p[i],(n-1)/15,z)
for b,c in EX:
    q,p,s,z=hay[b]; q=q.copy(); e=E['h' if b[0]=='m' else 'm']; r=CARGA[c](e['R'],e['P'])
    for h,m in r.items(): # se deja un poco del vaivén del tronco para que no quede tiesa
        for f in range(len(q)): D=Ro.from_matrix(q[f,3]@e['R'][3].T).as_rotvec(); q[f,h]=Ro.from_rotvec(D*np.array([.4,1,.6])).as_matrix()@m
    hay[b+'_'+c]=(q,p,s,z,b,sorted(r))
cab={'esq':{},'clips':{}}; dat=[]; o=0
for k,e in E.items(): cab['esq'][k]={'P':np.round(e['P'],4).tolist(),'R':np.round(Ro.from_matrix(e['R']).as_quat(),5).tolist(),'padre':e['padre'].tolist()}
for k,v in hay.items(): # lo que cambia de una postura a la siguiente, hueso a hueso: se comprime mucho mejor. Las cargas sólo guardan los brazos y lo demás lo toman de su base
    q,p,s,z=v[:4]; hs=v[5] if len(v)>4 else list(range(22)); n=len(q); Q=Ro.from_matrix(q[:,hs].reshape(-1,3,3)).as_quat().reshape(n,len(hs),4)
    for b in range(len(hs)):
        for f in range(1,n):
            if Q[f,b]@Q[f-1,b]<0: Q[f,b]*=-1
    a=np.round(Q.reshape(n,-1)*6000); a=(a if len(v)>4 else np.c_[a,np.round(p*4000)]).astype(int); a[1:]-=a[:-1].copy(); a=a.astype('<i2'); dat.append(a.T.tobytes()); cab['clips'][k]={'n':n,'s':round(s,3),'z':round(float(z),3),'o':o,'m':k[0],**({'base':v[4],'h':hs} if len(v)>4 else {})}; o+=a.size
h=json.dumps(cab,separators=(',',':')).encode(); h+=b' '*(-len(h)%4); open('datos/gente/huesos.bin','wb').write(struct.pack('<I',len(h))+h+b''.join(dat)); print(len(hay),'movimientos',sum(len(v[0]) for v in hay.values()),'posturas',o*2//1024,'KB'); import gzip; print(len(gzip.compress(open('datos/gente/huesos.bin','rb').read()))//1024,'KB comprimido')
