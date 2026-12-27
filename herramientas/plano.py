# plano.py x0 z0 x1 z1 [px/m]: planta de trabajo con relieve, calles, solares, edificios y objetos -> /tmp/plano.png
import sys,json,math,os
import numpy as np
from PIL import Image,ImageDraw
R=os.path.expanduser('~/alh/');x0,z0,x1,z1=map(float,sys.argv[1:5]);k=float(sys.argv[5]) if len(sys.argv)>5 else 3
q=json.load(open(R+'repo/gen/salida/altura.json'));A=np.fromfile(R+'repo/gen/salida/altura.bin','<f4').reshape(q['nz'],q['nx'])
W,H=int((x1-x0)*k),int((z1-z0)*k);X,Z=np.meshgrid(x0+np.arange(W)/k,z0+np.arange(H)/k)
from scipy.ndimage import map_coordinates
h=map_coordinates(A,[(Z-q['z0'])/q['paso'],(X-q['x0'])/q['paso']],order=1);gx,gz=np.gradient(h)[1]*k,np.gradient(h)[0]*k;s=np.clip(170-gx*70-gz*70,60,240)
C=np.dstack([s,s,s*.9]);C[h<0]=[110,150,200];lv=(np.floor(h/5)!=np.floor(np.roll(h,1,0)/5))|(np.floor(h/5)!=np.floor(np.roll(h,1,1)/5));C[lv]=C[lv]*.6+np.array([200,90,20])*.4
im=Image.fromarray(C.clip(0,255).astype(np.uint8));d=ImageDraw.Draw(im,'RGBA');P=lambda p:[((a-x0)*k,(b-z0)*k) for a,b in p]
for c in json.load(open(R+'repo/datos/calles.json')):
    if len(c['p'])>1:d.line(P(c['p']),fill=(90,90,90,150),width=max(1,int(c['c']*k)));
for c in json.load(open(R+'repo/datos/casas.json')):d.polygon(P(c.get('lote',c['p'])),outline=(120,60,30,255),fill=(230,200,160,140))
HU=json.load(open(R+'raw/huellas.json'))
for L in json.load(open(R+'repo/datos/lugares.json')):
    c,s_=math.cos(L['g'])*L.get('e',1),math.sin(L['g'])*L.get('e',1);key=L['id'] if not L.get('op') else L['id']+':'+str(L['op'].get('variante',''))
    for p in HU.get(key,HU.get(L['id'],{'h':[]}))['h']:d.polygon(P([(L['x']+c*a+s_*b,L['z']-s_*a+c*b) for a,b in p]),outline=(200,0,0,255),fill=(255,80,80,110))
    d.text(((L['x']-x0)*k,(L['z']-z0)*k),L['id'],fill=(150,0,0,255));d.line([((L['x']-x0)*k,(L['z']-z0)*k),((L['x']+math.sin(L['g'])*6-x0)*k,(L['z']+math.cos(L['g'])*6-z0)*k)],fill=(200,0,0,255),width=2)
if os.path.exists(R+'repo/datos/objetos.json') and '--obj' in sys.argv:
    for o in json.load(open(R+'repo/datos/objetos.json')):
        if x0<o['x']<x1 and z0<o['z']<z1:a,b=(o['x']-x0)*k,(o['z']-z0)*k;d.ellipse([a-2,b-2,a+2,b+2],fill=(0,110,0,255));k>=5 and d.text((a+3,b-5),o['id'][:9],fill=(0,60,0,255))
st=20 if k>=2 else 50
for x in np.arange(math.ceil(x0/st)*st,x1,st):d.line([((x-x0)*k,0),((x-x0)*k,H)],fill=(0,0,0,40));d.text(((x-x0)*k+2,2),str(int(x)),fill=(0,0,0,255))
for z in np.arange(math.ceil(z0/st)*st,z1,st):d.line([(0,(z-z0)*k),(W,(z-z0)*k)],fill=(0,0,0,40));d.text((2,(z-z0)*k+2),str(int(z)),fill=(0,0,0,255))
im.save('/tmp/plano.png')
