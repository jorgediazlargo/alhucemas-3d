import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _lote import *
limpia(); vidrio = mat('cristal', '#14181a', 'vidrio')
def gancho(o):
    if o.name.startswith('glass_low'): o.data.materials.clear(); o.data.materials.append(vidrio)
    return not o.material_slots or 'Material_48' not in o.material_slots[0].material.name # fuera asientos y salpicadero
o = carga_con(C + 'camiones-y-autobuses/opel-blitz-toldo.glb', gancho); print(encaja(o, largo=6.0, giro=90)); print(materiales(o))
N = {k: next(s.material.name for s in o.material_slots if f'_{k}' in s.material.name) for k in (40, 41, 42, 43, 44, 45)}
def tinta(k, f): i = next(n.image for n in bpy.data.materials[N[k]].node_tree.nodes if n.type == 'TEX_IMAGE' and n.outputs[0].links and n.outputs[0].links[0].to_socket.name == 'Base Color'); a = pixeles(i); a[..., :3] = np.clip(f(a[..., :3]), 0, 0.95); repinta(i, a)
g = lambda f: f.mean(2, keepdims=True)
def cabina(f): ox = np.clip((f[..., :1] - f[..., 2:]) / 0.15, 0, 1) * 0.55; p = np.array([0.20, 0.36, 0.36]) * (0.35 + g(f) * 2.4); return f * ox * 1.15 + p * (1 - ox) # menos óxido: el camión trabaja a diario
tinta(44, cabina); tinta(43, lambda f: (f * 0.35 + g(f) * 0.65) * np.array([1.12, 1.1, 1.04])); tinta(42, lambda f: (f * 0.4 + g(f) * 0.6) * np.array([1.5, 1.48, 1.38])); tinta(40, lambda f: g(f) * 1.75 * np.array([1.0, 0.94, 0.78]) + 0.02); tinta(45, lambda f: f * np.array([1.22, 1.14, 1.0]))
CODIGOS.update({N[44]: 'brillo', N[43]: 'brillo'})
negro = mat('negro', '#161514', 'mate'); goma = mat('goma', '#24231f', 'mate', ruido=0.35, escala=8); lona = mat('lona_dentro', '#4a453a', 'mate', ruido=0.3, escala=2); tabla = mat('tabla', '#6f6351', 'mate', ruido=0.35, escala=3, estira=(6, 1, 1), ruido2=0.25); cromo = mat('cromo', '#aeaca4', 'brillo', ruido=0.2, escala=15); lente = mat('lente', '#d6d4c6', 'vidrio', ruido=0.15, escala=40); rojo = mat('rojo', '#6d120d', 'brillo'); verde = mat('verde', '#3a4f4c', 'brillo', ruido=0.15, escala=5)
def clase(a, b, n, m=None):
    c = (a + b) / 2; t = b - a
    if n in (1760, 3392, 1078, 250) and c[1] < 0: return 'ruedad' if c[0] > 0 else None
    if n in (2080, 3392, 1078, 250): return None
    if n == 1896: return 'aletat' if c[0] > 0 else None
    if n == 4626: return 'toldo'
    if n in (958, 644, 238, 552) and c[1] < -2.5: return None # faros: nuevos
    if n in (988, 288, 284) and (n != 284 or c[1] < -2): return None # matrícula y emblemas
    if n in (570,): return 'espejo' if c[0] > 0 else None
    if n in (380,): return None
    if n == 326: return 'parachoques'
    if n in (668, 272): return 'bajera' # aletas delanteras y estribos
    return 'resto'
