# La gente de 1965 con cuerpos fotografiados (Microsoft Rocketbox, MIT). python herramientas/modelos/gente.py <carpeta de .npz> <Rocketbox> [ropa|tipo ...]
# avatar.py saca de cada avatar la malla y los pesos; aquí se viste: qué pieza del desplegado es cada prenda, qué se tira, qué se añade, y con qué foto. Dos niveles: cerca y lejos.
import sys,os,json,glob,numpy as np
A=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[A,os.path.dirname(A)]
from caras import mapa,lin,srgb,lee,ORDEN
from islas import islas
from scipy.ndimage import gaussian_filter as gf, map_coordinates as mc, distance_transform_edt as edt
from PIL import Image,ImageDraw
C,R=sys.argv[1]+'/',sys.argv[2]
_c={}
def base(n):
    if n not in _c: d=dict(np.load(C+n+'.npz')); d['I']=islas(d); _c[n]=d
    return _c[n]
# ---------- mallas: piezas = lista de (V, N por esquina, UV, W, T, TL, parte, foto) por triángulo ----------
def cabeza(n): # (pieza de la cabeza, (ojo, ojo))
    d=base(n); I=d['I']; ca=[i for i in range(I.max()+1) if 'head' in str(d['mats'][d['M'][np.argmax(I==i)]])]; c=max(ca,key=lambda i:(I==i).sum()); o=[i for i in ca if (I==i).sum()==126 and abs(np.ptp(d['V'][d['T'][I==i]][...,0])-.034)<.008]; assert len(o)==2,(n,o); return c,o
def craneo(n): # medidas para los tocados: a cada altura bajo la coronilla, medios ejes y centro z
    d=base(n); c,_=cabeza(n); V=d['V'][np.unique(d['T'][d['I']==c])]; y0=V[:,1].max(); 
    def f(h): q=V[(V[:,1]>y0-h-.012)&(V[:,1]<y0-h+.012)]; return np.abs(q[:,0]).max(),(q[:,2].max()-q[:,2].min())/2,(q[:,2].max()+q[:,2].min())/2
    return y0,f
def trozo(n,ids,S=1024): # un cuadrado liso dentro de esas piezas, para lo que no tiene desplegado propio
    m=mascara(n,ids,S,0); e=edt(np.pad(m,1))[1:-1,1:-1]; y,x=np.unravel_index(np.argmax(e),e.shape); r=e[y,x]*.66; return (x-r)/S,1-(y+r)/S,2*r/S
