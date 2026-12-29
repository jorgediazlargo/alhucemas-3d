# El Gran Cinema en su sitio: la punta este de la manzana entre Moulay Abdellah (entonces calle Alhucemas) y Youssef Ibn Tachfin, al otro lado del bulevar. Se pasa UNA vez sobre datos/{casas,lugares}.json;
# después, relieve.sh, fotos.py, monte.mjs, mobiliario.sh y gen/todo.mjs.
# Por qué ahí: sale en tres panorámicas (fotos 22, 40 y 126: caja alta y ciega con las siete ranuras, pegada a un edificio de cuatro plantas); en la vista aérea de 1942 ese trozo de manzana es un solar vacío con la
# esquina redonda, y el cine es de 1949; hoy lo ocupa un solo edificio de viviendas, que es lo que cuentan que se hizo al derribarlo en 1997; y la calle Alhucemas es la actual Moulay Abdellah. El modelo, medido en las fotos, llena el solar.
import json,math,os
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/datos/';J=lambda f:json.load(open(D+f))
L=J('lugares.json');C=J('casas.json');n=len(C);ci=next(l for l in L if l['id']=='cine')
import sys
def gente(): # la cola y los corrillos de la esquina vieja, a la acera de la nueva: datos/mas/cine.json. Esto sí se puede repetir: cine.py --gente
    R=[(336.2,466),(336.9,455.72),(336.62,453.62),(335.62,451.61),(334.06,450),(332.17,449.04),(308.41,441.95)] # la pared, de sur a oeste
    def en(s,d): # a s metros del principio de la pared y d hacia la calle
        for a,b in zip(R,R[1:]):
            l=math.dist(a,b)
            if s<=l:t=((b[0]-a[0])/l,(b[1]-a[1])/l);return a[0]+t[0]*s-t[1]*d,a[1]+t[1]*s+t[0]*d
            s-=l
    O=[o for o in J('objetos.json') if 199<o['x']<208.2 and 465<o['z']<473 and o.get('vida')];assert len(O)==10,len(O)
    q=[];p=[];k=0
    for s,n in((7.6,3),(18.6,2),(26.5,3),(31.5,2)):
        P=[en(s-.55,.8),en(s+.55,.9),en(s+.05,1.6)][:n];m=(sum(a for a,_ in P)/n,sum(b for _,b in P)/n)
        for x,z in P:o=O[k];k+=1;q.append(dict(id=o['id'],x=o['x'],z=o['z']));p.append(dict(o,x=round(x,2),z=round(z,2),g=round(math.atan2(m[0]-x,m[1]-z),3)))
    json.dump(dict(quita=q,pon=p),open(D+'mas/cine.json','w'),separators=(',',':'));print('gente del cine',len(p))
if '--gente' in sys.argv:gente();raise SystemExit
if ci['x']>300:raise SystemExit('ya está puesto')
ci.update(x=335.26,z=451.55,g=2.066)
cen=lambda c:(sum(p[0] for p in c['p'])/len(c['p']),sum(p[1] for p in c['p'])/len(c['p']))
FU=[] # (puesto, casa) de las retiradas: siguen contando en el reparto de estilos (gen/ciudad.mjs)
ORD=[id(c) for c in C]
def retira(c):FU.append(dict(i=ORD.index(id(c)),c=json.loads(json.dumps(c))));C.remove(c)
def cerca(x,z):return min(C,key=lambda c:math.dist(cen(c),(x,z)))
def casa(x,z):
    q=[c for c in C if abs(cen(c)[0]-x)<1.5 and abs(cen(c)[1]-z)<1.5];assert len(q)==1,(x,z,q);return q[0]
