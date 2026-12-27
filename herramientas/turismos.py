# Turismos: media carrocería del modelo con licencia, espejada; ruedas, faros, parachoques y placas torneados aquí; y la foto pintada por posición (metros), no copiada del original.
# Se usa desde herramientas/modelos/{seat600,escarabajo,vw_t1}.py. Blender: frente en −Y, alto en Z, izquierda del conductor en +X. Se modela sólo x ≥ 0.
from horno import *
import bmesh
from mathutils.bvhtree import BVHTree
from scipy import ndimage

# ---------- geometría ----------
class Pieza:
    """verts, caras y lo que hace falta para repartirla: espejo (se repite en −x), copias [(dx,dy,dz)], dens (detalle de foto), nivel 0 cerca · 1 lejos, plano (n: se despliega aplastada según esa dirección)"""
    def __init__(s, nombre, v, f, espejo=True, copias=(), dens=1.0, nivel=0, plano=None, suave=40, nor=None): s.nombre, s.v, s.f, s.espejo, s.copias, s.dens, s.nivel, s.plano, s.suave, s.nor = nombre, np.array(v, float).reshape(-1, 3), [tuple(int(i) for i in q) for q in f], espejo, list(copias), dens, nivel, plano, suave, nor
    def mueve(s, d): s.v = s.v + np.array(d); return s
    def escala(s, e): s.v = s.v * np.array(e); return s

def junta(a, b): k = len(a.v); a.v = np.vstack([a.v, b.v]); a.f += [tuple(i + k for i in q) for q in b.f]; return a

def torno(nombre, perfil, n=24, eje='x', **k):
    """perfil [(radio, avance)] alrededor de un eje que mira hacia fuera (x, −y con eje='-y', +y con 'y')"""
    v = []; f = []; m = len(perfil)
    for r, t in perfil:
        for i in range(n): a = 2 * math.pi * i / n; c, s = r * math.cos(a), r * math.sin(a); v.append((t, c, s) if eje == 'x' else (c, -t, s) if eje == '-y' else (-c, t, s))
    for j in range(m - 1):
        for i in range(n):
            a, b, c, d = j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i
            if perfil[j + 1][0] < 1e-6: f.append((a, b, d))
            elif perfil[j][0] < 1e-6: f.append((a, c, d))
            else: f.append((a, b, c, d))
    return Pieza(nombre, v, f, **k)

def barrido(nombre, camino, seccion, arriba=(0, 0, 1), tapas=(True, True), **k):
    """arrastra una sección cerrada [(fuera, alto)] a lo largo de un camino; fuera = a la derecha del avance vista desde arriba"""
    C = np.array(camino, float); S = np.array(seccion, float); n = len(S); v = []; f = []; up = np.array(arriba, float)
    for i in range(len(C)):
        t = C[min(i + 1, len(C) - 1)] - C[max(i - 1, 0)]; t /= np.linalg.norm(t); d = np.cross(t, up); d /= np.linalg.norm(d); u = np.cross(d, t)
        e = 1.0
        if 0 < i < len(C) - 1: a = C[i] - C[i - 1]; a = a / np.linalg.norm(a); e = 1 / max(0.5, float(np.dot(a, t)))
        v += [C[i] + d * p[0] * e + u * p[1] for p in S]
    area = sum(S[i][0] * S[(i + 1) % n][1] - S[(i + 1) % n][0] * S[i][1] for i in range(n)); q = 1 if area > 0 else -1
    for i in range(len(C) - 1):
        for j in range(n): a, b = i * n + j, i * n + (j + 1) % n; c = (a, b, b + n, a + n); f.append(c[::-q])
    if tapas[0]: f.append(tuple(range(n))[::q][::-1] if q > 0 else tuple(range(n)))
    if tapas[1]: w = tuple(range((len(C) - 1) * n, len(C) * n)); f.append(w if q > 0 else w[::-1])
    p = Pieza(nombre, v, f, **k); return p

def redondo(r, n=6, ex=1.0, ez=1.0): return [(r * ex * math.cos(2 * math.pi * (i + .5) / n), r * ez * math.sin(2 * math.pi * (i + .5) / n)) for i in range(n)]
def tablero(nombre, a, b, c, d, **k): return Pieza(nombre, [a, b, c, d], [(0, 1, 2, 3)], **k)

def arquea(*p, n=6):  # curva de Bézier de 3 o 4 puntos
    p = [np.array(q, float) for q in p]; r = []
    for i in range(n + 1):
        t = i / n; q = p
        while len(q) > 1: q = [a * (1 - t) + b * t for a, b in zip(q, q[1:])]
        r.append(q[0])
    return r

def a_objeto(p, nombre=None):
    me = bpy.data.meshes.new(nombre or p.nombre); me.from_pydata(p.v.tolist(), [], p.f); me.update(); o = bpy.data.objects.new(nombre or p.nombre, me); bpy.context.collection.objects.link(o); return o

def orienta(p):
    """caras hacia fuera (piezas cerradas o casi)"""
    o = a_objeto(p); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); p.f = [tuple(v.index for v in f.verts) for f in bm.faces]; bm.free(); bpy.data.objects.remove(o); return p

def pieza_de(o, nombre, **k): return Pieza(nombre, [v.co[:] for v in o.data.vertices], [tuple(q.vertices) for q in o.data.polygons], **k)

# ---------- montaje ----------
def monta(piezas, alto=None, margen=0.004, aprieta=66):
    """une las piezas, las despliega juntas y devuelve (objeto base sin copias, datos por cara)"""
    v = []; plano = []; f = []; parte = []; k = 0
    for i, p in enumerate(piezas):
        q = p.v.copy()
        if p.plano is not None: n = np.array(p.plano, float); q = q - np.outer(q @ n, n) * 0.98
        v.append(p.v); plano.append(q * p.dens + np.array([i * 7.0, 0, 0])); f += [tuple(a + k for a in c) for c in p.f]; parte += [i] * len(p.f); k += len(p.v)
    v = np.vstack(v); plano = np.vstack(plano); me = bpy.data.meshes.new('todo'); me.from_pydata(plano.tolist(), [], f); me.update(); o = bpy.data.objects.new('todo', me); bpy.context.collection.objects.link(o)
    a = me.attributes.new('parte', 'INT', 'FACE'); a.data.foreach_set('value', parte); activa(o); m = o.modifiers.new('t', 'TRIANGULATE'); bpy.ops.object.modifier_apply(modifier='t'); desdobla(o, margen, aprieta); me = o.data; me.vertices.foreach_set('co', v.astype(np.float32).ravel()); me.update(); return o

