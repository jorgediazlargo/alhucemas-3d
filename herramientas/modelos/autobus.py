# Autobús de línea de morro largo, de los años cuarenta. Los costados y el techo son láminas nuevas que siguen el original; la librea (azul y crema) es inventada.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _lote import *
limpia(); FUERA = ('jerry', 'nosac kan', 'selna kan', 'shovel', 'vosac lop', 'Opel logo') # bidones, palas y emblemas
o = carga_con(C + 'camiones-y-autobuses/autobus-opel-blitz-1939.glb', lambda q: not q.name.startswith(FUERA)); encaja(o, largo=7.4, giro=90); mueve(o, Matrix.Diagonal((0.92, 1, 1, 1))) # el original es demasiado ancho
crema = mat('crema', '#cdc3a4', 'brillo', ruido=0.10, escala=2.5, ruido2=0.06); azul = mat('azul', '#2a4659', 'brillo', ruido=0.22, escala=1.6, ruido2=0.08); acero = mat('acero', '#a5a49c', 'brillo', ruido=0.2, escala=15); goma = mat('goma', '#24231f', 'mate', ruido=0.35, escala=8); negro = mat('negro', '#131312', 'mate'); tubos = mat('tubos', '#6f7472', 'brillo', ruido=0.3, escala=12)
cristal = mat('cristal', '#11161a', 'vidrio'); asiento = mat('asiento', '#3a2a1f', 'vidrio', ruido=0.25, escala=7); visillo = mat('visillo', '#8d8468', 'vidrio', ruido=0.45, escala=5, estira=(1, 9, 0.6)); lente = mat('lente', '#d6d4c6', 'vidrio', ruido=0.15, escala=40); rojo = mat('rojo', '#6d120d', 'brillo'); madera = mat('madera', '#8a6f4c', 'mate', ruido=0.4, escala=5, estira=(4, 0.7, 4), ruido2=0.2)
ZB = 1.737
def polvo(m, z0, z1, cuanto=0.6, color='#9c8563'): # polvo de carretera que sube desde los bajos
    nt = m.node_tree; pr = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); ent = pr.inputs['Base Color']; de = ent.links[0].from_socket; g = nt.nodes.new('ShaderNodeNewGeometry'); s = nt.nodes.new('ShaderNodeSeparateXYZ'); n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 3.0; n.inputs['Detail'].default_value = 6
    a = nt.nodes.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = 0.7; r = nt.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value = z0 + 0.35; r.inputs[2].default_value = z1 + 0.35; r.inputs[3].default_value = cuanto; r.inputs[4].default_value = 0
    x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; B = next(i for i in x.inputs if i.type == 'RGBA' and i.name == 'B'); A = next(i for i in x.inputs if i.type == 'RGBA' and i.name == 'A'); O = next(i for i in x.outputs if i.type == 'RGBA'); B.default_value = (*lin(color), 1)
    nt.links.new(g.outputs['Position'], s.inputs[0]); nt.links.new(g.outputs['Position'], n.inputs['Vector']); nt.links.new(n.outputs[0], a.inputs[0]); nt.links.new(s.outputs['Z'], a.inputs[2]); nt.links.new(a.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], x.inputs[0]); nt.links.new(de, A); nt.links.new(O, ent)
polvo(azul, 0.45, 1.05, 0.42)
def clase(a, b, n):
    t = b - a; c = (a + b) / 2
    if n > 60000: return 'cuerpo'
    if n > 25000: return 'rueda' if a[0] > 0.6 and b[1] < -2 else None
    if n > 9000 and t[0] < 0.1: return 'tirador'
    if t[0] > 1.8 and b[1] < -3.4: return 'parachoques'
    if a[0] > 0.85 and b[1] < -2.1: return 'espejo'
    if t[0] > 1.7 and t[1] < 0.2 and b[2] < 0.6: return 'ejes'
    if b[1] < -3.4 and t[2] > 0.7: return 'rejilla'
    if b[1] < -3.2 or (a[2] > 2.3 and t[0] > 1.5) or (b[1] > 3.62 and t[0] < 0.8): return None # faros, baca y escalera: nuevos
    return 'panel'
