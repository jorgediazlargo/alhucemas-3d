import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _lote import *
limpia(); o = carga(C + 'motos-y-bicis/vespa-azul.glb'); encaja(o, largo=1.76, giro=180)
pint = mat('pintura', '#ecebe8', 'chapa', ruido=0.05, escala=5); cromo = mat('cromo', '#b9b7b0', 'brillo', ruido=0.12, escala=18); goma = mat('goma', '#232220', 'mate', ruido=0.2, escala=15); blanca = mat('banda', '#cdc7b8', 'mate', ruido=0.2, escala=20); cuero = mat('cuero', '#33211a', 'mate', ruido=0.25, escala=14); lente = mat('lente', '#d9d8cc', 'vidrio', ruido=0.15, escala=30); rojo = mat('rojo', '#7d1510', 'brillo'); esfera = mat('esfera', '#d8d2c0', 'brillo')
VIE = dict(BODY_MAIN=pint, BODY_SEC=cromo, Cylinder__0=cromo, EMISSIVE_A=lente, EMISSIVE_B=rojo, EMISSIVE_C=rojo, LEATHER_A=cuero, RUBBER_A=goma, RUBBER_B=blanca, TEXTURED_PROPS=esfera)
for s in o.material_slots: s.material = VIE[s.material.name]
es = lambda n, l: any(abs(n - v) <= 1 for v in l)
def clase(a, b, n):
    if es(n, (3675,)): return 'espejo'
    if es(n, (40, 16, 10, 5248)) or n > 9000: return None
    y = a[1] + b[1]
    if es(n, (576, 1152, 2304, 1843)): return 'rueda' if a[1] > 0 and b[2] < 0.46 else None if b[2] < 0.46 else 'menudo'
    if es(n, (292,)): return None # matrícula: nueva
    if es(n, (1310, 344)): return 'sillin' if n > 1000 else 'correa'
    if es(n, (8070,)): return 'cuerpo'
    if es(n, (5016,)): return 'proa'
    if es(n, (3456,)): return 'cofre'
    if es(n, (1472,)): return 'filete' # marco cromado de los cofres
    if es(n, (1446, 1536)): return 'bajosillin'
    if es(n, (2713, 2794)): return 'escudo'
    if es(n, (832, 81, 1053)): return 'suelo'
    if es(n, (1948,)): return 'guarda'
    if es(n, (1446,)): return 'bajosillin'
    if es(n, (2400,)): return 'ribete'
    if es(n, (3046, 2512)) : return 'parrilla'
    if es(n, (798, 1432, 1434)): return 'faro'
    if es(n, (1218, 915)): return 'piloto'
    if es(n, (215, 213, 200, 198, 113, 111)): return 'puno'
    if es(n, (820, 460)): return 'cuadrante'
    if es(n, (716,)) or (es(n, (970,))) or (es(n, (1176,))): return 'brazo'
    if a[2] > 0.9 and n > 100: return 'manetas'
    if es(n, (2342, 2104)): return 'bajos'
    if b[2] < 0.42: return None
    n > 500 and print('   menudo', n, a.round(2), b.round(2)); return 'menudo'