def normales(o, piezas, alto=None):
    """normales por esquina: suaves por ángulo en cada pieza; en la carrocería, las del modelo fino"""
    me = o.data; me.calc_loop_triangles(); n = len(me.loops); T = len(me.polygons); vi = np.empty(n, np.int32); me.loops.foreach_get('vertex_index', vi); co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3).astype(float); pa = np.empty(T, np.int32); me.attributes['parte'].data.foreach_get('value', pa)
    t = vi.reshape(-1, 3); P = co[t]; fn = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); ar = np.linalg.norm(fn, axis=1, keepdims=True); fu = fn / np.maximum(ar, 1e-12); N = np.zeros((T, 3, 3)); ve = {}
    clave = np.round(co * 2000).astype(int); gr = [(p.nombre, p.nivel) for p in piezas]
    for i in range(T):
        for c in range(3): ve.setdefault((gr[pa[i]], *clave[t[i, c]]), []).append(i)
    for i in range(T):
        lim = math.cos(math.radians(piezas[pa[i]].suave))
        for c in range(3): q = ve[(gr[pa[i]], *clave[t[i, c]])]; q = [j for j in q if fu[j] @ fu[i] >= lim]; s = fn[q].sum(0); N[i, c] = s / max(np.linalg.norm(s), 1e-12)
    for k, p in enumerate(piezas):
        if p.nor is None: continue
        for i in np.where(pa == k)[0]:
            for c in range(3):
                q = p.nor(co[t[i, c]], fu[i], co[t[i]].mean(0))
                if q is not None: N[i, c] = q
    return t, co, N, pa

def lienzo(o, t, co, N, pa, lado=1024, margen=6):
    """por cada píxel de la foto: posición, normal, pieza"""
    me = o.data; uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 3, 2).astype(float); P = np.zeros((lado, lado, 3)); Q = np.zeros((lado, lado, 3)); K = np.full((lado, lado), -1, np.int32)
    for i in range(len(t)):
        a = uv[i] * lado; a[:, 1] = lado - a[:, 1]; lo = np.maximum(np.floor(a.min(0) - 1).astype(int), 0); hi = np.minimum(np.ceil(a.max(0) + 1).astype(int), lado)
        if (hi <= lo).any(): continue
        X, Y = np.meshgrid(np.arange(lo[0], hi[0]) + .5, np.arange(lo[1], hi[1]) + .5); d = (a[1, 0] - a[0, 0]) * (a[2, 1] - a[0, 1]) - (a[2, 0] - a[0, 0]) * (a[1, 1] - a[0, 1])
        if abs(d) < 1e-9: continue
        w1 = ((X - a[0, 0]) * (a[2, 1] - a[0, 1]) - (a[2, 0] - a[0, 0]) * (Y - a[0, 1])) / d; w2 = ((a[1, 0] - a[0, 0]) * (Y - a[0, 1]) - (X - a[0, 0]) * (a[1, 1] - a[0, 1])) / d; w0 = 1 - w1 - w2; m = (w0 >= -1e-6) & (w1 >= -1e-6) & (w2 >= -1e-6)
        if not m.any(): continue
        W = np.stack([w0, w1, w2], -1)[m]; ys, xs = np.where(m); ys = ys + lo[1]; xs = xs + lo[0]; P[ys, xs] = W @ co[t[i]]; Q[ys, xs] = W @ N[i]; K[ys, xs] = pa[i]
    d, ix = ndimage.distance_transform_edt(K < 0, return_indices=True); s = d <= margen; P = np.where(s[..., None], P[ix[0], ix[1]], 0); Q = np.where(s[..., None], Q[ix[0], ix[1]], 0); K = np.where(s, K[ix[0], ix[1]], -1); Q /= np.maximum(np.linalg.norm(Q, axis=-1, keepdims=True), 1e-9); return P, Q, K, uv

def sombra_propia(o, resto, lado=1024, muestras=32, lejos=0.5):
    """oclusión de la base con todo el coche montado alrededor"""
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = muestras; sc.render.threads_mode = 'FIXED'; sc.render.threads = 2; w = bpy.data.worlds.new('m'); sc.world = w; w.light_settings.distance = lejos
    m = bpy.data.materials.new('ao'); m.use_nodes = True; t = m.node_tree.nodes.new('ShaderNodeTexImage'); m.node_tree.nodes.active = t; o.data.materials.clear(); o.data.materials.append(m); im = bpy.data.images.new('ao', lado, lado, float_buffer=True, is_data=True); t.image = im
    b = sc.render.bake; b.use_selected_to_active = False; b.margin = 6; b.use_clear = True; activa(o); bpy.ops.object.bake(type='AO'); a = np.empty(lado * lado * 4, np.float32); im.pixels.foreach_get(a); return ndimage.gaussian_filter(a.reshape(lado, lado, 4)[::-1, :, 0], 0.7)