G = grupos(o, clase); print({k: (len(q.data.polygons), [tuple(np.round(v, 2)) for v in caja(q)]) for k, q in G.items()})
def pinta(q):
    N = [s.material.name for s in q.material_slots]; I = [f.material_index for f in q.data.polygons]; q.data.materials.clear(); [q.data.materials.append(m) for m in (crema, azul, cristal, acero, goma)]
    for f, i in zip(q.data.polygons, I):
        n = N[i]; z = f.center.z; y = f.center.y
        f.material_index = 2 if n.startswith('Glass_B') else 4 if n.startswith('Rubber') else 3 if n.startswith(('Steel', 'Glass_r')) else (0 if z > ZB - 0.035 and y > -2.36 else 1)
    return q
cu = hacia_fuera(junta(G['cuerpo'], G['panel'])); bm = bmesh.new(); bm.from_mesh(cu.data); [bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=q, plane_no=d) for q, d in (((0, 0, ZB - 0.035), (0, 0, 1)), ((0, -2.36, 0), (0, 1, 0)))]; bm.to_mesh(cu.data); bm.free() # corte limpio entre los dos colores
[pinta(q) for q in (cu, G['parachoques'], G['espejo'], G['tirador'], G['rejilla'], G['rueda'])]
# --- láminas de la carrocería, medidas con rayos ---
ch = corta(copia(cu, 'k'), lambda x, y, z, m: y > -2.36, 'ch')
def sin_tapadas(o): # quita las chapas dobles: lo que no se ve desde fuera ensucia la sombra del horno
    bm = bmesh.new(); bm.from_mesh(o.data); bm.faces.ensure_lookup_table(); t = BVHTree.FromBMesh(bm); F = []
    for f in bm.faces:
        n = f.normal; c = f.calc_center_median(); e = max(range(3), key=lambda i: abs(n[i])); d = Vector((0, 0, 0)); d[e] = 1 if c[e] > (1.5 if e == 2 else 0) else -1
        if e == 2 and c.z < 2.2: continue
        def oculta(p): h = t.ray_cast(p + d * 0.6, -d); return h[0] is not None and h[2] != f.index and (h[0] - p).dot(d) > -0.0004
        if all(oculta(p) for p in [c] + [c.lerp(v.co, 0.9) for v in f.verts]): F.append(f)
    # de dos chapas iguales queda la que devuelve el rayo
    print('chapas tapadas', len(F), 'de', len(bm.faces)); bmesh.ops.delete(bm, geom=F, context='FACES'); bm.to_mesh(o.data); bm.free(); return o
sin_tapadas(ch); R = rayo(ch); BAJO, YR, RA, ZE = 0.535, 1.776, 0.60, 0.4995
def frente(x, z): p = R((x, -9, z), (0, 1, 0)); return p.y if p else -2.29
def medio(y, z, s): # x del costado a esa altura
    p = R((s * 5, y, z), (-s, 0, 0)); return p.x if p and p.x * s > (0.5 if y < -1.8 else 0.98) else None
def tapa(y, g): # punto del techo en el ángulo g (0 = costado derecho, 180 = izquierdo)
    a = math.radians(g); d = Vector((math.cos(a), 0, math.sin(a))); p = R(Vector((0, y, 1.95)) + d * 4, -d); return p