class Cuerpo:
    def __init__(s): s.p=[];s.n=[];s.uv=[];s.w=[];s.k=[];s.g=[]   # por esquina; k: parte*2+foto; g: grupo de reducción
    def pon(s,P,N,UV,W,parte,foto,g=0): # todo por esquina: (t,3,…)
        t=len(P); s.p.append(P);s.n.append(N);s.uv.append(UV);s.w.append(W);s.k.append(np.full(t,parte*2+foto));s.g.append(np.full(t,g))
    def de(s,n,que,g=0,uv=None,mueve=None): # que: {isla: parte} del avatar n
        d=base(n); 
        for i,parte in que.items():
            t=np.where(d['I']==i)[0]; 
            if not len(t): continue
            cab=parte in (4,6); P=d['V'][d['T'][t]]; N=d['LN'][d['TL'][t]]; u=d['uv'][d['TL'][t]]; u=mapa(u.reshape(-1,2)).reshape(-1,3,2) if cab else (uv(u) if uv else u); W=d['w'][d['T'][t]]
            if mueve: P,N=mueve(P,N)
            s.pon(P,N,u,W,parte,1 if cab else 0,g)
    def corta(s,g,f): # deja del grupo g sólo lo que tiene f(x,y,z)>=0, partiendo los triángulos por la raya
        for i in range(len(s.p)):
            if s.g[i][0]!=g: continue
            D=f(*np.moveaxis(s.p[i],-1,0)); d=D>=0; n=d.sum(1); A=[s.p[i],s.n[i],s.uv[i],s.w[i]]; sal=[[a[n==3]] for a in A]; de=[np.where(n==3)[0]]
            for q,solo in ((1,True),(2,False)):
                t=np.where(n==q)[0]
                if not len(t): continue
                k=np.argmax(d[t] if solo else ~d[t],1); o=(k[:,None]+np.arange(3))%3; X=[a[t[:,None],o] for a in A]; e=D[t[:,None],o]; r1=(e[:,0]/(e[:,0]-e[:,1]))[:,None]; r2=(e[:,0]/(e[:,0]-e[:,2]))[:,None]; 
                m=[(x[:,0]+(x[:,1]-x[:,0])*r1,x[:,0]+(x[:,2]-x[:,0])*r2) for x in X]
                if solo: [l.append(np.stack([x[:,0],a,b],1)) for l,x,(a,b) in zip(sal,X,m)]; de.append(t)
                else: [l.extend([np.stack([a,x[:,1],x[:,2]],1),np.stack([a,x[:,2],b],1)]) for l,x,(a,b) in zip(sal,X,m)]; de+=[t,t]
            s.p[i],s.n[i],s.uv[i],s.w[i]=[np.concatenate(l) for l in sal]; de=np.concatenate(de); s.k[i]=s.k[i][de]; s.g[i]=s.g[i][de]
        q=[i for i in range(len(s.p)) if len(s.p[i])]; s.p,s.n,s.uv,s.w,s.k,s.g=[[l[i] for i in q] for l in (s.p,s.n,s.uv,s.w,s.k,s.g)]; return s
    def quita_tapado(s,gs,encima,fuera=.06,dentro=.035,margen=.045,orilla=.09): # borra de los grupos gs los triángulos que quedan del todo debajo de la prenda `encima` (o asoman un poco por ella): al moverse la atravesarían. A menos de `orilla` metros del borde de la prenda no quita nada: el brazo la levanta y se vería el hueco
        Q=np.concatenate([p for p,g in zip(s.p,s.g) if g[0]==encima]); a,e1,e2=Q[:,0],Q[:,1]-Q[:,0],Q[:,2]-Q[:,0]
        L,q=np.unique(np.round(Q.reshape(-1,3),4),axis=0,return_inverse=True); q=q.reshape(-1,3); A=np.sort(np.concatenate([q[:,[0,1]],q[:,[1,2]],q[:,[2,0]]]),1); A,m=np.unique(A,axis=0,return_counts=True); A=A[m==1]; B=np.concatenate([L[A[:,0]]*(1-t)+L[A[:,1]]*t for t in (0,.25,.5,.75)])
        def da(P,N): # hay prenda en la recta de la normal, por fuera o un poco por dentro
            o=np.zeros(len(P),bool)
            for k in range(0,len(P),256):
                p,n=P[k:k+256,None],N[k:k+256,None]; h=np.cross(n,e2[None]); d=(e1*h).sum(-1); d=np.where(np.abs(d)<1e-12,1e-12,d); t=p-a; u=(t*h).sum(-1)/d; q=np.cross(t,e1[None]); v=(n*q).sum(-1)/d; w=(e2*q).sum(-1)/d; o[k:k+256]=((u>=0)&(v>=0)&(u+v<=1)&(w>-dentro)&(w<fuera)).any(1)
            return o
        lej=lambda P: np.concatenate([np.sqrt(((P[j:j+256,...,None,:]-B)**2).sum(-1)).min(-1) for j in range(0,len(P),256)]) # metros hasta el borde de la prenda
        def hunde(p,n,g): # para el modelo de lejos: lo que queda debajo se mete hacia dentro, más cuanto más lejos del borde
            q=p.copy(); k=np.isin(g,gs); P=p[k].reshape(-1,3); N=n[k].reshape(-1,3); N=N/(np.linalg.norm(N,axis=-1,keepdims=True)+1e-9); q[k]=(P-N*(.03*da(P,N)*np.clip(lej(P)/.05,0,1))[:,None]).reshape(q[k].shape); return q
        s.hunde=hunde
        for i in range(len(s.p)):
            if s.g[i][0] not in gs: continue
            P,N=s.p[i],s.n[i]/(np.linalg.norm(s.n[i],axis=-1,keepdims=True)+1e-9); ok=np.ones(len(P),bool); c=P.mean(1,keepdims=True); r=P-c; F=c+r*(1+margen/(np.linalg.norm(r,axis=-1,keepdims=True)+1e-6)) # con margen: el borde de la prenda sigue teniendo tela debajo
            for j in range(3): ok&=da(F[:,j],N[:,j])
            ok&=lej(np.concatenate([P,c],1)).min(1)>orilla
            k=~(ok&da(c[:,0],N.mean(1))); s.p[i],s.n[i],s.uv[i],s.w[i],s.k[i],s.g[i]=[x[k] for x in (s.p[i],s.n[i],s.uv[i],s.w[i],s.k[i],s.g[i])]
        return s
    def infla(s,g,m): # separa la prenda del cuerpo: m metros, o función de la altura
        for i in range(len(s.p)):
            if s.g[i][0]==g: s.p[i]=s.p[i]+s.n[i]*(m(s.p[i][...,1:2]) if callable(m) else m)
        return s
    def cabeza(s,n,g=4,mas=()): # la cabeza y los dos ojos del avatar n
        c,o=cabeza(n); s.de(n,{c:4},g); s.tapa(); s.de(n,{i:4 for i in [*o,*mas]},g); return s
    def tapa(s): # cierra el agujero de la nuca, donde el avatar llevaba cosido el moño o la coleta: el pelo del borde se junta en el centro
        P,N,U,W=s.p[-1],s.n[-1],s.uv[-1],s.w[-1]; k=s.k[-1][0]; g=s.g[-1][0]; q=np.round(P.reshape(-1,3)*20000).astype(int); _,ip=np.unique(q,axis=0,return_inverse=True); ip=ip.reshape(-1,3); e={}
        for t in range(len(ip)):
            for i in range(3): e[(ip[t,i],ip[t,(i+1)%3])]=(t,i)
        nx={b:(a,e[(a,b)]) for a,b in e if (b,a) not in e and a!=b}; y1=P[...,1].max() # al revés que la malla, para que mire hacia fuera
        while nx:
            i=next(iter(nx)); L=[]
            while i in nx: i,x=nx.pop(i); L.append(x)
            if not 5<len(L)<16: continue
            t,c=np.array(L).T; d=(c+1)%3; A,B=[[X[t,j] for X in (P,N,U,W)] for j in (d,c)]; m=[a.mean(0) for a in A]
            if m[0][2]>-.09 or m[0][1]<y1-.20: continue
            m[1]=np.array([0,.25,-.97]); m[0]=m[0]+m[1]*.004; A[1]=A[1]*.5+m[1]*.5; B[1]=B[1]*.5+m[1]*.5; pelo=lambda p: mapa(np.stack([.11+(p[...,0]-m[0][0])*.9,.80+(p[...,1]-m[0][1])*.9],-1).reshape(-1,2)); A[2],B[2],m[2]=pelo(A[0]),pelo(B[0]),pelo(m[0])[0] # con el pelo de cada cara, como el moño
            X=[np.stack([a,b,np.broadcast_to(z,a.shape)],1) for a,b,z in zip(A,B,m)]; f=np.cross(X[0][:,1]-X[0][:,0],X[0][:,2]-X[0][:,0]).sum(0)@m[1]
            if f<0: X=[x[:,::-1] for x in X]
            s.pon(*X,k//2,k%2,g)
        return s
    def torno(s,perfil,uv,parte,hueso=5,g=5,n=20,foto=0,forma=None): # perfil: [(x,z,y)] medios ejes y altura, ya en metros; uv(a,v) de 0 a 1
        A=np.linspace(0,2*np.pi,n+1); m=len(perfil); P=np.array([[(x*np.sin(a),y,z*np.cos(a)) for a in A] for x,z,y in perfil]); a,v=np.meshgrid(np.linspace(0,1,n+1),np.linspace(0,1,m)); 
        if forma: P=forma(P,a,v)
        U=np.stack(uv(a,v),-1); t=[]
        for i in range(m-1):
            for j in range(n): q=((i,j),(i,j+1),(i+1,j+1),(i+1,j)); t+=[(q[0],q[1],q[2]),(q[0],q[2],q[3])]
        t=np.array(t); X=P[t[...,0],t[...,1]]; ok=np.linalg.norm(np.cross(X[:,1]-X[:,0],X[:,2]-X[:,0]),axis=1)>1e-8; t=t[ok]; X=X[ok]; N=np.cross(X[:,1]-X[:,0],X[:,2]-X[:,0]); N/=np.linalg.norm(N,axis=1,keepdims=True); W=np.zeros((len(t),3,22)); W[...,hueso]=1
        s.pon(X,np.repeat(N[:,None],3,1),U[t[...,0],t[...,1]],W,parte,foto,g); return s
    def junta(s): return [np.concatenate(x) for x in (s.p,s.n,s.uv,s.w,s.k,s.g)]
def cierra(p,uv,w,k,n=None): # vértices únicos y normales suaves entre piezas
    q=np.round(p.reshape(-1,3)*4000).astype(int); _,ip=np.unique(q,axis=0,return_inverse=True); ip=ip.reshape(-1)
    if n is None:
        f=np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0]); nn=np.zeros((ip.max()+1,3)); np.add.at(nn,ip,np.repeat(f,3,0)); n=nn[ip]
    else: n=n.reshape(-1,3)
    n=n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-12); u=np.round(uv.reshape(-1,2)*8192).astype(int); clave=np.c_[ip,u,np.repeat(k,3),np.round(n*24).astype(int)]
    _,a,b=np.unique(clave,axis=0,return_index=True,return_inverse=True); return p.reshape(-1,3)[a],n[a],uv.reshape(-1,2)[a],w.reshape(-1,22)[a],np.repeat(k,3)[a],b.reshape(-1,3)
