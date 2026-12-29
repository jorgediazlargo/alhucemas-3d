# El Banco de Estado de Marruecos en la punta de la manzana de la avenida de José Antonio y la calle Melilla (gen/heroes/banco_estado.mjs), en lugar de las casas inventadas que había. Se pasa UNA vez
# sobre datos/{casas,manzanas,lugares}.json; después, relieve.sh, fotos.py, monte.mjs, mobiliario.sh y gen/todo.mjs. La placita de delante la abre suelo.py.
import json,math,os
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/datos/';J=lambda f:json.load(open(D+f))
L=J('lugares.json')
# --- lo que se mueve o se repite, dentro y delante (datos/mas/banco.json). Esta parte sí se puede repetir
G=2.909;X,Z,Y=286.575,385.25,84.92;c,s_=math.cos(G),math.sin(G);en=lambda x,z:(round(X+c*x+s_*z,2),round(Z-s_*x+c*z,2))
def p(id,x,z,a=0,**k):q=en(x,z);return dict(id=id,x=q[0],z=q[1],g=round(G+a,3),e=1,**k)
D90=math.pi/2;S=round(Y+.32,2)
P=[p('guardia_urbano',-3.05,-1.35,2.4,y=S),p('hombre_camisa',-4.1,-3.35,-D90,y=S,c=[.93,.92,.88]),p('hombre_camisa',-4.14,-4.1,-D90-.12,y=S,c=[.8,.76,.64]),p('chilaba_turbante',-4.08,-4.8,-D90+.2,y=S),p('hombre_fez',-3.95,-2.35,1.1,y=S,c=[.62,.58,.5]),
 p('hombre_traje',-1.4,-6.3,.1,y=S,c=[.3,.3,.33]),p('hombre_camisa',-5.62,-4.75,D90,y=S,c=[.95,.94,.92]),p('mesa_cafe',2.7,4.9,.3,v=2),p('mesa_cafe',5.0,4.7,-.5,v=4),p('mesa_cafe',-2.6,4.8,.9,v=3)]
Q=[dict(id='laurel',x=281.01,z=375.1,r=.1),dict(id='laurel',x=278.79,z=385.06,r=.1),dict(id='poste_luz',x=283.28,z=372.6,r=.1)] # estaban en lo que ahora es calzada, y delante del costado, que en la foto está limpio
json.dump(dict(quita=Q,pon=P),open(D+'mas/banco.json','w'),separators=(',',':'))
if any(l['id']=='banco_estado' for l in L):raise SystemExit('ya está puesto')
C=J('casas.json');M=J('manzanas.json');n=len(C)
W0,E0=[281.29,384.0],[291.86,386.5]
cen=lambda c:(sum(p[0] for p in c['p'])/len(c['p']),sum(p[1] for p in c['p'])/len(c['p']))
def casa(x,z):
    q=[c for c in C if abs(cen(c)[0]-x)<1.5 and abs(cen(c)[1]-z)<1.5];assert len(q)==1,(x,z,q);return q[0]
for x,z in((286,383),(284,394),(290,391)):C.remove(casa(x,z))
c=casa(293,402);c.update(t='trasera',pl=2,calle='',fr=[2],p=[[291.68,400.42],[287.28,399.43],[291.57,397.0],[296.85,406.2],[292.05,408.95],[289.93,408.31]],w=10.61) # lo que queda detrás del costado de Melilla: la pared lisa de dos plantas que asoma en la foto
m=M['man'][37]['p'];i=m.index([287.93,379.67]);assert m[i+1]==[283.6,373.6];m[i:i+2]=[E0,W0]
L.append(dict(id='banco_estado',x=286.575,z=385.25,g=2.909,n='Banco de Estado de Marruecos'))
crudo=lambda f:open(D+f).read()
def esc(f,o,l=None):
    s=crudo(f);sep=(',',':') if '", "' not in s[:400] and '": ' not in s[:400] else None
    if s.startswith('[\n{') or s.startswith('[\n {'):t='[\n'+',\n'.join(json.dumps(q,ensure_ascii=False,separators=sep) for q in o)+'\n]'+('\n' if s.endswith('\n') else '')
    else:t=json.dumps(o,ensure_ascii='\\u' in s,separators=sep)+('\n' if s.endswith('\n') else '')
    open(D+f,'w').write(t)
for f,o in(('casas.json',C),('manzanas.json',M),('lugares.json',L)):esc(f,o)
print(n,'casas antes,',len(C),'ahora')