def completa(piezas, t, co, N, pa, uv, nivel, fin=None):
    """repite lo espejado y las copias; devuelve la malla de un nivel en ejes de la web"""
    A = []
    for k, p in enumerate(piezas):
        if p.nivel != nivel: continue
        m = pa == k; V = co[t[m]]; n = N[m]; u = uv[m]
        for d in [(0, 0, 0)] + p.copias:
            W = V + np.array(d); A.append((W, n, u))
            if p.espejo: e = np.array([-1, 1, 1]); A.append(((W * e)[:, ::-1], (n * e)[:, ::-1], u[:, ::-1]))
    V = np.concatenate([a[0] for a in A]).reshape(-1, 3); n = np.concatenate([a[1] for a in A]).reshape(-1, 3); u = np.concatenate([a[2] for a in A]).reshape(-1, 2)
    if fin: V = V * np.array(fin[0]) + np.array(fin[1]); n = n / np.array(fin[0]); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
    g = lambda v: np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1); q = np.round(np.hstack([g(V) * 1000, g(n) * 50, u * 4096])).astype(np.int64); _, i, inv = np.unique(q, axis=0, return_index=True, return_inverse=True); return g(V)[i], g(n)[i], u[i], inv.reshape(-1)

def escribe(id, niveles, foto, **meta):
    from PIL import Image
    d = f'{RAIZ}/gen/modelos/{id}'; os.makedirs(d, exist_ok=True); niv = [dict(p=np.round(p, 4).ravel().tolist(), n=np.round(n, 3).ravel().tolist(), uv=np.round(u, 5).ravel().tolist(), i=t.ravel().tolist()) for p, n, u, t in niveles]
    f = np.clip(foto * 255 + 0.5, 0, 255).astype(np.uint8); Image.fromarray(f[..., :3]).save(d + '/foto.webp', quality=93, method=4); Image.fromarray(f[..., 3]).save(d + '/codigo.webp', quality=95)
    a = np.array(niv[0]['p']).reshape(-1, 3); json.dump(dict(id=id, lado=f.shape[0], tri=[len(q['i']) // 3 for q in niv], caja=[a.min(0).round(3).tolist(), a.max(0).round(3).tolist()], niveles=niv, **meta), open(d + '/malla.json', 'w')); print(id, 'tri', [len(q['i']) // 3 for q in niv], 'vert', [len(q['p']) // 3 for q in niv], 'caja', a.min(0).round(2), a.max(0).round(2))

# ---------- carrocería ----------
def media(o):
    """corta por x=0 y se queda con x ≥ 0, con el borde exacto en 0"""
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(1, 0, 0), clear_inner=True); [setattr(v.co, 'x', 0.0) for v in bm.verts if v.co.x < 1e-3]; bm.to_mesh(o.data); bm.free()

def pega_eje(o, d=.03):
    """tras reducir, los bordes del corte vuelven a x=0 para que las dos mitades casen"""
    bm = bmesh.new(); bm.from_mesh(o.data); [setattr(v.co, 'x', 0.0) for v in bm.verts if v.is_boundary and v.co.x < d]; bm.to_mesh(o.data); bm.free()

def mayor(o, n=1):
    """se queda con los n trozos sueltos más grandes"""
    bm = bmesh.new(); bm.from_mesh(o.data); bm.faces.ensure_lookup_table(); visto = set(); islas = []
    for f in bm.faces:
        if f in visto: continue
        pila = [f]; visto.add(f); isla = []
        while pila:
            q = pila.pop(); isla.append(q)
            for e in q.edges:
                for w in e.link_faces:
                    if w not in visto: visto.add(w); pila.append(w)
        islas.append(isla)
    islas.sort(key=len, reverse=True); fuera = [f for i in islas[n:] for f in i]; bmesh.ops.delete(bm, geom=fuera, context='FACES'); bm.to_mesh(o.data); bm.free()

def fino(o):
    """buscador de normales suaves del modelo fino: nor(punto, normal de la cara)"""
    me = o.data; me.calc_loop_triangles(); co = [v.co.copy() for v in me.vertices]; tr = [tuple(t.vertices) for t in me.loop_triangles]; b = BVHTree.FromPolygons(co, tr); vn = np.array([v.normal[:] for v in me.vertices]); C = np.array([c[:] for c in co]); vn[C[:, 0] < 1e-3, 0] = 0
    def nor(p, f, c=None):
        l, _, i, d = b.find_nearest(Vector(p))
        if i is None or d > 0.05: return None
        a = C[list(tr[i])]; w = np.linalg.norm(a - np.array(l[:]), axis=1); w = 1 / (w + 1e-3); n = (vn[list(tr[i])] * w[:, None]).sum(0); n[0] *= p[0] > 2e-3; n /= max(np.linalg.norm(n), 1e-9)
        return n if n @ f > 0.55 else None
    return nor

def alisa_zona(o, dentro, veces, fuerza=.5):
    """suaviza (laplaciano) sólo los vértices que cumplen dentro(P); el resto sujeta el borde"""
    me = o.data; n = len(me.vertices); co = np.empty(n * 3); me.vertices.foreach_get('co', co); P = co.reshape(-1, 3); e = np.empty(len(me.edges) * 2, np.int32); me.edges.foreach_get('vertices', e); e = e.reshape(-1, 2); from scipy.sparse import coo_matrix, diags
    A = coo_matrix((np.ones(len(e) * 2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (n, n)).tocsr(); g = np.maximum(np.asarray(A.sum(1)).ravel(), 1); A = diags(1 / g) @ A; m = dentro(P); eje = np.abs(P[:, 0]) < 1e-3
    for _ in range(veces): Q = A @ P; P[m] += fuerza * (Q[m] - P[m]); P[eje, 0] = 0
    me.vertices.foreach_set('co', P.ravel()); me.update()

def tapa_agujeros(o, lados=400, zona=None):
    bm = bmesh.new(); bm.from_mesh(o.data); e = [q for q in bm.edges if q.is_boundary and (zona is None or all(zona(*v.co) for v in q.verts))]; r = bmesh.ops.holes_fill(bm, edges=e, sides=lados); bmesh.ops.triangulate(bm, faces=r['faces']); bm.to_mesh(o.data); bm.free()

def aletas(o, ruedas, fondo):
    """abre el hueco de cada rueda [(y, z, radio)] con el borde redondo, y devuelve la pieza oscura de dentro (tras reducir se llama a paso_rueda)"""
    bm = bmesh.new(); bm.from_mesh(o.data)
    for y, z, r in ruedas:
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.calc_center_median().x > fondo and math.hypot(f.calc_center_median().y - y, f.calc_center_median().z - z) < r], context='FACES')
        for v in bm.verts:
            if v.is_boundary and v.co.x > fondo:
                d = math.hypot(v.co.y - y, v.co.z - z)
                if d < r * 1.12: v.co.y = y + (v.co.y - y) * r / d; v.co.z = z + (v.co.z - z) * r / d
    bm.to_mesh(o.data); bm.free()

def paso_rueda(o, ruedas, fondo, n=14):
    v = []; f = []; bm = bmesh.new(); bm.from_mesh(o.data)
    for e in bm.edges:
        if not e.is_boundary: continue
        a, b = [q.co for q in e.verts]; m = (a + b) / 2
        for y, z, r in ruedas:
            if abs(math.hypot(m.y - y, m.z - z) - r) < .02 and m.x > fondo:
                k = len(v); v += [tuple(a), tuple(b), (fondo, b.y, b.z), (fondo, a.y, a.z)]; w = np.cross(np.array(b - a), (-1, 0, 0)); f.append((k, k + 1, k + 2, k + 3) if w @ np.array((0, y - m.y, z - m.z)) > 0 else (k + 3, k + 2, k + 1, k)); break
    for y, z, r in ruedas: k = len(v); v += [(fondo, y + r * 1.05 * math.cos(2 * math.pi * i / n), max(z + r * 1.05 * math.sin(2 * math.pi * i / n), z - .12)) for i in range(n)]; f.append(tuple(range(k, k + n)))
    bm.free(); return Pieza('hueco', v, f, dens=.25)

def visibles(o, quita=.004):
    """borra lo que no se ve desde fuera (asientos, pasos de rueda, dobleces): lanza rayos con el coche entero montado"""
    me = o.data; me.calc_loop_triangles(); co = np.array([v.co[:] for v in me.vertices]); tr = np.array([t.vertices[:] for t in me.loop_triangles]); b = BVHTree.FromPolygons(np.vstack([co, co * [-1, 1, 1]]).tolist(), np.vstack([tr, tr[:, ::-1] + len(co)]).tolist())
    D = [Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))) for e in (0, .35, .9) for a in np.linspace(-math.pi, math.pi, 13)[:-1]] + [Vector((0, 0, 1))]; bm = bmesh.new(); bm.from_mesh(me); fuera = []
    for f in bm.faces:
        n = f.normal; c = f.calc_center_median() + n * quita
        if not any(b.ray_cast(c, d)[0] is None for d in sorted((d for d in D if d @ n > .08), key=lambda d: -(d @ n))): fuera.append(f)
    bmesh.ops.delete(bm, geom=fuera, context='FACES'); bm.to_mesh(me); bm.free(); print('ocultas', len(fuera))