def reduce(p,uv,w,k,g,metas): # colapso de Blender por grupos: {grupo: fracción de triángulos}
    import bpy; o=[]
    for gr,f in metas.items():
        s=g==gr
        if not s.any(): continue
        P,U,W,K=p[s],uv[s],w[s],k[s]
        if f>=1: o.append((P,U,W,K)); continue
        q=np.round(P.reshape(-1,3)*20000).astype(int); _,a,b=np.unique(q,axis=0,return_index=True,return_inverse=True); b=b.reshape(-1,3); ok=(b[:,0]!=b[:,1])&(b[:,1]!=b[:,2])&(b[:,0]!=b[:,2]); b,U,K=b[ok],U[ok],K[ok]
        bpy.ops.wm.read_factory_settings(use_empty=True); me=bpy.data.meshes.new('m'); me.from_pydata(P.reshape(-1,3)[a].tolist(),[],b.tolist()); l=me.uv_layers.new(name='u'); 
        if len(me.polygons)!=len(b): me.validate()
        l.data.foreach_set('uv',U.reshape(-1).astype(np.float32)); ks=np.unique(K); 
        for x in ks: me.materials.append(bpy.data.materials.new(str(x)))
        me.polygons.foreach_set('material_index',np.searchsorted(ks,K).astype(np.int32)); ob=bpy.data.objects.new('o',me); bpy.context.collection.objects.link(ob); Wa=W.reshape(-1,22)[a]
        for h in range(22):
            v=ob.vertex_groups.new(name=str(h)); 
            for i in np.where(Wa[:,h]>.004)[0]: v.add([int(i)],float(Wa[i,h]),'REPLACE')
        m=ob.modifiers.new('d','DECIMATE'); m.ratio=f; m.use_collapse_triangulate=True; e=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); r=e.to_mesh(); r.calc_loop_triangles()
        V=np.array([v.co[:] for v in r.vertices]); WW=np.zeros((len(V),22)); 
        for v in r.vertices:
            for q in v.groups: WW[v.index,q.group]=q.weight
        T=np.array([t.vertices[:] for t in r.loop_triangles]); L=np.array([t.loops[:] for t in r.loop_triangles]); u=np.array([x.uv[:] for x in r.uv_layers[0].data]); mi=np.array([t.material_index for t in r.loop_triangles]); o.append((V[T],u[L],WW[T],ks[mi]))
    return [np.concatenate(x) for x in zip(*o)]
