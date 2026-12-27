"""Monta las tiras de materiales (color, rugosidad, normal) a partir de fotos CC0; lo que no tiene foto se dibuja aquí.
python3 gen/texturas.py <carpeta de fotos> ; salida en web/pub/t/"""
import sys,os,json,re,numpy as np
from PIL import Image,ImageFilter
R=os.path.expanduser(sys.argv[1]) if len(sys.argv)>1 else '';O='web/pub/t/';os.makedirs(O,exist_ok=True)
capas=re.findall(r"^  \['(\w+)', '(#\w+)', ([\d.]+)",open('gen/materiales.mjs').read(),re.M);S=512
foto=json.load(open('datos/fotos_materiales.json')) if os.path.exists('datos/fotos_materiales.json') else {}
rg=np.random.default_rng(7)
def ruido(oct=6,ini=2,p=.55,s=S,ax=1,ay=1): # ruido que se repite sin costura
    a=np.zeros((s,s));k=1
    for o in range(oct):
        f=ini*2**o;gx,gy=max(1,int(f*ax)),max(1,int(f*ay))
        if max(gx,gy)>s:break
        g=rg.random((gy,gx));y=np.arange(s)/s*gy;x=np.arange(s)/s*gx;y0=y.astype(int);x0=x.astype(int);fy=(y-y0)[:,None];fx=(x-x0)[None];fy=fy*fy*(3-2*fy);fx=fx*fx*(3-2*fx)
        G=lambda j,i:g[np.ix_((y0+j)%gy,(x0+i)%gx)];a+=k*((G(0,0)*(1-fx)+G(0,1)*fx)*(1-fy)+(G(1,0)*(1-fx)+G(1,1)*fx)*fy);k*=p
    a-=a.min();return a/a.max()