def cristalera(o, dentro, mira, vueltas=4, derrame=-1):  # dentro(P): distancia con signo al marco
    """quita la malla rota de un cristal y tiende una limpia por el mismo borde"""
    bm = bmesh.new(); bm.from_mesh(o.data); bm.faces.ensure_lookup_table(); C = np.array([f.calc_center_median()[:] for f in bm.faces]); d = dentro(C); w = Vector(mira).normalized(); g = Vector(C[d < .01].mean(0)) if (d < .01).any() else Vector((0, 0, 0)); g.x = 0 if mira[0] == 0 else g.x
    bmesh.ops.delete(bm, geom=[f for f, q in zip(bm.faces[:], d) if q < -.006 or q < derrame and f.normal @ w < .5 and f.normal @ (g - f.calc_center_median()).normalized() > .3], context='FACES'); bm.verts.index_update(); d = dentro(np.array([v.co[:] for v in bm.verts])); e = {q for q in bm.edges if q.is_boundary and q.verts[0].co.x + q.verts[1].co.x > 2e-3 and all(d[v.index] < .06 for v in q.verts)}; mejor = []
    while e:  # el bucle más largo es el marco
        pila = [e.pop()]; isla = list(pila)
        while pila:
            q = pila.pop()
            for v in q.verts:
                for w in v.link_edges:
                    if w in e: e.discard(w); pila.append(w); isla.append(w)
        if len(isla) > len(mejor): mejor = isla
    # sin ramales: fuera las puntas sueltas
    while True:
        g = {}; [g.setdefault(v, []).append(q) for q in mejor for v in q.verts]; f = {q for v, l in g.items() if len(l) == 1 and v.co.x > 1e-3 for q in l}
        if not f: break
        mejor = [q for q in mejor if q not in f]
    print('marco', len(isla) if False else len(mejor), 'nudos', [tuple(round(a, 2) for a in v.co) for v, l in g.items() if len(l) > 2])
    eje = [v for v in {v for q in mejor for v in q.verts} if v.co.x < 1e-3]
    if len(eje) >= 2: eje.sort(key=lambda v: v.co.z); mejor.append(bm.edges.get((eje[0], eje[-1])) or bm.edges.new((eje[0], eje[-1])))
    r = bmesh.ops.triangle_fill(bm, use_beauty=True, use_dissolve=False, edges=mejor, normal=mira); F = [g for g in r['geom'] if isinstance(g, bmesh.types.BMFace)]
    for _ in range(vueltas):
        E = [q for q in {q for f in F for q in f.edges} if q.calc_length() > .03 and not all(f not in F for f in q.link_faces) and all(f in F for f in q.link_faces)]
        if not E: break
        k = set(bm.faces) - set(F); bmesh.ops.subdivide_edges(bm, edges=E, cuts=1); F = [f for f in bm.faces if f not in k]; bmesh.ops.triangulate(bm, faces=F); F = [f for f in bm.faces if f not in k]
    for f in F:
        if f.normal @ Vector(mira) < 0: f.normal_flip()
    bm.to_mesh(o.data); bm.free(); print('cristal', len(F))

