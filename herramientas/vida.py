# Lo que da vida: gente quieta, terrazas, mercado, playa, muelle, animales, barcas. Se lanza tras objetos.py y completa datos/objetos.json; deja además datos/vida.json (por dónde pasea la gente, qué barrio es cada sitio y a qué hora está cada cosa) para web/src/vida.js
from vida_base import *
from shapely.geometry import box
from shapely.ops import unary_union
from shapely import prepare
import sys
r=random.Random(65);u=r.uniform;rg=lambda:u(0,2*pi)
O=[o for o in j(D+'objetos.json') if not o.get('vida')];ZH=[];PASEOS=[]
# Modelos que está haciendo otro ahora mismo: se colocan ya y, mientras no existan, los suple datos/alias.json o no salen
NUEVOS=set() # nombres que se permiten aunque aún no tengan modelo
HAY=modelos()
# --- asientos y mesas que ya vienen dentro de los edificios: se leen del propio módulo
def asientos(f,rx,v=None):
    return nodo("""import {Malla} from '%sgen/malla.mjs';import * as P from '%sgen/piezas.mjs';import {azar} from '%sgen/malla.mjs';const m=await import('%sgen/%s.mjs');const o=[];const rx=/%s/;const en=Malla.prototype.en;Malla.prototype.en=function(x,y,z,g,f,e){return en.call(this,x,y,z,g,(...a)=>{if(rx.test(String(f))){const q=this.m;o.push([q[9],q[10],q[11],Math.atan2(q[6],q[8])])}return f(...a)},e)};
const M=new Malla(0),H=new Malla(0);m.construye(M,{P,azar:azar('%s'),hojas:H,op:{variante:%s}});console.log(JSON.stringify(o.filter(q=>q.every(Number.isFinite))))"""%(RP,RP,RP,RP,f,rx,f.split('/')[-1]+(f':{v}' if v else ''),v or 0),[])
SILLAS=[asientos('objetos/mesa_cafe',r'^\(\) => silla\(',v) for v in(0,1,2)];SDOM=asientos('objetos/mesa_domino',r'^\(\) => silla\(')
print('sillas por mesa',[len(s) for s in SILLAS],len(SDOM))
# --- qué estorba
CAL=STRtree([s.buffer(c['c']/2+.1) for s,c in SEG if c['n']!='Muelle'])
DIAM=dict(palma=1.2,laurel=.9,acacia=.9,eucalipto=1.2,pino=1.2,cipres=.8,farola_brazo=.5,farola_globo=.5,poste_luz=.5,banco=1.6,kiosco=3.4,carro=3.4,carro_mano=2,bici=1.4,moto=1.6,vespa_moto=1.6,buzon=.8,senal=.4,geranio=.6,adelfa=1.6,buganvilla=1.8,matorral=1.2,chumbera=2,pita=1.4,bungalow=10)
for k,d in HAY.items():
    if d=='coches':DIAM.setdefault(k,4.2)