G = grupos(o, clase); print({k: len(q.data.polygons) for k, q in G.items()})
L = Lote('vespa_moto', 512)
c = G['cuerpo']; L.pon('cuerpo', junta(copia(c, 'a'), G['menudo']) if 'menudo' in G else c, ligero(c, 480, curva=True), uv=1.0, saca=0.012)
L.pon('proa', G['proa'], ligero(G['proa'], 310, curva=True), saca=0.01)
mit = lambda q: corta(q, lambda x, y, z, m: x > 0, 'mitad')
co = mit(G['cofre']); L.pon('cofre', co, ligero(co, 130, curva=True), copias=[None, ESPEJO], saca=0.01)
fi = mit(G['filete']); L.pon('filete', fi, ligero(fi, 64), copias=[None, ESPEJO], uv=0.6, saca=0.006)
L.pon('escudo', junta(copia(G['escudo'], 'a'), G['suelo']), ligero(G['escudo'], 340, curva=True), uv=0.9, saca=0.014)
L.pon('ribete', G['ribete'], ligero(G['ribete'], 190), uv=0.6, saca=0.006)
L.pon('guarda', G['guarda'], ligero(G['guarda'], 180, curva=True), saca=0.01)
L.pon('bajosillin', G['bajosillin'], casco(G['bajosillin'], 44), uv=0.5, saca=0.02)
L.pon('parrilla', G['parrilla'], ligero(G['parrilla'], 200), uv=0.6, saca=0.006)
L.pon('faro', G['faro'], mueve(torno([(0.036, 0.055), (0.0, 0.060), (-0.012, 0.050), (-0.020, 0.028), (-0.023, 0)][::-1], 14, None, 'y'), tr(0, -0.430, 0.970) @ rot(-7, 'X')), uv=1.3, saca=0.012)
L.pon('piloto', G['piloto'], ligero(G['piloto'], 84), uv=1.2, saca=0.01)
L.pon('puno', G['puno'], ligero(G['puno'], 96), uv=0.8, saca=0.006)
L.pon('cuadrante', G['cuadrante'], ligero(G['cuadrante'], 40), uv=1.2, saca=0.01)
L.pon('sillin', junta(copia(G['sillin'], 'a'), G['correa']), ligero(G['sillin'], 200, curva=True), uv=1.1, saca=0.022)
if 'manetas' in G: L.pon('manetas', G['manetas'], ligero(G['manetas'], 70), uv=0.6, saca=0.006)
L.pon('bajos', G['bajos'], ligero(G['bajos'], 130), uv=0.5, saca=0.01)
# espejo redondo con su varilla
esp = junta(torno([(0, 0), (0, 0.032), (0.008, 0.026), (0.014, 0)], 9, cromo, 'y'), tubo([(0, 0.01, -0.03), (0.06, 0.03, -0.085), (0.13, 0.05, -0.12)], 0.0032, 3, cromo)); mueve(esp, tr(-0.283, -0.39, 1.07)); L.pon('espejo', None, esp, uv=0.7, saca=0.005)
E1 = (0.5375, 0.2215); r = mueve(G['rueda'], Matrix.Diagonal((0.72, 1, 1, 1)) @ tr(0, -E1[0], -E1[1])); r2 = rueda_de(r, [0.180, 0.137, 0.06], 18)
RU = [tr(0, *E1), tr(0, -0.6585, E1[1]) @ rot(40, 'X')] # goma y disco por separado: el borde queda limpio
li = corta(r, lambda x, y, z, m: math.hypot(y, z) < 0.150, 'llanta'); viste(li, cromo); viste(r, goma); dis = corta(r2, lambda x, y, z, m: math.hypot(y, z) < 0.136, 'disco'); xs = [v.co.x for v in dis.data.vertices if math.hypot(v.co.y, v.co.z) > 0.132]
r = junta(r, torno([(min(xs) - 0.002, 0.130), (max(xs) + 0.002, 0.130)], 40, goma), *[torno([(x, 0.130), (x - 0.001 * math.copysign(1, x), 0.17)][::int(-math.copysign(1, x))], 40, goma) for x in (min(xs), max(xs))]); li = junta(li, *[torno([(x - 0.003 * math.copysign(1, x), 0.105), (x, 0.145)][::int(-math.copysign(1, x))], 40, cromo) for x in (min(xs), max(xs))])
L.pon('rueda', r, r2, uv=0.7, copias=RU, saca=0.02, grados=21); L.pon('disco', li, dis, uv=0.8, copias=RU, saca=0.02, grados=21)
m = placa('matricula', 'MA-4127', 160, 80); q = cinta([(0.074, 0.880, 0.274), (-0.074, 0.880, 0.274), (-0.074, 0.822, 0.366), (0.074, 0.822, 0.366)], 0, m); L.pon('placa', None, junta(q, malla('dorso', [(0.074, 0.878, 0.274), (-0.074, 0.878, 0.274), (-0.074, 0.820, 0.366), (0.074, 0.820, 0.366)], [(3, 2, 1, 0)], goma)), uv=2.4, saca=0.004)
# de lejos
W = lambda y, n=9: mueve(torno([(0.05, 0), (0.05, 0.219), (-0.05, 0.219), (-0.05, 0)], n), tr(0, y, 0.2215))
sil = tubo([(0, 0.88, 0.34), (0, 0.70, 0.46), (0, 0.36, 0.50), (0, 0.10, 0.46)], [0.06, 0.2, 0.23, 0.1], 5, giro=0.3)
lej = junta(sil, cajon((-0.13, 0.04, 0.62), (0.13, 0.61, 0.80), sin='z'), cajon((-0.2, -0.27, 0.25), (0.2, 0.2, 0.31)), malla('esc', [(-0.23, -0.27, 0.27), (0.23, -0.27, 0.27), (0.17, -0.42, 0.86), (-0.17, -0.42, 0.86)], [(0, 1, 2, 3), (3, 2, 1, 0)]), tubo([(0, -0.45, 0.5), (0, -0.36, 1.0)], [0.08, 0.05], 4, tapas=True), cajon((-0.3, -0.33, 0.93), (0.3, -0.24, 0.98)), tubo([(0, -0.86, 0.36), (0, -0.62, 0.52), (0, -0.42, 0.4)], [0.05, 0.12, 0.08], 4))
L.cocina([(lej, 0.08), (junta(W(E1[0]), W(-0.6585)), 0.012)], uv_lejos=0.35, saca_lejos=0.08, margen=0.005)
creditos('vespa_moto', 'motos-y-bicis/vespa-azul.glb', 'Pintura que toma el color de cada copia, matrícula «MA-4127», sin insignias, ruedas nuevas, menos triángulos y una sola foto de 512 px')