def lamina_casco(YS, ZS, AN, arco=True):
    def fila(y, delante=False):
        r = []; yt = -9
        for s in (1, -1):
            c = []; ant = None
            for z in ZS:
                z = min(z, 2.25 + 0.6 * (z - 2.29)) if delante and z > 2.2 else z
                yy = max(y, frente(s * 0.8, max(z, 1.0)) + 0.03) if delante else y; yt = max(yt, yy); x = medio(yy, z, s) or ant or s * 1.1; ant = x; c.append((x, yy, z))
            r.append(c)
        t = [];
        for g in AN: p = tapa(yt if delante else y, g); t.append(tuple(p) if p else (math.cos(math.radians(g)) * 1.0, y, 2.5))
        return r[0] + t + r[1][::-1]
    F = [fila(YS[0], True)] + [fila(y) for y in YS[1:]]; m = len(F[0]); v = [p for f in F for p in f]; c = []; k = len(ZS)
    ia = next((i for i in range(len(YS) - 1) if arco and abs(YS[i] - 1.10) < 1e-6), None)
    for i in range(len(F) - 1):
        for j in range(m - 1):
            if i == ia and j in (0, m - 2): continue
            c.append((i * m + j, (i + 1) * m + j, (i + 1) * m + j + 1, i * m + j + 1))
    for y0, sg in ((0, 1), (len(F) - 1, -1)): # testeros: tiras de lado a lado con el centro medido
        cen = []
        for j in range(k):
            z = v[y0 * m + j][2]; cc = []
            for x in (0.55, 0.0, -0.55):
                p = R((x, -9 * sg, z), (0, sg, 0)); lim = v[y0 * m + j][1]; cc.append(len(v)); v.append((x, (p.y if p and abs(p.y - lim) < 0.35 else lim), z))
            cen.append([y0 * m + j] + cc + [y0 * m + m - 1 - j])
        for j in range(k - 1):
            for a in range(4): q = (cen[j][a], cen[j][a + 1], cen[j + 1][a + 1], cen[j + 1][a]); c.append(q[::-1] if sg > 0 else q)
        cima = [y0 * m + j for j in range(k - 1, m - k + 1)] + cen[k - 1][1:-1][::-1]; P = [Vector(v[q]) for q in cima]; nn = sum(((P[q] - P[0]).cross(P[q + 1] - P[0]) for q in range(1, len(P) - 1)), Vector()); c.append(tuple(cima if nn.y * sg < 0 else cima[::-1]))
    ex = []
    if ia is not None:
        for s, j0, j1 in ((1, 0, 1), (-1, m - 1, m - 2)):
            A, B, D, E = ia * m + j0, ia * m + j1, (ia + 1) * m + j1, (ia + 1) * m + j0; ar = []; f0 = math.asin((BAJO - ZE) / RA)
            for t in np.linspace(math.pi - f0, f0, 11): y = YR + math.cos(t) * RA; w = (y - 1.10) / 1.35; ar.append(len(v)); v.append((v[A][0] * (1 - w) + v[E][0] * w, y, ZE + math.sin(t) * RA))
            q = [(A, B, ar[0])] + [(B, ar[a + 1], ar[a]) if a < 5 else (D, ar[a + 1], ar[a]) for a in range(10)] + [(B, D, ar[5]), (D, E, ar[10])]
            for f in q: p = [Vector(v[a]) for a in f]; c.append(f if (p[1] - p[0]).cross(p[2] - p[0]).x * s > 0 else f[::-1])
            ex.append(([v[a] for a in ar], s))
    return malla('casco', v, c), ex
YS = [-2.27, -1.95, -1.75, -1.45, -1.0, 0.0, 1.10, 2.45, 3.25, 3.44, 3.52, 3.56]; ZS = [BAJO, 1.15, ZB, 1.80, 2.29, 2.39]; AN = [27, 36, 47, 60, 75, 90, 105, 120, 133, 144, 153]
cas, arcos = lamina_casco(YS, ZS, AN); print('casco', [tuple(np.round(q, 2)) for q in caja(cas)], len(cas.data.polygons))
# lo que se adivina tras el cristal: respaldos y visillos, pegados por fuera del cristal y por dentro del marco
VEN = [(-1.63, -0.80), (-0.70, 0.90), (0.95, 2.56), (2.64, 3.28)]; dentro = []
def hoja(pts, s, m, d=0.004, R_=None):
    q = [((R_ or R)((s * 5, y, z), (-s, 0, 0)) or Vector((s * 1.1, y, z))) for y, z in pts]; q = [(p.x + s * d, p.y, p.z) for p in q]; return malla('hoja', q, [tuple(range(len(q)))[::-1 if s < 0 else 1]], m)