def empaca(p,n,uv,w,k,t): # huesos y pesos en cuatro bytes: ver gente.glsl.js
    w=w/(w.sum(1,keepdims=True)+1e-9); o=np.argsort(-w,1)[:,:3]; q=np.take_along_axis(w,o,1); q/=q.sum(1,keepdims=True); w3=np.clip(np.round(q[:,2]/.34*31),0,31).astype(int); w2=np.clip(np.round(q[:,1]*255),0,255).astype(int); parte=k//2
    c=np.c_[o[:,0]+32*parte,o[:,1]+32*(w3>>2),w2]; return dict(p=np.round(p,4).reshape(-1).tolist(),n=np.round(n,3).reshape(-1).tolist(),uv=np.round(uv,5).reshape(-1).tolist(),i=t.reshape(-1).tolist(),c=c.reshape(-1).tolist(),w=(o[:,2]+32*(w3&3)).tolist(),f=(k%2).tolist())
def guarda(id,cuerpo,ropa,rig,cerca,lejos): # el pañuelo (grupo 14) va algo más suelto de lejos: con pocos triángulos el vestido lo atravesaba
    p,n,uv,w,k,g=cuerpo.junta(); niv=[]
    pl=p+n*np.where(g==14,.016,0)[:,None,None]
    if hasattr(cuerpo,'hunde'): pl=cuerpo.hunde(pl,n,g)
    for m in (cerca,lejos): m={q:min(1,v/max(1,(g==q).sum())) if v>1 else v for q,v in m.items()}; a=reduce(pl if niv else p,uv,w,k,g,m); niv.append(empaca(*cierra(*a)))
    d=f'gen/modelos/{id}'; os.makedirs(d,exist_ok=True); 
    for f in os.listdir(d): os.remove(f'{d}/{f}')
    rig={'esq':'h','ropa2':[[.6,.6,.6]],'toca':[[.8,.8,.8]],**rig}; rig['caras']=[ORDEN.index(c) for c in rig['caras']]; json.dump(dict(id=id,lado=0,ropa=ropa,tri=[len(v['i'])//3 for v in niv],rig=rig,niveles=niv),open(d+'/malla.json','w'),separators=(',',':')); print(id,[len(v['i'])//3 for v in niv],[len(v['p'])//3 for v in niv])
# ---------- fotos de la ropa ----------
def tex(n,k='body_color',S=1024): return np.asarray(lee(R,n,k).resize((S,S),Image.LANCZOS)).astype(np.float32)/255
def relieve(n,S=1024,k='body_normal',f=1): q=tex(n,k,S)*2-1; s=.62*q[...,2]+.55*q[...,1]+.12*q[...,0]; return np.clip(s/.62,.35,1.5)**f
def mascara(n,ids,S=1024,crece=6,mat=0): # dónde está cada pieza en la foto, con margen
    d=base(n); im=Image.new('L',(S,S)); D=ImageDraw.Draw(im)
    for i in ids:
        for t in np.where(d['I']==i)[0]: D.polygon([tuple(x) for x in d['uv'][d['TL'][t]]*[S,-S]+[0,S]],fill=255)
    m=np.asarray(im)>0; return edt(~m)<=crece
def lum(a): return a@np.array([.30,.59,.11])
class Foto:
    def __init__(s,n,S=1024): s.n=n;s.S=S;s.a=lin(tex(n,S=S)); s.cod=np.full((S,S),20,np.uint8); s.nuevo=np.zeros((S,S),bool)
    def tela(s,ids,rel=1,nivel=.86,crudo=1,de=None,pint=None,suave=0): # la deja en blanco para teñirla: arrugas de la foto y del relieve, sin color
        m=mascara(s.n,ids,s.S); a=s.a if de is None else lin(tex(de,S=s.S)); L=lum(a); L=gf(L,suave) if suave else L; med=np.median(L[m]); L=np.clip(L/med,.25,1.8)**crudo*relieve(s.n if de is None else de,s.S,f=rel); L=np.clip(L/np.percentile(L[m],70)*nivel,0,1); o=np.repeat(L[...,None],3,2)
        if pint is not None: o=o*pint
        s.a=np.where(m[...,None],o,s.a); return s
    def piel(s,ids,de=None,rel=.5): # piel sin tono propio: se lo da la cara
        m=mascara(s.n,ids,s.S); a=s.a if de is None else lin(tex(de,S=s.S)); med=np.median(a[m],0); a=a/med*.45*relieve(s.n if de is None else de,s.S,f=rel)[...,None]; s.a=np.where(m[...,None],np.clip(a,0,1),s.a); s.cod[m]=38; return s
    def sitio(s): # dónde cae en el cuerpo cada punto de la foto: x, y, z en metros
        if not hasattr(s,'_xyz'):
            d=base(s.n); S=s.S; o=np.full((S,S,3),np.nan)
            for t in range(len(d['T'])):
                if 'body' not in str(d['mats'][d['M'][t]]): continue
                u=d['uv'][d['TL'][t]]*[S,-S]+[0,S]; x0,y0=np.maximum(np.floor(u.min(0)).astype(int)-1,0); x1,y1=np.minimum(np.ceil(u.max(0)).astype(int)+2,S); X,Y=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5); a,b,c=u; D=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
                if abs(D)<1e-9: continue
                l1=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/D; l2=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/D; e=-.05; m=(l1>e)&(l2>e)&(l1+l2<1-e); P=d['V'][d['T'][t]]; q=P[0]+l1[...,None]*(P[1]-P[0])+l2[...,None]*(P[2]-P[0]); o[y0:y1,x0:x1][m]=q[m]
            i=edt(np.isnan(o[...,0]),return_distances=False,return_indices=True); s._xyz=o[i[0],i[1]]
        return np.moveaxis(s._xyz,-1,0)
    def pinta(s,ids,f): # f(color, x,y,z, u,v) -> color, en lineal
        m=mascara(s.n,ids,s.S)[...,None]; v,u=np.mgrid[:s.S,:s.S]/s.S; s.a=np.where(m,np.clip(f(s.a,*s.sitio(),u,v),0,1),s.a); return s
    def pega(s,ids,n,donde=None): # trae la foto de otro avatar en el mismo sitio del desplegado
        m=mascara(s.n,ids,s.S); m=m&donde(*s.sitio()) if donde else m; s.a=np.where(m[...,None],lin(tex(n,S=s.S)),s.a); return s
    def tinta(s,ids,color,fuerza=1): m=mascara(s.n,ids,s.S)[...,None]; L=lum(s.a)[...,None]; s.a=np.where(m,s.a*(1-fuerza)+L*np.array(color)*fuerza,s.a); return s
    def guarda(s,id,S=None):
        d=base(s.n); m=mascara(s.n,[i for i in range(d['I'].max()+1) if 'body' in str(d['mats'][d['M'][np.argmax(d['I']==i)]])],s.S,2)|s.nuevo; q=edt(~m,return_distances=False,return_indices=True); s.a=s.a[q[0],q[1]]; s.cod=s.cod[q[0],q[1]] # el fondo toma el color de la orilla
        d=f'gen/modelos/{id}'; os.makedirs(d,exist_ok=True); im=Image.fromarray((srgb(s.a)*255+.5).astype(np.uint8)); S=S or s.S; im.resize((S,S),Image.LANCZOS).save(d+'/foto.webp',quality=90); Image.fromarray(s.cod).convert('RGB').resize((S,S)).save(d+'/codigo.webp',quality=80); json.dump(dict(id=id,lado=S,niveles=[]),open(d+'/malla.json','w')); print('foto',id,S)
if __name__=="__main__": sys.modules["gente"]=sys.modules["__main__"]
from tipos import ROPA,TIPOS
if __name__=='__main__':
    for q in sys.argv[3:] or list(ROPA)+list(TIPOS):
        if q in ROPA: ROPA[q](Foto).guarda(q,ROPA[q].__dict__.get('lado'))
        elif q in TIPOS: TIPOS[q](Cuerpo,guarda)
        else: raise SystemExit('no existe '+q)