def cambia(v,p,fr,**k): # la vieja se retira y otra ocupa su lugar
    c={q:w for q,w in v.items() if q not in('lote','cu','an','ch','w')}
    if v in C:retira(v)
    c['luego']=1;C.append(c)
    if sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(p,p[1:]+p[:1]))*GIRO<0:p=p[::-1];m=len(p);fr=[(m-2-f)%m for f in fr]
    c.update(fr=fr,p=[[round(v,2) for v in q] for q in p],**k);a,b=c['p'][fr[0]],c['p'][(fr[0]+1)%len(p)];c['w']=round(math.dist(a,b),2)
q=casa(276,439)['p'];GIRO=sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(q,q[1:]+q[:1]))
# --- manzana nueva: fuera las casas inventadas del solar; dentro el edificio alto y su ala baja, que se ven junto al cine, y dos casas bajas detrás
for x,z in((318,449),(331,466),(330,456),(331,450)):retira(cerca(x,z))
cambia(casa(296,442),[(287.03,452.12),(291.56,436.94),(302.58,440.23),(298.06,455.41)],[1],pl=4)
cambia(casa(306,446),[(298.51,454.04),(302.62,440.24),(308.33,441.95),(307.7,456.8)],[1],pl=2)
cambia(cerca(295,460),[(301.86,469.38),(287.39,468.92),(287.88,453.42),(291.73,453.54),(298.06,455.43),(298.49,454.05),(302.32,455.2)],[0],pl=1)
cambia(cerca(308,466),[(302.2,460.0),(307.45,460.05),(318.6,463.4),(318.36,469.88),(301.88,469.38)],[3])
cambia(cerca(320,463),[(318.63,463.41),(332.6,467.6),(332.5,470.3),(318.39,469.88)],[2],t='vivienda',pl=1)
# --- hueco viejo, entre Abdelkrim El Khattabi y Al Mouahidine: seis casas y un patio en medio. Repartidas a ojo: ninguna foto lo enseña de cerca
for x,z in((186,464),(184,454),(186,443),(207,443)):retira(cerca(x,z))
W=lambda d,i=0:(185.88-.205*d+.9788*i,436.12+.9788*d+.205*i);E=lambda d,i=0:(209.16-.2276*d-.9737*i,438.5+.9737*d-.2276*i)
def nueva(p,fr,t,pl,calle,s):cambia(dict(z='centro',t=t,pl=pl,calle=calle,s=s,pl65=1),p,fr)
a,b='Calle del Soldado Español','Calle Alférez Navas'
nueva([W(0),W(0,11),W(11.4,11),W(11.4)],[3],'vivienda',2,a,65101);nueva([W(11.43),W(11.43,10),W(21.6,10),W(21.6)],[3],'comercio',1,a,65102)
nueva([W(21.63),W(21.63,10.6),(190.3,467.72),(181.5,467.62),(179.75,465.4)],[4,3,2],'comercio',2,a,65103)
nueva([E(0),E(9.6),E(9.6,10.4),E(0,10.4)],[0],'vivienda',1,b,65104);nueva([E(9.63),E(19),E(19,9),E(9.63,9)],[0],'vivienda',2,b,65105)
nueva([E(19.03),(202.75,465.95),(201.1,467.84),(190.33,467.72),(192.9,456.4)],[0,1,2],'comercio',1,b,65106)
crudo=lambda f:open(D+f).read()
def esc(f,o):
    s=crudo(f);sep=(',',':') if '", "' not in s[:400] and '": ' not in s[:400] else None
    if s.startswith('[\n{') or s.startswith('[\n {'):t='[\n'+',\n'.join(json.dumps(q,ensure_ascii=False,separators=sep) for q in o)+'\n]'+('\n' if s.endswith('\n') else '')
    else:t=json.dumps(o,ensure_ascii='\\u' in s,separators=sep)+('\n' if s.endswith('\n') else '')
    open(D+f,'w').write(t)
FU.sort(key=lambda q:q['i']);open(D+'casas_fuera.json','w').write('[\n'+',\n'.join(json.dumps(q,ensure_ascii=False,separators=(',',':')) for q in FU)+'\n]\n');esc('casas.json',C);esc('lugares.json',L);print(n,'casas antes,',len(C),'ahora')