def cartas(o, nombre, **k):
    """parte la carrocería en costado, techo, morro y trasera, y cada una se despliega plana: pocas costuras y el dibujo sin deformar"""
    me = o.data; D = np.array([(1, 0, 0), (0, 0, 1.0), (0, -1, 0), (0, 1, 0)]); bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table(); W = np.array([np.array(f.normal[:]) @ D.T for f in bm.faces]); W[:, 0] *= 1.12; Q = W.copy()
    for _ in range(6): c = np.eye(4)[Q.argmax(1)]; Q = W * 1.6 + np.array([sum((c[g.index] * e.calc_length() for e in f.edges for g in e.link_faces if g is not f), np.zeros(4)) / max(f.calc_perimeter(), 1e-9) for f in bm.faces])
    c = Q.argmax(1); bm.free(); r = []
    for i in range(4):
        F = [tuple(p.vertices) for p in me.polygons if c[p.index] == i]
        if F: u = sorted({v for f in F for v in f}); m = {v: j for j, v in enumerate(u)}; r.append(Pieza(nombre, [me.vertices[v].co[:] for v in u], [tuple(m[v] for v in f) for f in F], plano=D[i], **k))
    return r

def disco(nombre, perfil, corte, n, eje, **k):
    """torno partido en banda (hasta el índice corte) y cara (desde él), que se despliega plana"""
    d = dict(x=(1, 0, 0), y=(0, 1, 0)).get(eje, (0, -1, 0)); return [torno(nombre, perfil[:corte + 1], n, eje, **k), torno(nombre, perfil[corte:], n, eje, plano=d, **k)]

def tocho(o, ys, zb, fr=(.93, .62, .3, 0)):
    """carrocería lejana: secciones transversales tomadas de la fina, con morro y cola cerrados"""
    b = BVHTree.FromPolygons([v.co.copy() for v in o.data.vertices], [tuple(p.vertices) for p in o.data.polygons]); F = []
    for y in ys:
        h = b.ray_cast(Vector((.02, y, 3)), Vector((0, 0, -1)))[0]; zt = h.z; r = [(0, y, zt)]; x0 = 0
        for q in fr: z = zb + q * (zt - zb); h = b.ray_cast(Vector((3, y, z)), Vector((-1, 0, 0)))[0]; x0 = h.x if h and h.x > x0 * .82 else x0; r.append((x0, y, z))
        F.append(r)
    n = len(fr) + 1; v = [p for r in F for p in r]; f = [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(len(ys) - 1) for j in range(n - 1)]
    for i in (0, len(ys) - 1): k = len(v); v += [(0, ys[i], p[2]) for p in F[i][1:]]; f += [(i * n, i * n + 1, k)] + [(i * n + j, i * n + j + 1, k + j, k + j - 1) for j in range(1, n - 1)]
    m = bpy.data.meshes.new('tocho'); V = np.array(v); c0 = np.array([0, 0, zb + .3]); g = []
    def signo(q): P = V[list(q)]; w = np.cross(P[1] - P[0], P[2] - P[0]) + (np.cross(P[2] - P[0], P[3] - P[0]) if len(q) > 3 else 0); c = P.mean(0); return w @ (c - c0 - np.array([0, c[1] * .7, 0]))
    k = (len(ys) - 1) * (n - 1); tapa = len(f[k:]) // 2
    for G in (f[:k], f[k:k + tapa], f[k + tapa:]): g += [q if sum(map(signo, G)) > 0 else q[::-1] for q in G]  # toda la tira gira igual
    m.from_pydata(v, [], g); m.update(); q = bpy.data.objects.new('tocho', m); bpy.context.collection.objects.link(q); return q

def separa(o, nombre, dentro):
    """saca a otro objeto las caras cuyo centro cumple dentro(P)"""
    c = np.array([p.center[:] for p in o.data.polygons]); d = dentro(c); q = copia(o, nombre)
    for ob, fuera in ((o, d), (q, ~d)):
        bm = bmesh.new(); bm.from_mesh(ob.data); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[f for f, z in zip(bm.faces[:], fuera) if z], context='FACES'); bm.to_mesh(ob.data); bm.free()
    return q

def suelda(o, d=.0005):
    activa(o); m = o.modifiers.new('w', 'WELD'); m.merge_threshold = d; bpy.ops.object.modifier_apply(modifier='w')

def principal(id, carroceria, hechuras, pinta, **k):
    """GUARDADO=fichero.blend evita repetir la preparación mientras se afina la pintura"""
    B = os.environ.get('GUARDADO')
    if B and os.path.exists(B): bpy.ops.wm.open_mainfile(filepath=B)
    else: carroceria(); B and bpy.ops.wm.save_as_mainfile(filepath=B)
    P, cab = hechuras(); cocina(id, P, pinta, cab=cab, **k)

def cristal_liso(o, zonas, nor):
    """normales de luna curvada y limpia en las zonas [dentro(P)]; en lo demás, nor"""
    c = np.array([p.center[:] for p in o.data.polygons]); n = np.array([p.normal[:] for p in o.data.polygons]); a = np.array([p.area for p in o.data.polygons]); L = []
    for d in zonas:
        m = d(c) < -.01; w = a[m][:, None]; C = (c[m] * w).sum(0) / w.sum(); Q = np.hstack([np.ones((m.sum(), 1)), c[m] - C]); r = np.sqrt(w); B = np.linalg.solve((Q * r).T @ (Q * r) + np.diag([1e-6, .02, .02, .02]) * w.sum(), (Q * r).T @ (n[m] * r)); L.append((d, C, B))
    def q(p, f, g=None):
        for d, C, B in L:
            if d(np.array([g]))[0] < -.002: v = np.r_[1, np.array(p) - C] @ B; return v / np.linalg.norm(v)
        return nor(p, f, g)
    return q

