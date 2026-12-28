# Las caras: cabezas fotografiadas de Microsoft Rocketbox (MIT), cuatro por lámina de 1.024, en gen/modelos/caras0..n. python -I herramientas/caras.py <Rocketbox>
# Todas las cabezas comparten el mismo desplegado, así que una misma malla puede llevar cualquiera. La cara, que es lo que se mira, ocupa más sitio que la nuca (mapa()).
import sys,os,json,glob,numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))) if False else None
U=([0,.28,.72,1],[0,.17,.83,1]); V=([0,.17,.48,.72,1],[0,.10,.60,.80,1]) # de la foto original a la casilla (v desde arriba)
def mapa(uv): return np.c_[np.interp(uv[:,0],*U),1-np.interp(1-uv[:,1],*V)] # uv con v desde abajo
lin=lambda a:np.power(a,2.2); srgb=lambda a:np.power(np.clip(a,0,1),1/2.2)
# nombre: (avatar, tono de piel objetivo o None, cuánto se oscurece el pelo, canas)
CARAS={ 'euro1':('Business_Male_06',),'euro2':('Male_Adult_08',),'euro3':('Male_Adult_14',),'euro4':('Business_Male_03',),'euro5':('Medical_Male_03',),'viejo1':('Male_Adult_03',),'euro6':('Pilot_Male_03',),'euro7':('Business_Male_01',),
 'rif1':('Male_Adult_15',),'rif2':('Police_Male_01',),'rif3':('Male_Adult_21',),'rif4':('Male_Adult_19',),'rif5':('Construction_Male_08',),'rif6':('Business_Male_05',),'rif7':('Business_Male_06',(.43,.24,.135)),'rif8':('Male_Adult_05',(.42,.235,.135)),
 'mujer1':('Female_Adult_02',),'mujer2':('Female_Adult_11',),'mujer3':('Female_Adult_07',),'mujer4':('Business_Female_03',),'mujer5':('Medical_Female_02',),'mujer6':('Female_Adult_15',),'mayora1':('Female_Adult_02',None,'canas'),'mayora2':('Business_Female_03',None,'canas'),
 'velo1':('Female_Adult_10',),'velo2':('Female_Adult_06',),'velo3':('Female_Child_02',),'nino1':('Male_Child_01',),'nino2':('Male_Child_01',(.47,.265,.15)),'nina1':('Female_Child_01',None,'castano'),'nina2':('Female_Child_01',None,'moreno'),'nadador':('Sports_Male_01',),
 'nino3':('Male_Child_01',(.36,.19,.10)),'nino4':('Male_Child_01',(.60,.37,.25)),'nina3':('Female_Child_01',(.42,.235,.135),'moreno'),'mujer7':('Sports_Female_01',None,'moreno') }
ORDEN=list(CARAS)
def lee(R,n,k): 
    g=glob.glob(f'{R}/Assets/Avatars/*/{n}/Textures/*_{k}.tga'); return Image.open(sorted(g)[0]).convert('RGB') if g else None
def relleno(im): # el fondo negro toma el color de la orilla: así un cuello alargado no sale negro
    from scipy.ndimage import distance_transform_edt as edt, binary_erosion as er
    a=np.asarray(im).copy(); m=er(a.max(-1)>6,iterations=2); i=edt(~m,return_distances=False,return_indices=True); return Image.fromarray(a[i[0],i[1]])
def warp(im,S):
    N=im.width; y=np.interp((np.arange(S*2)+.5)/S/2,V[1],V[0])*N-.5; x=np.interp((np.arange(S*2)+.5)/S/2,U[1],U[0])*N-.5; from scipy.ndimage import map_coordinates as mc
    a=np.asarray(im.resize((1024,1024),Image.LANCZOS) if S<=512 else im).astype(np.float32); k=a.shape[0]/N; Y,X=np.meshgrid(y*k,x*k,indexing='ij'); a=np.stack([mc(a[...,c],[Y,X],order=1,mode='nearest') for c in range(3)],-1); return a.reshape(S,2,S,2,3).mean((1,3))
