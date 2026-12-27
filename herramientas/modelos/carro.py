import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _lote import *
limpia(); o = carga(C + 'carros/carro-varas.glb'); encaja(o, largo=3.9, giro=0); aclara(o, 1.12, 0.92, (1.04, 1.0, 0.92))
EJE = (0.79, 0.52); madera = o.material_slots[1].material if 'Wood' in o.material_slots[1].name else o.material_slots[0].material; hierro = mat('hierro', '#4a423b', 'mate', ruido=0.4, escala=12)
def clase(a, b, n):
    if a[0] > 0.8 and a[1] > 0.1 and b[1] < 1.4: return 'rueda'
    if b[0] < -0.8 and a[1] > 0.1 and b[1] < 1.4 and a[0] < -0.85 and n != 12: return None
    if b[1] - a[1] > 3: return 'varas'
    if b[2] < 0.63: return 'suelo'
    return 'tablas'
G = grupos(o, clase); print({k: len(q.data.polygons) for k, q in G.items()})
L = Lote('carro', 512)
L.pon('tablas', G['tablas'], ligero(G['tablas'], 1050), uv=1.0, saca=0.008)
L.pon('suelo', G['suelo'], ligero(G['suelo'], 420), uv=0.8, saca=0.008)
L.pon('varas', G['varas'], ligero(G['varas'], 90), uv=0.8, saca=0.008)
r = mueve(G['rueda'], tr(-0.915, -EJE[0], -EJE[1])); L.pon('rueda', r, rueda_carro(r, 24), uv=1.0, copias=[tr(0.915, *EJE), tr(-0.915, *EJE) @ rot(180)], saca=0.02, grados=30)
# lo que lo tiene en pie sin burro: dos tentemozos, y los hierros de enganche
te = junta(cajon((0.525, -0.30, 0.0), (0.575, -0.24, 0.40), sin='zZ'), cajon((0.525, -1.72, 0.485), (0.585, -1.69, 0.50)), torno([(-0.012, 0.075), (0.012, 0.075), (0.012, 0.062), (-0.012, 0.062)], 6, None, 'y', cierra=True)); 
te = cajon((0.525, -0.62, -0.05), (0.578, -0.565, 0.41), madera, sin='zZ'); L.pon('tentemozo', viste(copia(te, 'a'), mat('palo', '#7d6a54', 'mate', ruido=0.35, escala=5, estira=(4, 4, 1), ruido2=0.2)), te, uv=0.8, copias=[None, ESPEJO], saca=0.005)
ar = torno([(-0.02, 0.071), (0.02, 0.071)], 8, hierro, 'y'); mueve(ar, Matrix.Translation((0.555, -1.72, 0.435)) @ Matrix.Diagonal((0.86, 1, 1.0, 1))); L.pon('aro', None, ar, uv=0.6, copias=[None, ESPEJO], saca=0.004)
ej = tubo([(-0.9, *EJE), (0.9, *EJE)], 0.035, 5, hierro); L.pon('eje', None, ej, uv=0.3, saca=0.004)
W = lambda s, n=9: mueve(torno([(0.04, 0), (0.04, 0.515), (-0.04, 0.515), (-0.04, 0)], n), tr(0.915 * s, *EJE))
v = lambda x: [(x, -0.28, 0.55), (x, 1.88, 0.55), (x, 1.88, 1.55), (x, -0.28, 1.55)]
dos = lambda p: junta(malla('p', p, [(0, 1, 2, 3)]), malla('p', p, [(3, 2, 1, 0)]))
lej = junta(dos(v(0.74)), dos(v(-0.74)), dos([(-0.76, 1.88, 0.55), (0.76, 1.88, 0.55), (0.76, 1.88, 1.55), (-0.76, 1.88, 1.55)]), dos([(-0.74, -0.28, 0.6), (0.74, -0.28, 0.6), (0.74, 1.88, 0.6), (-0.74, 1.88, 0.6)]), cajon((0.51, -1.95, 0.38), (0.6, -0.2, 0.49)), cajon((-0.6, -1.95, 0.38), (-0.51, -0.2, 0.49)))
L.cocina([(lej, 0.05), (junta(W(1), W(-1)), 0.02)], uv_lejos=0.3, margen=0.004)
creditos('carro', 'carros/carro-varas.glb', 'Ruedas torneadas de nuevo, tentemozos y aros de enganche añadidos, menos triángulos y una sola foto de 512 px')
