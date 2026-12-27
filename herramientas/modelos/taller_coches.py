# Taller de coches: despieza el modelo original por islas y materiales, aligera cada parte por separado (con las normales del original), pone ruedas torneadas
# y compone la foto: en unas partes se proyecta el original (junturas, bisagras, molduras) y en otras se pinta el papel ("rol") de la parte. Lo usan land_rover, jeep, taxi, berlina_americana y berlina_30.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from horno import *
import bmesh, csv
from mathutils.bvhtree import BVHTree
from scipy import ndimage
C = os.path.expanduser('~/alh/im/coches/coches/'); S = 2048
hexa = lambda h: tuple(((int(h[i:i + 2], 16) / 255 + 0.055) / 1.055) ** 2.4 if int(h[i:i + 2], 16) > 10 else int(h[i:i + 2], 16) / 255 / 12.92 for i in (1, 3, 5))
# papel: (color sRGB, brillo)
ROL = dict(chapa=('#ece9e2', .5), blanco=('#e9e4d6', .7), negro=('#0d0d0f', .7), crema=('#d9cfb4', 0.), blancomate=('#e4dfd0', 0.), olivamate=('#4c4d2f', 0.), cromo=('#a9adb0', 1.), acero=('#8d9092', .7), goma=('#1b1a19', 0.), banda=('#d8d3c4', 0.), bajos=('#0c0b0a', 0.), mate=('#1c1c1c', 0.), hierro=('#2a2a2a', 0.),
           vidrio=('#0b0e10', 1.), faro=('#d9dcd6', 1.), cristalfaro=('#c9cec9', 1.), rojo=('#7d0f0c', .7), ambar=('#b5611a', .7), placa=('#0e0e0e', 0.), rotulo=('#f0ead8', 0.), oliva=('#4c4d2f', .7), lona=('#7b7552', 0.), madera=('#6b4a2c', 0.), cuero=('#4a2f20', 0.), tex=('#ff00ff', 0.))
NOM = list(ROL); K = {n: i for i, n in enumerate(NOM)}; COL = np.array([hexa(ROL[n][0]) for n in NOM], np.float32); COD = np.array([ROL[n][1] for n in NOM], np.float32)
I4 = np.eye(4); ESP = np.diag([-1., 1, 1, 1]); mueve = lambda x, y, z, g=0: np.array(Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(g), 4, 'Z'))

def malla(nombre, v, f):
    me = bpy.data.meshes.new(nombre); me.from_pydata([tuple(p) for p in v], [], [tuple(q) for q in f]); me.update(); o = bpy.data.objects.new(nombre, me); bpy.context.collection.objects.link(o); return o
def normales(o, n=None, grados=35):
    """guarda en el atributo nn la normal de cada esquina (la dada, o la propia suavizada por debajo de `grados`)"""
    me = o.data
    if n is None: alisa(o, grados); me = o.data; n = np.empty(len(me.loops) * 3, np.float32); me.corner_normals.foreach_get('vector', n)
    if 'nn' in me.attributes: me.attributes.remove(me.attributes['nn'])
    me.attributes.new('nn', 'FLOAT_VECTOR', 'CORNER').data.foreach_set('vector', np.asarray(n, np.float32).ravel()); return o
def roles(o, r):
    me = o.data; r = np.full(len(me.polygons), K[r], np.int32) if isinstance(r, str) else np.asarray(r, np.int32)
    if 'rol' in me.attributes: me.attributes.remove(me.attributes['rol'])
    me.attributes.new('rol', 'INT', 'FACE').data.foreach_set('value', r); return o
def cubo(a, b, sin=''):
    x, y, z = a; X, Y, Z = b; v = [(x, y, z), (X, y, z), (X, Y, z), (x, Y, z), (x, y, Z), (X, y, Z), (X, Y, Z), (x, Y, Z)]
    f = dict(b=(0, 3, 2, 1), a=(4, 5, 6, 7), f=(0, 1, 5, 4), t=(2, 3, 7, 6), i=(3, 0, 4, 7), d=(1, 2, 6, 5)); return v, [q for k, q in f.items() if k not in sin]   # f: frente (-Y)
def cubos(nombre, l):
    V = []; F = []
    for c in l: v, f = cubo(*c); F += [tuple(i + len(V) for i in q) for q in f]; V += v
    return malla(nombre, V, F)
def tubo(nombre, ps, r, n=6, tapa=True, cerrado=False):
    """barra redonda por una línea de puntos"""
    P = [Vector(p) for p in ps]; V = []; F = []; m = len(P)
    for i, p in enumerate(P):
        a = P[(i - 1) % m] if (i or cerrado) else p; b = P[(i + 1) % m] if (i < m - 1 or cerrado) else p; d = (b - a).normalized(); u = d.cross(Vector((0, 0, 1)) if abs(d.z) < .9 else Vector((0, 1, 0))).normalized(); w = u.cross(d)
        for k in range(n): t = 2 * math.pi * k / n; V.append(p + (u * math.cos(t) + w * math.sin(t)) * r)
    for i in range(m if cerrado else m - 1):
        for k in range(n): j = (k + 1) % n; q = (i + 1) % m; F.append((i * n + k, i * n + j, q * n + j, q * n + k)[::-1])
    if tapa and not cerrado: F += [tuple(range(n)), tuple(range((m - 1) * n, m * n))[::-1]]
    o = malla(nombre, V, F); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