def limpia(a,n): # fuera adornos que no son de 1965: la flor del pelo y los hilos de los collares, que quedaban pintados en la espalda
    from scipy.ndimage import distance_transform_edt as edt,grey_closing as gc,binary_dilation as bd
    S=len(a); y=np.arange(S)[:,None]/S; L=a@[.3,.59,.11]
    if n=='Female_Adult_11': m=bd((y<.09)&(a[...,0]>.10)&(a[...,0]>a[...,2]*2.6),iterations=3)&(y<.09)
    elif n.startswith('Female') or n.startswith('Medical_F') or n.startswith('Sports_F'): m=bd((y>.60)&(y<.80)&(gc(L,(9,9))-L>.05),iterations=2)
    else: return a
    i=edt(m,return_distances=False,return_indices=True); return a[i[0],i[1]]
def cara(R,n,tono=None,pelo=None,S=512):
    a=lin(warp(relleno(lee(R,n,'head_color').resize((1024,1024),Image.LANCZOS)),S)/255); a=limpia(a,n); p=a[int(S*.40):int(S*.52),int(S*.30):int(S*.36)]; p=np.concatenate([p,a[int(S*.40):int(S*.52),int(S*.64):int(S*.70)]]).reshape(-1,3); piel=np.median(p,0)
    L=a@[.3,.59,.11]; Lp=piel@[.3,.59,.11]; r=a[...,0]/(a[...,2]+.004); y,x=np.mgrid[:S,:S]/S; m=1/(1+np.exp((L/Lp-.42)*14)); dentro=np.exp(-(((x-.5)/.25)**4+((y-.42)/.22)**4)); m=m*(1-.75*dentro)*(y<.84)
    if tono is not None: a=a*(np.array(tono)/piel*(1-m[...,None])+.55*m[...,None]); piel=np.array(tono)
    if pelo=='canas': m=m*(1-dentro)**.5; g=(.25+.75*np.clip(L/np.percentile(L[(m>.6)],90),0,.95))[...,None]*np.array([.30,.29,.275]); a=a*(1-m[...,None])+g*m[...,None]
    if pelo in('moreno','castano'): 
        arriba=np.clip((np.abs(x-.5)*2.2+(.5-y)*1.1-.62)*7,0,1)*np.clip((.76-y)*12,0,1)*np.clip((.95-L/Lp)*3,0,1); m=np.maximum(m,arriba*np.clip((a[...,0]/(a[...,2]+.02)-1.7)*2,0,1)) ; a=a*(1-m[...,None])+(L[...,None]*np.array([.20,.13,.085])*(1.1 if pelo=='moreno' else 2.6))*m[...,None]
    N=lee(R,n,'head_normal'); 
    if N is not None: q=warp(N,S)/127.5-1; s=.80*q[...,2]+.42*q[...,1]; a=a*np.clip(s/.80,.55,1.25)[...,None]**.8 # el relieve fino (poros, arrugas, mechones) se deja pintado
    c=np.where(m>.5,77,38).astype(np.uint8); return a,piel,c
if __name__=='__main__':
    R=sys.argv[1]; P=[]; n=0
    for k in range(0,len(ORDEN),4):
        F=np.zeros((1024,1024,3)); C=np.zeros((1024,1024),np.uint8)
        for j,q in enumerate(ORDEN[k:k+4]): a,p,c=cara(R,*CARAS[q]); y,x=(j>>1)*512,(j&1)*512; F[y:y+512,x:x+512]=a; C[y:y+512,x:x+512]=c; P.append([round(float(v),4) for v in p/.45])
        d=f'gen/modelos/caras{k//4}'; os.makedirs(d,exist_ok=True); Image.fromarray((srgb(F)*255+.5).astype(np.uint8)).save(d+'/foto.webp',quality=90); Image.fromarray(C).convert('RGB').save(d+'/codigo.webp',quality=80); json.dump(dict(id=f'caras{k//4}',lado=1024,niveles=[]),open(d+'/malla.json','w'))
    json.dump(dict(orden=ORDEN,piel=P),open('web/src/caras.json','w')); print(len(ORDEN),'caras')