# ---------- pintura ----------
def rampa(x, a, b): return np.clip((x - a) / (b - a), 0, 1)
def suave(x, a, b): t = rampa(x, a, b); return t * t * (3 - 2 * t)
def poli(X, Y, pts):
    """distancia con signo a un polígono (negativa dentro), en metros"""
    p = np.array(pts, float); d = np.full(X.shape, 9e9); dentro = np.zeros(X.shape, bool)
    for a, b in zip(p, np.roll(p, -1, 0)):
        e = b - a; wx, wy = X - a[0], Y - a[1]; h = np.clip((wx * e[0] + wy * e[1]) / max(e @ e, 1e-12), 0, 1); d = np.minimum(d, (wx - e[0] * h) ** 2 + (wy - e[1] * h) ** 2); c = (a[1] > Y) != (b[1] > Y); dentro ^= c & (X < (b[0] - a[0]) * (Y - a[1]) / (b[1] - a[1] + 1e-15) + a[0])
    return np.where(dentro, -1, 1) * np.sqrt(d)
def linea(X, Y, pts):
    p = np.array(pts, float); d = np.full(X.shape, 9e9)
    for a, b in zip(p, p[1:]): e = b - a; wx, wy = X - a[0], Y - a[1]; h = np.clip((wx * e[0] + wy * e[1]) / max(e @ e, 1e-12), 0, 1); d = np.minimum(d, (wx - e[0] * h) ** 2 + (wy - e[1] * h) ** 2)
    return np.sqrt(d)
def linea3(P, pts):
    """distancia en el espacio a una línea tendida sobre la chapa: no se tuerce donde la chapa se tumba"""
    p = np.array(pts, float); d = np.full(len(P), 9e9)
    for a, b in zip(p, p[1:]): e = b - a; w = P - a; h = np.clip((w @ e) / max(e @ e, 1e-12), 0, 1); d = np.minimum(d, ((w - h[:, None] * e) ** 2).sum(1))
    return np.sqrt(d)
def tiende(o, pts, eje):
    """apoya puntos sobre la chapa: eje 'x' (y, z desde el costado), 'z' (x, y desde arriba), '-y' / 'y' (x, z desde delante o detrás)"""
    b = BVHTree.FromPolygons([v.co.copy() for v in o.data.vertices], [tuple(p.vertices) for p in o.data.polygons]); r = []
    for u, v in pts:
        a, d = dict(x=((3, u, v), (-1, 0, 0)), z=((u, v, 3), (0, 0, -1)))[eje] if eje in 'xz' else ((u, -4, v), (0, 1, 0)) if eje == '-y' else ((u, 4, v), (0, -1, 0)); h = b.ray_cast(Vector(a), Vector(d))[0]
        if h: r.append(h[:])
    r = np.array(r); q = r.copy(); q[1:-1] = (r[:-2] + 2 * r[1:-1] + r[2:]) / 4; return q
def curva(pts, n=6, cerrada=True):
    """Catmull-Rom por los puntos calcados"""
    p = np.array(pts, float); N = len(p); r = []; g = (lambda i: p[i % N]) if cerrada else (lambda i: p[min(max(i, 0), N - 1)])
    for i in range(N if cerrada else N - 1):
        a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2)
        for k in range(n): t = k / n; r.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    if not cerrada: r.append(p[-1])
    return np.array(r)

def cromo(N, mancha=None):
    """cromo pintado: cielo arriba, raya oscura del horizonte, arena abajo"""
    z = N[:, 2]; c = np.zeros((len(z), 3)); ks = [-1, -.45, -.12, -.02, .10, .35, .75, 1]; cs = [(.30, .27, .23), (.58, .52, .44), (.50, .46, .41), (.20, .20, .21), (.42, .45, .49), (.78, .82, .86), (.93, .95, .97), (.86, .90, .95)]
    for j in range(3): c[:, j] = np.interp(z, ks, [q[j] for q in cs])
    return c if mancha is None else c * mancha[:, None]

class Pintor:
    def __init__(s, P, N, K, piezas, ao, semilla=3):
        s.m = K >= 0; s.P = P[s.m]; s.N = N[s.m]; s.K = K[s.m]; s.piezas = piezas; n = len(s.P); s.C = np.full((n, 3), .5); s.D = np.zeros(n); s.ao = ao[s.m]; s.x, s.y, s.z = s.P.T; s.nx, s.ny, s.nz = s.N.T; s.forma = K.shape; s.az = np.random.RandomState(semilla); s.px = 0.0022
        r = [ndimage.gaussian_filter(s.az.rand(48, 48, 48), q, mode='wrap') for q in (1, 2.5)]; r = [(q - q.mean()) / q.std() for q in r]; w = lambda e, q: ndimage.map_coordinates(q, (s.P * e).T % 48, order=1, mode='grid-wrap'); s.ruido = w(14, r[1]) * .6 + w(38, r[0]) * .4; s.grano = w(140, r[0])
    def es(s, *n): return np.isin(s.K, [i for i, p in enumerate(s.piezas) if p.nombre in n])
    def pinta(s, w, c, codigo=None):
        w = np.clip(np.asarray(w, float), 0, 1); c = np.array(c, float); s.C = s.C * (1 - w[:, None]) + (c if c.ndim == 2 else c[None]) * w[:, None]
        if codigo is not None: s.D = np.where(w > .5, CODIGO.get(codigo, codigo), s.D)
    def borde(s, d, r=0.0): return np.clip(.5 - (d - r) / (2 * s.px), 0, 1)  # 1 donde d<r, con filo suave
    def texto(s, w, u, v, t, tinta, letra=None, ancho=1.0, alto=.7):
        """escribe t en un rectángulo de coordenadas u,v en 0-1 (v hacia arriba)"""
        from PIL import Image, ImageDraw, ImageFont
        L = letra or '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; F = ImageFont.truetype(L, 200); b = F.getbbox(t); im = Image.new('L', (b[2] - b[0], b[3] - b[1]), 0); ImageDraw.Draw(im).text((-b[0], -b[1]), t, font=F, fill=255); a = np.array(im, float) / 255; a = ndimage.gaussian_filter(a, 3)
        U = ((u - .5) / ancho + .5) * a.shape[1]; V = (.5 - (v - .5) / alto) * a.shape[0]; q = ndimage.map_coordinates(a, [V, U], order=1, mode='constant'); s.pinta(w * q, tinta)
    def cierra(s, ao=.6, relleno=(.35, .35, .35)):
        k = (1 - ao + ao * np.clip(s.ao, 0, 1)); c = np.clip(s.C, 0, 1) * k[:, None]; F = np.zeros(s.forma + (4,)); F[..., :3] = relleno; F[s.m] = np.hstack([c, s.D[:, None]]); return F

