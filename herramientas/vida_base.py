# Lo que comparten objetos.py y vida.py: datos, cotas, clases de suelo, huellas y pequeñas cuentas de colocación. Se trabaja siempre sobre el repo donde está este fichero.
import json,math,os,random,subprocess
import numpy as np
from shapely.geometry import Polygon,LineString,Point
from shapely import STRtree
RP=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';D=RP+'datos/';S=RP+'gen/salida/';pi=math.pi
def j(f,d=None):return json.load(open(f)) if d is None or os.path.exists(f) else d
def nodo(js,d=None): # pregunta algo a los módulos de gen/ para no copiar aquí sus números
    q=subprocess.run(['node','--input-type=module','-e',js],cwd=RP,capture_output=True,text=True)
    if q.returncode or not q.stdout.strip():
        if d is None:raise SystemExit('node: '+q.stderr[-900:])
        return d
    return json.loads(q.stdout.strip().splitlines()[-1])
CA=j(D+'calles.json');MZ=j(D+'manzanas.json');CS=j(D+'casas.json');LU=[l for l in j(D+'lugares.json') if not l.get('pendiente')];C65=j(S+'calles65.json',{})
HU=nodo("""import fs from 'node:fs';const o={};for(const f of fs.readdirSync('gen/heroes').filter(f=>f.endsWith('.mjs')&&!f.startsWith('_'))){try{const m=await import(process.cwd()+'/gen/heroes/'+f);if(!m.id)continue;if(m.variantes&&typeof m.variantes==='object'&&!Array.isArray(m.variantes))for(const v in m.variantes)o[m.id+':'+v]={h:[m.variantes[v].huella],a:[]};o[m.id]={h:m.huellas||(m.huella?[m.huella]:[]),a:Array.isArray(m.arboles)?m.arboles:[]}}catch(e){console.error(f,e.message)}}console.log(JSON.stringify(o))""")
for c,e in zip(CS,nodo("const m=await import(process.cwd()+'/gen/ciudad.mjs');console.log(JSON.stringify(m.casas.map(c=>[c.est||null,c.textos?.ramo||null,c.textos?.nombre||null,!!c.mas])))")):c['est'],c['ramo'],c['nom'],c['mas']=e
cl=lambda L:L['id']+':'+L['op']['variante'] if L.get('op') else L['id'];POR={L.get('k',L['id']):L for L in LU}
q_=j(S+'altura.json');A_=np.fromfile(S+'altura.bin','<f4').reshape(q_['nz'],q_['nx']);k_=j(S+'clase.json');K_=np.fromfile(S+'clase.bin','u1').reshape(k_['nz'],k_['nx'])
def alt(x,z):
    q=q_;u=min(max((x-q['x0'])/q['paso'],0),q['nx']-1.01);v=min(max((z-q['z0'])/q['paso'],0),q['nz']-1.01);i,k=int(u),int(v);a,b=u-i,v-k;A=A_;return float((A[k,i]*(1-a)+A[k,i+1]*a)*(1-b)+(A[k+1,i]*(1-a)+A[k+1,i+1]*a)*b)
def clase(x,z):
    i,k=int((x-k_['x0'])//k_['paso']),int((z-k_['z0'])//k_['paso'])
    if i<0 or k<0 or i>=k_['nx'] or k>=k_['nz'] or K_[k,i]==255:return None
    return k_['clases'][K_[k,i]]
def piso(x,z):c=clase(x,z);return alt(x,z)+(max(0,k_['alza'][k_['clases'].index(c)]) if c else 0)
pend=lambda x,z,e=4:math.hypot(alt(x+e,z)-alt(x-e,z),alt(x,z+e)-alt(x,z-e))/(2*e)
llano=lambda x,z,R=1.2:(lambda h:max(h)-min(h))([piso(x+math.cos(a)*R*f,z+math.sin(a)*R*f) for f in(0,.6,1) for a in(0,1.05,2.1,3.14,4.2,5.24)])
def mundo(L,x,z):c,s=math.cos(L['g'])*L.get('e',1),math.sin(L['g'])*L.get('e',1);return L['x']+c*x+s*z,L['z']-s*x+c*z
def inclina(x,z,g,l=1.25,a=.6): # cabeceo y balanceo (giros sobre los ejes propios x y z, orden YXZ, como en web/src/copias.js) y cuánto hay que subir el centro para apoyar las cuatro ruedas
    f=(math.sin(g),math.cos(g));d=(f[1],-f[0]);h=lambda u,v:alt(x+f[0]*u+d[0]*v,z+f[1]*u+d[1]*v);p=[h(l,a),h(l,-a),h(-l,a),h(-l,-a)]
    o=dict(qx=round(math.atan2((p[2]+p[3]-p[0]-p[1])/2,2*l),4),qz=round(math.atan2((p[0]+p[2]-p[1]-p[3])/2,2*a),4));y=round(sum(p)/4-alt(x,z),3)
    if abs(y)>.008:o['dy']=y
    return {k:v for k,v in o.items() if abs(v)>.002}
HER=[(L,Polygon([mundo(L,*p) for p in h]).buffer(0)) for L in LU if cl(L) in HU for h in HU[cl(L)]['h'] if h]
LOT=[Polygon(c.get('lote',c['p'])).buffer(0) for c in CS if c['t'] not in('recinto','cementerio')]
BLO=[h for L,h in HER if L['id']!='parque']+LOT;TB=STRtree(BLO);SEG=[(LineString(c['p']),c) for c in CA if len(c['p'])>1]
def fachada(c): # punto medio, normal hacia la calle y ancho
    P=c['p'];i=c['fr'][0];a,b=P[i],P[(i+1)%len(P)];m=((a[0]+b[0])/2,(a[1]+b[1])/2);w=math.dist(a,b) or 1;n=(b[1]-a[1])/w,-(b[0]-a[0])/w
    if Polygon(P).contains(Point(m[0]+n[0]*.3,m[1]+n[1]*.3)):n=(-n[0],-n[1])
    return m,n,w
def frente(c):m,n,w=fachada(c);return dict(x=m[0],z=m[1],g=math.atan2(*n),w=w)
ancho=lambda id,v=None:(lambda h:(min(p[0] for p in h),max(p[0] for p in h),min(p[1] for p in h),max(p[1] for p in h)))(HU[id]['h'][0]) # x0,x1,z0,z1 locales
# la plaza del Rif: lo que hay entre el Florido, los dos Orientes y la farola, esté donde esté
_c=[(POR[k],d) for k,d in(('florido',10),('oriente',6),('bar_oriente',5)) if k in POR];FA=POR['farola_rif'];PLAZA=Polygon([mundo(L,0,d) for L,d in _c]+[(FA['x'],FA['z'])]).convex_hull.union(Point(FA['x'],FA['z']).buffer(11)).convex_hull.buffer(3)
for h in BLO:
    if h.intersects(PLAZA):PLAZA=PLAZA.difference(h.buffer(.3))
def modelos(): # nombres que existen de verdad en gen/, con sus variantes
    o={}
    for d in('objetos','arboles','gente','coches','animales','flota','heroes'):
        for f in os.listdir(RP+'gen/'+d) if os.path.isdir(RP+'gen/'+d) else []:
            if f.endswith('.mjs') and f[0]!='_' and (d!='heroes' or 'instancia = true' in open(RP+f'gen/{d}/{f}').read() or 'instancia,' in open(RP+f'gen/{d}/{f}').read()):o[f[:-4]]=d
    return o