G = grupos(o, clase); R = G['resto']; print({k: len(q.data.polygons) for k, q in G.items()})
cri = corta(R, lambda x, y, z, m: m == 'cristal', 'cri'); mad = corta(R, lambda x, y, z, m: m == N[45], 'mad'); baj = corta(R, lambda x, y, z, m: m == N[41] or z < 0.62, 'baj'); corta(baj, lambda x, y, z, m: abs(x) > 0.84 and min(math.hypot(y + 2.175, z - 0.45), math.hypot(y - 1.615, z - 0.45)) < 0.3, 'tuercas'); CB = grupos(R, lambda a, b, n: 'cab' if n > 6000 or n == 1092 else 'det'); cab = CB['cab']; det = CB['det']; frente = corta(copia(det, 'k'), lambda x, y, z, m: y < -2.66 and abs(x) < 0.52 and z > 0.78, 'frente')
print('partes', [len(q.data.polygons) for q in (cri, mad, baj, cab, det, frente)], [tuple(np.round(v, 2) for v in caja(q)) for q in (cri, frente)])
L = Lote('camion', 1024)
L.pon('cabina', junta(copia(cab, 'a'), det), ligero(cab, 1560, curva=True), uv=1.0, saca=0.025)
if len(frente.data.polygons): L.pon('parrilla', frente, ligero(frente, 150), uv=1.0, saca=0.015)
# cristales oscuros con lo que se adivina dentro: respaldo y volante
vol = torno([(0.0, 0.19), (0.012, 0.2), (0.024, 0.19)], 20, None, 'y'); L.pon('cristal', cri, ligero(cri, 90), uv=0.8, saca=0.02)
L.pon('bajera', G['bajera'], ligero(G['bajera'], 420, curva=True), uv=0.8, saca=0.02)
L.pon('parachoques', G['parachoques'], ligero(G['parachoques'], 90), uv=0.8, saca=0.015)
al = G['aletat']; L.pon('aletat', al, ligero(al, 150), uv=0.6, copias=[None, ESPEJO @ tr(0.03, 0, 0)], saca=0.015)
L.pon('espejo', G['espejo'], ligero(G['espejo'], 60), uv=0.6, copias=[None, ESPEJO @ tr(0.03, 0, 0)], saca=0.008)
t = G['toldo']; L.pon('toldo', t, ligero(t, 760, curva=True), uv=0.8, saca=0.03)
den = ligero(t, 150); den.data.flip_normals(); v = np.array([p.co[:] for p in den.data.vertices]); [setattr(p, 'co', ((p.co.x * 0.962), p.co.y - 0.02 if p.co.y > 0 else p.co.y + 0.03, p.co.z - 0.06)) for p in den.data.vertices]; L.pon('lona', None, viste(den, lona), uv=0.15, saca=0.01)
# caja de tablas: cuatro costados con sus hierros
X0, X1, Y0, Y1, Z0, Z1 = -1.105, 1.075, -0.63, 2.975, 1.11, 2.03
cj = junta(cajon((X0, Y0, Z0), (X1, Y1, Z1), sin='Zz'), malla('canto', [(X0, Y0, Z1), (X1, Y0, Z1), (X1, Y1, Z1), (X0, Y1, Z1), (X0 + .05, Y0 + .05, Z1), (X1 - .05, Y0 + .05, Z1), (X1 - .05, Y1 - .05, Z1), (X0 + .05, Y1 - .05, Z1), (X0 + .05, Y0 + .05, 1.6), (X1 - .05, Y0 + .05, 1.6), (X1 - .05, Y1 - .05, 1.6), (X0 + .05, Y1 - .05, 1.6)], [f for i in range(4) for j in [(i + 1) % 4] for f in ((i, j, 4 + j, 4 + i), (4 + i, 4 + j, 8 + j, 8 + i))]))
L.pon('caja', junta(copia(mad, 'a'), cajon((X0 + 0.03, Y0 + 0.03, Z0 + 0.02), (X1 - 0.03, Y1 - 0.03, 1.6), tabla)), cj, uv=1.0, saca=0.045)
hi = lambda y, w=0.075: cajon((X1 - 0.005, y - w / 2, Z0 - 0.04), (X1 + 0.028, y + w / 2, Z1 - 0.02), sin='x'); ha = junta(mad, cajon((X1 - 0.02, -0.7, Z0 - 0.05), (X1 + 0.004, 3.0, Z1), tabla))
L.pon('suelo', None, junta(cajon((X0 + 0.05, Y0 + 0.05, 1.62), (X1 - 0.05, Y1 - 0.05, 1.63), tabla, sin='zxXyY'), malla('piso', [(X0, Y0, Z0), (X1, Y0, Z0), (X1, Y1, Z0), (X0, Y1, Z0)], [(3, 2, 1, 0)], tabla)), uv=0.12, saca=0.01)
L.pon('hierro', viste(hi(-0.49), mat('herraje', '#4b3f36', 'mate', ruido=0.4, escala=14)), hi(-0.49), uv=0.8, copias=[tr(0, 0.82 * i, 0) for i in range(5)] + [tr(-0.03, 0, 0) @ ESPEJO @ tr(0, 0.82 * i, 0) for i in range(5)] + [tr(-0.015 + s * 1.0, 2.975 - 1.075, 0) @ rot(90) @ tr(0, 0.49, 0) for s in (-1, 0, 1)], saca=0.012)
L.pon('bajos', baj, ligero(baj, 560), uv=0.45, saca=0.015)
# ruedas redondas (las del original están aplastadas)
EJ = (-2.175, 0.45); RR = 0.468; r = mueve(G['ruedad'], tr(-0.885, -EJ[0], -EJ[1])); w = rueda_de(r, [0.40, 0.328, 0.20, 0.10], 20, R=RR, detras=[0.33]); li = corta(r, lambda x, y, z, m: math.hypot(y, z) < 0.345, 'llanta'); viste(li, mat('llanta', '#7d8881', 'brillo', ruido=0.35, escala=9, ruido2=0.15))
dib = lambda x, r1, a: cajon((x - 0.034, -0.012, r1 - 0.004), (x + 0.034, 0.012, r1 + 0.004), mat('surco', '#0f0e0d', 'mate')) # dibujo de la rodadura
r = junta(torno([(0.075, 0.30), (0.112, 0.335), (0.122, 0.40), (0.112, 0.452), (0.088, RR), (-0.088, RR), (-0.112, 0.452), (-0.122, 0.40), (-0.112, 0.335), (-0.06, 0.29)][::-1], 72, goma), *[mueve(dib(x, RR, 0), rot(i * 360 / 40 + (4.5 if x > 0 else 0), 'X')) for i in range(40) for x in (-0.045, 0.045)]) 
ZC = RR - 0.003; TRAS = 1.615; disco = corta(w, lambda x, y, z, m: x > 0.0 and math.hypot(y, z) < 0.32, 'disco'); xl = max(v.co.x for v in disco.data.vertices if math.hypot(v.co.y, v.co.z) > 0.32); li = junta(li, torno([(xl - 0.012, 0.28), (xl - 0.004, 0.318), (xl + 0.002, 0.35)][::-1], 72, li.data.materials[0])) # el disco y la goma se hornean por separado: el borde queda limpio
RU = [tr(0.885, EJ[0], ZC), ESPEJO @ tr(0.905, EJ[0], ZC) @ rot(50, 'X'), tr(0.925, TRAS, ZC) @ rot(20, 'X'), ESPEJO @ tr(0.945, TRAS, ZC) @ rot(80, 'X')]; L.pon('rueda', r, w, uv=0.8, copias=RU, saca=0.03, grados=30); L.pon('disco', li, disco, uv=0.9, copias=RU, saca=0.03, grados=30)
gem = torno([(0.09, 0.30), (0.11, 0.40), (0.08, RR), (-0.08, RR), (-0.11, 0.40), (-0.09, 0.28)][::-1], 13, goma); L.pon('gemela', None, gem, uv=0.35, copias=[tr(0.68, TRAS, ZC), tr(-0.71, TRAS, ZC)], saca=0.005)
fa = junta(torno([(-0.004, 0), (0.008, 0.045), (0.018, 0.072)], 14, lente, 'y'), torno([(0.018, 0.072), (0.010, 0.082), (0.026, 0.088), (0.045, 0.083)], 14, cromo, 'y'), torno([(0.045, 0.083), (0.09, 0.066), (0.125, 0.03), (0.135, 0)], 14, verde, 'y'), tubo([(0, 0.06, -0.07), (0, 0.07, -0.17)], 0.018, 5, verde)); hacia_fuera(fa); mueve(fa, tr(0.65, -2.745, 1.155)); L.pon('faro', None, fa, uv=0.9, copias=[None, ESPEJO], saca=0.004)
pl = placa('matricula', 'MA-31-72', 256, 56); L.pon('placa', None, junta(cinta([(-0.26, -3.004, 0.65), (0.26, -3.004, 0.65), (0.26, -3.004, 0.765), (-0.26, -3.004, 0.765)], 0, pl), cajon((-0.27, -3.0, 0.64), (0.27, -2.97, 0.775), negro)), uv=1.6, copias=[None, tr(-0.55, 0.0, 0.40) @ rot(180)], saca=0.003)
pi = torno([(0.04, 0), (0.035, 0.04), (0.0, 0.05)], 8, rojo, 'y'); hacia_fuera(pi); mueve(pi, tr(0.9, 2.99, 1.06)); L.pon('piloto', None, junta(pi, cajon((0.83, 2.90, 0.99), (0.97, 2.99, 1.12), negro, sin='y')), uv=0.6, copias=[None, ESPEJO], saca=0.003)
def retoca(F, m):
    f = F[..., :3]; q = m['bajera'] | m['lejos3']; f[q] = np.clip(np.array([0.22, 0.39, 0.385]) * (0.35 + f[q].mean(1, keepdims=True) * 1.35), 0, 1); F[q, 3] = 0.7; q = m['aletat']; f[q] = np.array([0.20, 0.205, 0.19]) * (0.4 + f[q].mean(1, keepdims=True) * 1.2)
    ox = (f[..., 0] > f[..., 2] * 1.35) & m['cabina']; F[ox, 3] = 0; F[m['parachoques'], 3] = 0.0; F[m['lejos2'], 3] = 0; return F