def torno(nombre, perfil, n=22, eje='x'):
    """perfil: [(x, r, rol del tramo que empieza aquí)]; gira alrededor del eje x (o y: x pasa a ser -y, hacia el frente)"""
    V = []; F = []; R = []; ini = []
    for x, r, _ in perfil:
        ini.append((len(V), r > 1e-5))
        for k in range(n if r > 1e-5 else 1): t = 2 * math.pi * (k + .5) / n; V.append((x, r * math.cos(t), r * math.sin(t)))
    for i in range(len(perfil) - 1):
        (a, pa), (b, pb) = ini[i], ini[i + 1]
        for k in range(n):
            j = (k + 1) % n; q = [a + k, a + j] if pa else [a]; q += [b + j, b + k] if pb else [b]; F.append(tuple(q)); R.append(K[perfil[i][2]])
    if eje == 'y': V = [(y, -x, z) for x, y, z in V]
    o = malla(nombre, V, F); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
    a, c = np.array([o.data.polygons[len(F) - 1].normal]), 1
    if (o.data.polygons[len(F) - 1].normal.x if eje == 'x' else -o.data.polygons[len(F) - 1].normal.y) < 0: o.data.flip_normals()   # la cara final mira hacia fuera
    return roles(o, R)

def reparte(b, pz, pesos, margen):
    """iguala el tamaño de las islas de la foto, las pesa por pieza y las coloca"""
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    me = b.data; n = len(me.loops); uv = np.empty(n * 2, np.float32); me.uv_layers['horno'].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2).astype(np.float64); vi = np.empty(n, np.int32); me.loops.foreach_get('vertex_index', vi); F = np.arange(n).reshape(-1, 3)
    _, k = np.unique(np.column_stack([vi, np.round(uv * 1e5)]).astype(np.int64), axis=0, return_inverse=True); k = k.reshape(-1); m = k.max() + 1; q = k[F]; _, lab = connected_components(coo_matrix((np.ones(len(F) * 2), (np.r_[q[:, 0], q[:, 0]], np.r_[q[:, 1], q[:, 2]])), shape=(m, m)), directed=False); il = lab[q[:, 0]]; ni = lab.max() + 1
    co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); T = co.reshape(-1, 3)[vi][F]; A3 = np.linalg.norm(np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]), axis=1) / 2; u = uv[F]; d1 = u[:, 1] - u[:, 0]; d2 = u[:, 2] - u[:, 0]; A2 = abs(d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]) / 2
    a3 = np.bincount(il, A3, ni); a2 = np.bincount(il, A2, ni); pe = np.zeros(ni); pe[il] = np.array(pesos)[pz]; e = pe * np.sqrt(a3 / np.maximum(a2, 1e-12)); e = np.where(a2 < 1e-12, 1, e); ll = np.repeat(il, 3); uv *= e[ll][:, None]; lo = np.full((ni, 2), 1e9); hi = -lo; np.minimum.at(lo, ll, uv); np.maximum.at(hi, ll, uv); wh = hi - lo
    # estantes provisionales, sin solapes, y luego el empaquetador de Blender
    x = y = alto = 0; W = math.sqrt((wh[:, 0] * wh[:, 1]).sum()) * 1.3; o = np.zeros((ni, 2))
    for i in np.argsort(-wh[:, 1]):
        if x + wh[i, 0] > W and x: x = 0; y += alto * 1.02; alto = 0
        o[i] = x, y; x += wh[i, 0] * 1.02; alto = max(alto, wh[i, 1])
    uv = (uv - lo[ll] + o[ll]); uv /= uv.max(); me.uv_layers['horno'].data.foreach_set('uv', uv.astype(np.float32).ravel()); me.update()
    activa(b); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, scale=True, margin=margen, margin_method='FRACTION', shape_method='CONCAVE'); bpy.ops.object.mode_set(mode='OBJECT')