def normal(h,f):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*f;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*f;n=np.stack([-gx,gy,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);return n*.5+.5
def g3(a):return np.repeat(a[...,None],3,-1)
Y,X=np.mgrid[0:S,0:S]/S
def dibuja(n): # (relieve 0-1, color relativo ~1, rugosidad, fuerza)
    r=ruido()
    if n in('liso','pintura','cromo','vidrio','rotulo','goma'):return np.zeros((S,S))+.5,np.ones((S,S)),np.ones((S,S))*.6,0
    if n in('cal','revoco'):f=ruido(7,8,.8);m=ruido(4,2);return f,.95+.1*m,.6+.1*f,.8
    if n=='cal_vieja':m=ruido(6,3);d=np.clip((m-.72)*9,0,1);return ruido(7,8,.8)*.3-d*.25,(.92+.16*ruido(3,2))*(1-.30*d),.6+.1*d,1.6
    if n=='persiana':t=(Y*16)%1;h=np.where(t<.86,t,.0);return h,.75+.35*h,.6+0*h,5
    if n=='chapa':h=.5+.5*np.sin(X*2*np.pi*12);return h,.85+.2*h*r+.1*r,.6+.2*r,9
    if n=='tabla_barca':t=(X*10)%1;j=np.clip(np.minimum(t,1-t)*18,0,1);v=ruido(5,4,.6,ax=6,ay=.5);return j*.7+v*.3,(.6+.4*j)*(.85+.25*v),.6+.2*v,5
    if n=='madera':v=ruido(6,4,.6,ax=5,ay=.4);return v,.8+.4*v,.55+.2*v,3
    if n=='tela':h=(np.sin(X*2*np.pi*80)*np.sin(Y*2*np.pi*80))*.5+.5;return h*.4+r*.6,.93+.14*r,.6+0*r,2
    if n in('azulejo','losa','azotea'):
        k=5 if n!='azotea' else 8;ky=k if n!='azotea' else 14;tx=(X*k+(np.floor(Y*ky)%2*.5 if n=='azotea' else 0))%1;ty=(Y*ky)%1;j=np.clip(np.minimum(np.minimum(tx,1-tx)*24,np.minimum(ty,1-ty)*24*k/ky),0,1);c=rg.random((ky,k+1))[(np.floor(Y*ky)).astype(int),(np.floor(X*k+(np.floor(Y*ky)%2*.5 if n=='azotea' else 0))%k).astype(int)];h=j*.8+.2*r
        if n=='losa':h-=.25*((np.maximum(np.abs(((tx*3)%1)-.5),np.abs(((ty*3)%1)-.5))>.44))
        return h,(.72+.28*j)*(.9+.2*c)*(.92+.16*r),.6+.15*r,5
    if n=='teja':t=(X*8)%1;h=np.sin(t*np.pi)**.7;l=(Y*4)%1;c=rg.random((4,8))[(Y*4).astype(int)%4,(X*8).astype(int)%8];return h*.8+.2*l,(.45+.6*h)*(.85+.3*c)*(1-.35*(l>.94)),.6+.1*r,14
    if n=='metal':m=np.clip((ruido(6,4)-.62)*6,0,1);return r*.5,.95+.3*m,.5+.4*m,2
    if n in('arena','arena_mojada'):o=.5+.5*np.sin((Y*14+.8*ruido(3,2))*2*np.pi);return ruido(8,8,.8)*.5+o*.3*r,.9+.2*r,.6+0*r,3
    if n=='corteza':v=ruido(6,4,.6,ax=3,ay=1.2);return v,.6+.8*v,.7+0*v,9
    return ruido(8,3,.65),.7+.6*ruido(7,3,.62),.62+.1*r,7
def lee(p,m='RGB',s=S):return np.asarray(Image.open(p).convert(m).resize((s,s),Image.LANCZOS)).astype(np.float32)/255
C=[];A=[];M=[]
for n,_,_ in capas:
    q=foto.get(n)
    if q and os.path.isdir(f'{R}/{q["dir"]}'):
        d=f'{R}/{q["dir"]}/';F=os.listdir(d);b=lambda *k:next((d+f for f in F if any(x in f.lower() for x in k)),None)
        c=lee(b('color','diff','albedo','col_'))**2.2
        if q.get('gris'):l=c.mean(-1,keepdims=True);c=l+(c-l)*(1-q['gris'])
        im=Image.fromarray((np.clip(c,0,1)**(1/2.2)*255).astype('uint8'));t=Image.new('RGB',(S*3,S*3));[t.paste(im,(i*S,j*S)) for i in range(3) for j in range(3)]
        baja=np.asarray(t.filter(ImageFilter.GaussianBlur(S/6)).crop((S,S,2*S,2*S))).astype(np.float32)/255;baja=baja**2.2 # quita manchas grandes: delatan la repetición
        k=q.get('aplana',.8);med=c.mean((0,1));c=c/(baja*k+med*(1-k)+1e-4);c=c/c.mean((0,1))
        c=1+(c-1)*q.get('contraste',1)
        a=lee(b('rough','rugosidad'),'L') if b('rough','rugosidad') else np.full((S,S),.8);nm=lee(b('normalgl','normal_gl','nor_gl','normal'),'RGB',256)
        if q.get('normal',1)!=1:v=nm*2-1;v[...,:2]*=q['normal'];v/=np.linalg.norm(v,axis=-1,keepdims=True);nm=v*.5+.5
        a=a/max(a.mean(),.05)*.62
    else:
        h,c,a,f=dibuja(n);c=g3(c/c.mean());nm=normal(np.asarray(Image.fromarray(h.astype(np.float32)).resize((256,256),Image.BILINEAR)),f)
    C.append(np.clip(c*.35,0,1)**(1/2.2));A.append(np.clip(a,0,1));M.append(np.clip(nm,0,1))
def tira(L,s,f,q,modo='RGB'):
    k=8;t=Image.new(modo,(s*k,s*-(-len(L)//k)))
    for i,a in enumerate(L):t.paste(Image.fromarray((a*255+.5).astype('uint8')),((i%k)*s,i//k*s))
    t.save(O+f,quality=q,method=4);print(f,t.size,os.path.getsize(O+f)//1024,'KB')
tira(C,S,'color.webp',82);tira(A,S,'rugosidad.webp',60,'L') if False else tira([g3(a) for a in A],S,'rugosidad.webp',55);tira(M,256,'normal.webp',88)
r=np.asarray(Image.fromarray((ruido(7,3,.6,s=512)*255).astype('uint8')));Image.fromarray(g3(r)).save(O+'ruido.webp',quality=80)