GR={}
def ocupa(x,z,d):GR.setdefault((int(x//10),int(z//10)),[]).append((x,z,d))
for o in O:ocupa(o['x'],o['z'],DIAM.get(o['id'],1.4)*min(1.2,o['e']))
def libre(x,z,d,casa=.2,calz=True):
    p=Point(x,z)
    if len(TB.query(p.buffer(max(.05,casa+d*.4)),'intersects')) or calz and len(CAL.query(p.buffer(d*.35),'intersects')):return False
    a,b=int(x//10),int(z//10);return all((x-e)**2+(z-f)**2>=((d+g)/2)**2 for i in(-1,0,1) for k in(-1,0,1) for e,f,g in GR.get((a+i,b+k),[]))
def pon(id,x,z,g=0,e=1,**k):O.append(dict(id=id,x=round(float(x),2),z=round(float(z),2),g=round(float(g),3),e=round(float(e),3),**k,vida=1));return 1
def mete(id,x,z,d,g=0,e=1,casa=.2,calz=True,**k):
    if not libre(x,z,d,casa,calz) or clase(x,z) is None and k.get('y') is None and not k.get('agua'):return 0
    k.pop('agua',0);ocupa(x,z,d);return pon(id,x,z,g,e,**k)
def cerca(id,x,z,d,g=None,rad=3,n=14,**k): # en ese punto o lo más cerca que quepa
    for i in range(n):
        a=rg();t=rad*i/n
        if mete(id,x+math.cos(a)*t,z+math.sin(a)*t,d,rg() if g is None else g,**k):return 1
    return 0
# --- quién es quién según el barrio
ROPA=[[.93,.92,.88],[.82,.78,.68],[.45,.52,.62],[.6,.52,.43],[.72,.4,.34],[.52,.6,.54],[.88,.78,.55],[.66,.74,.82],[.36,.34,.33],[.95,.94,.92],[.78,.82,.86]];LANA=[[.93,.90,.82],[.78,.70,.58],[.62,.54,.45],[.88,.85,.78],[.55,.52,.50],[.70,.62,.50]];BANA=[[.86,.24,.2],[.16,.28,.5],[.1,.1,.12],[.92,.78,.3],[.2,.5,.42],[.92,.9,.86],[.85,.45,.55]]
EU=dict(h=['hombre_camisa']*5+['hombre_traje']*2,m=['mujer_falda','mujer_vestido','mujer_vestido','senora_mayor']);MO=dict(h=['chilaba_rayas','chilaba_rayas','chilaba_turbante','hombre_fez'],m=['mujer_haik','mujer_haik','rifena_sombrero'])
MEZ=dict(centro=.22,este=.6,sur=.5,oeste=.12,moro=.9,haddu=.9,obrero=.2,puerto=.35,norte=.4,campo=.7,militar=.5)
def quien(b='centro',s=None):
    s=s or ('h' if r.random()<.62 else 'm');return r.choice((MO if r.random()<MEZ.get(b,.4) else EU)[s])
def color(id):return r.choice(LANA if re_.search(id) else BANA if id.startswith('banista') else ROPA)
import re;re_=re.compile('chilaba|haik|rifena|fez|vendedor')
def alguien(id,x,z,g,d=.55,**k):k.setdefault('c',color(id));return mete(id,x,z,d,g+u(-.22,.22),u(.95,1.04),**k)
def corrillo(x,z,n,b='centro',calz=False,s=None,**k): # gente hablando en corro
    if n==1:return alguien(quien(b,s),x,z,rg(),calz=calz,**k)
    a=rg();R=.34+.11*n;t=0
    for i in range(n):q=a+i*2*pi/n+u(-.25,.25);X,Z=x+math.cos(q)*R,z+math.sin(q)*R;t+=alguien(quien(b,s),X,Z,math.atan2(x-X,z-Z),d=.5,calz=calz,**k)
    return t
def sentado(b='centro',s=None):
    if (s or 'h')=='m':return 'mujer_sentada'
    return r.choice(['chilaba_sentado','chilaba_sentado','hombre_mayor_sentado']) if r.random()<MEZ.get(b,.4) else r.choice(['hombre_sentado','hombre_sentado','hombre_mayor_sentado'])
def sienta(L,sil,b,f=.7,y=None,m=.25): # ocupa parte de las sillas (locales a L); y: cota del suelo de esas sillas
    n=0
    for q in sil:
        if r.random()>f:continue
        x,z=mundo(L,q[0],q[2]);id=sentado(b,'m' if r.random()<m else 'h');pon(id,x,z,L['g']+q[3]+u(-.2,.2),u(.96,1.03),c=color(id),**({'y':round(y+q[1],2)} if y is not None else {}));n+=1
    return n
YL=j(S+'lugares_y.json',{});cota=lambda L:L.get('y',YL.get(L.get('k',L['id']),alt(L['x'],L['z'])+.14))
def enbanco(b='centro',s=None): # los hombres sentados traen su silla: en un banco sólo valen los que no la llevan (hombre_banco y chilaba_banco, si algún día se hacen)
    q=[k for k in(('chilaba_banco',) if r.random()<MEZ.get(b,.4) else ('hombre_banco',)) if k in HAY] if s!='m' else []
    return q[0] if q else 'mujer_sentada'
def zona(x,z,R,t):ZH.append([round(x,1),round(z,1),round(R,1),t])
N={}
# --- terrazas: sólo donde hay bar. Las del Florido y el Bar Oriente traen sus mesas puestas; aquí se sienta la gente
for k,rx,f in(('florido',r'^\(\) => silla\(',.8),('bar_oriente',r'^\(\) => silla\(',.8),('residencia_militar',r'^\(\) => asiento\(|asiento',.0)):
    L=POR[k];s=asientos('heroes/'+k,rx)
    if f:N[k]=sienta(L,s,'este',f,cota(L),.12);x0,x1,z0,z1=ancho(k);zona(*mundo(L,0,z1-2),13 if k=='florido' else 7,'T');X,Z=mundo(L,2.2 if k=='florido' else -1.6,z1-.2 if k=='florido' else 2.2);pon('camarero',X,Z,L['g']+u(-.5,.5),1,y=round(cota(L)+(.02 if k=='florido' else 0),2))
def mesa(L,x,z,f=.75,b='centro',calz=True,y=None,v=None,casa=.02,R=.95): # una mesa con su gente: 1, 2, 3 o 4 personas (20/40/25/15 %)
    X,Z=mundo(L,x,z)
    if not libre(X,Z,1.75,casa,calz):return 0
    g=L['g']+rg();q=inclina(X,Z,g,.8,.8) if y is None else {};f0=(q.get('qx',0),q.get('qz',0))
    if y is None and (max(map(abs,f0))>.13 or llano(X,Z,R)>.05+2*R*math.hypot(*f0)):return 0 # cuesta fuerte o a caballo del bordillo
    v=r.choices((0,1,2),(5,1.2,3))[0] if v is None else v;ocupa(X,Z,1.75);pon('mesa_cafe',X,Z,g,1,**({'v':v} if v else {}),**({'y':round(y,2)} if y is not None else q));M_=dict(x=X,z=Z,g=g);s=SILLAS[v][:];r.shuffle(s)
    if r.random()<f:n=min(len(s),r.choices((1,2,3,4),(20,40,25,15))[0]);sienta(M_,s[:n],b,1,y if y is not None else None,.3)
    return 1
def terraza(L,xs,zs,n,b='centro',f=.75,calz=True,R=.95):
    k=0
    for z in zs:
        for x in xs:
            for dx in(0,.5,-.5):
                if k<n and mesa(L,x+dx,z,f,b,calz,R=R):k+=1;break
    if k:zona(L['x'],L['z'],L.get('w',8)/2+3,'T')
    return k
COME=[c for c in CS if (c['t']=='comercio' or c['est'] in('bar_expres','club','singer','farmacia','navazo','foto_espana','casa_espana')) and c['fr'] and c['est']];TER=[];com={'Calle Alhucemas','Calle del Soldado Español','Calle General Primo de Rivera','Avenida de José Antonio','Calle General Franco','Calle Coronel Monasterio','Avenida de Marruecos'}
nbar=0
for c in sorted(COME,key=lambda c:(c['est'] not in('bar_expres','club'),c['nom']!='Bar Regio',c['calle'] not in com)):
    if not(c['est'] in('bar_expres','club') or c['ramo'] in('bar','heladeria')):continue
    L=frente(c);w=L['w'];gr=c['est'] in('bar_expres','club') or c['nom']=='Bar Regio'
    if c['mas']:L['x'],L['z']=mundo(L,-w/4,0);w/=2;L['w']=w
    if not gr and nbar>=12:continue
    n=terraza(L,[x for x in np.arange(-w/2+1,w/2-.4,1.95)],(1.15,1.45,1.8) if not gr else (1.15,.82,1.45,1.8),5 if gr else 2,'centro' if c['z'] in('centro','oeste') else c['z'] or 'este',.95 if gr else .75,R=.55 if gr else .95);nbar+=not gr and n>0;TER.append((c['nom'] or c['est'],n))
    if n and gr:X,Z=mundo(L,w/2-.7,.9);alguien('camarero',X,Z,L['g'],casa=-.2)
    if n and not gr and c['z'] in('este','moro','haddu') and r.random()<.6:
        for a in(1.3,1.7):
            X,Z=mundo(L,w/2+.9,a)
            if llano(X,Z,.9)<.12 and mete('mesa_domino',X,Z,1.9,L['g'],casa=0):sienta(dict(x=X,z=Z,g=L['g']),SDOM,c['z'],1);break
print('terrazas',TER,N)
# --- a la puerta de las tiendas: género que casa con el rótulo, tendero, clientas y corrillos
GEN=dict(ultramarinos=[('cajas_fruta',1.1),('cestos',1),('barriles',.9)],bazar=[('cestos',1),('cantaros',1)],ferreteria=[('cantaros',1)],bar=[('barriles',.9)]);np_=0
for c in COME:
    L=frente(c);w=L['w'];b=c['z'];q=.35 if c['calle'] in com or c['est'] in('singer','farmacia','navazo','foto_espana','casa_espana') else .24;bar=c['ramo']=='bar'
    if c['ramo'] in GEN and r.random()<.4 and not c['mas']:id,d=r.choice(GEN[c['ramo']]);X,Z=mundo(L,u(-w/2+.8,w/2-.8),.8);llano(X,Z,.5)<.1 and mete(id,X,Z,d,L['g'],casa=-.4)
    if r.random()<q*1.5:
        X,Z=mundo(L,u(-w/2+.6,w/2-.6),u(.75,1.05));t=r.random()
        if t<.38:np_+=alguien(quien(b,'h'),X,Z,L['g'],casa=-.2) # el tendero o un cliente, de cara a la calle
        elif t<.78:
            n=r.choice((2,2,3));s='h' if bar or r.random()<.45 else 'm';np_+=corrillo(*mundo(L,u(-w/3,w/3),1.3),n,b,calz=True,s=s,casa=-.3)
        else:np_+=alguien(quien(b,'m'),X,Z,L['g']+pi,casa=-.2) # mirando el escaparate
print('a la puerta de las tiendas',np_)
# --- plaza del Rif: corrillos, gente en las gradas, guardia, autobús parado, aguador
esP=PLAZA.representative_point();P_=PLAZA if PLAZA.geom_type=='Polygon' else max(PLAZA.geoms,key=lambda p:p.area)
for a in(1.5,4.4) if 'hombre_banco' not in HAY else(.3,1.5,2.7,4.4): # sentados en el último escalón de la farola
    X,Z=FA['x']+math.sin(a)*1.36,FA['z']+math.cos(a)*1.36;id=enbanco('este','h');pon(id,X,Z,a+u(-.2,.2),1,c=color(id),y=round(cota(FA)+1.05-.46,2))
bx0,bx1,_,_=ancho('bar_oriente');B_=POR['bar_oriente']
for x,z in((16.9,3.55),(16.9,4.4),(14,4.4),(19,4.4),(16.9,5.6),(13,5.6)): # parado delante de la hilera de casas, a la derecha del bar (fotos 52 y 38)
    X,Z=mundo(B_,x,z);g=B_['g']+pi/2;p=box(-1.25,-4.2,1.25,4.2);p=Polygon([(X+math.cos(g)*a+math.sin(g)*b,Z-math.sin(g)*a+math.cos(g)*b) for a,b in p.exterior.coords])
    if clase(X,Z) and not len(TB.query(p,'intersects')) and libre(X,Z,6,.9,False):
        for d in(-2.4,0,2.4):ocupa(*mundo(B_,x+d,z),3)
        pon('autobus',X,Z,g,1,**inclina(X,Z,g,1.9,.8));print('autobús',round(X),round(Z));break
cerca('guardia_urbano',FA['x']+u(-6,6),FA['z']+u(4,7),1,rad=5,calz=False);k=t=0;x0,z0,x1,z1=P_.bounds
while k<11 and t<900:
    t+=1;x,z=u(x0,x1),u(z0,z1);p=Point(x,z);bo=P_.exterior.distance(p)
    if not P_.contains(p) or not(.8<bo<5.5) and r.random()<.8 or not libre(x,z,2.6,.3,False):continue
    k+=corrillo(x,z,r.choice((2,2,3,3,4)),'este')>1
for i in range(2):x,z=P_.exterior.interpolate(r.random(),normalized=True).coords[0];q=(FA['x']-x,FA['z']-z);l=math.hypot(*q);x+=q[0]/l*3.2;z+=q[1]/l*3.2;cerca('burro_cargado',x,z,2.2,rad=4,calz=False) and alguien('chilaba_turbante',O[-1]['x']+1.05,O[-1]['z']+.3,rg(),calz=False)
print('plaza del Rif:',sum(1 for o in O if HAY.get(o['id'],'gente' if 'sentado' in o['id'] else '')=='gente' and Point(o['x'],o['z']).within(PLAZA.buffer(3))),'personas quietas')
# --- mercado: dos filas de puestos con pasillo delante de la portada, carritos de mano junto a la tapia
M=POR['mercado'];mx0,mx1,mz0,mz1=ancho('mercado');n=0;zona(*mundo(M,0,7),24,'Z')
for f,(z,cara) in enumerate(((mz1+2.2,0),(mz1+7.2,pi))):
    for x in np.arange(mx0-3,mx1+3.1,3.5):
        if abs(x+(1.6 if f else 0))<2.4 and not f:continue
        X,Z=mundo(M,x+(1.6 if f else 0)+u(-.25,.25),z+u(-.2,.2));gg=M['g']+cara+u(-.08,.08);Lp=dict(x=X,z=Z,g=gg)
        if not libre(X,Z,2.7,.1,False) or clase(X,Z)=='asfalto' or llano(X,Z,1.2)>.4:continue
        t=r.random()
        if t<.62:
            ocupa(X,Z,2.7);id='puesto_zoco' if t<.45 else 'puesto_fruta';v=r.randrange(3) if id=='puesto_zoco' else 0;pon(id,X,Z,gg,1,**({'v':v} if v else {}));n+=1
            q=mundo(Lp,u(-.4,.4),-1.25);pon(*(lambda i:(i,*q,gg,1))(r.choice(('chilaba_rayas','chilaba_turbante','hombre_fez','rifena_sombrero'))),c=r.choice(LANA))
            for i in range(r.choice((1,2,2,3))):alguien(quien('este','m' if r.random()<.7 else 'h'),*mundo(Lp,-1+i*.8+u(-.15,.15),1.55+u(0,.35)),gg+pi,calz=False)
        else: # en el suelo: vendedora con su género delante
            q=mundo(Lp,0,-.45);ocupa(X,Z,1.6);pon('vendedor_sentado',*q,gg,1,c=r.choice(LANA));n+=1
            for i,dx in enumerate((-.6,.55)):pon(r.choice(('cajas_fruta','cestos','cantaros')),*mundo(Lp,dx,.55),gg+u(-.2,.2),.9)
            if r.random()<.7:alguien(quien('este','m'),*mundo(Lp,u(-.4,.4),1.5),gg+pi,calz=False)
for x,z in((mx1-1.5,mz1+.7),(mx1-13,mz1+.7),(mx1+1.4,-7),(mx1+1.4,-15),(mx0-1.4,-9)):X,Z=mundo(M,x,z);mete('carro_mano',X,Z,2,M['g']+pi/2+u(-.2,.2),casa=-.6,calz=False) and alguien(quien('este','h'),*mundo(M,x+u(-.4,.4),z+1.2),M['g'],calz=False)
for z in np.arange(-4,-37,-3.4): # pegados a la tapia que da a la plaza: vendedoras en el suelo con su género
    Lp=dict(zip('xz',mundo(M,mx1+.75,z)));Lp['g']=M['g']+pi/2
    if r.random()<.6 and clase(Lp['x'],Lp['z']) and libre(Lp['x'],Lp['z'],2,-.05,False):
        ocupa(Lp['x'],Lp['z'],1.8);pon('vendedor_sentado',Lp['x'],Lp['z'],Lp['g'],1,c=r.choice(LANA));n+=1
        for dx in(-.55,.55):pon(r.choice(('cajas_fruta','cestos','cantaros')),*mundo(Lp,dx,.75),Lp['g']+u(-.2,.2),.85)
        if r.random()<.6:alguien(quien('este','m'),*mundo(Lp,u(-.4,.4),1.75),Lp['g']+pi,calz=False)
nc=0
for x,z in((mx1+3,mz1+5),(mx0-3,mz1+5),(mx1+5,mz1+9),(mx0-6,mz1+9),(8,mz1+12),(2,mz1+12),(14,mz1+12),(mx1+3,mz1+13)):
    X,Z=mundo(M,x,z)
    if nc<2 and clase(X,Z)!='asfalto' and mete('carro',X,Z,3.2,M['g']+pi/2+u(-.3,.3),calz=False,v=nc,**inclina(X,Z,M['g']+pi/2,.9,.6)):nc+=1
for x,z in((mx0-4,3),(mx1+4,9)):X,Z=mundo(M,x,z);cerca('burro_cargado',X,Z,2.2,rad=5,calz=True,v=r.randrange(2)) and alguien('rifena_sombrero',O[-1]['x']+.9,O[-1]['z'],rg())
for i in range(9):X,Z=mundo(M,u(mx0-2,mx1+2),mz1+u(3.6,6.2));corrillo(X,Z,r.choice((1,2,2,3)),'este',calz=True)
print('mercado:',n,'puestos',nc,'carros')
# --- plaza de España: corros, paseo, críos, gente en los bancos
PQ=POR['parque'];PP=next(h for L,h in HER if L['id']=='parque');cp=cota(PQ)
SETOS=nodo("""import fs from 'node:fs';import os from 'node:os';import {pathToFileURL as u} from 'node:url';let t=fs.readFileSync('gen/heroes/parque.mjs','utf8').replace(/from '(\\.\\.?\\/[^']+)'/g,(_,f)=>`from '${new URL(f,u(process.cwd()+'/gen/heroes/')).href}'`)+'\\nexport const _S=PARTERRES.map(d=>contorno(d,1.2))';const f=os.tmpdir()+'/_parque'+process.pid+'.mjs';fs.writeFileSync(f,t);const m=await import(u(f).href);fs.rmSync(f);console.log(JSON.stringify(m._S))""",[])
SET=unary_union([Polygon([mundo(PQ,*p) for p in c]).buffer(.4) for c in SETOS if len(c)>2]+[Point(PQ['x'],PQ['z']).buffer(5)]);PAS=PP.buffer(-2.6).difference(SET);prepare(PAS);print('paseos del parque',round(PAS.area),'m2,',len(SETOS),'parterres')
bancos=asientos('heroes/parque',"t === 'obra'");ns=0
for x,y,z,g in bancos:
    if r.random()<.62:
        for s in r.choice([(-.5,),(.45,),(-.5,.45),(0,)]):X,Z=mundo(PQ,x+math.cos(g)*s+math.sin(g)*.05,z-math.sin(g)*s+math.cos(g)*.05);id=enbanco('centro','m' if r.random()<.45 else 'h');pon(id,X,Z,PQ['g']+g+u(-.2,.2),1,c=color(id),y=round(cp+y,2));ns+=1
def enparque(n,f,R=(5.5,36),d=1.6):
    k=0
    for _ in range(n*80):
        if k>=n:break
        a=rg();q=u(*R);x,z=mundo(PQ,math.sin(a)*q,math.cos(a)*q)
        if PAS.contains(Point(x,z).buffer(d*.5)) and libre(x,z,d,.2,False):f(x,z);k+=1
    return k
yp=round(cp,2)
enparque(5,lambda x,z:corrillo(x,z,r.choice((3,3,4,5)),'centro',y=yp),(6.5,17),2.6);enparque(6,lambda x,z:corrillo(x,z,r.choice((2,2,3)),'centro',y=yp),(8,34),2.2);enparque(1,lambda x,z:mete('carrito_helados',x,z,2,math.atan2(PQ['x']-x,PQ['z']-z),calz=False,y=yp) and [alguien(k,x+math.sin(a)*1.3,z+math.cos(a)*1.3,a+pi,calz=False,y=yp) for k,a in(('nino',.3),('nina',1.0),('mujer_vestido',-.5))],(7,12),3)
def pelota(x,z,n,R=2.6,**k): # un balón y críos alrededor: el visor los pone a correr
    pon('balon',x,z,0,1,**k);ocupa(x,z,1.5);a=rg()
    for i in range(n):q=a+i*2*pi/n+u(-.4,.4);l=u(.5,1)*R;X,Z=x+math.cos(q)*l,z+math.sin(q)*l;id=r.choice(('nino','nino','nino','nina'));mete(id,X,Z,.6,math.atan2(x-X,z-Z),u(.9,1.1),calz=False,c=color(id),**k)
enparque(2,lambda x,z:pelota(x,z,4,2.0,y=yp),(9,34),5);enparque(3,lambda x,z:alguien(r.choice(('nina','nino')),x,z,rg(),calz=False,y=yp),(6,34));enparque(1,lambda x,z:mete('guardia_urbano',x,z,.7,rg(),calz=False,y=yp),(12,30))
enparque(3,lambda x,z:[alguien(sentado('centro'),x+math.sin(a)*.95,z+math.cos(a)*.95,a+pi,.7,calz=False,y=yp) for a in(.4,1.7,3.6)],(9,33),3) # tertulia de sillas
print('parque:',sum(1 for o in O if o.get('vida') and PP.contains(Point(o['x'],o['z']))),'cosas; sentados',ns)
IG=POR['iglesia'];X,Z=mundo(IG,-7,3);corrillo(X,Z,3,'oeste',calz=True);X,Z=mundo(IG,2.6,4);corrillo(X,Z,2,'oeste',calz=True,s='m')
for o in list(O): # bancos sueltos de las avenidas
    if o['id']=='banco' and r.random()<.55:
        for s in r.choice([(-.45,),(.45,),(-.45,.5),(0,)]):X,Z=mundo(o,s,.04);id=enbanco('centro','m' if r.random()<.4 else 'h');pon(id,X,Z,o['g'],1,c=color(id))
# --- playa del Quemado (fotos 115, 149, 45): 90-110 personas
CB=POR['quemado_club']
def orillaX(z):
    for x in np.arange(575,720,.5):
        if alt(x,z)<.12:return float(x)
    return None
def arena(x,z):return .35<alt(x,z)<3.6 and clase(x,z) in(None,'monte','campo','arena','arena_mojada','playa') and pend(x,z,1.5)<.22 and not len(TB.query(Point(x,z).buffer(1.2),'intersects')) and not len(CAL.query(Point(x,z).buffer(2.4),'intersects'))
ORI={float(z):orillaX(z) for z in np.arange(100,400,1)};ZP=[z for z,x in ORI.items() if x and arena(x-6,z)];gn=[0,0,0];nz=0;puestas=[];print('playa: z',min(ZP),max(ZP));zc=CB['z']
def banista(x,z,g,**k):id=r.choices(['banista_sentada','banista_mujer','banista_hombre','nino'],[5,2.2,2.6,1.6])[0];return alguien(id,x,z,g,.6,calz=False,**k)
MAR=pi/2;pZ=lambda:min(max(r.gauss(zc-6,48),min(ZP)),max(ZP)) # más gente cuanto más cerca del club
for _ in range(1500):
    if nz>=44:break
    z=float(round(pZ()));xo=ORI.get(z)
    if not xo:continue
    x=xo-r.choice((u(6,9),u(6,9),u(10.5,14),u(15,19)))
    if not arena(x,z) or any(math.dist((x,z),q[:2])<3.1 for q in puestas) or not libre(x,z,2.2,.3,False):continue
    ve=[q[2] for q in puestas if math.dist((x,z),q[:2])<7];v=r.choice([i for i in range(4) if i not in ve] or [0,1,2,3]);puestas.append((x,z,v));ocupa(x,z,1.5);pon('sombrilla_playa',x,z,rg(),1,**({'v':v} if v else {}));nz+=1
    if r.random()<.62 and gn[0]<66:
        n=r.choices((1,2,3,4,5),(2,5,4,3,1))[0];a=rg()
        for i in range(n):q=a+i*2*pi/n+u(-.3,.3);l=u(1.25,1.9);X,Z=x+math.cos(q)*l,z+math.sin(q)*l;gn[0]+=banista(X,Z,MAR+u(-.7,.7) if r.random()<.6 else math.atan2(x-X,z-Z))
    if r.random()<.22:q=rg();X,Z=x+math.cos(q)*1.9,z+math.sin(q)*1.9;v=r.randrange(3);mete('hamaca_playa',X,Z,1,MAR+u(-.4,.4),calz=False,**({'v':v} if v else {}))
for _ in range(400):
    if gn[1]>=22:break
    z=float(round(pZ()));xo=ORI.get(z)
    if xo:id=r.choice(('banista_hombre','banista_mujer','banista_hombre','nino','nina','banista_mujer'));gn[1]+=alguien(id,xo-u(-.8,4.5),z+u(-.5,.5),r.choice((MAR,MAR,-MAR,0,pi)),1.0,calz=False,agua=1)
for _ in range(900):
    if gn[2]>=15:break
    z=float(round(pZ()));xo=ORI.get(z)
    if not xo:continue
    x=xo+u(1.5,16);h=alt(x,z)
    if -1.05<h<-.3:gn[2]+=alguien(r.choice(('banista_hombre','banista_mujer','banista_hombre')),x,z,rg(),1.2,calz=False,agua=1,y=round(h,2))
print('playa:',nz,'sombrillas; bajo ellas, en la orilla y en el agua:',gn,sum(gn))
zona(610,zc-20,190,'P');k=0
for z in np.arange(min(ZP),max(ZP),1.0): # pocas casetas y lonas blancas, al fondo de la arena
    xo=ORI.get(float(z))
    if k<5 and xo and abs(z-(zc-62))<9 and arena(xo-21,z):k+=mete('caseta_playa',xo-21+u(-.3,.3),z,2.6,MAR,calz=False,**({'v':k%3} if k%3 else {}))
for i,z in enumerate((zc-50,zc-43,zc-36,zc+38,zc+45)):
    xo=ORI.get(float(round(z)));xo and arena(xo-19,z) and mete('toldo_playa',xo-u(17,20),z,4.6,MAR,calz=False,**({'v':(0,1,0,2,0)[i]} if (0,1,0,2,0)[i] else {}))
for i,z in enumerate((60,64.5,70,76,83)):
    xo=ORI.get(float(round(zc+z)));xo and mete('barca_varada',xo-u(4,7),zc+z,3.8,MAR+u(-.35,.35),calz=False,c=r.choice(BANA[:6]),**({'v':1} if i%2 else {}))
cb=cota(CB)+2.7 # terraza del club: mesas con sombrilla y gente
for i,x in enumerate((-26,-22.5,-19,-6,-2,2,22,25.5)):mesa(CB,x,-1.75+u(-.15,.15),.85,'centro',False,cb,1 if i%2 else 0,-9)
print('orilla: paseo')
W=[z for z in sorted(ORI) if ORI[z] and min(ZP)+3<z<max(ZP)-3][::6];PASEOS.append(dict(b='playa',w=3.4,k=5,p=[[round(ORI[z]-2.2,1),z] for z in W]));PASEOS.append(dict(b='playa',w=3,k=2,p=[[round(ORI[z]-10,1),z] for z in W if arena(ORI[z]-10,z)]))
# --- puerto. Línea del muelle: AQ + U*s (hacia tierra), V hacia dentro
AQ=(986,-483);U=(-.863,.505);V=(-.505,-.863);mu=lambda s,t:(AQ[0]+U[0]*s+V[0]*t,AQ[1]+U[1]*s+V[1]*t);GU=math.atan2(*U);GV=math.atan2(-V[0],-V[1]) # GV mira al agua
def flota(id,x,z,g,e=1,**k):
    if alt(x,z)<-.9 and all(alt(x+math.sin(g)*d,z+math.cos(g)*d)<-.35 for d in(-3,2)):return pon(id,x,z,g,e,y=0,**k)
    return 0
COLB=[(.86,.86,.82),(.24,.42,.6),(.72,.24,.18),(.3,.5,.36),(.9,.88,.8),(.2,.3,.46),(.93,.92,.88)];col=lambda:list(r.choice(COLB));nv=lambda id:int(modelos_n.get(id,1));modelos_n=nodo("const o={};for(const f of ['pesquero_traina','pesquero_chico','barca_pintada','barca_varada','velero_carga','red_seca'])try{const m=await import(process.cwd()+(f=='red_seca'?'/gen/objetos/':'/gen/flota/')+f+'.mjs');o[f]=typeof m.variantes==='number'?m.variantes:1}catch{};console.log(JSON.stringify(o))",{})
def pesquero(s,t0,red,e=None,g=0): # la 0 lleva la red izada: una de cada ocho
    id='pesquero_traina' if r.random()<.6 else 'pesquero_chico';e=e or u(.84,1.12);pr=(7.16 if id=='pesquero_traina' else 4.64)*e;t=-(t0+pr);x,z=mu(s,t);v=0 if id=='pesquero_traina' and red else (r.randrange(1,nv(id)) if nv(id)>2 and id=='pesquero_traina' else 1 if id=='pesquero_traina' else r.randrange(nv(id)));G=GV+pi+g+u(-.2,.2)
    if not flota(id,x,z,G,e,c=col(),**({'v':v} if v else {})):return 0
    if r.random()<.36: # hombres en cubierta, repasando el aparejo
        for i in range(r.choice((1,2,2,3))):a,b=u(-.7,.7)*e,(u(-1.2,3.4) if id=='pesquero_traina' else u(-.6,2.2))*e;X,Z=x+math.cos(G)*a+math.sin(G)*b,z-math.sin(G)*a+math.cos(G)*b;pon(r.choice(('pescador','pescador','hombre_camisa')),X,Z,rg(),1,y=round((.36 if id=='pesquero_traina' else .22)*e,2),c=r.choice(ROPA))
    return (4.6 if id=='pesquero_traina' else 3.2)*e
s=58;n=k=0
while s<232: # de proa al muelle, en grupos desiguales con huecos (fotos 147, 129)
    for i in range(r.choice((2,3,4,5))):
        a=pesquero(s,u(.5,1.6),k%8==3);k+=1;n+=a>0;s+=(a or 4)+u(.15,1.1)
        if s>232:break
    s+=u(3,12)
for s in(84,112,131,168,199):pesquero(s,u(16,19),False,g=u(-.25,.25)) # abarloadas por fuera
for s,t in((100,-44),(150,-48)):x,z=mu(s,t);flota('pesquero_traina',x,z,GU+u(-.5,.5),v=1,c=col())
for x,z,g,id in((900,-172,1.05,'velero_carga'),(915,-196,1.1,'pesquero_traina'),(955,-240,.6,'pesquero_chico'),(880,-250,2,'barca_verde'),(860,-290,.7,'barca_pintada'),(1010,-330,2.6,'pesquero_traina'),(930,-330,1.2,'bote_blanco'),(1130,-330,2.3,'velero_carga')):v=0 if nv(id)<2 else 1;flota(id,x,z,g+u(-.3,.3),c=col(),**({'v':v} if v else {}))
E0,E1=(822,-112),(927,-172);el=math.dist(E0,E1);eu=((E1[0]-E0[0])/el,(E1[1]-E0[1])/el);en=(eu[1],-eu[0]);ge=math.atan2(-en[0],-en[1]);s=6;nb=0 # espigón: botes en batería casi tocando la escollera (136)
while s<el-4:
    for i in range(r.choice((2,3,4))):
        for d in(7,8,9,10,11,12.5):
            x,z=E0[0]+eu[0]*s+en[0]*d,E0[1]+eu[1]*s+en[1]*d;id=r.choice(['barca_pintada','barca_verde','bote_blanco','barca_pintada'])
            if flota(id,x+en[0]*u(0,1),z+en[1]*u(0,1),ge+u(-.3,.3),u(.9,1.1),c=col(),**({'v':r.randrange(1,3)} if id=='barca_pintada' and r.random()<.6 else {})):nb+=1;break
        s+=u(2.1,3.4)
    s+=u(3,9)
for x,z in((650,330),(668,250),(655,180),(700,300),(690,140)):flota(r.choice(['barca_pintada','bote_blanco','barca_verde']),x,z,rg(),c=col())
for x,z,g in((1700,300,.4),(1500,-650,1.2),(2100,900,2.6)):pon('pesquero_traina',x,z,g,1,y=0,v=1)
for s in np.arange(4,232,8.5):x,z=mu(s,.75);mete('noray',x,z,.8,GV,calz=False)
muelle=lambda x,z:clase(x,z) in('muelle','obra','asfalto','cemento')
nm=0
def enm(s,t,f):
    x,z=mu(s,t);return f(x,z) if muelle(x,z) else 0
for k in range(64): # género y faena
    s=u(58,218);t=u(1.8,11);id=r.choices(['cajas_pescado','red_seca','bidones','pescador_redes','barriles','cestos','redes'],[6,3.4,1.6,3.6,1,1.6,.6])[0];d=dict(redes=3,red_seca=4.4,cajas_pescado=1.6,bidones=1.5).get(id,1)
    def f(x,z):
        kw={'c':list(r.choice([(.25,.4,.5),(.55,.2,.14),(.3,.36,.28)]))} if id=='bidones' else {'v':r.randrange(1,nv(id))} if nv(id)>1 and r.random()<.6 else {}
        g=GU+u(-.3,.3) if id=='red_seca' else rg();q=mete(id,x,z,d,g,calz=False,**kw)
        if q and id=='cajas_pescado':
            for i in range(r.choice((1,2,3))):a=rg();alguien(r.choice(('pescador','pescador','hombre_camisa','chilaba_rayas')),x+math.cos(a)*1.25,z+math.sin(a)*1.25,math.atan2(-math.cos(a),-math.sin(a)),calz=False)
        if q and id=='red_seca':
            for i in range(r.choice((1,2))):a=rg();mete('pescador_redes',x+math.cos(a)*1.4,z+math.sin(a)*1.4,.5,math.atan2(-math.cos(a),-math.sin(a)),calz=False)
        return q
    nm+=enm(s,t,f)
for k in range(40):enm(u(88,202),u(1,5.5) if k%4 else u(5,16),lambda x,z:corrillo(x,z,r.choice((2,3,3,4)),'puerto',s='h' if r.random()<.85 else None))
for s,t,g,id in((84,20,GU,'camion'),(118,22,GU,'camion'),(152,18,GU+pi,'camion'),(70,24,GU,'land_rover'),(134,16,GU+.1,'renault4'),(168,21,GU,'juvaquatre')):x,z=mu(s,t);mete(id,x,z,5.6 if id=='camion' else 4.4,g,calz=False,casa=.8,c=r.choice(ROPA[2:7]))
for s in(60,90,120,150,180,210):x,z=mu(s,24.5);mete('farola_brazo',x,z,.6,GV+pi,calz=False)
for s in(75,115,155,195):x,z=mu(s,4.2);mete('farola_brazo',x,z,.6,GV+pi,calz=False)
for k,s in enumerate((44,45.1,46.4,47.3,48.7)):x,z=mu(s,.34);pon('nino_pescando',x,z,GV+u(-.15,.15),u(.94,1.04),c=r.choice(ROPA)) # foto 53
for k in range(8):
    a=u(.1,.95);x,z=E0[0]+eu[0]*el*a,E0[1]+eu[1]*el*a;cerca('pescador' if k%2 else quien('puerto','h'),x,z,.7,rad=2,calz=False,c=r.choice(ROPA))
for i,s in enumerate(np.arange(8,el,27)):x,z=E0[0]+eu[0]*s-en[0]*2.6,E0[1]+eu[1]*s-en[1]*2.6;mete('poste_luz',x,z,.6,math.atan2(*eu),calz=False,v=int(i%2==0))
for q in(C65.get('casillas') or []):q=q if isinstance(q,(list,tuple)) else (q['x'],q['z'],q.get('g',0));pon('casilla_pescador',q[0],q[1],q[2] if len(q)>2 else 0,1)
nk=0;CR=C65.get('camino_ribera') or [] # casillas de pescador, del lado de tierra del camino de la ribera (fotos 129 y 153)
for t in(.12,.3,.46,.62,.78,.9):
    if len(CR)<2 or nk>=4:break
    l=LineString(CR);a,b=l.interpolate(t*l.length),l.interpolate(t*l.length+1);e=(b.x-a.x,b.y-a.y)
    for d in(5.5,6.5,8):
        q=max(((a.x-e[1]*d*k,a.y+e[0]*d*k,k) for k in(1,-1)),key=lambda q:alt(q[0],q[1]));x,z=q[:2]
        if llano(x,z,2.6)<.9 and libre(x,z,8,2.8,False) and all(math.dist((x,z),(o['x'],o['z']))>5 for o in O if o['id'] in('chumbera','pita')):ocupa(x,z,8);pon('casilla_pescador',x,z,math.atan2(a.x-x,a.y-z),1,y=round(min(alt(x+u_,z+w_) for u_ in(-2,2) for w_ in(-2,2))+.12,2));nk+=1;break
print('casillas de pescador',nk)
print('muelle:',n,'pesqueros',nb,'botes',nm,'bultos',sum(1 for o in O if o.get('vida') and o['x']>740 and o['z']<-300 and (HAY.get(o['id'])=='gente')),'personas');zona(*mu(130,4),95,'M')
PASEOS.append(dict(b='puerto',w=6,k=4,p=[[round(q,1) for q in mu(s,t)] for s,t in((40,7),(80,8),(120,8.5),(160,8),(200,7),(228,8))]));PASEOS.append(dict(b='puerto',w=4,k=1.5,p=[[round(E0[0]+eu[0]*el*a,1),round(E0[1]+eu[1]*el*a,1)] for a in(.02,.3,.6,.95)]))
# --- barrios: grupos a la puerta cada 35-40 m de calle
FQ=(236,-401)
if cerca('fuente_obrero',*FQ,2.8,0,rad=16,n=60,calz=True):
    f=O[-1]
    for i in range(3):a=rg();mete('cantaros',f['x']+math.cos(a)*2,f['z']+math.sin(a)*2,.9,rg())
    for i in range(4):a=i*1.6+u(0,.8);id=('mujer_falda','mujer_haik','nina','senora_mayor')[i];alguien(id,f['x']+math.cos(a)*2.4,f['z']+math.sin(a)*2.4,math.atan2(-math.cos(a),-math.sin(a)))
    cerca('burro_cargado',f['x']+4,f['z']+1.5,2.2,rad=4,calz=False) and alguien('chilaba_turbante',O[-1]['x']-1,O[-1]['z']+.3,rg())
for q in(mundo(M,mx1+9,12),(250,640),(120,430),(40,-120),(330,770),(-150,-430),(-300,-280)):cerca('fuente_publica',*q,1.6,rad=20,n=60) and alguien(r.choice(('mujer_haik','nina','mujer_falda')),*mundo(O[-1],u(-.3,.3),1.35),O[-1]['g']+pi,calz=False)
def silla_y(id,L,x,z,b,**k): # alguien sentado en su silla
    X,Z=mundo(L,x,z)
    if llano(X,Z,.35)<.1 and re.search('hombre|chilaba',id):return alguien(id,X,Z,L['g'],.75,casa=-.25,calz=False) # traen la suya
    if 'silla' not in HAY:id=quien(b,'m');return alguien(id,X,Z,L['g'],casa=-.25,calz=False)
    if llano(X,Z,.35)<.1 and mete('silla',X,Z,.75,L['g']+u(-.35,.35),casa=-.25,calz=False):s=O[-1];pon(id,s['x'],s['z'],s['g'],u(.96,1.03),c=color(id));return 1
    return 0
def grupo(c):
    L=frente(c);b=c['z'];w=L['w'];mo=b in('moro','haddu');x=u(-w/2+.8,w/2-.8);g=L['g'];t=r.choices(('mujeres','viejo','pelota','hombres','agua','gallinas','puerta','burro','ropa','madre'),(4,3,2.6 if c.get('_an',9)>5 else 1,2,1.6,1.8 if b!='centro' else 0,3,1.1 if b!='centro' else .2,1.2 if b!='centro' else 0,2))[0]
    if t=='mujeres':
        k=alguien('mujer_puerta' if r.random()<.6 else quien(b,'m'),*mundo(L,x,.5),g,casa=-.3,calz=False)+silla_y('mujer_sentada',L,x+.95,.75,b)
        if r.random()<.5:k+=silla_y('mujer_sentada',L,x-1.0,.8,b)
        if r.random()<.5:k+=alguien(r.choice(('nina','nino')),*mundo(L,x+u(-.8,.8),1.7),rg(),calz=False)
        return k
    if t=='viejo':
        k=silla_y('hombre_mayor_sentado' if r.random()<.6 else sentado(b),L,x,.6,b);return k+(silla_y(sentado(b),L,x+.95,.65,b) if r.random()<.45 else 0)
    if t=='pelota':
        X,Z=mundo(L,x,c['_an']/2 if '_an' in c else 3.2)
        if libre(X,Z,3,.1,False) and llano(X,Z,1.5)<.5:pelota(X,Z,r.choice((3,4,4,5)),2.3);return 1
        return 0
    if t=='hombres':return corrillo(*mundo(L,x,1.4),r.choice((2,3,3)),b,s='h',casa=-.3)
    if t=='agua':return alguien(quien(b,'m'),*mundo(L,x,.9),g,calz=False,casa=-.2)+mete('cantaros',*mundo(L,x+.9,.6),.9,g,casa=-.4,calz=False)
    if t=='gallinas':
        X,Z=mundo(L,x,1.4);return sum(mete('gallina',X+u(-1.3,1.3),Z+u(-1.3,1.3),.35,rg(),u(.85,1.1),calz=False) for _ in range(r.choice((3,4,5))))
    if t=='burro':X,Z=mundo(L,x,1.0);return mete('burro_cargado',X,Z,1.9,g+pi/2,casa=-.45,calz=False,v=r.randrange(2)) and 1+alguien(quien(b,'h'),*mundo(L,x+1.3,1.3),rg(),calz=False)
    if t=='ropa':
        for e in(.7,1.2,3):
            X,Z=mundo(L,x,e)
            if clase(X,Z) in('solar','descampado','monte','tierra','campo') and mete('ropa_tendida',X,Z,2.2,g,casa=-.5,calz=True):return 1
        return 0
    if t=='madre':a=quien(b,'m');return alguien(a,*mundo(L,x,1.2),g+u(-1,1),calz=False,casa=-.2)+alguien(r.choice(('nino','nina')),*mundo(L,x+.6,1.35),g+u(-1,1),calz=False,casa=-.2)
    return alguien('mujer_puerta' if not mo or r.random()<.5 else quien(b,'m'),*mundo(L,x,.45),g,casa=-.35,calz=False)
VIV=[c for c in CS if c['t'] in('moro','obrero','vivienda') and c['fr']];r.shuffle(VIV);HE=[];AN={};ng=0
for s_,c in SEG:AN.setdefault(c['n'],c['w'])
for c in VIV:
    L=frente(c);b=c['z'];se=21 if b in('moro','haddu','obrero') else 26 if b in('este','sur') else 31
    if any(math.dist((L['x'],L['z']),q)<se for q in HE):continue
    c['_an']=AN.get(c['calle'],6.5) if c['calle'] not in com else 0
    for _ in range(4):
        if grupo(c):HE.append((L['x'],L['z']));ng+=1;break
print('grupos a la puerta',ng)
TIE=[c for c in CA if c['t']=='tie' and len(c['p'])>1]
for id,NN,d in(('gato',34,.5),('perro',20,.9),('cabra',10,1.1)):
    n=0
    for _ in range(NN*30):
        c=r.choice(TIE);l=LineString(c['p']);p=l.interpolate(u(0,l.length));f=c['w']/2-(u(.1,.35) if id=='gato' else u(.5,1.3));a=rg();x,z=p.x+math.cos(a)*f,p.y+math.sin(a)*f;q=mete(id,x,z,d,rg(),calz=False);n+=q
        if id=='cabra' and q:
            for k in range(3):mete(id,x+u(-3,3),z+u(-3,3),1.1,rg(),calz=False)
        if n>=NN:break
for _ in range(9):mete('cabra',-250+u(-9,9),760+u(-9,9),1.2,rg());mete('cabra',470+u(-9,9),240+u(-9,9),1.2,rg())
# esquinas de las calles comerciales y del cine: corrillos
for l,c in SEG:
    if c['n'] in com:
        s=u(8,20)
        while s<l.length-5:
            for la in r.sample((1,-1),2):
                a=l.interpolate(max(0,s-.5));q=l.interpolate(min(l.length,s+.5));tx,tz=q.x-a.x,q.y-a.y;p=l.interpolate(s);o=(c['c']+c['w'])/4
                if corrillo(p.x-tz*o*la,p.y+tx*o*la,r.choice((2,2,3)),'centro' if p.x<330 else 'este',calz=True):break
            s+=u(26,44)
CI=POR['cine'];zona(*mundo(CI,0,5),10,'T')
for x,n in((-4,3),(-1,2),(2.5,3),(5,2)):corrillo(*mundo(CI,x,3.2+u(0,1.5)),n,'centro')
# --- por el parque y la plaza también se pasea
def linea(L,P,b,w,k,y=None):PASEOS.append(dict(b=b,w=w,k=k,p=[[round(q,1) for q in mundo(L,*p)] for p in P],**({'t':1} if b=='parque' else {})))
linea(PQ,[(0,-37),(0,-26),(0,-15),(0,-6.6)],'parque',3,3);linea(PQ,[(0,37),(0,26),(0,15),(0,6.6)],'parque',3,3);linea(PQ,[(-37,.6),(-26,.6),(-15,.6),(-6.6,.6)],'parque',2.6,3);linea(PQ,[(37,.6),(26,.6),(15,.6),(6.6,.6)],'parque',2.6,3)
linea(PQ,[(math.sin(a)*6.6,math.cos(a)*6.6) for a in np.linspace(0,2*pi,9)],'parque',2.4,4);linea(PQ,[(-35,-35.6),(0,-35.6),(35,-35.6),(35.2,0),(35,35.6),(0,35.6),(-35,35.6),(-35.2,0),(-35,-35.6)],'parque',2.4,1.5)
pt=[mundo(POR[k],0,ancho(k)[3]+d) for k,d in(('florido',6),('oriente',5),('bar_oriente',5))];c_=P_.centroid
for a in pt+[(P_.exterior.interpolate(i/5,normalized=True).coords[0]) for i in range(5)]:
    a=(a[0]+(FA['x']-a[0])*.08,a[1]+(FA['z']-a[1])*.08);b=max(pt,key=lambda q:math.dist(q,a));PASEOS.append(dict(b='rif',w=3.4,k=3,p=[[round(q,1) for q in a],[round((a[0]+b[0])/2+u(-3,3),1),round((a[1]+b[1])/2+u(-3,3),1)],[round(q,1) for q in b]]))
linea(M,[(mx0-2,mz1+4.6),(0,mz1+4.7),(mx1+2,mz1+4.6)],'zoco',2.6,4)
# --- rejilla de barrios (40 m) y peso de comercio, para vestir y repartir a los que andan
G=40;gx,gz,gw,gh=-480,-640,40,40;casas=[(sum(p[0] for p in c['p'])/len(c['p']),sum(p[1] for p in c['p'])/len(c['p']),c['z'],c['t']) for c in CS if c['t'] in('comercio','vivienda','moro','obrero','villa','nave')]
letra=dict(centro='c',este='e',sur='s',oeste='o',moro='m',haddu='m',obrero='b',militar='k',campo='k',norte='n');BA='';CO=''
for k in range(gh):
    for i in range(gw):
        x,z=gx+(i+.5)*G,gz+(k+.5)*G;q=sorted((math.dist((x,z),c[:2]),c[2]) for c in casas)[:7];near=[c for d,c in q if d<75];BA+=letra.get(max(set(near),key=near.count),'c') if near else '.';CO+=str(min(9,sum(1 for c in casas if c[3]=='comercio' and math.dist((x,z),c[:2])<34)))
# --- nombres: ni uno sin modelo
for o in O:
    if o['id']=='poste_luz' and 'v' not in o:o['v']=int(-330<o['x']<560 and -560<o['z']<760 and r.random()<.42)
    elif o['id']=='banco' and 'v' not in o:o['v']=r.choices([0,1,2],[2,5,3])[0]
    elif o['id'] in('bici','vespa_moto','moto') and not o.get('c'):o['c']=r.choice([[.12,.14,.16],[.45,.1,.08],[.16,.28,.36],[.62,.66,.58],[.2,.32,.2],[.7,.68,.6],[.55,.70,.66]])
MZ=next(l for l in j(D+'lugares.json') if l['id']=='mezquita')
def delante(o,l=MZ): # nada de árboles entre la calle y la fachada de la mezquita
    a,b=o['x']-l['x'],o['z']-l['z'];c,s=math.cos(l['g']),math.sin(l['g']);return abs(a*c-b*s)<26 and -2<a*s+b*c<34
O=[o for o in O if not(o['id'] in('pino','eucalipto','acacia','laurel','cipres') and delante(o))]
CL=[(LineString(c['p']),c['w']/2) for c in CA if len(c['p'])>1 and not c.get('camino')]
O=[o for o in O if not(o['id']=='pino' and any(l.distance(Point(o['x'],o['z']))<w+3 for l,w in CL))] # el pino tiene la copa baja: pegado a una calle la tapa
O=[o for o in O if not(o['id']=='carro' and 432<o['x']<456 and 486<o['z']<504)] # deja ver el arco del mercado
from collections import Counter
mal=Counter(o['id'] for o in O if o['id'] not in HAY and o['id'] not in NUEVOS);esp=Counter(o['id'] for o in O if o['id'] not in HAY and o['id'] in NUEVOS)
if mal:sys.exit(f'!! sin modelo en gen/: {dict(mal)}. No se ha escrito nada.')
if esp:print('a la espera de su modelo:',dict(esp))
O=[o for o in O if not(o['id'] in('matorral','chumbera','pita') and clase(o['x'],o['z']) in('muelle','obra','losa','asfalto','cemento'))]
open(D+'objetos.json','w').write('[\n'+',\n'.join(json.dumps({k:v for k,v in o.items()},separators=(',',':')) for o in O)+'\n]\n')
json.dump(dict(zonas=ZH,paseos=PASEOS,barrios=dict(x=gx,z=gz,g=G,w=gw,b=BA,c=CO),calles={n:3 for n in sorted(com)}|{'Paseo de Miramar':2.4,'Avenida del 23 de Septiembre':1.6,'Calle Melilla':1.6,'Calle Málaga':1.5,'Calle Cristóbal Colón':1.6}),open(D+'vida.json','w'),separators=(',',':'),ensure_ascii=False)
pers=sum(1 for o in O if HAY.get(o['id'])=='gente' or o['id'] in NUEVOS and re.search('banista|sentad|mujer|nino|chilaba',o['id']))
print(len(O),'objetos;',pers,'personas quietas;',dict(Counter(o['id'] for o in O if o.get('vida'))))