for s in (1, -1):
    for a, b in VEN:
        n = max(1, round((b - a) / 0.8)); w = (b - a) / n
        for i in range(n): c = a + w * (i + 0.55); dentro.append(hoja([(c - 0.20, ZB + 0.05), (c + 0.20, ZB + 0.05), (c + 0.20, 2.0), (c + 0.13, 2.06), (c - 0.13, 2.06), (c - 0.20, 2.0)], s, asiento))
        for y, h in ((a + 0.03, 1), (b - 0.03, -1)): dentro.append(hoja([(y, 1.84), (y + h * 0.10, 1.84), (y + h * 0.15, 2.27), (y, 2.27)], s, visillo, 0.006))
dentro = [q for q in dentro if (caja(q)[1] - caja(q)[0])[0] < 0.08]; [q.data.polygons[0].normal for q in dentro]
# chapa baja de los costados: lisa, con sus juntas (la del original es doble y mancha)
def baja(x, y, z): return abs(x) > 0.93 and z < ZB - 0.05 and -2.05 < y < 3.35
corta(ch, lambda x, y, z, m: baja(x, y, z) and m == 'azul', 'v'); RB = rayo(cas); liso = viste(corta(copia(cas, 'l'), lambda x, y, z, m: abs(x) > 0.93 and z < ZB and -2.2 < y < 3.45, 'liso'), azul); [setattr(q.co, 'x', q.co.x + math.copysign(0.0035, q.co.x)) for q in liso.data.vertices]; raya = mat('raya', '#16242e', 'brillo')
def tira(y0, y1, z0, z1, s, m, d): return hoja([(y0, z0), (y1, z0), (y1, z1), (y0, z1)], s, m, d, RB)
for s in (1, -1):
    for y in (-1.527, -0.731, 0.37, 1.49, 2.59, 3.31): z0 = 1.19 if y == 1.49 else BAJO; dentro += [tira(y - 0.016, y + 0.016, z0, ZB - 0.037, s, raya, 0.0055), tira(y - 0.011, y + 0.011, z0, ZB - 0.037, s, azul, 0.0075)]
    for ra, m, d in ((0.075, raya, 0.0055), (0.066, azul, 0.0075)):
        q = [(YR + math.cos(t) * r, ZE + math.sin(t) * r) for r in (RA - 0.02, RA + ra) for t in np.linspace(math.pi - 0.06, 0.06, 33)]; P = [RB((s * 5, y, z), (-s, 0, 0)) for y, z in q]; P = [Vector(((h.x if h and abs(h.x) > 1 else s * 1.15) + s * d, y, z)) for h, (y, z) in zip(P, q)]; dentro.append(malla('aro', P, [(i, i + 1, 34 + i, 33 + i) for i in range(32)], m))
dentro.append(liso)
def rotulo(y0, y1, z0, z1, s, m, d, n=4): # letrero que sigue el costado
    ys = np.linspace(y0, y1, n + 1) if s > 0 else np.linspace(y1, y0, n + 1); v = [(RC((s * 5, y, z), (-s, 0, 0)).x + s * d, y, z) for y in ys for z in (z0, z1)]; o = malla('rotulo', v, [(i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1) for i in range(n)], m); return o, n
