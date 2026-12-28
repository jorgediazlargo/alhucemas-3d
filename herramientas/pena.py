# La foto de la peña para web/src/terreno.glsl.js: tres láminas grises de 1024 en fila (inclinación en x, inclinación en y, tono con las grietas) sacadas de una roca CC0.
# python3 herramientas/pena.py [carpeta de texturas]   ->  web/pub/t/pena.webp
import sys,os,numpy as np
from PIL import Image
import scipy.ndimage as nd
F=sys.argv[1] if len(sys.argv)>1 else os.path.expanduser('~/alh/im/texturas/texturas')
g=lambda n,m='RGB':np.asarray(Image.open(f'{F}/acantilado-a/{n}.jpg').convert(m)).astype(np.float32)/255
luz=lambda c:c@np.array([.3,.59,.11],np.float32)
b=lambda a,s:nd.gaussian_filter(a,s,mode='wrap')
C=luz(g('color'));N=g('normal');A=g('ao','L')
t=C/np.maximum(b(C,150),.05)*b(C,150).mean() # sin las manchas anchas, que delatan la repetición
t=t/t.mean();ca=np.clip((A/np.maximum(b(A,40),.05)),.2,1.25);t=1+(t-1)*1.05;t*=ca**.9
t=t+(t-b(t,2.2))*.55 # grietas y aristas, más vivas
t=np.clip(.5*t/t.mean(),0,1)
nx=np.clip(.5+(N[...,0]-N[...,0].mean())*1.0,0,1);ny=np.clip(.5+(N[...,1]-N[...,1].mean())*1.0,0,1)
im=np.concatenate([nx,ny,t],1);I=Image.fromarray((im*255).round().astype(np.uint8));o='web/pub/t/pena.webp'
I.convert('RGB').save(o,quality=int(os.environ.get('Q',62)),method=6);print(o,os.path.getsize(o)//1024,'KB',[round(float(v.std()),3) for v in(nx,ny,t)])