def vidriera(s, k):
    """cristal con el interior pintado detrás: k = l lado · d delante · t detrás. Fondo oscuro, luz que entra por la ventana opuesta, asientos y volante"""
    x, y, z = s.x, s.y, s.z; a, b = s.vano; h = np.clip((z - a) / (b - a), 0, 1); c = np.zeros((len(x), 3)) + np.array([.052, .054, .055]); q = lambda w, col: c.__setitem__(slice(None), c * (1 - np.clip(w, 0, 1)[:, None]) + np.array(col) * np.clip(w, 0, 1)[:, None]); f = lambda d, r=.008: suave(d, r, -r)
    q(suave(h, .42, .62) * suave(h, 1.0, .85) * .75, (.20, .225, .235))
    if k == 'l':
        for v in s.opuestas: q(f(poli(y, z, v), .012) * suave(h, .30, .45), (.27, .30, .31))
        for y0, y1, alto in s.asientos: d = poli(y, z, curva([(y0, a - .2), (y1, a - .2), (y1 + .05, a + alto * .7), (y1 + .035, a + alto), (y0 + .06, a + alto), (y0 + .02, a + alto * .7)], 4)); q(f(d), (.105, .080, .060)); q(np.exp(-((d + .006) / .006) ** 2) * .5, (.20, .16, .12))
        yv = s.volante; d = np.abs(linea(y, z, [(yv + .035, a - .02), (yv - .025, a + .10)])); q(f(d - .010, .004), (.03, .03, .03))
    elif k == 'd':
        w = s.ancho; q(f(np.maximum(np.abs(x) - w * .72, np.abs(h - .70) - .20), .03), (.27, .30, .31)); q(f(np.maximum(np.abs(x - w * .48) - w * .30, h - .52), .02), (.105, .080, .060)); q(suave(h, .16, .10), (.030, .030, .032)); q(np.exp(-((h - .13) / .03) ** 2) * .3, (.2, .19, .17))
    else:
        w = s.ancho; q(f(np.maximum(np.abs(x) - w * .75, np.abs(h - .68) - .22), .03), (.26, .29, .30)); q(suave(h, .40, .32), (.100, .076, .058)); q(f(np.maximum(np.abs(x - w * .5) - w * .28, np.abs(h - .45) - .14), .02), (.085, .066, .052))
    return c * (.93 + .07 * np.clip(s.ruido, -1, 1))[:, None]

def placa(s, m, u, v, lineas, alto):
    s.pinta(m, (.035, .035, .037), 'brillo'); d = np.minimum(np.minimum(u, 1 - u) * .30, np.minimum(v, 1 - v) * .10); s.pinta(m & (d < .0045), (.72, .72, .70))
    for t, c in lineas: s.texto(m * 1.0, u, v - c + .5, t, (.86, .86, .83), '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf', ancho=.86 if len(t) > 3 else .45, alto=alto)
    s.pinta(m * suave(s.ruido, .3, 1.8) * .35, (.35, .30, .24))

def raya(s, m, d, a=.0035, f=.8, hondo=.25):
    """junta entre chapas: hilo oscuro con un poco de sombra alrededor"""
    s.pinta(m * np.clip(.5 - (d - a) / (2 * s.px), 0, 1) * f, (.10, .09, .08)); s.pinta(m * np.exp(-(d / .012) ** 2) * hondo, (.25, .22, .20))