W = lambda x, y, n=10: mueve(torno([(0.14, 0), (0.14, RR), (-0.14, RR), (-0.14, 0)], n), tr(x, y, ZC))
per = [(-2.93, 0.75), (-2.93, 1.55), (-2.80, 1.70), (-1.70, 1.80), (-1.35, 2.22), (-0.90, 2.27), (-0.72, 2.1), (-0.72, 0.75)] # perfil de la cabina
def prisma(p, w, w2=None): k = len(p); v = [(s * w, y, z) for s in (-1, 1) for y, z in p]; return hacia_fuera(malla('pr', v, [tuple(range(k)), tuple(range(k, 2 * k))] + [(i, (i + 1) % k, k + (i + 1) % k, k + i) for i in range(k)]))
mo = prisma([(-2.93, 0.7), (-2.93, 1.55), (-2.80, 1.70), (-1.60, 1.80), (-1.60, 0.7)], 0.42); ca = prisma([(-1.70, 0.75), (-1.70, 1.75), (-1.40, 2.20), (-0.92, 2.27), (-0.70, 2.1), (-0.70, 0.75)], 0.80); alt = [prisma([(-2.85, 0.7), (-2.6, 1.05), (-2.1, 1.12), (-1.5, 0.75), (-1.62, 0.7), (-2.1, 0.98), (-2.7, 0.7)], 0.2) for _ in (0, 1)]; [mueve(q, tr(s * 0.72, 0, 0)) for q, s in zip(alt, (-1, 1))]
to = cajon((-1.14, -0.66, 1.75), (1.14, 2.98, 2.60), sin='z'); bi = junta(to, cajon((X0, Y0, Z0), (X1, Y1, 1.76), sin=''), cajon((-0.4, -0.7, 0.6), (0.4, 2.6, 1.1), sin='Z'), cajon((-1.05, -0.6, 0.6), (1.02, 0.3, 0.95), sin='Zz'))
L.cocina([(junta(mo, ca), 0.12), (bi, 0.12), (junta(W(0.9, EJ[0]), W(-0.9, EJ[0]), W(0.87, TRAS), W(-0.87, TRAS)), 0.05), (junta(*alt), 0.12)], uv_lejos=0.28, retoca=retoca, margen=0.0025)
creditos('camion', 'camiones-y-autobuses/opel-blitz-toldo.glb', 'Pintura repasada, sin emblemas, ruedas redondas nuevas, caja, faros y matrícula «MA-31-72» rehechos, menos triángulos y una sola foto de 1024 px')