def con_uv(o, n): # malla() ya no: uv a mano, 0-1 a lo largo
    u = o.data.uv_layers.new(name='UVMap').data if not o.data.uv_layers else o.data.uv_layers[0].data
    for f in o.data.polygons:
        for l, q in zip(f.loop_indices, f.vertices): u[l].uv = ((q // 2) / n, q % 2)
    return o
SE = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'; let = mat('letras', codigo='brillo', imagen=lamina('letras', texto('LA VALENCIANA', 1024, 112, '#2a4659', '#d9cfae', 0.80, SE)), ruido=0.12, escala=2.5)
L = Lote('autobus', 1024); RC = rayo(cas)
L.pon('casco', junta(ch, *dentro), cas, uv=1.0, saca=0.045)
for s, n in ((1, 'd'), (-1, 'i')): r, k = rotulo(-0.69, 1.90, 1.33, 1.61, s, let, 0.007); L.pon('rotulo_' + n, None, con_uv(r, k), uv=1.5, saca=0.003)
tab = mat('tablero', codigo='brillo', imagen=lamina('tablero', texto('LA VALENCIANA', 512, 72, '#cdc3a4', '#23364c', 0.66, SE, filo='#23364c')), ruido=0.10, escala=4)
L.pon('letrero', None, junta(cinta([(-0.62, -1.93, 2.60), (0.62, -1.93, 2.60), (0.62, -1.90, 2.775), (-0.62, -1.90, 2.775)], 0, tab), cajon((-0.63, -1.925, 2.55), (0.63, -1.88, 2.78), crema, sin='zy'), cajon((-0.63, -1.928, 2.55), (0.63, -1.92, 2.602), crema, sin='zY')), uv=1.4, saca=0.003)
# paso de ruedas, por dentro, y suelo
for pts, s in arcos:
    n = len(pts); v = pts + [(s * 0.55, y, z) for _, y, z in pts]; li = malla('hueco', v, [(i, i + 1, n + i + 1, n + i) if s > 0 else (i, n + i, n + i + 1, i + 1) for i in range(n - 1)] + [tuple(range(n, 2 * n))[::-1 if s > 0 else 1]], negro)
    f = li.data.polygons[(n - 1) // 2]; f.normal.z > 0 and li.data.flip_normals(); f = li.data.polygons[n - 1]; f.normal.x * s < 0 and f.flip(); L.pon('hueco' + ('d' if s > 0 else 'i'), None, li, uv=0.15, saca=0.01)
L.pon('suelo', None, junta(cajon((-1.08, -2.2, 0.50), (1.08, 3.5, 0.54), negro, sin='Z'), cajon((-0.40, -3.35, 0.42), (-0.30, 3.4, 0.56), negro, sin='Z'), cajon((0.30, -3.35, 0.42), (0.40, 3.4, 0.56), negro, sin='Z'), *[tubo([(-0.85, y, 0.4995), (0.85, y, 0.4995)], 0.06, 6, negro) for y in (-2.946, YR)]), uv=0.12, saca=0.01)
# morro y guardabarros
pr = corta(cu, lambda x, y, z, m: y < -2.30 and z < 1.72, 'proa'); L.pon('proa', pr, ligero(pr, 1240, curva=True), uv=1.15, saca=0.03)
x0, y0, z0 = caja(G['rejilla'])[0]; x1, y1, z1 = caja(G['rejilla'])[1]; L.pon('rejilla', junta(G['rejilla'], cajon((x0, y1 - 0.004, z0), (x1, y1 + 0.01, z1), mat('fondo_rejilla', '#101010', 'brillo'))), cajon((x0, y0, z0), (x1, y1 + 0.03, z1), sin='Y'), uv=1.2, saca=0.03)
L.pon('parachoques', G['parachoques'], ligero(G['parachoques'], 90), uv=0.8, saca=0.012)
L.pon('espejo', G['espejo'], ligero(G['espejo'], 90), uv=0.6, copias=[None, ESPEJO], saca=0.008); L.pon('tirador', G['tirador'], ligero(G['tirador'], 40), uv=0.6, saca=0.006)
fa = junta(torno([(-0.004, 0), (0.008, 0.055), (0.018, 0.088)], 16, lente, 'y'), torno([(0.018, 0.088), (0.008, 0.098), (0.026, 0.106), (0.05, 0.100)], 16, acero, 'y'), torno([(0.05, 0.100), (0.10, 0.080), (0.145, 0.036), (0.155, 0)], 16, azul, 'y'), tubo([(0, 0.07, -0.07), (0, 0.10, -0.20)], 0.02, 5, azul)); hacia_fuera(fa); mueve(fa, tr(0.706, -3.45, 1.25)); L.pon('faro', None, fa, uv=0.9, copias=[None, ESPEJO], saca=0.004)
# ruedas
r = mueve(G['rueda'], tr(-0.804, 2.946, -ZE)); w = rueda_de(r, [0.42, 0.292, 0.20, 0.10], 20, R=ZE); li = corta(r, lambda x, y, z, m: math.hypot(y, z) < 0.31 and m != 'goma', 'llanta'); [li.data.materials.__setitem__(i, crema) for i, m in enumerate(li.data.materials) if m == acero]
dis = corta(w, lambda x, y, z, m: x > 0 and math.hypot(y, z) < 0.285, 'disco'); xl = max(q.co.x for q in dis.data.vertices if math.hypot(q.co.y, q.co.z) > 0.285); li = junta(li, torno([(xl - 0.012, 0.27), (xl - 0.003, 0.288), (xl + 0.002, 0.31)][::-1], 72, crema)); r = junta(r, torno([(xl + 0.001, 0.36), (xl - 0.002, 0.28)][::-1] if False else [(xl - 0.004, 0.36), (xl - 0.002, 0.28)], 72, goma))
RU = [tr(0.804, -2.946, ZE), tr(-0.804, -2.946, ZE) @ rot(180) @ rot(50, 'X'), tr(1.062, YR, ZE) @ rot(20, 'X'), tr(-1.062, YR, ZE) @ rot(180) @ rot(80, 'X')]
L.pon('rueda', r, w, uv=0.8, copias=RU, saca=0.03, grados=30); L.pon('disco', li, dis, uv=0.95, copias=RU, saca=0.03, grados=30)
gem = torno([(-0.10, 0.30), (-0.115, 0.42), (-0.08, ZE), (0.08, ZE), (0.115, 0.42), (0.10, 0.30)], 13, goma); L.pon('gemela', None, gem, uv=0.3, copias=[tr(0.79, YR, ZE), tr(-0.79, YR, ZE)], saca=0.005)
# matrículas, pilotos y escalera
pl = placa('matricula', 'MA-28-05', 256, 56); L.pon('placa', None, junta(cinta([(-0.26, -3.712, 0.515), (0.26, -3.712, 0.515), (0.26, -3.712, 0.63), (-0.26, -3.712, 0.63)], 0, pl), cajon((-0.27, -3.708, 0.505), (0.27, -3.68, 0.64), negro)), uv=1.5, copias=[None, tr(0, -0.108, 0.17) @ rot(180)], saca=0.003)
pi = torno([(0.04, 0), (0.035, 0.045), (0.0, 0.055)][::-1], 10, rojo, 'y'); hacia_fuera(pi); mueve(pi, tr(0.98, 3.585, 0.80)); L.pon('piloto', None, junta(pi, cajon((0.91, 3.54, 0.73), (1.05, 3.587, 0.87), negro, sin='y')), uv=0.6, copias=[None, ESPEJO], saca=0.003)
la = tubo([(0.36, 3.56, 0.76), (0.36, 3.67, 0.80), (0.36, 3.67, 2.72), (0.36, 3.58, 2.80), (0.36, 3.45, 2.78)], 0.018, 5, tubos); L.pon('larguero', None, la, uv=0.4, copias=[None, tr(-0.72, 0, 0)], saca=0.004)
pe = tubo([(-0.36, 3.67, 0.98), (0.36, 3.67, 0.98)], 0.014, 5, tubos); L.pon('peldano', None, pe, uv=0.4, copias=[tr(0, 0, 0.27 * i) for i in range(7)], saca=0.004)
# baca: suelo de listones, barandilla y equipaje
Y0, Y1, XB, ZR = -1.25, 3.42, 0.90, 2.735
lis = [cajon((x - 0.032, Y0, ZR - 0.02), (x + 0.032, Y1, ZR), madera) for x in np.linspace(-XB + 0.05, XB - 0.05, 13)]; L.pon('listones', junta(*lis, cajon((-XB, Y0, ZR - 0.035), (XB, Y1, ZR - 0.021), negro)), cajon((-XB, Y0, ZR - 0.03), (XB, Y1, ZR), sin='z'), uv=0.45, saca=0.02)
vuelta = lambda z, g: tubo([(-XB, Y0, z), (XB, Y0, z), (XB, Y1, z), (-XB, Y1, z)], g, 5, tubos, cerrado=True); L.pon('baranda', None, vuelta(ZR + 0.02, 0.018), uv=0.35, copias=[None, tr(0, 0, 0.19)], saca=0.004)
L.pon('poste', None, tubo([(XB, Y0, 2.44), (XB, Y0, ZR + 0.21)], 0.015, 4, tubos), uv=0.4, copias=[tr(-2 * XB * i, (Y1 - Y0) * j / 5, 0) for i in (0, 1) for j in range(6)], saca=0.004)
def maleta(nombre, w, d, h, color, copias, correas=True):
    cu = mat('cuero_' + nombre, color, 'mate', ruido=0.3, escala=9, ruido2=0.15); os_ = mat('correa', '#2a1c12', 'mate', ruido=0.2, escala=10); a = [cajon((-w / 2, -d / 2, 0), (w / 2, d / 2, h), cu), cajon((-w / 2 - 0.004, -d / 2 - 0.004, h * 0.52), (w / 2 + 0.004, d / 2 + 0.004, h * 0.55), negro)]
    if correas: a += [cajon((x - 0.02, -d / 2 - 0.007, -0.002), (x + 0.02, d / 2 + 0.007, h + 0.006), os_) for x in (-w * 0.28, w * 0.28)]
    a += [cajon((sx * w / 2 - 0.035, sy * d / 2 - 0.035, z - 0.03), (sx * w / 2 + 0.035, sy * d / 2 + 0.035, z + 0.03), os_) for sx in (1, -1) for sy in (1, -1) for z in (0.02, h - 0.02)] if not correas else [cajon((-0.05, sy * d / 2 - 0.01, h * 0.45), (0.05, sy * d / 2 + 0.01, h * 0.62), acero) for sy in (1, -1)]
    a = junta(*a); a = corta(a, lambda x, y, z, m: abs(x) < w / 2 + 0.03 and abs(y) < d / 2 + 0.03, 'm'); L.pon(nombre, a, cajon((-w / 2, -d / 2, 0), (w / 2, d / 2, h), sin='z'), uv=0.75, copias=copias, saca=0.045)
p = lambda x, y, z=0, g=0, i=0: tr(x, y, ZR + z) @ rot(g) @ rot(i, 'X')
maleta('marron', 0.78, 0.44, 0.21, '#6b4426', [p(0.42, -0.85, 0, 4), p(0.44, -0.86, 0.21, -7), p(-0.45, 1.62, 0, 88), p(0.40, 3.0, 0, 3)])
maleta('carton', 0.66, 0.40, 0.18, '#9a8458', [p(-0.42, -0.90, 0, -3), p(-0.40, 0.18, 0, 92), p(0.05, 1.70, 0, 6), p(0.07, 1.72, 0.18, -10)], False)
maleta('verde', 0.90, 0.50, 0.36, '#3d4636', [p(0.36, 0.35, 0, 90), p(-0.38, 2.92, 0, 2)])
yute = mat('yute', '#8f7a55', 'mate', ruido=0.35, escala=5, ruido2=0.25); L.pon('saco', None, bola((0, 0, 0.15), (0.27, 0.42, 0.17), 9, 5, yute), uv=0.6, copias=[p(-0.55, -0.35, 0, 80), p(0.62, 1.35, 0, 10), p(0.60, 2.15, 0, -12), p(0.52, 1.75, 0.24, 25), p(-0.05, 0.62, 0, 95)], saca=0.02)
def fardo(): # hatillo de manta a rayas, atado
    v = bola((0, 0, 0.19), (0.40, 0.33, 0.22), 10, 6); a = bola((0, 0, 0.19), (0.402, 0.332, 0.222), 40, 24); M = [mat('manta1', '#7d2f25', 'mate', ruido=0.3, escala=7, ruido2=0.2), mat('manta2', '#b9a57a', 'mate', ruido=0.3, escala=7, ruido2=0.2), mat('manta3', '#2f3f4c', 'mate', ruido=0.3, escala=7, ruido2=0.2)]; a.data.materials.clear(); [a.data.materials.append(m) for m in M]
    for f in a.data.polygons: f.material_index = [0, 0, 1, 2, 1][int((f.center.x + 0.5) / 0.052) % 5]
    cuerda = mat('cuerda', '#a08d62', 'mate', ruido=0.3, escala=30); return junta(a, torno([(-0.008, 0.40), (0.008, 0.40)], 40, cuerda) if False else tubo([(0, math.cos(t) * 0.338, 0.19 + math.sin(t) * 0.227) for t in np.linspace(0, 2 * math.pi, 25)[:-1]], 0.009, 5, cuerda, cerrado=True)), v
a, b = fardo(); L.pon('fardo', a, b, uv=0.7, copias=[p(-0.42, 0.98, 0, 15), p(-0.40, 2.28, 0, -20), p(0.02, 2.42, 0.02, 70)], saca=0.03)
mim = mat('mimbre', '#a07b48', 'mate', ruido=0.5, escala=14, estira=(1, 1, 4), ruido2=0.3); L.pon('cesto', None, torno([(0.0, 0.17), (0.16, 0.23), (0.27, 0.25), (0.28, 0.23), (0.25, 0.0)], 12, mim, 'z'), uv=0.6, copias=[p(0.02, -0.30), p(0.10, 1.15)], saca=0.004)
def retoca(F, m): # astillas de cristal sueltas en la chapa crema, y de lejos sin flecos de color
    v = m['casco'] & (F[..., 3] > 0.85); q = Image.fromarray((v * 255).astype(np.uint8)); ab = np.asarray(q.filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MaxFilter(11))) > 127; mal = v & ~ab; ok = m['casco'] & (F[..., 0] > 0.6); F[mal, :3] = np.median(F[ok, :3], 0); F[mal, 3] = 0.7; print('astillas', int(mal.sum()))
    F[m['lejos2'] | m['lejos3'], 3] = 0; return F
# --- de lejos ---
lej, _ = lamina_casco([-2.27, -1.9, -0.8, 2.6, 3.45], [BAJO, ZB, 2.33], [35, 60, 90, 120, 145], arco=False)
def prisma(q, w): k = len(q); return hacia_fuera(malla('pr', [(s * w, y, z) for s in (-1, 1) for y, z in q], [tuple(range(k)), tuple(range(k, 2 * k))] + [(i, (i + 1) % k, k + (i + 1) % k, k + i) for i in range(k)]))
def cunya(y0, y1, w0, w1, z0, h0, h1): return hacia_fuera(malla('mo', [(-w0, y0, z0), (w0, y0, z0), (w0, y0, h0), (-w0, y0, h0), (-w1, y1, z0), (w1, y1, z0), (w1, y1, h1), (-w1, y1, h1)], [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (3, 2, 6, 7), (0, 3, 7, 4), (1, 2, 6, 5)]))
alt = []
for s in (-1, 1): q = prisma([(-3.62, 0.68), (-3.50, 1.0), (-3.2, 1.13), (-2.75, 1.12), (-2.3, 0.62), (-2.4, 0.60), (-2.8, 1.0), (-3.2, 1.03), (-3.5, 0.68)], 0.20); alt.append(mueve(q, tr(s * 0.82, 0, 0)))
W = lambda x, y, n=10: mueve(torno([(-0.13, 0), (-0.13, ZE), (0.13, ZE), (0.13, 0)], n), tr(x, y, ZE))
L.cocina([(lej, 0.06), (junta(cunya(-3.5, -2.25, 0.36, 0.86, 0.6, 1.47, 1.57), cajon((-0.95, -3.70, 0.48), (0.95, -3.55, 0.66)), *alt), 0.12), (junta(W(0.80, -2.946), W(-0.80, -2.946), W(1.06, YR), W(-1.06, YR)), 0.05), (cajon((-0.90, Y0, 2.46), (0.90, Y1, 3.02), sin='z'), 0.30), (cajon((-0.62, -1.93, 2.55), (0.62, -1.88, 2.775), sin='z'), 0.02)], uv_lejos=0.24, retoca=retoca, margen=0.0022)
creditos('autobus', 'camiones-y-autobuses/autobus-opel-blitz-1939.glb', 'Más estrecho, sin emblemas, bidones ni palas; librea azul y crema inventada, rótulo «LA VALENCIANA», matrícula «MA-28-05», baca con equipaje, escalera, faros y ruedas rehechos, menos triángulos y una sola foto de 1024 px')