def comunes(s, R, llanta, tapa, eje, marca='', color=(.8, .78, .72)):
    """huecos, cromados, faros, intermitentes, tiradores y ruedas"""
    x, y, z, nx, ny, nz = s.x, s.y, s.z, s.nx, s.ny, s.nz; s.pinta(s.es('hueco'), (.045, .040, .036), 'mate'); man = 1 - .10 * np.clip(s.ruido, 0, 2) / 2
    m = s.es('cromo', 'tirador', 'espejo'); s.pinta(m, cromo(s.N, man), 'vidrio'); s.pinta(m * suave(s.ruido, .9, 2.2) * .35 * (z < .7), (.42, .33, .24))
    for k in [i for i, p in enumerate(s.piezas) if p.nombre in ('faro', 'ambar', 'niebla')]:
        m = s.K == k; p = s.piezas[k]; c = (p.v.min(0) + p.v.max(0)) / 2; r = np.hypot(x - c[0], z - c[2]) / ((p.v[:, 0].max() - p.v[:, 0].min()) / 2); u = (x - c[0]); v = (z - c[2])
        if p.nombre == 'faro':
            s.pinta(m, cromo(s.N), 'vidrio'); w = m * suave(r, .845, .815); L = np.max(np.abs(u)) if False else 1; g = .66 + .16 * np.cos(u * 2 * math.pi / .017) * (r < .74) + .10 * (v > 0); s.pinta(w, np.stack([g * 1.0, g * .985, g * .90], 1), 'vidrio'); s.pinta(m * suave(r, .30, .14), (.93, .90, .78)); s.pinta(m * np.exp(-((r - .80) / .04) ** 2) * .65, (.16, .16, .16)); s.pinta(m * np.exp(-((r - .5) / .2) ** 2) * (v < 0) * .28, (.28, .29, .31))
        else: s.pinta(m, (.80, .36, .05) if p.nombre == 'ambar' else (.75, .75, .72), 'vidrio'); s.pinta(m * (.5 + .5 * np.cos(r * 16)) * .22, (.35, .12, .01)); s.pinta(m * suave(r, .86, .93), cromo(s.N)); s.pinta(m & (ny > -.3), cromo(s.N))
    m = s.es('rueda'); r = np.hypot(y - eje[0], z - eje[1]); g = np.arctan2(z - eje[1], y - eje[0]); po = np.clip(.45 + .3 * s.ruido, 0, 1); fuera = nx > .3
    s.pinta(m, (.060, .058, .056), 'mate'); s.pinta(m & (r > R * .97), (.085, .080, .074)); s.pinta((m & (r > R * .93)) * (.35 + .4 * po), (.26, .225, .18)); t = m & (r > R * .985); s.pinta(t * (np.abs(np.sin(x * 2 * math.pi / .034)) < .28) * .8, (.03, .03, .03)); s.pinta((m & fuera) * (.10 + .22 * po), (.24, .205, .165))
    for q in (.70, .80, .90): s.pinta((m & fuera) * np.exp(-((r - R * q) / .0022) ** 2) * .55, (.015, .015, .015)); s.pinta((m & fuera) * np.exp(-((r - R * q - .005) / .0025) ** 2) * .30, (.20, .19, .17))
    w = m & fuera; s.pinta(w * s.borde(r, llanta + .006), color, 'brillo'); s.pinta(w * np.exp(-((r - llanta - .006) / .0035) ** 2) * .85, (.03, .03, .03)); s.pinta(w * np.exp(-((r - llanta * .90) / .010) ** 2) * .35, (.20, .18, .15)); s.pinta(w * (r < llanta) * suave(s.ruido, .2, 1.8) * .4, (.45, .37, .28))
    ra = llanta * .5 + tapa * .5 + .004; d = np.hypot(((g * 8 / math.pi) % 2 - 1) * ra * math.pi / 8 * .75, (r - ra) * 1.5) if llanta - tapa > .035 else np.full(len(r), 9.); s.pinta(w * s.borde(d, .013), (.03, .03, .03), 'mate')
    s.pinta(w * np.exp(-(np.maximum(r - tapa, 0) / .008) ** 2) * (r < llanta) * .6, (.10, .09, .08)); t = w * s.borde(r, tapa); Q = np.stack([nx * 0, np.cos(g), np.sin(g)], 1); e = np.clip(r / tapa, 0, 1); n = np.stack([nx, ny, np.sin(g) * np.where(e > .62, e, e * .55)], 1); s.pinta(t, cromo(n, man), 'vidrio'); s.pinta(w * np.exp(-((r - tapa * .62) / .004) ** 2) * .45, (.18, .18, .19)); s.pinta(w * np.exp(-((r - tapa * .95) / .003) ** 2) * .5, (.16, .16, .16))
    u, v = (y - eje[0]) / tapa, (z - eje[1]) / tapa
    if marca == 'VW': s.pinta(w * s.borde(emblema(u, v, .36) * tapa, .0) * .75, (.12, .13, .15))
    elif marca: s.pinta(w * s.borde(np.abs(np.hypot(u, v) - .30) * tapa, .0022) * .7, (.15, .15, .16)); s.texto(w * 1.0, u / .44 + .5, v / .44 + .5, marca, (.15, .15, .17), ancho=.6, alto=.8)

def emblema(u, v, R, g=.055):
    """distancia (unidades de R≈radio) a las letras V y W dentro de un aro"""
    d = np.abs(np.hypot(u, v) - R) - g * .8 * R / .36
    for l in ([(-.42, .86), (0, .12), (.42, .86)], [(-.80, .50), (-.42, -.78), (0, .02), (.42, -.78), (.80, .50)]): d = np.minimum(d, np.maximum(linea(u, v, np.array(l) * R) - g * .75 * R / .36, np.hypot(u, v) - R))
    return d

def cocina(id, piezas, pinta, lado=1024, margen=0.004, ao=.6, fin=None, cab=None, **meta):
    piezas = [q for p in piezas for q in (p if isinstance(p, list) else [p])]
    for p in piezas: p.v = np.round(p.v, 5)
    o = monta(piezas, margen=margen); t, co, N, pa = normales(o, piezas); P, Q, K, uv = lienzo(o, t, co, N, pa, lado); print('ocupado', round((K >= 0).mean(), 3), {p.nombre: int((pa == i).sum()) for i, p in enumerate(piezas)})
    # el coche entero alrededor, para la sombra
    lejos = [i for i, p in enumerate(piezas) if p.nivel]; g = completa(piezas, t, co, N, pa, uv, 0); q = g[0]; W = np.stack([q[:, 0], -q[:, 2], q[:, 1]], 1); r = a_objeto(Pieza('resto', W, g[3].reshape(-1, 3))); r.data.materials.append(bpy.data.materials.new('r'))
    a = sombra_propia_sin(o, r, lado, lejos); le = np.isin(K, lejos); a = np.where(le, .62 + .38 * rampa(P[..., 2], .3, .9), a); T = Pintor(P, Q, K, piezas, a); T.lejos = le[K >= 0]; [setattr(T, k, v) for k, v in (cab or {}).items()]; pinta(T); F = T.cierra(ao)
    n = [completa(piezas, t, co, N, pa, uv, k, fin) for k in (0, 1)]; escribe(id, [(a, b, c, d.reshape(-1, 3)) for a, b, c, d in n], F, **meta); return F

def sombra_propia_sin(o, resto, lado, lejos=()):
    """hornea la base hundida 0: el resto (que la incluye) la taparía, así que la base se separa 4 mm por su normal"""
    c = o.copy(); c.data = o.data.copy(); bpy.context.collection.objects.link(c); me = c.data; n = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('normal', n); v = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', v); v = v + n * .004; pa = np.empty(len(me.polygons), np.int32); me.attributes['parte'].data.foreach_get('value', pa); vi = np.array([p.vertices[:] for p in me.polygons]); u = np.unique(vi[np.isin(pa, lejos)]); v = v.reshape(-1, 3); v[u] += [0, 0, 50]; me.vertices.foreach_set('co', v.ravel().astype(np.float32)); me.update()
    for q in bpy.data.objects: q.hide_render = q not in (c, resto)
    c.visible_diffuse = False; c.visible_shadow = False; a = sombra_propia(c, resto, lado); bpy.data.objects.remove(c); bpy.data.objects.remove(resto); return a