class Coche:
    def __init__(s, id, glb, largo, giro=0):
        limpia(); s.id = id; s.glb = glb; o = s.o = carga(C + 'coches/' + glb); s.caja = encaja(o, largo=largo, giro=giro); me = o.data; n = len(me.polygons); s.uni = []; s.pint = []; s.nl = 0
        s.co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', s.co); s.co = s.co.reshape(-1, 3); s.fm = np.empty(n, np.int32); me.polygons.foreach_get('material_index', s.fm); s.fc = np.empty(n * 3, np.float32); me.polygons.foreach_get('center', s.fc); s.fc = s.fc.reshape(-1, 3); s.fn = np.empty(n * 3, np.float32); me.polygons.foreach_get('normal', s.fn); s.fn = s.fn.reshape(-1, 3)
        # islas, soldando por posición
        import scipy.sparse as sp; from scipy.sparse.csgraph import connected_components
        _, w = np.unique(np.round(s.co * 2000).astype(np.int64), axis=0, return_inverse=True); w = w.reshape(-1); e = np.empty(len(me.edges) * 2, np.int32); me.edges.foreach_get('vertices', e); e = w[e.reshape(-1, 2)]; m = w.max() + 1
        _, lab = connected_components(sp.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(m, m)), directed=False); ls = np.empty(n, np.int32); me.polygons.foreach_get('loop_start', ls); vi = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', vi); s.fi = lab[w[vi[ls]]]; s.lab = lab[w]
        k = s.lab.max() + 1; s.ia = np.full((k, 3), 1e9, np.float32); s.ib = -s.ia; np.minimum.at(s.ia, s.lab, s.co); np.maximum.at(s.ib, s.lab, s.co); s.fa = s.ia[s.fi]; s.fb = s.ib[s.fi]; s.nt = np.bincount(s.fi, minlength=k)[s.fi]; s.ft = (s.fb - s.fa).max(1)   # caja, caras y tamaño de la isla de cada cara
        s.mat = [q.material.name if q.material else '' for q in o.material_slots]; s.rol = np.full(n, K['tex'], np.int32); s.fuera = np.zeros(n, bool); s.vuelta = np.zeros(n, bool)
    def m(s, *n): return np.isin(s.fm, [s.mat.index(q) for q in n])
    def en(s, x=None, y=None, z=None):
        """islas cuya caja cabe entera en los tramos dados (x en valor absoluto)"""
        r = np.ones(len(s.fm), bool); ax = np.where((s.fa[:, 0] <= 0) & (s.fb[:, 0] >= 0), 0, np.minimum(abs(s.fa[:, 0]), abs(s.fb[:, 0]))); bx = np.maximum(abs(s.fa[:, 0]), abs(s.fb[:, 0]))
        if x: r &= (ax >= x[0]) & (bx <= x[1])
        for i, q in ((1, y), (2, z)):
            if q: r &= (s.fa[:, i] >= q[0]) & (s.fb[:, i] <= q[1])
        return r
    def quita(s, sel): s.fuera |= sel
    def papel(s, sel, r): s.rol[sel] = K[r]
    def trozo(s, sel, nombre='trozo'):
        q = copia(s.o, nombre); bm = bmesh.new(); bm.from_mesh(q.data); bm.faces.ensure_lookup_table(); L = [bm.faces[i] for i in np.flatnonzero(s.vuelta & sel & ~s.fuera)]; bmesh.ops.delete(bm, geom=[bm.faces[i] for i in np.flatnonzero(~(sel & ~s.fuera))], context='FACES'); bmesh.ops.reverse_faces(bm, faces=L) if L else None; bm.to_mesh(q.data); bm.free(); return q
    def parte(s, nombre, sel, n, rol=None, espejo=False, peso=1., metodo='colapsa', suelda=.0006, fondo='chapa', grados=4, recto=.6, juntas=0, desde=None):
        """aligera la selección hasta n triángulos (los de la mitad si hay espejo). rol None: se proyecta el original encima."""
        q = s.trozo(sel, nombre)
        if desde:   # cristales: todas las caras mirando hacia fuera del punto dado
            bm = bmesh.new(); bm.from_mesh(q.data); bmesh.ops.reverse_faces(bm, faces=[f for f in bm.faces if f.normal.dot(f.calc_center_median() - Vector(desde)) < 0]); bm.to_mesh(q.data); bm.free(); q.data.normals_split_custom_set([(0, 0, 0)] * len(q.data.loops)) if q.data.has_custom_normals else None
        me = q.data; me.calc_loop_triangles(); cn = np.empty(len(me.loops) * 3, np.float32); me.corner_normals.foreach_get('vector', cn); cn = cn.reshape(-1, 3); lt = np.array([t.loops[:] for t in me.loop_triangles]); vt = np.array([t.vertices[:] for t in me.loop_triangles]); V = np.array([v.co[:] for v in me.vertices]); T = V[vt]; arb = BVHTree.FromPolygons([tuple(p) for p in V], [tuple(map(int, t)) for t in vt])
        bm = bmesh.new(); bm.from_mesh(me)
        if juntas:   # quita el fondo de las junturas (lo que apenas ve el aire a 5 cm) para que las chapas suelden al ras
            rn = np.random.default_rng(1); D = rn.normal(size=(40, 3)); D /= np.linalg.norm(D, axis=1, keepdims=True); fuera = []
            for f in bm.faces:
                w = Vector(f.normal); o = f.calc_center_median() + w * .0008; ab = 0; to = 0
                for d in D:
                    d = Vector(d); k = d.dot(w)
                    if k < 0: d = -d; k = -k
                    to += k; ab += 0 if arb.ray_cast(o, d, .05)[0] is not None else k
                if ab < to * juntas: fuera.append(f)
            bmesh.ops.delete(bm, geom=fuera, context='FACES'); print('  junturas', len(fuera))
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=suelda)
        if juntas: bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if len(e.link_faces) == 1], sides=8); bmesh.ops.dissolve_degenerate(bm, dist=.0005, edges=bm.edges); bmesh.ops.delete(bm, geom=[e for e in bm.edges if not e.link_faces], context='EDGES'); print('  aristas raras', sum(len(e.link_faces) > 2 for e in bm.edges), 'bordes', sum(len(e.link_faces) == 1 for e in bm.edges))
        if espejo: bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(1, 0, 0), clear_inner=True)
        if metodo == 'plano': bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(grados), use_dissolve_boundaries=False, verts=bm.verts, edges=bm.edges)
        bmesh.ops.triangulate(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
        cose = espejo and min((abs(v.co.x) for v in me.vertices), default=1) < 1e-4   # si toca el eje se aligera entero y simétrico, para que la costura no se abra
        if cose: activa(q); m = q.modifiers.new('e', 'MIRROR'); m.use_mirror_merge = True; m.merge_threshold = .0003; bpy.ops.object.modifier_apply(modifier='e'); me = q.data
        meta = n * 2 if cose else n
        for _ in range(4):
            k = len(me.polygons)
            if k <= meta * 1.03: break
            activa(q); m = q.modifiers.new('d', 'DECIMATE'); m.use_symmetry = bool(cose); m.symmetry_axis = 'X'; m.ratio = meta / k; m.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d'); me = q.data
        if cose:
            bm = bmesh.new(); bm.from_mesh(me)
            for v in bm.verts:
                if abs(v.co.x) < .0015: v.co.x = 0
            bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(1, 0, 0), clear_inner=True); bmesh.ops.triangulate(bm, faces=bm.faces); bmesh.ops.dissolve_degenerate(bm, dist=.0002, edges=bm.edges); bmesh.ops.triangulate(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
        N = np.zeros((len(me.loops), 3), np.float32)   # normales del original, mirando un poco hacia dentro de cada cara
        for p in me.polygons:
            c = p.center
            for l in p.loop_indices:
                v = me.vertices[me.loops[l].vertex_index].co; d = c - v; h = v + d * min(.25, .012 / max(d.length, 1e-6)); r = arb.find_nearest(h); nn = p.normal
                if r[2] is not None:
                    A, B, D = T[r[2]]; e0 = B - A; e1 = D - A; e2 = np.array(r[0]) - A; a, b, c2, d1, d2 = e0 @ e0, e0 @ e1, e1 @ e1, e2 @ e0, e2 @ e1; dt = a * c2 - b * b
                    if dt > 1e-14:
                        y = (c2 * d1 - b * d2) / dt; z = (a * d2 - b * d1) / dt; w = np.clip([1 - y - z, y, z], 0, 1); g = (cn[lt[r[2]]] * w[:, None]).sum(0); g = Vector(g).normalized()
                        if g.dot(nn) > recto: nn = g
                N[l] = nn
        vi = np.array([l.vertex_index for l in me.loops]); orden = np.argsort(vi, kind='stable'); cortes = np.flatnonzero(np.diff(vi[orden])) + 1; N2 = N.copy()   # iguala esquinas casi iguales de un mismo punto
        for g in np.split(orden, cortes):
            D = N[g] @ N[g].T > .8; v = D.astype(np.float32) @ N[g]; N2[g] = v / np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-6)
        if rol is not None: s.fuera |= sel   # lo que ya es pieza propia no se proyecta en lo de debajo
        normales(q, N2); return s.mete(q, None if rol is None else rol, [I4, ESP] if espejo else [I4], peso, fondo)
    def mete(s, o, rol, sitios=(I4,), peso=1., fondo='chapa', grados=35):
        """añade una pieza propia; sitios: matrices donde se repite con la misma foto"""
        if 'nn' not in o.data.attributes: normales(o, None, grados)
        if rol is None: roles(o, np.full(len(o.data.polygons), -1 - K[fondo]))
        elif rol != 'suyo': roles(o, rol)
        o.data.materials.clear(); me = o.data
        for l in list(me.uv_layers): me.uv_layers.remove(l)
        activa(o); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
        s.uni.append(dict(o=o, sitios=[np.array(m, float) for m in sitios], peso=peso, n=len(me.polygons))); print('  ', o.name, len(me.polygons), 'x', len(sitios)); return o
    def pinta(s, f): s.pint.append(f)
    def visto(s, sel, umbral=.06, largo=3.):
        """de las caras dadas, las que se ven desde fuera del coche"""
        t = s.trozo(np.ones(len(s.fm), bool), 'rayos'); m = t.data; m.calc_loop_triangles(); A = BVHTree.FromPolygons([v.co[:] for v in m.vertices], [q.vertices[:] for q in m.loop_triangles]); r = np.zeros(len(s.fm), bool); D = np.random.default_rng(2).normal(size=(40, 3)); D /= np.linalg.norm(D, axis=1, keepdims=True)
        for i in np.flatnonzero(sel & ~s.fuera):
            ks = []
            for sg in (1, -1):   # si se ve mejor por el revés, la cara venía vuelta: se endereza
                w = Vector(s.fn[i]) * (-sg if s.vuelta[i] else sg); o = Vector(s.fc[i]) + w * .001; k = 0
                for d in D:
                    d = Vector(d); d = -d if d.dot(w) < 0 else d; k += A.ray_cast(o, d, largo)[0] is None
                ks.append(k)
            r[i] = max(ks) > 40 * umbral
            if ks[1] > ks[0] * 1.5 + 2: s.vuelta[i] ^= True
        bpy.data.objects.remove(t); return r
    def islas_vistas(s, sel, **k):
        """islas enteras con alguna cara a la vista"""
        v = s.visto(sel, **k); return sel & np.isin(s.fi, np.unique(s.fi[v]))
    def vista(s, o):   # esquinas de una malla
        me = o.data; me.calc_loop_triangles(); n = len(me.loops); g = lambda c, k, w: (lambda a: (c.foreach_get(k, a), a.reshape(-1, w))[1])(np.empty(n * w, np.float32)); vi = np.empty(n, np.int32); me.loops.foreach_get('vertex_index', vi); co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co)
        t = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('loops', t); r = np.empty(len(me.polygons), np.int32); me.attributes['rol'].data.foreach_get('value', r); pi = np.empty(len(me.loop_triangles), np.int32); me.loop_triangles.foreach_get('polygon_index', pi)
        return dict(p=co.reshape(-1, 3)[vi], n=g(me.attributes['nn'].data, 'vector', 3), uv=g(me.uv_layers['horno'].data, 'uv', 2), t=t.reshape(-1, 3), r=r[pi])
    def acaba(s, lejos=300, franja=.13, sombra=.6, asientos=(), margen=.0035, dist=.22):
        # 1. una sola malla con las piezas únicas y su reparto en la foto
        for i, u in enumerate(s.uni): u['o'].data.attributes.new('pza', 'INT', 'FACE').data.foreach_set('value', np.full(len(u['o'].data.polygons), i, np.int32)); u['otros'] = [copia(u['o'], 'otro') for _ in u['sitios'][1:]]; [q.data.transform(Matrix(m)) for q, m in zip(u['otros'], u['sitios'][1:])]
        for u in s.uni: u['o'].data.transform(Matrix(u['sitios'][0])); u['rel'] = [m @ np.linalg.inv(u['sitios'][0]) for m in u['sitios']]; nn = np.empty(len(u['o'].data.loops) * 3, np.float32); a = u['o'].data.attributes['nn'].data; a.foreach_get('vector', nn); a.foreach_set('vector', (nn.reshape(-1, 3) @ u['sitios'][0][:3, :3].T).astype(np.float32).ravel())
        otros = [q for u in s.uni for q in u['otros']]; b = s.b = une([u['o'] for u in s.uni]); b.name = 'bajo'; desdobla(b, .002, 60); me = b.data; pz = np.empty(len(me.polygons), np.int32); me.attributes['pza'].data.foreach_get('value', pz)
        reparte(b, pz, [u['peso'] for u in s.uni], margen); me = b.data
        uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers['horno'].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2); lo, hi = uv.min(0), uv.max(0); uv = (uv - lo) / (hi - lo) * [.994, .994 - franja] + [.003, franja + .003]; me.uv_layers['horno'].data.foreach_set('uv', uv.astype(np.float32).ravel())
        # 2. qué hay en cada punto de la foto
        E = s.vista(b); pos = np.zeros((S, S, 3), np.float32); nor = np.zeros((S, S, 3), np.float32); rol = np.full((S, S), -999, np.int32); cub = np.zeros((S, S), bool)
        for q in (0.75, 0.):   # primero con un borde de holgura
            for t, r in zip(E['t'], E['r']):
                u = E['uv'][t] * S - .5; x0, y0 = np.maximum(np.floor(u.min(0) - q).astype(int), 0); x1, y1 = np.minimum(np.ceil(u.max(0) + q).astype(int), S - 1); d = (u[1, 0] - u[0, 0]) * (u[2, 1] - u[0, 1]) - (u[2, 0] - u[0, 0]) * (u[1, 1] - u[0, 1])
                if abs(d) < 1e-9: continue
                X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); w1 = ((X - u[0, 0]) * (u[2, 1] - u[0, 1]) - (u[2, 0] - u[0, 0]) * (Y - u[0, 1])) / d; w2 = ((u[1, 0] - u[0, 0]) * (Y - u[0, 1]) - (X - u[0, 0]) * (u[1, 1] - u[0, 1])) / d; w0 = 1 - w1 - w2
                h = [abs(d) / (np.hypot(*(u[(i + 2) % 3] - u[(i + 1) % 3])) + 1e-9) for i in range(3)]; ok = (w0 * h[0] >= -q - 1e-3) & (w1 * h[1] >= -q - 1e-3) & (w2 * h[2] >= -q - 1e-3); yy, xx = Y[ok], X[ok]; W = np.stack([w0[ok], w1[ok], w2[ok]], 1); pos[yy, xx] = W @ E['p'][t]; nor[yy, xx] = W @ E['n'][t]; rol[yy, xx] = r; cub[yy, xx] = True
        nor /= np.linalg.norm(nor, axis=2, keepdims=True) + 1e-9; proy = (rol < 0) & cub; print('  foto ocupada', round(cub.mean(), 3))
        # 3. proyección del original y sombras cortas
        sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.render.threads_mode = 'FIXED'; sc.render.threads = 2; sc.view_settings.view_transform = 'Standard'; w = bpy.data.worlds.new('w'); sc.world = w; w.light_settings.distance = dist; B = sc.render.bake; B.margin = 0; B.use_clear = True
        mb = bpy.data.materials.new('horno'); mb.use_nodes = True; mb.use_backface_culling = False; ti = mb.node_tree.nodes.new('ShaderNodeTexImage'); mb.node_tree.nodes.active = ti; me.materials.clear(); me.materials.append(mb)
        def cuece(tipo, lado, mu, sel=None, saca_=.02):
            im = bpy.data.images.new('x', lado, lado, float_buffer=True, is_data=True, alpha=True); im.colorspace_settings.name = 'Non-Color'; ti.image = im; sc.cycles.samples = mu; B.use_selected_to_active = sel is not None; B.cage_extrusion = saca_; B.max_ray_distance = saca_ * 2.5; bpy.ops.object.select_all(action='DESELECT'); b.select_set(True)
            if sel: sel.select_set(True)
            bpy.context.view_layer.objects.active = b; bpy.ops.object.bake(type=tipo); a = np.empty(lado * lado * 4, np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im); return a.reshape(lado, lado, 4)
        def esconde(l, v): 
            for q in l: q.hide_render = v
        alto = s.trozo(np.ones(len(s.fm), bool), 'alto'); s.o.hide_render = True; vivo = ~s.fuera; R = np.zeros((S, S), np.int32); ts = None; ao = np.ones((S // 2, S // 2), np.float32); g = s.rol[vivo]
        if proy.any():
            esconde(otros, True)
            if (g == K['tex']).any(): h = _emite(alto, None); ts = cuece('EMIT', S, 1, alto)[..., :3].copy(); _deshace(h)
            aoa = cuece('AO', S // 2, 20, alto)[..., :3].mean(2); at = alto.data.attributes.new('rolf', 'FLOAT', 'FACE'); at.data.foreach_set('value', (g + 1).astype(np.float32) / 64); mi = bpy.data.materials.new('id'); mi.use_nodes = True; nt = mi.node_tree; nt.nodes.clear(); a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'rolf'; em = nt.nodes.new('ShaderNodeEmission'); so = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(a.outputs['Fac'], em.inputs[0]); nt.links.new(em.outputs[0], so.inputs[0]); alto.data.materials.clear(); alto.data.materials.append(mi); alto.data.polygons.foreach_set('material_index', np.zeros(len(alto.data.polygons), np.int32)); R = np.round(cuece('EMIT', S, 1, alto)[..., 0] * 64).astype(np.int32)
        esconde(otros, False); alto.hide_render = True; aob = cuece('AO', S // 2, 20)[..., :3].mean(2); pj = proy[::2, ::2]; ao = np.where(pj, aoa, aob) if proy.any() else aob
        falla = proy & (R == 0); r2 = np.where(proy, np.where(falla, -1 - rol, R - 1), np.maximum(rol, 0)); ao = np.repeat(np.repeat(ao, 2, 0), 2, 1); ao[falla] = 1; col = COL[r2].copy(); cod = COD[r2].copy()
        ao = np.where(cub, ao, 0); pesoa = ndimage.gaussian_filter(cub.astype(np.float32), 1.2); ao = np.where(cub, ndimage.gaussian_filter(ao, 1.2) / np.maximum(pesoa, 1e-3), 1)
        c = s.F = type('F', (), {})(); c.pos, c.nor, c.rol, c.col, c.cod, c.ao, c.cub, c.tex, c.K, c.proy = pos, nor, r2, col, cod, ao, cub, ts, K, proy; c.x, c.y, c.z = pos[..., 0], pos[..., 1], pos[..., 2]; c.ruido = ndimage.zoom(np.random.default_rng(3).random((128, 128)), S / 128, order=1).astype(np.float32)
        if ts is not None: t = proy & (r2 == K['tex']); col[t] = ts[t]
        m = (r2 == K['cromo']) & cub; h = nor[..., 2][m] + .10 * (c.ruido[m] - .5); e = lambda x, y: (lambda t: t * t * (3 - 2 * t))(np.clip((h - x) / (y - x), 0, 1)); cl = e(-.02, .22); su = 1 - e(-.5, -.12)   # cromo: cielo arriba, raya oscura en el horizonte, suelo abajo
        col[m] = (np.array([.030, .032, .036]) * (1 - cl - su)[:, None] + np.array([.50, .54, .60]) * (cl * (.62 + .38 * e(.2, .9)))[:, None] + np.array([.20, .165, .115]) * su[:, None])
        for f in s.pint: f(c)
        s.cristales(c, E, asientos); c.col = np.where((c.rol == K['vidrio'])[..., None], c.col, c.col * (1 - sombra + sombra * np.clip(c.ao, 0, 1))[..., None])
        # 4. relleno de márgenes, a la mitad de lado
        i = ndimage.distance_transform_edt(~cub, return_distances=False, return_indices=True); col = c.col[i[0], i[1]]; cod = c.cod[i[0], i[1]]; med = lambda a: (a[::2, ::2] + a[1::2, ::2] + a[::2, 1::2] + a[1::2, 1::2]) / 4; col = np.clip(med(col), 0, 1); cod = np.max([cod[::2, ::2], cod[1::2, ::2], cod[::2, 1::2], cod[1::2, 1::2]], 0); foto = np.dstack([np.where(col <= .0031308, col * 12.92, 1.055 * np.maximum(col, 1e-6) ** (1 / 2.4) - .055), cod]).astype(np.float32)
        # 5. nivel lejano: envoltura cerrada con su propia franja de foto
        for q in otros: q.select_set(False)
        T = []
        for i, u in enumerate(s.uni):
            for M in u['rel']:
                q = copia(b, 'l'); bm = bmesh.new(); bm.from_mesh(q.data); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.faces[k] for k in np.flatnonzero(pz != i)], context='FACES'); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS'); bm.to_mesh(q.data); bm.free(); q.data.transform(Matrix(M))
                if np.linalg.det(M[:3, :3]) < 0: q.data.flip_normals()
                T.append(q)
        t = une(T); fl = s.lejano(t, lejos, franja); me.materials.clear(); L2 = foto.shape[0]
        ml = bpy.data.materials.new('f'); ml.use_nodes = True; nt = ml.node_tree; nt.nodes.clear(); tx = nt.nodes.new('ShaderNodeTexImage'); em = nt.nodes.new('ShaderNodeEmission'); so = nt.nodes.new('ShaderNodeOutputMaterial'); u = nt.nodes.new('ShaderNodeUVMap'); u.uv_map = 'horno'; nt.links.new(u.outputs[0], tx.inputs[0]); nt.links.new(tx.outputs[0], em.inputs[0]); nt.links.new(em.outputs[0], so.inputs[0]); t.data.materials.clear(); t.data.materials.append(ml); t.data.polygons.foreach_set('material_index', np.zeros(len(t.data.polygons), np.int32)); esconde([b] + otros, True); s.b = b; bajo = b; b = fl; fl.data.materials.clear(); fl.data.materials.append(mb); alto_f = int(franja * L2)
        def cueceL(a): im = bpy.data.images.new('f', L2, L2, float_buffer=True, is_data=True); im.colorspace_settings.name = 'Non-Color'; im.pixels.foreach_set(np.dstack([a, np.ones((L2, L2))]).astype(np.float32).ravel()); tx.image = im; return cuece('EMIT', L2, 4, t, .12)
        fo = cueceL(foto[..., :3]); co = cueceL(np.repeat(foto[..., 3:], 3, 2)); ok = (fo[..., 3] > .5) & (fo[..., :3].sum(2) > 0); ok[alto_f:] = False; j = ndimage.distance_transform_edt(~ok, return_distances=False, return_indices=True); foto[:alto_f, :, :3] = fo[j[0], j[1]][:alto_f, :, :3]; foto[:alto_f, :, 3] = co[j[0], j[1]][:alto_f, :, 0]
        v = foto[:alto_f, :, 3]; g = np.array([0, .5, .7, 1.], np.float32); foto[:alto_f, :, 3] = g[np.abs(v[..., None] - g).argmin(2)]; foto[:alto_f, int(.9935 * L2):] = (.03, .028, .025, 0); s.escribe(E, pz, fl, foto[::-1])
    def lejano(s, t, n, franja):
        # bulto: lo que queda dentro de las seis siluetas, en cubitos de 4 cm, alisado y aligerado
        t.data.calc_loop_triangles(); V = [v.co[:] for v in t.data.vertices]; arb = BVHTree.FromPolygons(V, [f.vertices[:] for f in t.data.loop_triangles]); a, b = caja(t); h = .04; N = np.ceil((b - a) / h).astype(int) + 4; o = a - 2 * h; ej = [o[i] + (np.arange(N[i]) + .5) * h for i in range(3)]; oc = np.ones(N, bool)
        for e in range(3):
            u, v = [i for i in range(3) if i != e]; A = np.full((N[u], N[v]), 9.); Z = -A
            for i, x in enumerate(ej[u]):
                for j, y in enumerate(ej[v]):
                    for sg in (1, -1):
                        p = [0, 0, 0]; p[u] = x; p[v] = y; p[e] = -9 * sg; d = [0, 0, 0]; d[e] = sg; g = arb.ray_cast(p, d)
                        if g[0] is None: break
                        if sg > 0: A[i, j] = g[0][e]
                        else: Z[i, j] = g[0][e]
            A, Z = ndimage.median_filter(A, 3), ndimage.median_filter(Z, 3)
            w = ej[e].reshape([-1 if i == e else 1 for i in range(3)]); oc &= (w >= np.expand_dims(A, e)) & (w <= np.expand_dims(Z, e))
        oc = ndimage.binary_opening(ndimage.binary_closing(oc, np.ones((3, 5, 3))), np.ones((2, 2, 2))); l, k = ndimage.label(oc); oc = l == np.argmax(np.bincount(l.ravel())[1:]) + 1; V = {}; F = []
        def pt(q): return V.setdefault(tuple(q), len(V))
        for e in range(3):
            u, v = (e + 1) % 3, (e + 2) % 3
            for sg in (0, 1):
                for c in np.argwhere(oc & ~np.roll(oc, -1 if sg else 1, e)):
                    q = c.copy(); q[e] += sg; L = [q.copy() for _ in range(4)]; L[1][u] += 1; L[2][u] += 1; L[2][v] += 1; L[3][v] += 1; F.append(tuple(pt(z) for z in (L if sg else L[::-1])))
        q = malla('lejos', [o + np.array(k) * h for k in V], F); activa(q); m = q.modifiers.new('s', 'SMOOTH'); m.factor = .5; m.iterations = 4; bpy.ops.object.modifier_apply(modifier='s'); c, d = caja(q); q.data.transform(Matrix.Diagonal(Vector([*((b - a) / (d - c)), 1])) @ Matrix.Translation(-Vector((c + d) / 2))); q.data.transform(Matrix.Translation(Vector((a + b) / 2)))
        reduce(q, n, 0); normales(q, None, 50); me = q.data; me.uv_layers.new(name='horno'); a, b = caja(q); an = .34; al = franja - .012; p = me.uv_layers['horno'].data; roles(q, 'mate')
        for f in me.polygons:   # costado, techo, frente y trasera, cada uno proyectado en su casilla
            x, y, z = f.normal
            for l in f.loop_indices:
                c = np.array(me.vertices[me.loops[l].vertex_index].co); h = (c - a) / (b - a); k = (0, h[1], h[2]) if abs(x) >= max(abs(y), abs(z)) else (1, h[1], h[0]) if abs(z) >= abs(y) else (2 if y < 0 else 3, h[0], h[2]); k = (4, .5, .1) if z < -.6 else k; x0, w = [(.004, an), (.352, an), (.7, .144), (.852, .14), (.9945, .004)][k[0]]; p[l].uv = (x0 + k[1] * w, .005 + k[2] * al)
        return q
    def cristales(s, c, E, asientos):
        """lo que se adivina detrás del cristal: asientos en penumbra y la claridad de la ventanilla de enfrente"""
        t = E['t'][E['r'] == K['vidrio']]
        if not len(t): return
        V = [tuple(p) for p in E['p'][t.ravel()]]; V += [(-x, y, z) for x, y, z in V]; n = len(V) // 3; F = [(i * 3, i * 3 + 1, i * 3 + 2) for i in range(n)]
        for a, b in asientos: v, f = cubo(a, b); F += [tuple(len(V) + i for i in q) for q in f]; V += v
        A = BVHTree.FromPolygons(V, F); m = (c.rol == K['vidrio']) & c.cub; yy, xx = np.nonzero(m[::2, ::2]); G = np.zeros((S // 2, S // 2, 3), np.float32)
        for y, x in zip(yy, xx):
            p = c.pos[y * 2, x * 2]; q = c.nor[y * 2, x * 2]; d = Vector((-q[0], -q[1], -.10 if abs(q[2]) > .2 else -.04)).normalized(); r = A.ray_cast(Vector(p) + d * .05, d, 4)
            if r[2] is None: v = (.0035, .004, .0045)
            elif r[2] < n: k = .055; v = (k * .92, k, k * 1.02)
            else: k = max(.25, -r[1].dot(d)) * (.6 if r[1].z > .5 else .35); v = (.034 * k, .024 * k, .017 * k)
            G[y, x] = v
        w = m[::2, ::2].astype(np.float32); G = ndimage.gaussian_filter(G, (1.3, 1.3, 0)) / np.maximum(ndimage.gaussian_filter(w, 1.3), 1e-3)[..., None]; G = np.repeat(np.repeat(G, 2, 0), 2, 1); ln = c.pos[..., 2]; c.col[m] = (G * (.9 + .2 * c.ruido[..., None]) + .006 * np.clip(c.ruido - .35, 0, 1)[..., None])[m]
    def escribe(s, E, pz, fl, foto):
        from PIL import Image
        P, N, U, T = [], [], [], []; k = 0; lp = np.empty(len(s.b.data.loops), np.int32)
        for f in s.b.data.polygons: lp[f.loop_start:f.loop_start + f.loop_total] = pz[f.index]
        for i, u in enumerate(s.uni):
            t = E['t'][lp[E['t'][:, 0]] == i]; ids, inv = np.unique(t, return_inverse=True); inv = inv.reshape(-1, 3)
            for M in u['rel']: P.append(E['p'][ids] @ M[:3, :3].T + M[:3, 3]); N.append(E['n'][ids] @ M[:3, :3].T); U.append(E['uv'][ids]); T.append((inv[:, ::-1] if np.linalg.det(M[:3, :3]) < 0 else inv) + k); k += len(ids)
        F = s.vista(fl); niv = []
        for p, n, uv, t in ((np.vstack(P), np.vstack(N), np.vstack(U), np.vstack(T)), (F['p'], F['n'], F['uv'], F['t'])):
            g = lambda v: np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1); q = np.round(np.hstack([g(p) * 1000, g(n) * 50, uv * 4096])).astype(np.int32); _, i, inv = np.unique(q, axis=0, return_index=True, return_inverse=True); t = inv.reshape(-1)[t]; t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]; niv.append(dict(p=np.round(g(p)[i], 4).ravel().tolist(), n=np.round(g(n)[i], 3).ravel().tolist(), uv=np.round(uv[i], 5).ravel().tolist(), i=t.ravel().tolist()))
        d = f'{RAIZ}/gen/modelos/{s.id}'; os.makedirs(d, exist_ok=True); f = np.clip(foto * 255 + .5, 0, 255).astype(np.uint8); Image.fromarray(f[..., :3]).save(d + '/foto.webp', quality=93, method=5); Image.fromarray(f[..., 3]).save(d + '/codigo.webp', quality=95); a = np.array(niv[0]['p']).reshape(-1, 3)
        json.dump(dict(id=s.id, lado=f.shape[0], tri=[len(q['i']) // 3 for q in niv], caja=[a.min(0).round(3).tolist(), a.max(0).round(3).tolist()], niveles=niv), open(d + '/malla.json', 'w')); print(s.id, 'tri', [len(q['i']) // 3 for q in niv], 'vert', [len(q['p']) // 3 for q in niv], 'caja', a.min(0).round(2), a.max(0).round(2))
    def creditos(s, cambios):
        r = next(q for q in csv.DictReader(open(C + 'licencias.csv')) if q['archivo'].endswith('/' + s.glb)); d = f'{RAIZ}/datos/creditos_modelos'; os.makedirs(d, exist_ok=True); json.dump(dict(id=s.id, titulo=r['titulo_original'], autor=r['autor'], licencia=r['licencia'], enlace=r['enlace'], cambios=cambios), open(f'{d}/{s.id}.json', 'w'), ensure_ascii=False, indent=1)

from horno import _emite, _deshace
def faro(r, salida=.05, aro=.012, fondo=.05, n=18, color='faro', nombre='faro'):
    """faro redondo mirando al frente (-Y): aro cromado y cristal abombado"""
    return torno(nombre, [(-fondo, r + aro * .6, 'cromo'), (0, r + aro, 'cromo'), (.012, r + aro * .55, 'cromo'), (.006, r, color), (salida * .7, r * .62, color), (salida, 0, color)], n, 'y')
def brilla(f, sitios, r):
    """dibuja en los faros el reflector: bombilla, estrías y borde oscuro. sitios: [(x, z)]"""
    m = f.rol == K['faro']; X = np.abs(f.x[m]); Z = f.z[m]; k = np.min([np.hypot(X - a, Z - b) for a, b in sitios], 0) / r; g = .5 + .5 * np.cos(X * 420); v = np.clip(.55 + .28 * g - .55 * np.clip(k - .72, 0, 1) * 3 + .5 * np.exp(-(k / .16) ** 2), .08, 1); f.col[m] = np.stack([v * .80, v * .82, v * .80], 1) * .85
def rueda(R, w, llanta, tapa=.08, banda=None, disco='chapa', cubo_='cromo', fondo=.035, n=20, bombo=.03, aro=None):
    """rueda de chapa con el lado bueno hacia +x. llanta: radio donde acaba la goma; banda: (r0, r1) de la banda blanca; bombo: cuánto sale el tapacubos"""
    h = w / 2; p = [(-h * .6, 0, 'bajos'), (-h * .9, llanta, 'goma'), (-h * .82, R * .985, 'goma'), (h * .8, R * .985, 'goma')]
    p += [(h, (R + llanta) / 2 + .01, 'goma')] if not banda else [(h * .99, banda[1], 'banda')]
    p += [(h * .92, llanta, aro or disco), (h * .92 - fondo, llanta - .03, disco), (h * .92 - fondo + .01, tapa, cubo_), (h * .92 - fondo + bombo * .8, tapa * .72, cubo_), (h * .92 - fondo + bombo, 0, cubo_)]
    return torno('rueda', p, n)
def texto(t, ancho, alto, tinta='#f2efe6', fondo='#0e0e0e', letra='/usr/share/fonts/truetype/liberation/LiberationSansNarrow-Bold.ttf', k=.74, borde=True, px=900):
    from PIL import Image, ImageDraw, ImageFont
    if not os.path.exists(letra): letra = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
    W = px; H = int(px * alto / ancho); im = Image.new('RGB', (W, H), fondo); d = ImageDraw.Draw(im); f = ImageFont.truetype(letra, int(H * k)); a = d.textbbox((0, 0), t, font=f); e = min(1, (W * .9) / (a[2] - a[0]))
    if e < 1: f = ImageFont.truetype(letra, int(H * k * e)); a = d.textbbox((0, 0), t, font=f)
    d.text(((W - a[2] - a[0]) / 2, (H - a[3] - a[1]) / 2), t, fill=tinta, font=f)
    if borde: d.rectangle((H * .05, H * .05, W - H * .05, H * .95), outline=tinta, width=max(2, int(H * .03)))
    a = np.asarray(im, np.float32) / 255; return np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
def estampa(c, m, im, x0, x1, z0, z1, eje='x', reves=False):
    """pega una imagen sobre los puntos m, por su posición"""
    u = ((c.x if eje == 'x' else c.y) - x0) / (x1 - x0); u = 1 - u if reves else u; v = 1 - (c.z - z0) / (z1 - z0); H, W = im.shape[:2]; c.col[m] = im[np.clip((v[m] * H).astype(int), 0, H - 1), np.clip((u[m] * W).astype(int), 0, W - 1)]
def polvo(c, alto=.55, k=.35, color='#a08a68', menos=('vidrio', 'cromo', 'faro', 'placa', 'rotulo', 'bajos')):
    """polvo de tierra en lo bajo"""
    q = k * np.clip(1 - c.z / alto, 0, 1) ** 1.3 * (.55 + .9 * c.ruido); q = np.where(np.isin(c.rol, [K[n] for n in menos]), q * .25, np.where(c.rol == K['goma'], q * .45, q))[..., None]; c.col[...] = c.col * (1 - q) + np.array(hexa(color)) * q
