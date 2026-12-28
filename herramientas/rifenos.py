# Gente de Alhucemas: cuerpo MakeHuman (CC0) + ropa simulada con la tela de Blender + foto horneada. Lo usan herramientas/modelos/<persona>.py con ~/alh/venv-b/bin/python
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from horno import *
from horno import _emite, _deshace
import bmesh, time
from scipy.ndimage import distance_transform_edt, gaussian_filter
from scipy.spatial import cKDTree
MH = os.path.expanduser('~/alh/mh/makehuman/makehuman/data/')
T0 = time.time()
def di(*a): print(f'[{time.time() - T0:5.0f}s]', *a, flush=True)
suave = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))

# ---------------------------------------------------------------- cuerpo
import persona
g2 = lambda v: np.stack([v[..., 0], -v[..., 2], v[..., 1]], -1)  # web -> Blender (frente -Y, alto Z, izquierda de la persona +X)
class Cuerpo(persona.Cuerpo):
    """persona.Cuerpo con salidas en ejes de Blender y trozos por hueso dominante"""
    def __init__(s, *a, **k):
        super().__init__(*a, **k); s.hue = [h for h in s.pe if len(s.pe[h])]; W = np.zeros((len(s.v), len(s.hue)))
        for j, h in enumerate(s.hue): W[s.pe[h][:, 0].astype(int), j] = s.pe[h][:, 1]
        for g in s.caras:  # ojos y demás ayudas van con la cabeza
            if any(q in g for q in ('eye', 'hair', 'teeth', 'tongue')): i = np.unique(s.caras[g]); W[i] = 0; W[i, s.hue.index('head')] = 1; s.pe = {h: x[~np.isin(x[:, 0].astype(int), i)] if len(x) else x for h, x in s.pe.items()}; s.pe['head'] = np.vstack([s.pe['head'], np.stack([i, np.ones(len(i))], 1)])
        s.W = W; s.dom = np.array(s.hue)[W.argmax(1)]; s.cuerpo = np.unique(s.caras['body'])
    @property
    def b(s): return g2(s.v) + s.mv
    @property
    def r(s): return g2(s.v0)
    def dir(s, h):
        n, l = h.rsplit('.', 1) if '.' in h else (h, ''); f = persona.FIN.get(n); f = f and (f + '.' + l if l and f + '.' + l in s.hu else f if f in s.hu else None); a = s.j(h); b = s.j(f) if f else s.j(h, 'tail'); return (b - a) / np.linalg.norm(b - a)
    mv = np.zeros(3)  # desplazamiento (para sentarse)
    def posa(s, pose=persona.BRAZOS_CAIDOS, dedos=persona.DEDOS, giro={}):
        """como persona.posa, pero asegurando que los dedos se doblan hacia la palma (el lado del pulgar)"""
        if not hasattr(s, 'sg'):
            super().posa({}, persona.DEDOS); a, b, c, d, u = (s.j(h) for h in ('wrist.L', 'finger2-1.L', 'finger5-1.L', 'finger3-1.L', 'finger1-3.L')); n = np.cross(b - a, c - a); s.sg = 1 if ((s.j('finger3-3.L', 'tail') - d) @ n) * ((s.j('finger1-3.L', 'tail') - a) @ n) > 0 else -1
        return super().posa(pose, {h: g * s.sg for h, g in dedos.items()} if dedos else dedos, giro)
    def p(s, h, cola=False): return g2(s.j(h, 'tail' if cola else 'head')) + s.mv
    def malla(s, nombre, elige=None, grupo='body', sub=0):
        """objeto con las caras cuyo centro cumple elige(cara:índices)->bool; guarda «orig» (vértice) y «reposo» (posición sin posar)"""
        fs = [list(dict.fromkeys(q)) for g in ([grupo] if isinstance(grupo, str) else grupo) for q in s.caras[g].tolist()]; fs = [f for f in fs if elige is None or elige(f)]; us = np.unique([i for f in fs for i in f]); k = {i: j for j, i in enumerate(us)}
        me = bpy.data.meshes.new(nombre); me.from_pydata(s.b[us].tolist(), [], [[k[i] for i in f] for f in fs]); me.attributes.new('orig', 'INT', 'POINT').data.foreach_set('value', us.astype(np.int32)); me.attributes.new('reposo', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', s.r[us].ravel().astype(np.float32))
        o = bpy.data.objects.new(nombre, me); bpy.context.collection.objects.link(o)
        if sub: activa(o); m = o.modifiers.new('s', 'SUBSURF'); m.levels = sub; bpy.ops.object.modifier_apply(modifier='s')
        return o
# ---------------------------------------------------------------- utilidades de malla
def P(o): a = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get('co', a); return a.reshape(-1, 3).astype(float)
def ponP(o, v): o.data.vertices.foreach_set('co', np.asarray(v, np.float32).ravel()); o.data.update()
def atributo(o, n, k='vector', d=3): a = np.empty(len(o.data.vertices) * d, np.float32); o.data.attributes[n].data.foreach_get(k, a); return a.reshape(-1, d) if d > 1 else a
def color(o, c, n='color'):
    c = np.asarray(c, float); c = np.broadcast_to(c, (len(o.data.vertices), 3)); a = o.data.color_attributes.get(n) or o.data.color_attributes.new(n, 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.hstack([c, np.ones((len(c), 1))]).astype(np.float32).ravel())
hexa = lambda h: np.array([(lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)])
def une2(ms): return une([m for m in ms if m])
def borra(o): bpy.data.objects.remove(o)
def vista(ruta, desde, a, fov=30, tam=(700, 900), solo=None):
    """foto rápida en Blender, para mirar mientras se trabaja"""
    sc = bpy.context.scene; ca = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(ca); ca.location = desde; ca.rotation_euler = (Vector(a) - Vector(desde)).to_track_quat('-Z', 'Y').to_euler(); ca.data.angle = math.radians(fov); ca.data.clip_start = .01; sc.camera = ca
    so = bpy.data.objects.new('l', bpy.data.lights.new('l', 'SUN')); so.data.energy = 3; so.rotation_euler = (math.radians(50), 0, math.radians(35)); sc.collection.objects.link(so)
    w = bpy.data.worlds.get('w') or bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.5, .6, .7, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .7
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 12; sc.cycles.use_denoising = False; sc.render.threads_mode = 'FIXED'; sc.render.threads = 2; sc.render.resolution_x, sc.render.resolution_y = tam; sc.view_settings.view_transform = 'Standard'; g = {o: o.hide_render for o in bpy.data.objects}
    if solo is not None:
        for o in bpy.data.objects:
            if o.type == 'MESH': o.hide_render = o not in solo
    sc.render.filepath = ruta; bpy.ops.render.render(write_still=True)
    for o, h in g.items(): o.hide_render = h
    borra(ca); borra(so)
# ---------------------------------------------------------------- prendas: tubos -> volumen -> tela
TRONCO = ('spine', 'root', 'breast', 'pelvis', 'neck', 'clavicle')
ABRE = {'upperarm01.L': (.80, -1, 0), 'upperarm01.R': (-.80, -1, 0), 'lowerarm01.L': (.75, -1, .15), 'lowerarm01.R': (-.75, -1, .15), 'upperleg01.L': (.03, -1, .02), 'upperleg01.R': (-.03, -1, .02), 'lowerleg01.L': (.02, -1, -.02), 'lowerleg01.R': (-.02, -1, -.02)}
ANDA = {'clavicle.L': (.97, -.16, -.05), 'clavicle.R': (-.97, -.16, -.05), 'upperarm01.L': (.17, -1, -.02), 'upperarm01.R': (-.17, -1, -.02), 'lowerarm01.L': (.05, -1, .2), 'lowerarm01.R': (-.05, -1, .2), 'wrist.L': (.0, -1, .16), 'wrist.R': (.0, -1, .16),
        'upperleg01.L': (.03, -1, .02), 'upperleg01.R': (-.03, -1, .02), 'lowerleg01.L': (.02, -1, -.02), 'lowerleg01.R': (-.02, -1, -.02)}
class Tubo:
    """anillos elípticos a lo largo de un camino. cen (n,3), a: semieje lateral, b: semieje de fondo; lado: dirección lateral"""
    def __init__(s, cen, a, b=None, lado=(1, 0, 0), k=40, ondas=None, n=None):
        cen = np.asarray(cen, float); a = np.broadcast_to(np.asarray(a, float), (len(cen),)); b = a if b is None else np.broadcast_to(np.asarray(b, float), (len(cen),)); t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(cen, axis=0), axis=1))]
        q = np.linspace(0, t[-1], n or max(4, int(t[-1] / .03))); s.cen = np.stack([np.interp(q, t, cen[:, i]) for i in range(3)], 1); s.a = np.interp(q, t, a); s.b = np.interp(q, t, b); s.t = q
        tg = np.gradient(s.cen, axis=0); tg /= np.linalg.norm(tg, axis=1)[:, None]; L = np.asarray(lado, float) - tg * (tg @ np.asarray(lado, float))[:, None]; s.L = L / np.linalg.norm(L, axis=1)[:, None]; s.F = np.cross(tg, s.L); s.tg = tg; s.k = k; s.ondas = ondas
        f = np.linspace(0, 2 * np.pi, k, endpoint=False); s.f = f
    def objeto(s, n='tubo'):
        r = np.ones((len(s.cen), s.k))
        if s.ondas: r = s.ondas(np.linspace(0, 1, len(s.cen))[:, None], s.f[None]) * np.ones_like(r)
        v = s.cen[:, None] + (s.L[:, None] * (s.a[:, None] * np.cos(s.f))[..., None] + s.F[:, None] * (s.b[:, None] * np.sin(s.f))[..., None]) * r[..., None]; m, k = v.shape[:2]; f = [[i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j] for i in range(m - 1) for j in range(k)] + [list(range(k))[::-1], [(m - 1) * k + j for j in range(k)]]
        me = bpy.data.meshes.new(n); me.from_pydata(v.reshape(-1, 3).tolist(), [], f); o = bpy.data.objects.new(n, me); bpy.context.collection.objects.link(o); activa(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); return o
    def coord(s, p):
        """(arco desde el frente u, largo v, distancia relativa al eje) de puntos: sirve para dibujar la tela sin deformarla"""
        if not hasattr(s, 'fino'):  # camino y semiejes interpolados cada pocos milímetros, para que las rayas salgan rectas
            t = np.linspace(0, s.t[-1], max(200, int(s.t[-1] / .004))); I = lambda y: np.stack([np.interp(t, s.t, y[:, j]) for j in range(y.shape[1])], 1); s.fino = (t, I(s.cen), I(s.L), I(s.F), I(s.tg), np.interp(t, s.t, s.a), np.interp(t, s.t, s.b)); g = np.linspace(-np.pi, np.pi, 181); w = np.hypot(s.fino[5][:, None] * np.cos(g), s.fino[6][:, None] * np.sin(g)); ar = np.concatenate([np.zeros((len(t), 1)), np.cumsum((w[:, 1:] + w[:, :-1]) / 2 * np.diff(g), 1)], 1); s.arco = ar - ar[:, 90:91]
        t, cen, L, F, tg, a, b = s.fino; d, i = cKDTree(cen).query(p); q = p - cen[i]; h = (q * tg[i]).sum(1); x = (q * L[i]).sum(1) / a[i]; y = (q * F[i]).sum(1) / b[i]; f = (np.arctan2(x, y * s.signo()) + np.pi) / (2 * np.pi) * 180; k = np.clip(f.astype(int), 0, 179); f -= k; return s.arco[i, k] * (1 - f) + s.arco[i, k + 1] * f, t[i] + h, np.hypot(x, y)
    def signo(s): return -1 if s.F[len(s.F) // 2][1] > 0 else 1  # el frente (-Y) es f=0
def volumen(tubos, paso=.015, lisa=6, nombre='prenda'):
    o = une([t.objeto() if isinstance(t, Tubo) else t for t in tubos]); o.name = nombre; activa(o); m = o.modifiers.new('v', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = paso; bpy.ops.object.modifier_apply(modifier='v')
    if lisa: m = o.modifiers.new('s', 'SMOOTH'); m.iterations = lisa; m.factor = .5; bpy.ops.object.modifier_apply(modifier='s')
    return o
def ventana(o, centro, rx, rz, lados=12, hasta=0, eje=None):
    """abre un hueco ovalado mirando al frente (la cara)"""
    c = Vector(centro); bm = bmesh.new(); bm.from_mesh(o.data); L = []
    for i in range(lados): g = 2 * math.pi * (i + .5) / lados; n = Vector((math.cos(g) / rx, 0, math.sin(g) / rz)).normalized(); p = c + Vector((math.cos(g) * rx, 0, math.sin(g) * rz)); L.append((p, n))
    cerca = lambda f: (lambda q: q.y < hasta and abs(q.x - c.x) < rx * 1.5 and abs(q.z - c.z) < rz * 1.5)(f.calc_center_median())
    for p, n in L:
        fs = [f for f in bm.faces if cerca(f)]; g = set(fs)
        for f in fs: g.update(f.edges); g.update(f.verts)
        bmesh.ops.bisect_plane(bm, geom=list(g), dist=.0004, plane_co=p, plane_no=n)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.calc_center_median().y < hasta and all((f.calc_center_median() - p).dot(n) < 0 for p, n in L)], context='FACES'); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.003); bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=.001); bm.to_mesh(o.data); bm.free(); limpio(o)
def labio(o, centro, rx, rz, hondo=.05, pasos=3, cierra=.97):
    """mete hacia dentro el borde de la ventana de la cara: la tela se remete y no queda hueco entre la capucha y la cara"""
    c = Vector(centro); bm = bmesh.new(); bm.from_mesh(o.data); es = [e for e in bm.edges if e.is_boundary and all(v.co.y < c.y and abs(v.co.x) < rx * 1.5 and abs(v.co.z - c.z) < rz * 1.5 for v in e.verts)]
    for _ in range(pasos):
        g = bmesh.ops.extrude_edge_only(bm, edges=es)['geom']; es = [e for e in g if isinstance(e, bmesh.types.BMEdge) and e.is_boundary]
        for v in [v for v in g if isinstance(v, bmesh.types.BMVert)]: v.co.y += hondo / pasos; v.co.x = c.x + (v.co.x - c.x) * cierra; v.co.z = c.z + (v.co.z - c.z) * cierra
        vs = {v for e in es for v in e.verts}; es = [e for e in es if all(v in vs for v in e.verts)]
    bm.to_mesh(o.data); bm.free(); o.data.update(); return o
def agujero(o, centro, rx, ry, desde, lados=14, pico=0):
    """hueco del cuello: prisma ovalado vertical por encima de z=desde; pico: cuánto baja en punta por delante"""
    c = Vector(centro); bm = bmesh.new(); bm.from_mesh(o.data); L = []
    for i in range(lados): g = 2 * math.pi * (i + .5) / lados; ry_ = ry + (pico if math.sin(g) < -.8 else 0); n = Vector((math.cos(g) / rx, math.sin(g) / ry_, 0)).normalized(); L.append((c + Vector((math.cos(g) * rx, math.sin(g) * ry_, 0)), n))
    cerca = lambda f: (lambda q: q.z > desde and abs(q.x - c.x) < rx * 1.6 and abs(q.y - c.y) < (ry + pico) * 1.6)(f.calc_center_median())
    for p, n in L:
        fs = [f for f in bm.faces if cerca(f)]; g = set(fs)
        for f in fs: g.update(f.edges); g.update(f.verts)
        bmesh.ops.bisect_plane(bm, geom=list(g), dist=.0004, plane_co=p, plane_no=n)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.calc_center_median().z > desde and all((f.calc_center_median() - p).dot(n) < 0 for p, n in L)], context='FACES'); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.003); bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=.001); bm.to_mesh(o.data); bm.free(); limpio(o)
def esconde(o, r, tapada):
    """quita de una prenda ya caída lo que queda debajo de otra: tapada(p)->bool por vértice. Devuelve las posiciones de reposo que quedan"""
    a = o.data.attributes.new('_r', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', np.asarray(r, np.float32).ravel()); k = tapada(P(o)); bm = bmesh.new(); bm.from_mesh(o.data); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[f for f in bm.faces if all(k[v.index] for v in f.verts)], context='FACES'); bm.to_mesh(o.data); bm.free(); r = atributo(o, '_r'); o.data.attributes.remove(o.data.attributes['_r']); return r
def corta(o, *planos):
    """corta limpio por cada plano (punto, normal, radio) y tira lo que queda pasado; sólo a menos de `radio` del punto"""
    bm = bmesh.new(); bm.from_mesh(o.data)
    for p, n, r in planos:
        p = Vector(p); n = Vector(n).normalized(); cerca = lambda q: (q - p - n * (q - p).dot(n)).length < r and abs((q - p).dot(n)) < max(.35, r)
        fs = [f for f in bm.faces if cerca(f.calc_center_median())]; g = set(fs)
        for f in fs: g.update(f.edges); g.update(f.verts)
        bmesh.ops.bisect_plane(bm, geom=list(g), dist=.0004, plane_co=p, plane_no=n); bmesh.ops.delete(bm, geom=[f for f in bm.faces if (f.calc_center_median() - p).dot(n) > 1e-4 and cerca(f.calc_center_median())], context='FACES')
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0015); bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=.0008); bm.to_mesh(o.data); bm.free(); limpio(o)
def limpio(o, minimo=.12): sin_islas(o, minimo)
def mueve(c, desde, hasta, cuadros=(3, 26), giro0={}, giro1={}, pasos=6, sube=(0, 0, 0)):
    """cuerpo que va de una pose a otra mientras cae la tela. Deja c en la pose final"""
    c.mv = np.zeros(3); k = sorted(set(desde) | set(hasta)); c.posa(desde, giro=giro0); D = {}
    for h in k: q = c.dir(h); D[h] = q
    c.posa(hasta, giro=giro1); F = {h: c.dir(h) for h in k}; c.posa(D, giro=giro0); o = c.malla('cuerpo'); o.shape_key_add(name='b'); ks = []
    for i in range(1, pasos + 1):
        t = i / pasos; m = {h: (lambda a, b: a * (1 - t) + b * t)(D[h], F[h]) if D[h] @ F[h] > -.9 else F[h] for h in k}; g = {h: (e, a * t) for h, (e, a) in giro1.items()}; c.posa(m if i < pasos else hasta, giro=g if i < pasos else giro1); q = o.shape_key_add(name=f'k{i}'); c.mv = np.array(sube) * t; v = c.b[o_orig(o)]; q.data.foreach_set('co', v.astype(np.float32).ravel()); ks.append(q)
    f0, f1 = cuadros; d = (f1 - f0) / pasos
    for i, q in enumerate(ks):
        for f, w in ((f0 + d * i, 0), (f0 + d * (i + 1), 1), (f0 + d * (i + 2), 0)):
            if i == pasos - 1 and w == 0 and f > f0 + d * i: continue
            q.value = w; q.keyframe_insert('value', frame=f)
    for ac in bpy.data.actions:
        for cu in curvas(ac):
            for p in cu.keyframe_points: p.interpolation = 'LINEAR'
    bpy.context.scene.frame_set(1); return o
def curvas(ac):
    if hasattr(ac, 'fcurves'): return list(ac.fcurves)
    return [f for l in ac.layers for s in l.strips for b in s.channelbags for f in b.fcurves]
def o_orig(o): a = np.empty(len(o.data.vertices), np.int32); o.data.attributes['orig'].data.foreach_get('value', a); return a
def congela(o):
    """deja al cuerpo quieto en la última pose"""
    dg = bpy.context.evaluated_depsgraph_get(); v = P(o.evaluated_get(dg)); o.shape_key_clear(); ponP(o, v); o.animation_data_clear()
def simula(o, choque, *a, marca='', **k):
    """simula_ con memoria: si nada ha cambiado, usa lo ya calculado"""
    import hashlib
    dg = bpy.context.evaluated_depsgraph_get(); h = hashlib.sha1(P(o).round(5).tobytes() + repr((marca, a, sorted((i, j) for i, j in k.items() if not callable(j)))).encode() + (k['fija'](P(o)).tobytes() if k.get('fija') else b''))
    for c in choque:
        h.update(P(c).round(5).tobytes())
        if c.data.shape_keys:
            for q in c.data.shape_keys.key_blocks: b = np.empty(len(q.data) * 3, np.float32); q.data.foreach_get('co', b); h.update(b.round(5).tobytes())
    f = os.path.expanduser(f'~/alh/tmp/rif/sim_{h.hexdigest()[:16]}.npy'); cu = a[0] if a else k.get('cuadros', 50)
    if os.path.exists(f):
        ponP(o, np.load(f)); bpy.context.scene.frame_set(cu); return o
    simula_(o, choque, *a, **k); np.save(f, P(o)); return o
def plancha(o, n=2, f=.5): activa(o); m = o.modifiers.new('s', 'SMOOTH'); m.iterations = n; m.factor = f; bpy.ops.object.modifier_apply(modifier='s'); return o
def simula_(o, choque, cuadros=50, rigidez=15, dobla=1.0, masa=.3, encoge=0, fija=None, calidad=6, dist=.004, friccion=8, auto=False, aire=1, presion=0, anima=None):
    for c in choque:
        if not any(m.type == 'COLLISION' for m in c.modifiers): c.modifiers.new('c', 'COLLISION')
        c.collision.thickness_outer = dist; c.collision.cloth_friction = friccion; c.collision.damping = .6
    m = o.modifiers.new('tela', 'CLOTH'); s = m.settings; s.quality = calidad; s.mass = masa; s.tension_stiffness = s.compression_stiffness = rigidez; s.shear_stiffness = rigidez * .4; s.bending_stiffness = dobla; s.tension_damping = s.compression_damping = 8; s.shear_damping = 6; s.bending_damping = .8; s.air_damping = aire; s.shrink_min = encoge; s.time_scale = 1
    if presion: s.use_pressure = True; s.uniform_pressure_force = presion
    m.collision_settings.distance_min = dist; m.collision_settings.collision_quality = 3; m.collision_settings.use_self_collision = auto; m.collision_settings.self_distance_min = .004
    if fija is not None:
        g = o.vertex_groups.new(name='fija'); w = fija(P(o))
        for i in np.nonzero(w > 0)[0]: g.add([int(i)], float(w[i]), 'REPLACE')
        s.vertex_group_mass = 'fija'
    sc = bpy.context.scene; sc.frame_start = 1; sc.frame_end = cuadros; m.point_cache.frame_start = 1; m.point_cache.frame_end = cuadros
    for f in range(1, cuadros + 1): sc.frame_set(f)
    dg = bpy.context.evaluated_depsgraph_get(); v = P(o.evaluated_get(dg)); o.modifiers.remove(m) if m.name in o.modifiers else None; ponP(o, v); return o
def tela_uv(o, u, v):
    """uv en metros por vértice (la costura cae donde u salta: se arregla cara a cara)"""
    l = o.data.uv_layers.get('tela') or o.data.uv_layers.new(name='tela'); n = len(o.data.loops); vi = np.empty(n, np.int32); o.data.loops.foreach_get('vertex_index', vi); l.data.foreach_set('uv', np.stack([u[vi], v[vi]], 1).astype(np.float32).ravel()); return l
def pliegues(o, fuerza=5, vueltas=(3, 12), lim=(.62, 1.22)):
    """claroscuro de los pliegues: hondo oscuro, lomo claro. atributo «sombra»"""
    bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table(); e = np.array([[a.index for a in q.verts] for q in bm.edges]); bm.normal_update(); n = np.array([v.normal[:] for v in bm.verts]); bm.free(); p = P(o); g = np.bincount(e.ravel(), minlength=len(p)).clip(1)[:, None]; s = np.zeros(len(p)); q = p.copy()
    def paso(q): a = np.zeros_like(q); np.add.at(a, e[:, 0], q[e[:, 1]]); np.add.at(a, e[:, 1], q[e[:, 0]]); return a / g
    for i in range(max(vueltas)):
        q = q * .4 + paso(q) * .6
        if i + 1 in vueltas: s += ((p - q) * n).sum(1) * (60 if i + 1 == vueltas[0] else 22)
    for _ in range(2): s = s * .5 + .5 * paso(s[:, None])[:, 0]
    s = np.clip(1 + s * fuerza / 5, *lim); a = o.data.attributes.get('sombra') or o.data.attributes.new('sombra', 'FLOAT', 'POINT'); a.data.foreach_set('value', s.astype(np.float32)); return s
def subdivide(o, n=1): activa(o); m = o.modifiers.new('s', 'SUBSURF'); m.levels = n; bpy.ops.object.modifier_apply(modifier='s')
def grosor(o, g=.006): activa(o); m = o.modifiers.new('g', 'SOLIDIFY'); m.thickness = g; m.offset = 1; bpy.ops.object.modifier_apply(modifier='g')
# ---------------------------------------------------------------- materiales
def tejido(nombre, dibujo, ancho, alto, codigo, tam=512, cod=None):
    """material con un trozo de tela que se repite: dibujo(u, v en metros)-> color lineal (h,w,3); usa la uv «tela» y el atributo «sombra»"""
    m = bpy.data.materials.new(nombre); m.use_nodes = True; nt = m.node_tree; pr = nt.nodes['Principled BSDF']; at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'sombra'; mx = nt.nodes.new('ShaderNodeVectorMath'); mx.operation = 'MULTIPLY'
    h = max(8, int(tam * alto / ancho)) if alto < ancho else tam; w = tam if alto < ancho else max(8, int(tam * ancho / alto)); V, U = np.mgrid[0:h, 0:w]; c = np.broadcast_to(np.asarray(dibujo((U + .5) / w * ancho, (V + .5) / h * alto), float), (h, w, 3)); im = bpy.data.images.new(nombre, w, h, float_buffer=True, is_data=True); im.colorspace_settings.name = 'Non-Color'; im.pixels.foreach_set(np.dstack([c, np.ones((h, w))]).astype(np.float32).ravel())
    uv = nt.nodes.new('ShaderNodeUVMap'); uv.uv_map = 'tela'; mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / ancho, 1 / alto, 1); t = nt.nodes.new('ShaderNodeTexImage'); t.image = im; nt.links.new(uv.outputs[0], mp.inputs[0]); nt.links.new(mp.outputs[0], t.inputs[0]); nt.links.new(t.outputs[0], mx.inputs[0]); nt.links.new(at.outputs['Fac'], mx.inputs[1]); nt.links.new(mx.outputs[0], pr.inputs['Base Color']); m['codigo'] = codigo
    if cod is not None:
        k = np.broadcast_to(np.asarray(cod((U + .5) / w * ancho, (V + .5) / h * alto), float), (h, w)); i2 = bpy.data.images.new(nombre + '_c', w, h, float_buffer=True, is_data=True); i2.colorspace_settings.name = 'Non-Color'; i2.pixels.foreach_set(np.dstack([k, k, k, np.ones((h, w))]).astype(np.float32).ravel()); t2 = nt.nodes.new('ShaderNodeTexImage'); t2.image = i2; t2.name = 'cod'; nt.links.new(mp.outputs[0], t2.inputs[0])
    return m
def _emite_codigo(o):
    g = _emite(o, {s.material.name: s.material.get('codigo', 'mate') for s in o.material_slots})
    for nt, sal, s, em in g:
        if 'cod' in nt.nodes: nt.links.new(nt.nodes['cod'].outputs[0], em.inputs[0])
    return g
def liso(nombre, codigo='mate', capa='color', sombra=True):
    """material que toma el color por vértice"""
    m = bpy.data.materials.new(nombre); m.use_nodes = True; nt = m.node_tree; pr = nt.nodes['Principled BSDF']; c = nt.nodes.new('ShaderNodeAttribute'); c.attribute_name = capa; at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'sombra'; mx = nt.nodes.new('ShaderNodeVectorMath'); mx.operation = 'MULTIPLY'; nt.links.new(c.outputs['Color'], mx.inputs[0]); nt.links.new(at.outputs['Fac'], mx.inputs[1]); nt.links.new((mx.outputs[0] if sombra else c.outputs['Color']), pr.inputs['Base Color']); m['codigo'] = codigo; return m
def viste(o, m): o.data.materials.clear(); o.data.materials.append(m)
def ruido(forma, escala, semilla=1):
    r = np.random.default_rng(semilla).normal(size=forma); r = gaussian_filter(r, escala, mode='wrap'); return r / r.std()
# ---------------------------------------------------------------- piezas de la persona
class Pieza:
    """alto: detalle con su material · bajo: malla ligera · luz: cuánto hueco de foto se lleva (1 = normal) · anda: función(p, x) -> (pierna, brazo) amplitudes en radianes"""
    def __init__(s, alto, bajo, luz=1, etiqueta=None, anda=None, lejos=20, saca=.012, nombre='', escala=None): s.escala = escala; s.alto, s.bajo, s.luz, s.eti, s.anda, s.lejos, s.saca, s.nombre = alto, bajo, luz, etiqueta, anda, lejos, saca, nombre or alto.name
def reduce_a(o, n, grupo=None, peso=1.0, suelda=0):
    b = copia(o, o.name + '_b'); activa(b)
    for k in list(b.modifiers): b.modifiers.remove(k)
    if suelda: m = b.modifiers.new('w', 'WELD'); m.merge_threshold = suelda; bpy.ops.object.modifier_apply(modifier='w')
    m = b.modifiers.new('t', 'TRIANGULATE'); bpy.ops.object.modifier_apply(modifier='t')
    if grupo is not None:
        g = b.vertex_groups.new(name='cuida'); w = np.clip(grupo(P(b)), 0, 1)
        for i in np.nonzero(w > .01)[0]: g.add([int(i)], float(w[i]), 'REPLACE')
    for _ in range(4):
        k = len(b.data.polygons)
        if k <= n * 1.03: break
        m = b.modifiers.new('d', 'DECIMATE'); m.ratio = n / k; m.use_collapse_triangulate = True
        if grupo is not None: m.vertex_group = 'cuida'; m.invert_vertex_group = True; m.vertex_group_factor = peso
        bpy.ops.object.modifier_apply(modifier='d')
    return b
def normales_de(bajo, alto, grado=.5):
    """la malla ligera recibe las normales suaves de la detallada, para que no se vea facetada"""
    a = copia(alto, 'n'); m = a.modifiers.new('s', 'SMOOTH'); m.iterations = 4; m.factor = .5; activa(a); bpy.ops.object.modifier_apply(modifier='s'); n = np.empty(len(a.data.vertices) * 3, np.float32); a.data.vertices.foreach_get('normal', n); n = n.reshape(-1, 3); t = cKDTree(P(a)); activa(bajo); bpy.ops.object.shade_smooth(); p = P(bajo); nb = np.empty(len(p) * 3, np.float32); bajo.data.vertices.foreach_get('normal', nb); nb = nb.reshape(-1, 3); d, i = t.query(p, 6); q = np.zeros_like(nb)
    for j in range(6): c = n[i[:, j]]; ok = (c * nb).sum(1) > .2; q += c * (ok / (d[:, j] + .003))[:, None]
    q = np.where(np.linalg.norm(q, axis=1)[:, None] > 1e-6, q / np.maximum(np.linalg.norm(q, axis=1), 1e-9)[:, None], nb); q = q * grado + nb * (1 - grado); q /= np.linalg.norm(q, axis=1)[:, None]; bajo.data.normals_split_custom_set_from_vertices(q.tolist()); borra(a)
def desdobla2(piezas, lado=512, margen=3):
    for z in piezas:
        o = z.bajo; activa(o)
        for l in list(o.data.uv_layers): o.data.uv_layers.remove(l)
        o.data.uv_layers.new(name='horno'); bm = bmesh.new(); bm.from_mesh(o.data)
        if z.eti is not None:
            e = z.eti(np.array([f.calc_center_median()[:] for f in bm.faces]), np.array([f.normal[:] for f in bm.faces])); bm.faces.ensure_lookup_table()
            # quita motas: cada cara copia a la mayoría de sus vecinas
            for _ in range(3):
                e2 = e.copy()
                for f in bm.faces:
                    v = [e[g.index] for q in f.edges for g in q.link_faces if g is not f]
                    if v and v.count(e[f.index]) == 0 or (v and v.count(e[f.index]) == 1 and len(v) == 3 and v.count(max(set(v), key=v.count)) == 2): e2[f.index] = max(set(v), key=v.count)
                e = e2
            for _ in range(3):  # trozos sueltos de pocas caras: se los queda el vecino
                visto = np.zeros(len(e), bool)
                for f in bm.faces:
                    if visto[f.index]: continue
                    pila = [f]; g = []; visto[f.index] = True; vec = []
                    while pila:
                        h = pila.pop(); g.append(h.index)
                        for q in h.edges:
                            for k in q.link_faces:
                                if k is h: continue
                                if e[k.index] == e[f.index]:
                                    if not visto[k.index]: visto[k.index] = True; pila.append(k)
                                else: vec.append(e[k.index])
                    if len(g) < max(9, len(e) * .02) and vec: e[g] = max(set(vec), key=vec.count)
            for q in bm.edges: q.seam = len(q.link_faces) == 2 and int(e[q.link_faces[0].index]) != int(e[q.link_faces[1].index])
        bm.to_mesh(o.data); bm.free(); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
        if z.eti is not None: bpy.ops.uv.unwrap(method='ANGLE_BASED', margin=.001)
        else: bpy.ops.uv.smart_project(angle_limit=math.radians(70), island_margin=.001, area_weight=.5)
        bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
        u = np.empty(len(o.data.loops) * 2, np.float32); l = o.data.uv_layers[0].data; l.foreach_get('uv', u); u = u.reshape(-1, 2); o.data.calc_loop_triangles(); A = B = 0
        for t in o.data.loop_triangles: a, b, c = u[list(t.loops)]; A += abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2; B += t.area
        k = np.ones(len(u))
        if z.escala and z.eti is not None:
            for f in o.data.polygons: k[list(f.loop_indices)] = z.escala.get(int(e[f.index]), 1)
        l.foreach_set('uv', (u * k[:, None] * math.sqrt(B / max(A, 1e-9)) * z.luz * .3).ravel())
    bpy.ops.object.select_all(action='DESELECT')
    for z in piezas: z.bajo.select_set(True)
    bpy.context.view_layer.objects.active = piezas[0].bajo; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, rotate_method='ANY', scale=True, margin_method='FRACTION', margin=margen / lado, shape_method='CONCAVE'); bpy.ops.object.mode_set(mode='OBJECT')
def hornea2(piezas, lado=512, sombra=.75, muestras=64, alcance=.35):
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.render.threads_mode = 'FIXED'; sc.render.threads = 2; sc.view_settings.view_transform = 'Standard'; w = bpy.data.worlds.get('w') or bpy.data.worlds.new('w'); sc.world = w; w.light_settings.distance = alcance
    b = sc.render.bake; b.use_selected_to_active = True; b.margin = 0; b.use_clear = True; F = np.zeros((lado, lado, 5), np.float32); L = np.zeros((lado, lado), bool)
    for o in bpy.data.objects: o.hide_render = o.type == 'MESH' and o not in [z.alto for z in piezas]
    for z in piezas:
        for q in piezas: q.alto.hide_render = 0 != getattr(q, 'tocado', 0) != getattr(z, 'tocado', 0) != 0  # un tocado no da sombra a otro: no se llevan a la vez
        mb = bpy.data.materials.new('h'); mb.use_nodes = True; t = mb.node_tree.nodes.new('ShaderNodeTexImage'); mb.node_tree.nodes.active = t; viste(z.bajo, mb); z.bajo.data.polygons.foreach_set('material_index', np.zeros(len(z.bajo.data.polygons), np.int32)); b.cage_extrusion = z.saca; b.max_ray_distance = z.saca * 3; z.bajo.hide_render = False
        from PIL import Image, ImageDraw
        me = z.bajo.data; uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2) * lado; mk = Image.new('L', (lado, lado)); dr = ImageDraw.Draw(mk)
        for p in me.polygons: dr.polygon([tuple(q - .5) for q in uv[list(p.loop_indices)]], fill=1, outline=1)
        mk = np.array(mk) > 0; bpy.ops.object.select_all(action='DESELECT'); z.alto.select_set(True); z.bajo.select_set(True); bpy.context.view_layer.objects.active = z.bajo; hecho = np.zeros((lado, lado), bool)
        for vuelta in (1, 2.5):
          R = []; b.cage_extrusion = z.saca * vuelta; b.max_ray_distance = z.saca * 3 * vuelta
          for paso in ('color', 'codigo', 'ao'):
              im = bpy.data.images.new(paso, lado, lado, alpha=True, float_buffer=True, is_data=True); im.colorspace_settings.name = 'Non-Color'; t.image = im; im.generated_color = (0, 0, 0, 0)
              if paso == 'ao': sc.cycles.samples = muestras; bpy.ops.object.bake(type='AO')
              else: sc.cycles.samples = 9 if paso == 'color' else 1; g = _emite(z.alto, None) if paso == 'color' else _emite_codigo(z.alto); bpy.ops.object.bake(type='EMIT'); _deshace(g)
              a = np.empty(lado * lado * 4, np.float32); im.pixels.foreach_get(a); R.append(a.reshape(lado, lado, 4)); bpy.data.images.remove(im)
          ok = (R[0][..., 3] > .5) & (R[0][..., :3].sum(2) > 1e-5) & ~hecho; F[ok, :3] = R[0][ok, :3]; F[ok, 3] = R[1][ok, 0]; F[ok, 4] = R[2][ok, 0]; hecho |= ok; falta = mk & ~hecho
          if falta.sum() < 25: break
        if falta.any() and hecho.any(): i = distance_transform_edt(~hecho, return_distances=False, return_indices=True); F[falta] = F[i[0][falta], i[1][falta]]
        L |= hecho | falta; z.bajo.hide_render = True
    i = distance_transform_edt(~L, return_distances=False, return_indices=True); F = F[i[0], i[1]][::-1]; ao = F[..., 4:5]; c = np.clip(F[..., :3], 0, 1) * (1 - sombra + sombra * np.clip(ao * 1.08, 0, 1)); c = np.where(c <= .0031308, c * 12.92, 1.055 * np.power(np.maximum(c, 1e-6), 1 / 2.4) - .055); return np.dstack([c, F[..., 3:4]])
# ---------------------------------------------------------------- andar: qué peso hay que dar a cada vértice para que el motor lo mueva como queremos
def _motor(z, y, w, f):  # copia de la rama PASO de web/src/material.js (sin el botecito)
    a = np.sin(f) * w * .75; y0 = np.where(np.abs(w) > .3, np.where(y > .95, 1.4, .92), np.where(w > 0, .92, 1.38)); c, s = np.cos(a), np.sin(a); return z * c - (y - y0) * s, y0 + z * s + (y - y0) * c
def pesos(p, pierna, brazo):
    """p en ejes de la web; pierna y brazo: amplitud (radianes, + hacia delante) alrededor de cadera y hombro. Busca el peso (de los 255 que caben) que más se acerca."""
    W = np.arange(-127, 128) / 127; y, z = p[:, 1:2], p[:, 2:3]; E = 0
    for f in (1.2, -1.2, .5, -.5):
        s = np.sin(f); q = pierna[:, None] * s; r = brazo[:, None] * s; zz = z * np.cos(q) - (y - .92) * np.sin(q); yy = np.where(q == 0, y, .92 + z * np.sin(q) + (y - .92) * np.cos(q)); zz, yy = np.where(r != 0, z * np.cos(r) - (y - 1.4) * np.sin(r), zz), np.where(r != 0, 1.4 + z * np.sin(r) + (y - 1.4) * np.cos(r), yy); a, b = _motor(z, y, W[None], f); E = E + (a - zz) ** 2 + .3 * (b - yy) ** 2
    return W[(E + 1e-7 * np.abs(W)[None]).argmin(1)], np.sqrt(E.min(1) / 4)
nada = lambda p: (0 * p[:, 0], 0 * p[:, 0])
def falda(fuerza=.36, ancho=.09): return lambda p: (fuerza * np.tanh(p[:, 0] / ancho) * suave(.95, .55, p[:, 1]), 0 * p[:, 0])
def pierna(l, fuerza=.36): return lambda p: ((1 if l == 'L' else -1) * fuerza * suave(.96, .8, p[:, 1]), 0 * p[:, 0])
def brazo(l, fuerza=.26): return lambda p: (0 * p[:, 0], (-1 if l == 'L' else 1) * fuerza * suave(1.45, 1.3, p[:, 1]))
# ---------------------------------------------------------------- final
def sin_migas(o, d=.09):
    """quita los trozos sueltos pequeños, que de lejos no se ven y no se dejan reducir"""
    bm = bmesh.new(); bm.from_mesh(o.data); vis = set(); fuera = []; mayor = 0
    for v0 in bm.verts:
        if v0 in vis: continue
        L = [v0]; vis.add(v0)
        for v in L:
            for e in v.link_edges:
                w = e.other_vert(v)
                if w not in vis: vis.add(w); L.append(w)
        q = np.array([v.co[:] for v in L]); fuera.append((float(np.linalg.norm(np.ptp(q, 0))), L))
    top = max(x for x, _ in fuera)
    bmesh.ops.delete(bm, geom=[v for x, L in fuera if x < d and x < top for v in L], context='VERTS'); bm.to_mesh(o.data); bm.free(); return o
CASCO = {'cabeza': 28, 'tocado': 18, 'turbante': 20, 'zapato': 8, 'pie': 8, 'mano': 6, 'suelto': 10}  # triángulos de lejos de lo que se cierra con su envolvente
def casco(o, n, g=''):
    """envolvente convexa con n triángulos y el mismo volumen: de lejos no encoge, no se agujerea ni se separa de lo de al lado"""
    from scipy.spatial import ConvexHull
    p = P(o)
    if g == 'cabeza': b = p[:, 2] < p[:, 2].max() - .24; e = p[b].mean(0) if b.any() else 0; p[b, :2] = (e + (p[b] - e) * .55)[:, :2]  # el cuello, más estrecho que la mandíbula
    if g == 'pie' and np.ptp(p[:, 2]) > .2 and p[:, 2].min() < .05:  # espinilla y pie por separado
        L = []
        for m, k in ((p[:, 2] < .085, n), (p[:, 2] > .05, 6)): me = bpy.data.meshes.new('t'); me.from_pydata(p[m].tolist(), [], []); a = bpy.data.objects.new('t', me); bpy.context.collection.objects.link(a); L.append(casco(a, k)); borra(a)
        return une(L)
    h = ConvexHull(p); c = p[h.vertices].mean(0); t = h.simplices.copy(); m = np.einsum('ij,ij->i', np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]]), h.equations[:, :3]) < 0; t[m] = t[m][:, ::-1]; k = {v: i for i, v in enumerate(np.unique(t))}
    me = bpy.data.meshes.new('casco'); me.from_pydata(p[list(k)].tolist(), [], [[k[v] for v in f] for f in t.tolist()]); a = bpy.data.objects.new('casco', me); bpy.context.collection.objects.link(a); q = reduce_a(a, n); borra(a); r = P(q)
    try: ponP(q, c + (r - c) * min(1.3, (h.volume / ConvexHull(r).volume) ** (1 / 3)))
    except Exception: pass
    return q
def bultos(o, *zonas):
    """de lejos, una prenda muy doblada (gente sentada) como varios bultos cerrados: zonas = (función(p)->máscara, triángulos)"""
    p = P(o); L = []
    for m, n in zonas: me = bpy.data.meshes.new('b'); me.from_pydata(p[m(p)].tolist(), [], []); a = bpy.data.objects.new('b', me); bpy.context.collection.objects.link(a); L.append(casco(a, n)); borra(a)
    return une(L)
def lejano(piezas, tope=156):
    for z in piezas:
        g = z.nombre.split()[0]; z.fijo = g in CASCO and (z.lejos > 0 or g == 'mano') and getattr(z, 'lejana', None) is None
        if z.fijo: z.lejos = CASCO[g]
    for i in range(8):
        sal = lejano_(piezas); n = [len(q.data.polygons) for _, q in sal]; print('   lejos', [(z.nombre, k, z.lejos) for (z, _), k in zip(sal, n)], sum(n), flush=True)
        ro = [(z, k) for (z, _), k in zip(sal, n) if not z.fijo and getattr(z, 'lejana', None) is None]; R = sum(k for _, k in ro)
        if i == 7 or not ro or tope - 6 <= sum(n) <= tope: break
        for _, q in sal: borra(q)
        for z, _ in ro: z.lejos = max(6, round(z.lejos * (tope - 2 - sum(n) + R) / R))
    return sal
def lejano_(piezas):
    """nivel lejano: cada pieza se reduce por su lado y toma la foto de la isla que tiene debajo"""
    from mathutils.bvhtree import BVHTree
    sal = []
    for z in piezas:
        if not z.lejos: continue
        b = z.bajo; q = copia(b, 'lej0')
        if getattr(z, 'lejana', None): borra(q); q = reduce_a(z.lejana, 999)
        elif z.fijo: borra(q); q = casco(b, z.lejos, z.nombre.split()[0])
        else: sin_migas(q); z.retoca(q) if hasattr(z, 'retoca') else None; q0 = q; q = reduce_a(q0, z.lejos, suelda=.012); borra(q0)
        if not q.data.uv_layers: q.data.uv_layers.new(name=b.data.uv_layers[0].name)
        me = b.data; me.calc_loop_triangles(); V = P(b); uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2); T = np.array([t.vertices[:] for t in me.loop_triangles]); U = np.array([uv[list(t.loops)] for t in me.loop_triangles])
        # islas por uv compartida
        k = {}; pa = list(range(len(T)))
        def r(i):
            while pa[i] != i: pa[i] = pa[pa[i]]; i = pa[i]
            return i
        for i in range(len(T)):
            for j in range(3):
                h = (int(T[i, j]), round(float(U[i, j, 0]) * 4096), round(float(U[i, j, 1]) * 4096))
                if h in k: pa[r(i)] = r(k[h])
                else: k[h] = i
        isla = np.array([r(i) for i in range(len(T))]); arb = {j: (np.nonzero(isla == j)[0],) for j in set(isla)}; arb = {j: (i[0], BVHTree.FromPolygons(V.tolist(), T[i[0]].tolist())) for j, i in arb.items()}; todo = BVHTree.FromPolygons(V.tolist(), T.tolist())
        n = np.array([[p.normal[:]] for p in q.data.polygons]).reshape(-1, 3); l = q.data.uv_layers[0].data
        for p in q.data.polygons:
            c = p.center + p.normal * .03; h = todo.ray_cast(c, -p.normal, .12); i = h[2] if h[0] is not None else todo.find_nearest(p.center)[2]; idx, a = arb[isla[i]]
            for li in p.loop_indices:
                co, _, i2, _ = a.find_nearest(q.data.vertices[q.data.loops[li].vertex_index].co); t = idx[i2]; A, B, C = V[T[t]]; v0, v1, v2 = B - A, C - A, np.array(co) - A; d00, d01, d11, d20, d21 = v0 @ v0, v0 @ v1, v1 @ v1, v2 @ v0, v2 @ v1; de = d00 * d11 - d01 * d01 or 1e-12; f = (d11 * d20 - d01 * d21) / de; g = (d00 * d21 - d01 * d20) / de; l[li].uv = (U[t][0] * (1 - f - g) + U[t][1] * f + U[t][2] * g).tolist()
        alisa(q, 80); sal.append((z, q))
    return sal
def entrega(id, piezas, lado=512, sombra=.75, **meta):
    for z in piezas:
        if 'sombra' not in z.alto.data.attributes: z.alto.data.attributes.new('sombra', 'FLOAT', 'POINT').data.foreach_set('value', np.ones(len(z.alto.data.vertices), np.float32))
        print('  ', z.nombre, 'alto', len(z.alto.data.polygons), 'bajo', sum(len(p.vertices) - 2 for p in z.bajo.data.polygons))
    if os.environ.get('GUARDA'): bpy.ops.wm.save_as_mainfile(filepath=os.path.expanduser('~/alh/tmp/rif/ult.blend'))
    desdobla2(piezas, lado); di('desdoblado'); f = hornea2(piezas, lado, sombra); di('horneado'); lej = lejano(piezas); ws = []
    for l in ([(z, z.bajo) for z in piezas], lej):
        p = []; w = []; er = []
        for z, o in l:
            a = P(o); a = np.stack([a[:, 0], a[:, 2], -a[:, 1]], 1); q, e = pesos(a, *z.anda(a)) if z.anda else (np.zeros(len(a)), np.zeros(len(a))); p.append(a); w.append(q); er.append(e)
        ws.append((np.vstack(p), np.hstack(w))); e = np.hstack(er); print('   paso: error medio %.3f máx %.3f' % (e.mean(), e.max()))
    dup = [copia(z.bajo, 'c') for z in piezas]; cerca = une(dup) if len(dup) > 1 else dup[0]; far = une([q for _, q in lej]); guarda(id, cerca, far, f, **meta); r = f'{RAIZ}/gen/modelos/{id}/malla.json'; j = json.load(open(r))
    if any(np.any(w) for _, w in ws): j['paso'] = [np.round(w[cKDTree(p).query(np.array(n['p']).reshape(-1, 3))[1]], 3).tolist() for (p, w), n in zip(ws, j['niveles'])]
    json.dump(j, open(r, 'w')); di('guardado')
# ---------------------------------------------------------------- cabeza, manos y pies
def expuesto(o, n=48, lejos=.25):
    """parte de cielo que ve cada cara (0 = cara interior)"""
    from mathutils.bvhtree import BVHTree
    v = P(o); fs = [list(p.vertices) for p in o.data.polygons]; t = BVHTree.FromPolygons(v.tolist(), fs); r = np.random.default_rng(3).normal(size=(n, 3)); r /= np.linalg.norm(r, axis=1)[:, None]; e = []
    for p in o.data.polygons:
        m = p.normal; c = p.center + m * .0008; k = q = 0
        for d in r:
            d = Vector(d)
            if d.dot(m) < 0: d = -d
            q += d.dot(m); k += d.dot(m) * (t.ray_cast(c, d, lejos)[0] is None)
        e.append(k / q)
    return np.array(e)
def tapa(o, maxi=70, zmin=None):
    """cierra los agujeros pequeños (cuencas, boca) con un abanico de caras mirando hacia fuera"""
    bm = bmesh.new(); bm.from_mesh(o.data); sig = {}; n = []
    for e in bm.edges:
        if e.is_boundary: l = e.link_loops[0]; sig.setdefault(l.link_loop_next.vert, []).append(l.vert)  # al revés que la cara vecina
    while sig:
        v = next(iter(sig)); L = [v]
        while L[-1] in sig:
            q = sig[L[-1]]; w = q.pop()
            if not q: del sig[L[-1]]
            if w is L[0]: break
            if w in L: L = L[:L.index(w) + 1]; continue
            L.append(w)
        z = np.mean([v.co.z for v in L])
        if 2 < len(L) < maxi and (zmin is None or z > zmin):
            m = bm.verts.new(sum((v.co for v in L), Vector()) / len(L)); lay = bm.verts.layers.float_vector.get('reposo')
            if lay: m[lay] = sum((v[lay] for v in L), Vector()) / len(L)
            for i in range(len(L)):
                try: bm.faces.new((L[i], L[(i + 1) % len(L)], m))
                except ValueError: pass
            n.append(len(L))
    bm.normal_update(); bm.to_mesh(o.data); bm.free(); return n
gau = lambda x, s: np.exp(-(np.asarray(x) / s) ** 2)
def mezcla(a, b, k): k = np.clip(np.asarray(k, float), 0, 1)[:, None]; return a * (1 - k) + np.asarray(b) * k
def cabeza(c, piel='#b58562', pelo='#1c1512', barba=0, bigote=0, canas=0, cejas=1, calva=0, melena=.009, tris_=460, cubre=None, mujer=False, corte=None, arruga=.5, semilla=1, cuello_hasta=.028, labios=None):
    """barba 0-1 (0,3 = sombra), bigote 0-1, melena = grosor del pelo (0 = sin pelo), cubre(p reposo)->bool: caras tapadas que se quitan"""
    ce, cz = c.r[c.jo[c.hu['eye.L']['head']]].mean(0), c.r[c.jo[c.hu['neck01']['head']]].mean(0); zc = cz[2] - cuello_hasta; e = c.v0[:, 1].max() - ce[2]; k = e / .108
    bn = c.zona('head', 'neck', 'jaw', 'special', 'eye', 'oris', 'levator', 'temporalis', 'orbicularis', 'risorius', 'oculi', 'tongue'); r = c.r
    o = c.malla('cabeza', lambda f: r[f, 2].mean() > zc and abs(r[f, 0]).max() < .115 and bn[f].mean() > .12); oj = c.malla('ojos', grupo=['helper-l-eye', 'helper-r-eye']); j = une([copia(o, 'x'), copia(oj, 'y')]); ex = expuesto(j)[:len(o.data.polygons)]; borra(j)
    bm = bmesh.new(); bm.from_mesh(o.data); bm.faces.ensure_lookup_table(); q = atributo(o, 'reposo'); fuera = [f for f in bm.faces if ex[f.index] < .05 or (cubre is not None and all(cubre(np.array([q[v.index] for v in f.verts]))))]; bmesh.ops.delete(bm, geom=fuera, context='FACES'); bm.to_mesh(o.data); bm.free(); sin_islas(o, .05); base = copia(o, 'cab_base'); tapa(base, zmin=ce[2] - .10 * k)
    tapa(o, 14); subdivide(o); q = atributo(o, 'reposo'); x, y, z = q.T; X = abs(x); ex_, ey, ez = ce; bz = c.r[c.jo[c.hu['oris01']['head']]].mean(0)[2]; bz = (bz + c.r[c.jo[c.hu['oris05']['head']]].mean(0)[2]) / 2 - .001; nz = c.r[c.jo[c.hu['levator06.L']['head']]].mean(0)[2]; cara = suave(-.055, -.085, y) if True else 0; yf = y[(X < .01) & (abs(z - bz) < .01)].min()
    A = np.broadcast_to(hexa(piel), (len(q), 3)).copy(); R = ruido((64, 64), 3, semilla)[(np.clip((z - z.min()) * 200, 0, 63)).astype(int), (np.clip((x + .12) * 260, 0, 63)).astype(int)]; A *= 1 + .035 * R[:, None]; pi = hexa(piel); rojo = pi * [1.12, .72, .62]; som = pi * [.60, .47, .42]; luz = np.minimum(pi * [1.18, 1.17, 1.15], .8); pe = hexa(pelo); gris = hexa('#cfcac0'); kc = np.clip(canas + .10 * canas * ruido((53, 53), 1.0, semilla + 9)[((z - z.min()) * 300).astype(int) % 53, ((x + .2) * 300).astype(int) % 53], 0, 1)[:, None] ** 1.6; pec = pe * (1 - kc) + gris * kc
    d = cara
    A = mezcla(A, rojo, .42 * d * np.hypot(gau(X - .045 * k, .022), 0) * gau(z - nz - .004, .022)); A = mezcla(A, rojo, .5 * d * gau(x, .014) * gau(z - nz, .013)); A = mezcla(A, luz, .35 * d * gau(X, .035) * gau(z - ez - .055 * k, .022)); A = mezcla(A, luz, .3 * d * gau(X, .006) * gau(z - ez + .018, .02))
    A = mezcla(A, som, .60 * d * gau(X - ex_, .019) * gau(z - ez - .001, .012)); A = mezcla(A, som, .30 * arruga * d * gau(X - ex_, .017) * gau(z - ez + .019, .006)); A = mezcla(A, som, .55 * arruga * d * gau(X - .024 - (nz - z) * .35, .0045) * suave(nz + .006, nz - .004, z) * suave(bz - .012, bz + .002, z)); A = mezcla(A, som, .35 * d * gau(X, .012) * gau(z - nz + .014, .004)); A = mezcla(A, som, .25 * arruga * d * suave(.05, .02, X) * (gau(z - ez - .045, .0022) + gau(z - ez - .058, .0022) + gau(z - ez - .070, .002)))
    # labios
    lab = hexa(labios) if labios else pi * [.80, .50, .47] if not mujer else pi * [.86, .42, .40]; an = .025 * k; h = .0075 * np.sqrt(np.clip(1 - (X / an) ** 2, 0, 1)); A = mezcla(A, lab, .85 * d * suave(h + .0025, h - .001, abs(z - bz + .0005)) * (X < an)); A = mezcla(A, pi * .16, .85 * d * gau(z - bz - .0005, .0017) * suave(an, an * .8, X))
    # pelo de la cara
    B = np.zeros(len(q)); g = 1 + .16 * ruido((97, 97), 1.1, semilla + 5)[(np.clip((z - z.min()) * 420, 0, 1e9)).astype(int) % 97, ((x + .2) * 500).astype(int) % 97]
    if barba:
        lin = bz + .002 + .55 * np.clip(X - .030, 0, .04) + suave(.045, .066, X) * .03; b = suave(lin + .006, lin - .008, z) * suave(cz[2] + .012, cz[2] + .035, z + .1 * np.clip(-y - .10, 0, .05)) * suave(-.015, -.035, y); b = b * (1 - .9 * suave(h + .004, h, abs(z - bz)) * (X < an)) * (1 - suave(-.062, -.048, y) * suave(bz + .010, bz + .026, z)); B = np.maximum(B, b * barba)
    if bigote: b = d * suave(.031, .024, X) * gau(z - (bz + .0125 - X * .12), .0055) * 1.3; B = np.maximum(B, np.clip(b, 0, 1) * bigote)
    A = mezcla(A, pec, np.clip(B * g, 0, .96)); no = np.empty(len(q) * 3, np.float32); o.data.vertices.foreach_get('normal', no); no = no.reshape(-1, 3); p = P(o); largo = np.zeros(len(q))
    if barba > .5: largo += .009 * barba * B * suave(.012, .022, np.hypot(X * .5, z - bz))
    if bigote > .5: largo += .003 * suave(.3, .9, B) * suave(bz + .003, bz + .008, z)
    # cejas
    cy = ez + .0185 * k + .0035 * gau(X - ex_ - .006, .012) - .06 * np.clip(X - ex_ - .010, 0, .05) - .16 * np.clip(.016 - X, 0, .02); w = .0042 * suave(.052, .030, X) * suave(.006, .012, X); ce_ = d * suave(1.3, .6, abs(z - cy) / np.maximum(w, 1e-4)) * (X < .053) * (X > .006); A = mezcla(A, pe * (1 - canas * .4) + gris * canas * .4, np.clip(ce_ * cejas * g, 0, .92))
    # pestañas: línea oscura en el borde del ojo
    rz = np.hypot((X - ex_) / .0165, (z - ez) / .0062); A = mezcla(A, pi * .22, .75 * d * gau(rz - 1.0, .22) * (.45 + .55 * (z > ez)))
    if melena:
        fi = np.degrees(np.arctan2(X, -(y - ey - .07))); ln = np.interp(fi, [0, 25, 45, 62, 80, 100, 130, 180], np.array([.066, .068, .058, .030, -.012, -.030, -.040, -.050]) * k) + ez + calva * .03; H = suave(ln - .002, ln + .006, z + .002 * R); or_ = gau(X - .078 * k, .012) * gau(z - ez + .005, .030) * gau(y - ey - .105, .03); H *= 1 - np.clip(or_ * 1.5, 0, 1); me = .75 + .25 * np.sin(260 * x + 60 * y + 3 * R); A = mezcla(A, pec * me[:, None], H); largo += melena * H * (1 + .12 * R)
        # el pelo también engorda la malla de base
    ponP(o, p + no * largo[:, None]); color(o, A); s = pliegues(o, 2.2, (2, 8), (.7, 1.12)); viste(o, liso('piel', 'mate'))
    qb = atributo(base, 'reposo'); pb = P(base); nb = np.empty(len(pb) * 3, np.float32); base.data.vertices.foreach_get('normal', nb); _, i = cKDTree(q).query(qb); ponP(base, pb + nb.reshape(-1, 3) * largo[i][:, None])
    # ojos
    subdivide(oj); q = atributo(oj, 'reposo'); r_ = np.hypot(abs(q[:, 0]) - ex_, q[:, 2] - ez + .0006); C = np.broadcast_to(hexa('#cfc6b8'), (len(q), 3)).copy(); C *= (1 - .45 * suave(.004, .013, abs(abs(q[:, 0]) - ex_)))[:, None]; C = mezcla(C, hexa('#3a2415'), suave(.0068, .0055, r_)); C = mezcla(C, hexa('#0b0706'), suave(.0034, .0024, r_)); C = mezcla(C, hexa('#ffffff'), .8 * gau(np.hypot(q[:, 0] - np.sign(q[:, 0]) * ex_ + .002, q[:, 2] - ez - .0025), .0012)); C *= (1 - .5 * suave(ez, ez + .006, q[:, 2]))[:, None]; color(oj, C); viste(oj, bpy.data.materials['piel'] if False else o.data.materials[0]); oj.data.attributes.new('sombra', 'FLOAT', 'POINT').data.foreach_set('value', np.ones(len(q), np.float32)); hi = une([o, oj]); hi.name = 'cabeza'
    cen = np.array([0, ey, 0]); G = c.G['head']; g4 = lambda p: p
    cen = (np.append([0, ey + .06, ez - .02], 0) @ np.eye(4))[:3]; H4 = c.G['head']; w2b = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]]); Rb = w2b @ H4[0] @ w2b.T; tb = w2b @ H4[1] + c.mv; cen = Rb @ cen + tb; fr = Rb @ np.array([0, -1, -.15])
    def hincha(o, s_): v = P(o) - cen; n_ = np.linalg.norm(v, axis=1)[:, None]; g = 1 + 1.1 * suave(.35, .85, (v / n_) @ fr)[:, None]; ponP(o, cen + (v * g if s_ > 0 else v / g))
    inf = copia(base, 'inf'); hincha(inf, 1); bajo = reduce_a(inf, tris_); hincha(bajo, -1); borra(inf); print('   tapas', tapa(bajo, 16)); normales_de(bajo, hi, .6); rb = cKDTree(P(base)); qb = atributo(base, 'reposo')
    def eti(ce_, n): q = qb[rb.query(ce_)[1]]; return np.where(q[:, 1] > ey + .115, np.where(q[:, 0] > 0, 1, 2), 0)
    borra_despues.append(base); return Pieza(hi, bajo, 2.5, eti, lejos=26, saca=.009, nombre='cabeza', escala={1: .42, 2: .42})
borra_despues = []
empieza = lambda a, pre: np.array([str(q).startswith(pre) for q in a])
def atributo_cerca(o, p): return atributo(o, 'reposo')[cKDTree(P(o)).query(p)[1]]
def mano(c, l, piel='#b58562', tris_=130, hasta=.10, anda=None, color_=None, lejos=0):
    """mano y muñeca (hasta `hasta` m por encima de la muñeca, para meterse en la manga)"""
    w = c.p('wrist.' + l); d = c.p('lowerarm01.' + l) - w; d /= np.linalg.norm(d); v = c.b; ok = np.char.endswith(c.dom.astype(str), '.' + l) & empieza(c.dom, ('wrist', 'finger', 'metacarpal', 'lowerarm')); o = c.malla('mano' + l, lambda f: ok[f].all() and ((v[f] - w) @ d).mean() < hasta); base = copia(o, 'm'); subdivide(o); p = P(o); pi = hexa(piel); A = np.broadcast_to(pi, (len(p), 3)) * (1 + .05 * ruido((len(p),), 2)[:, None]); t = (p - w) @ -d; A = mezcla(A, pi * [1.02, .72, .62], .35 * suave(.09, .15, t)); color(o, A); pliegues(o, 3, (2, 6), (.6, 1.15)); viste(o, liso('mano', 'mate')); b = reduce_a(base, tris_); borra(base); normales_de(b, o, .4); L = c.p('finger2-1.' + l) - c.p('finger5-1.' + l); pal = np.cross(d, L); pal /= np.linalg.norm(pal); return Pieza(o, b, .8, lambda ce, n: (n @ pal > 0).astype(int), anda or brazo(l), lejos, .006, 'mano ' + l)
def pie(c, l, piel='#a97b5a', hasta=.33, tris_=110, anda=None, descalzo=False, lejos=0):
    ok = np.char.endswith(c.dom.astype(str), '.' + l) & empieza(c.dom, ('foot', 'toe', 'lowerleg')); v = c.b; kn = c.p('lowerleg01.' + l); an_ = c.p('foot.' + l); ej = (kn - an_) / np.linalg.norm(kn - an_); o = c.malla('pie' + l, lambda f: ok[f].all() and ((v[f] - an_) @ ej).mean() < (hasta - .07 if hasta < 1 else .30)); base = copia(o, 'm'); subdivide(o); p = P(o); pi = hexa(piel); A = np.broadcast_to(pi, (len(p), 3)) * (1 - .25 * suave(.05, .0, p[:, 2]))[:, None]; color(o, A); pliegues(o, 3, (2, 6), (.6, 1.15)); viste(o, liso('pie', 'mate')); b = reduce_a(base, tris_); borra(base); normales_de(b, o, .4); a = c.p('foot.' + l); return Pieza(o, b, .8 if descalzo else .45, lambda ce, n: (n[:, 0] > 0).astype(int), anda or pierna(l), lejos, .007, 'pie ' + l)
def zapato(c, l, tinte='#d9a93c', suela='#6b4a2c', tipo='babucha', tris_=100, codigo='mate', anda=None, lejos=8):
    """babucha (talón pisado, punta) o zapato/bota cerrado, modelado alrededor del pie"""
    ok = np.char.endswith(c.dom.astype(str), '.' + l) & empieza(c.dom, ('foot', 'toe')); q = c.b[c.cuerpo][ok[c.cuerpo]]; a = c.p('foot.' + l); t = c.p('finger' if False else 'toe3-1.' + l) if 'toe3-1.' + l in c.hu else q[q[:, 1].argmin()]; f = np.array([t[0] - a[0], t[1] - a[1]]); f /= np.linalg.norm(f); lat = np.array([-f[1], f[0]]); s = q[:, :2] @ f; w = q[:, :2] @ lat; s0, s1 = s.min(), s.max(); L = s1 - s0; N = 15; an = []; punta = .035 if tipo == 'babucha' else .012
    for i in range(N):
        u = i / (N - 1); x = s0 - .008 + u * (L + .008 + punta); k = abs(s - np.clip(x, s0 + .01, s1 - .012)) < .016; e = w[k & (q[:, 2] < .08)] if (k & (q[:, 2] < .08)).any() else w; c0 = (e.max() + e.min()) / 2; m = (e.max() - e.min()) / 2 + .006; h = q[k, 2].max() + .006 if k.any() else .04
        if x > s1 - .02: v = np.clip((x - s1 + .02) / (.02 + punta), 0, 1); m *= math.sqrt(max(1 - v ** 1.6, .01)); h = h * (1 - v) + .014 * v
        if x < s0 + .02: v = np.clip((s0 + .02 - x) / .028, 0, 1); m *= math.sqrt(max(1 - v ** 2, .05))
        if tipo == 'babucha': h = min(h, .026 + .075 * float(suave(.36, .50, u))) if u < .52 else min(h, .085)
        elif tipo == 'zapato': h = min(h, .072 if u < .45 else .085)
        elif tipo == 'salon': h = min(h, .058 - .026 * float(suave(.05, .30, u)) if u < .52 else .032 + .034 * float(suave(.52, .66, u))); m -= .003
        an.append((x, c0, m, max(h, .012)))
    K = 14; V = []; col = []; T = hexa(tinte); S = hexa(suela)
    for x, c0, m, h in an:
        for j in range(K):
            g = 2 * math.pi * j / K; cx, sz = math.cos(g), math.sin(g); cx = math.copysign(abs(cx) ** .8, cx); z = h * .5 + h * .5 * math.copysign(abs(sz) ** .75, sz) if sz > 0 else max(0, h * .5 + h * .5 * sz * 1.6); z = min(max(z, 0), h); p = f * x + lat * (c0 + m * cx * (1.0 if z > .008 else 1.03)); V.append([p[0], p[1], z + .001])
    Fc = [[i * K + j, i * K + (j + 1) % K, (i + 1) * K + (j + 1) % K, (i + 1) * K + j] for i in range(N - 1) for j in range(K)] + [list(range(K))[::-1], [(N - 1) * K + j for j in range(K)]]
    me = bpy.data.meshes.new('zapato' + l); me.from_pydata(V, [], Fc); o = bpy.data.objects.new('zapato' + l, me); bpy.context.collection.objects.link(o); activa(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); base = copia(o, 'z'); subdivide(o, 2); p = P(o); A = np.where((p[:, 2] < .011)[:, None], S, T); s = p[:, :2] @ f; A = A * (1 - .25 * suave(.03, .0, p[:, 2])[:, None]); A = mezcla(A, S * .6, .8 * gau(p[:, 2] - .012, .002)) if tipo not in ('babucha', 'salon') else mezcla(A, S, .6 * gau(p[:, 2] - .011, .002)); color(o, A); viste(o, liso('cuero', codigo, sombra=False)); recorta(base, lambda x, y, z: z < .004); b = reduce_a(base, tris_); borra(base); alisa(b, 60); return Pieza(o, b, .8, lambda ce, n: np.zeros(len(ce), int), anda or pierna(l), lejos, .012, 'zapato ' + l)
def ropa(o, reposo, tubos, tris_, mat, luz=.8, anda=None, lejos=60, normal=.55, cuida=None, saca=.028, sub=1, contraste=5, quien=None, girado=(), lupa=None):
    """convierte la prenda simulada en pieza: uv de tela según el tubo más cercano (antes de simular), islas delante/detrás, malla ligera"""
    D = np.stack([t.coord(reposo)[2] for t in tubos], 1); q = D.argmin(1) if quien is None else quien(reposo, D); C = [t.coord(reposo) for t in tubos]; u = np.choose(q, [k[0] for k in C]); v = np.choose(q, [k[1] for k in C]); per = np.choose(q, [np.full(len(u), np.pi * (t.a.max() + t.b.max()) / 2) for t in tubos])
    b0 = copia(o, 'b0'); n = len(o.data.loops); vi = np.empty(n, np.int32); o.data.loops.foreach_get('vertex_index', vi); po = np.empty(len(o.data.polygons), np.int32); o.data.polygons.foreach_get('loop_start', po); tt = np.empty(len(o.data.polygons), np.int32); o.data.polygons.foreach_get('loop_total', tt); cara = np.repeat(np.arange(len(po)), tt); U = u[vi].copy(); Vv = v[vi].copy(); pr = vi[po][cara]; dq = q[vi] != q[pr]  # caras a caballo: siguen a su primer vértice
    for i in range(len(tubos)):
        m = dq & (q[pr] == i); U[m] = C[i][0][vi[m]]; Vv[m] = C[i][1][vi[m]]
    alt = np.abs(U - U[po][cara]) > per[pr]; U = np.where(alt, U + np.sign(U[po][cara] - U) * 2 * per[pr], U); l = o.data.uv_layers.new(name='tela'); l.data.foreach_set('uv', np.stack([U, Vv], 1).astype(np.float32).ravel())
    if callable(mat):
        for k_, w_ in (('q', q.astype(float)), ('u', u), ('v', v)): o.data.attributes.new(k_, 'FLOAT', 'POINT').data.foreach_set('value', w_.astype(np.float32))
        o.data.attributes.new('reposo', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', reposo.astype(np.float32).ravel())
    pliegues(o, contraste); subdivide(o, sub) if sub else None
    if callable(mat):
        A = lambda k_: atributo(o, k_, 'value', 1); col, cod = mat(atributo(o, 'reposo'), A('u'), A('v'), np.round(A('q')).astype(int)); color(o, col); color(o, np.repeat(np.broadcast_to(np.asarray(cod, float), (len(o.data.vertices),))[:, None], 3, 1), 'cod'); mat = liso('pintado', 0); nt = mat.node_tree; ac = nt.nodes.new('ShaderNodeAttribute'); ac.attribute_name = 'cod'; ac.name = 'cod'
    viste(o, mat); b1 = copia(b0, 'b1')
    if lupa is not None:  # agranda la zona que importa mientras se reduce, para que se quede con más caras
        cl, Rl, kl = lupa; cl = np.asarray(cl, float); rr = np.linspace(0, 6, 4000); ff = rr * (1 + kl * np.exp(-(rr / Rl) ** 2)); d = P(b1) - cl; r_ = np.linalg.norm(d, axis=1); ponP(b1, cl + d * (1 + kl * np.exp(-(r_ / Rl) ** 2))[:, None])
    b = reduce_a(b1, tris_, cuida, .1); borra(b1)
    if lupa is not None: d = P(b) - cl; r_ = np.linalg.norm(d, axis=1); ponP(b, cl + d * (np.interp(r_, ff, rr) / np.maximum(r_, 1e-9))[:, None])
    normales_de(b, o, normal); b0p = P(b0); k = cKDTree(b0p); borra(b0); lado = (np.abs(u) > per / 2).astype(int)
    for i, corte in girado: lado = np.where(q == i, (u > 0).astype(int), lado)  # estas se abren por delante y por detrás
    e = q * 2 + lado; kv = cKDTree(b0p)
    def anda2(p):
        i = kv.query(np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1))[1]; a = np.zeros(len(p)); h = np.zeros(len(p))
        for j, g in enumerate(anda):
            if g: x, y = g(p, u[i], v[i]); a = np.where(q[i] == j, x, a); h = np.where(q[i] == j, y, h)
        return a, h
    return Pieza(o, b, luz, lambda ce, n: e[k.query(ce)[1]], anda2 if isinstance(anda, (list, tuple)) else anda, lejos, saca)
def manga_anda(l, fuerza=.26, a=.10, b=.32): return lambda p, u, v: (0 * p[:, 0], (-1 if l == 'L' else 1) * fuerza * suave(a, b, v))
def falda_t(*k): return lambda p, u, v: falda(*k)(p)
def alturas(o, zs, x=.06, atras=True, nada=.1):
    """fondo (y) de la ropa ya caída a varias alturas, por detrás o por delante"""
    p = P(o); r = []
    for z in zs: k = (abs(p[:, 0]) < x) & (abs(p[:, 2] - z) < .025); r.append((p[k, 1].max() if atras else p[k, 1].min()) if k.any() else nada)
    return np.array(r)
def capucha(c, o, mat, tris_=170, largo=.36, cuello=.088, lejos=14, anda=None, delante=.085):
    """capucha caída a la espalda, con su vuelta alrededor del cuello"""
    n = c.p('neck01'); z0 = n[2] + .012; ys = alturas(o, [z0 - .06, z0 - .16, z0 - .27, z0 - largo]); ys = np.maximum.accumulate(np.minimum(ys, .2)); f = np.linspace(0, 2 * np.pi, 41); se = np.sin(f); co = -np.cos(f)  # co=-1 delante
    aro = np.stack([cuello * se, n[1] + .012 + co * np.where(co < 0, delante + .012, .082), z0 - .028 * (1 - co) + .012 * se ** 2 - .015 * np.maximum(-co, 0) ** 6], 1); an = Tubo(aro, .016 + .010 * (co + 1) / 2, .022 + .008 * (co + 1) / 2, lado=(0, 0, 1), k=12, n=70)
    bo = Tubo([[0, n[1] + .06, z0 + .012], [0, ys[0] + .022, z0 - .05], [0, ys[1] + .030, z0 - .16], [0, ys[2] + .024, z0 - .27], [0, ys[3] + .012, z0 - largo]], [.085, .120, .118, .075, .010], [.022, .034, .036, .028, .010], k=48, n=22, ondas=lambda t, g: 1 + .10 * np.sin(3 * g + 5 * t) * suave(0, .3, t) + .05 * np.sin(7 * g - 9 * t))
    h = volumen([an, bo], .009, 4, 'capucha'); r = P(h); return ropa(h, r, [bo, an], tris_, mat, .85, anda, lejos, saca=.012, contraste=5, quien=lambda p, D: np.where(p[:, 1] > n[1] + .06, 0, 1))
def manga(c, l, r=(.10, .10, .105, .12), hasta=.05, dentro=.08, corte=.01, f=1.0):
    """tubo de una manga desde el hombro hasta la muñeca (hasta<0 = más corta) y su plano de corte"""
    s = 1 if l == 'L' else -1; h, e, m = c.p('upperarm01.' + l), c.p('lowerarm01.' + l), c.p('wrist.' + l); d = (m - e) / np.linalg.norm(m - e); fin = m + d * hasta
    return Tubo([h + [-dentro * s, 0, 0], h * .5 + e * .5, e, fin], r, np.array(r) * f, lado=(0, 1, 0)), (fin - d * .06, d, .25)
def raya(u, periodo, *tramos):
    """tramos: (desde, hasta) en metros dentro del periodo -> 0/1 con borde suave"""
    u = np.asarray(u) % periodo; return sum(suave(a - .0012, a + .0012, u) * suave(b + .0012, b - .0012, u) for a, b in tramos)
def tinta(k, a, b): k = np.asarray(k)[..., None]; return hexa(a) * (1 - k) + hexa(b) * k

def juntos(pose, abre=.06):
    """dedos juntos: siguen la dirección de la muñeca"""
    p = dict(pose)
    for l in 'LR':
        w = 'wrist.' + l
        if w not in p: continue
        d = np.array(p[w], float); d /= np.linalg.norm(d); lat = np.array([0, 0, 1.0]) if abs(d[1]) > .7 else np.array([0, 1.0, 0]); lat = lat - d * (lat @ d)
        for k in range(2, 6): p[f'finger{k}-1.{l}'] = d + lat * abre * (3.4 - k)
    return p
def suelo(): bpy.ops.mesh.primitive_plane_add(size=4, location=(0, 0, 0)); o = bpy.context.object; o.name = 'suelo'; o.hide_render = True; return o
def chilaba(c, fin, hem=.13, boca=(.10, .10, .105, .12), ancho=1.0, cuadros=62, dobla=2, onda=1.0, cuello=1.465, giro1={}, sube=(0, 0, 0), mas=(), cu_=(3, 26)):
    """chilaba o túnica simulada sobre el cuerpo; devuelve prenda, posiciones de reposo y sus tubos"""
    cu = mueve(c, ABRE, fin, giro1=giro1, sube=sube, cuadros=cu_); c.mv = np.zeros(3); c.posa(ABRE); e = c.p('neck01')[2] / 1.465; z = np.array([1.50, 1.44, 1.40, 1.30, 1.10, .9, .6, .3, .10]) * e; w = np.r_[1, 1, 1, np.full(6, ancho)]
    T = Tubo([[0, .015, q] for q in z], np.array([.09, .115, .195, .225, .235, .25, .28, .31, .33]) * w, np.array([.092, .102, .125, .155, .165, .175, .2, .22, .235]) * w, ondas=lambda t, f: 1 + onda * (.05 * suave(.35, 1, t) * np.cos(9 * f + 1) + .03 * suave(.4, 1, t) * np.cos(5 * f)))
    mi, ci = manga(c, 'L', boca); md, cd = manga(c, 'R', boca); o = volumen([T, mi, md], .015); corta(o, ci, cd, ((0, 0, hem), (0, 0, -1), 2)); nk = c.p('neck01'); agujero(o, (0, nk[1] + .006, 0), .078, .082, 1.36 * e); r = P(o); simula(o, [cu, *mas], cuadros, dobla=dobla); congela(cu); c.posa(fin, giro=giro1); c.mv = np.array(sube, float); plancha(o, 5); return o, r, [T, mi, md], cu
def turbante(c, tinte='#dcd7ca', tris_=230, vueltas=((8, 0, 0), (-7, 5, .012), (12, -9, .024), (-3, 8, .034), (20, 14, .040), (22, -16, .046)), gordo=.013, alto=.022, sube=0, lejos=16, codigo='mate'):
    """rezza: vueltas de tela cruzadas alrededor de la cabeza; ángulos (cabeceo, ladeo) y altura de cada vuelta"""
    H = c.G['head']; w = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]]); Rb = w @ H[0] @ w.T; tb = w @ H[1] + c.mv; ce = c.r[c.jo[c.hu['eye.L']['head']]].mean(0); q = c.r[np.unique(c.caras['body'])]; q = q[(q[:, 2] > ce[2] + .05) & (abs(q[:, 0]) < .12)]; rx = abs(q[:, 0]).max(); y0, y1 = q[:, 1].min(), q[:, 1].max(); cy = (y0 + y1) / 2; ry = (y1 - y0) / 2; f = np.linspace(0, 2 * np.pi, 49); T = []
    for i, (cab, lad, dz) in enumerate(vueltas):
        k = 1 - .28 * max(dz - .02, 0) / .03 * .6; p = np.stack([(rx + gordo * .55) * k * np.sin(f), -(ry + gordo * .55) * k * np.cos(f), 0 * f], 1); M = Matrix.Rotation(math.radians(-cab), 3, 'X') @ Matrix.Rotation(math.radians(lad), 3, 'Y'); p = p @ np.array(M).T + [0, cy, ce[2] + .055 + sube + dz]; T.append(Tubo(p @ Rb.T + tb, alto, gordo * (1 + .1 * math.sin(i * 2)), lado=Rb @ [0, 0, 1], k=14, n=60))
    p = np.array([[0, cy, ce[2] + .055 + sube + d] for d in (0, .03, .05, .066, .076)]) @ Rb.T + tb; T.append(Tubo(p, np.array([1.0, .96, .80, .52, .12]) * rx, np.array([1.0, .96, .80, .52, .12]) * ry, lado=Rb @ [1, 0, 0], k=40, n=12)); o = volumen(T, .005, 1, 'turbante'); r = P(o); R = ruido((128, 128), 2, 4)
    m = tejido('muselina', lambda u, v: (hexa(tinte) * (.84 + .16 * np.cos(2 * np.pi * u / .0115 + 1.2 * R)[..., None])), .046, .046, codigo, 128); z = ropa(o, r, T, tris_, m, 1.1, None, lejos, saca=.014, contraste=12, sub=1); up = Rb @ [0, 0, 1]; pc = Rb @ [0, cy, 0] + tb; z.eti = lambda ce_, n: np.where(n @ up > .75, 2, ((ce_ - pc) @ (Rb @ [0, 1, 0]) > 0).astype(int)); return z
def tapado(c, alto=.050, atras=.0):
    """parte del cráneo que queda bajo el gorro o el turbante"""
    ce = c.r[c.jo[c.hu['eye.L']['head']]].mean(0); return lambda q: q[:, 2] > ce[2] + alto + (atras - alto) * suave(ce[1] + .06, ce[1] + .16, q[:, 1])
# ---------------------------------------------------------------- otras prendas y tocados
def ajusta(c, z, holgura, zonas=TRONCO, minimo=0):
    """semiejes y centro del cuerpo (en la pose actual) a una altura, con holgura"""
    ok = empieza(c.dom, zonas); v = c.b[c.cuerpo][ok[c.cuerpo]]; k = v[abs(v[:, 2] - z) < .02]; a, b = k.min(0), k.max(0); return (a + b) / 2, np.maximum((b - a) / 2 + holgura, minimo)
def torso(c, zs, holgura, zonas=TRONCO, k=48, ondas=None, extra=0):
    """tubo pegado al cuerpo entre alturas (de arriba abajo) con holgura (número o lista)"""
    h = np.broadcast_to(np.asarray(holgura, float), (len(zs),)); C, A, B = [], [], []
    for z, q in zip(zs, h): m, s = ajusta(c, z, q, zonas); C.append([0, m[1], z]); A.append(s[0]); B.append(s[1])
    return Tubo(C, A, B, k=k, ondas=ondas)
def camisa(c, fin, bajo=.84, holgura=.022, boca=(.066, .062, .052, .046), hasta=.045, cuello=1.462, cuadros=52, dobla=.8, giro1={}, vuelo=.012, escote=-.35, paso=.013, abre=ABRE, cu=None, sube=(0, 0, 0), mas=(), hueco=(.066, .071), pico=0):
    """camisa, blusa o chaqueta: torso ajustado y mangas; devuelve lo mismo que chilaba()"""
    cu = cu or mueve(c, abre, fin, giro1=giro1); c.mv = np.zeros(3); c.posa(abre); e = c.p('neck01')[2] / 1.465; zz = np.array([1.36, 1.26, 1.12, 1.0, .92]) * e; zz = np.r_[zz[zz > bajo + .03], bajo - .05]; t = [ajusta(c, z, holgura + vuelo * i / len(zz) + .016 * (z < .98)) for i, z in enumerate(np.maximum(zz, .87))]
    ce = [[0, .006, 1.50 * e], [0, .008, 1.450 * e], [0, .008, 1.405 * e]] + [[0, m[1], z] for (m, _), z in zip(t, zz)]; A = [.085, .105, .172] + [min(s[0], .245) for _, s in t]; B = [.088, .098, .115] + [s[1] for _, s in t]
    T = Tubo(ce, A, B, k=56, ondas=lambda q, f: 1 + .02 * np.cos(7 * f + 6 * q)); mi, ci = manga(c, 'L', boca, hasta); md, cd = manga(c, 'R', boca, hasta); o = volumen([T, mi, md], paso); corta(o, ci, cd, ((0, 0, bajo), (0, 0, -1), 2)); nk = c.p('neck01'); agujero(o, (0, nk[1] + .006, 0), *hueco, 1.36 * e, pico=pico); r = P(o); simula(o, [cu, *mas], cuadros, dobla=dobla, rigidez=20); congela(cu); c.posa(fin, giro=giro1); c.mv = np.array(sube, float); plancha(o, 5); return o, r, [T, mi, md], cu
def pantalon(c, cu, fin, bajo=.055, cadera=.018, pierna_=(.108, .088, .080, .082), cintura=1.02, cuadros=40, dobla=.8, paso=.013, desde=None, alto_cintura=None, largo=None, mas=()):
    """pantalón: cadera y dos perneras, sujeto por la cintura. cu: cuerpo ya quieto"""
    e = c.p('upperleg01.L')[2] / .912; zs = np.array([cintura + .05, cintura, .96, .90, .84]) * e; m = [ajusta(c, z, cadera) for z in zs]; T = Tubo([[0, a[1], z] for (a, _), z in zip(m, zs)], [s[0] for _, s in m], [s[1] for _, s in m], k=48); L = [T]; cor = [((0, 0, cintura * e), (0, 0, 1), 1)]
    for l in 'LR':
        h, k, f = c.p('upperleg01.' + l), c.p('lowerleg01.' + l), c.p('foot.' + l); s = 1 if l == 'L' else -1; d = (f - k) / np.linalg.norm(f - k); fin_ = f + d * (f[2] - bajo) / max(-d[2], .2); L.append(Tubo([h + [-.006 * s, 0, .02], h * .5 + k * .5 + [0, -.006, 0], k, fin_ + d * .04], pierna_, np.array(pierna_) * 1.04, k=32)); cor.append((fin_, d, .16))
    o = volumen(L, paso); corta(o, *cor); r = P(o); zc = cintura * e; simula(o, [cu, *mas], cuadros, dobla=dobla, rigidez=20, fija=lambda p: (p[:, 2] > zc - .03).astype(float)); plancha(o, 3); return o, r, L
def pierna_t(l, f=.36): return lambda p, u, v: pierna(l, f)(p)
def quien_pantalon(p, D): return np.where((D[:, 0] < 1.08) & (p[:, 2] > .86), 0, np.where(p[:, 0] > 0, 1, 2))
def cadera_t(f=.36): return lambda p, u, v: (f * np.tanh(p[:, 0] / .05) * suave(.96, .80, p[:, 1]), 0 * p[:, 0])
def anda_pant(f=.36): return [cadera_t(f), pierna_t('L', f), pierna_t('R', f)]
def torneado(perfil, lados=48, nombre='torno'):
    """superficie de revolución (radio, alto) alrededor de Z"""
    V = [[r * math.cos(2 * math.pi * j / lados), r * math.sin(2 * math.pi * j / lados), z] for r, z in perfil for j in range(lados)]; n = len(perfil); F = [[i * lados + j, i * lados + (j + 1) % lados, (i + 1) * lados + (j + 1) % lados, (i + 1) * lados + j] for i in range(n - 1) for j in range(lados)]; me = bpy.data.meshes.new(nombre); me.from_pydata(V, [], F); o = bpy.data.objects.new(nombre, me); bpy.context.collection.objects.link(o); activa(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=.0004); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); t = max(o.data.polygons, key=lambda f: f.center.z + .2 * f.normal.z * 0); o.data.flip_normals() if t.normal.z < 0 else None; return o
def en_cabeza(c, o, sube=0, cabeceo=0, ladeo=0, atras=0, escala=(1, 1)):
    """coloca sobre la cabeza un objeto hecho con el centro del cráneo en el origen y la base a la altura de la frente"""
    H = c.G['head']; w = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]]); Rb = w @ H[0] @ w.T; tb = w @ H[1] + c.mv; ce = c.r[c.jo[c.hu['eye.L']['head']]].mean(0); q = c.r[np.unique(c.caras['body'])]; q = q[(q[:, 2] > ce[2] + .05) & (abs(q[:, 0]) < .12)]; rx = abs(q[:, 0]).max(); cy = (q[:, 1].min() + q[:, 1].max()) / 2; ry = np.ptp(q[:, 1]) / 2
    if escala is None: escala = (1 / rx, 1 / ry)
    M = np.array(Matrix.Rotation(math.radians(-cabeceo), 3, 'X') @ Matrix.Rotation(math.radians(ladeo), 3, 'Y')); p = P(o) * [rx * escala[0], ry * escala[1], 1]; p = p @ M.T + [0, cy + atras, ce[2] + sube]; ponP(o, p @ Rb.T + tb); return Rb
def gorro(c, o, col, tris_, cod='mate', lejos=14, luz=1.0, alto=None, saca=.012, partes=None):
    """tocado: o ya colocado; col(p sin colocar)->color"""
    color(o, col); pliegues(o, 3, (2, 6), (.7, 1.15)); viste(o, liso('gorro', cod)); b = reduce_a(o, tris_); normales_de(b, o, .3); p0 = P(o); n0 = np.empty(len(p0) * 3, np.float32); m = p0.mean(0); return Pieza(o, b, luz, partes or (lambda ce, n: np.where(n[:, 2] > .8, 2, (ce[:, 1] > m[1]).astype(int))), nada, lejos, saca, 'tocado')
def anillo(c, centro, eje, ra, rb, gordo, alto, lado=None, k=10, n=48, nombre='aro', col='#333333', cod='mate', tris_=60, anda=nada, luz=.7, z=None):
    """vuelta de tela, cinturón o faja: aro elíptico de sección aplastada. centro, eje (normal del aro)"""
    e = np.asarray(eje, float); e /= np.linalg.norm(e); l = np.asarray(lado if lado is not None else (1, 0, 0), float); l = l - e * (l @ e); l /= np.linalg.norm(l); m = np.cross(e, l); f = np.linspace(0, 2 * np.pi, n + 1); p = np.asarray(centro) + np.outer(np.cos(f) * ra, l) + np.outer(np.sin(f) * rb, m)
    if z is not None: p[:, 2] += z(p)
    o = Tubo(p, alto, gordo, lado=e, k=k, n=n + 1).objeto(nombre); base = copia(o, 'b'); subdivide(o); color(o, hexa(col) if isinstance(col, str) else col(P(o))); pliegues(o, 3, (2, 5), (.7, 1.15)); viste(o, liso(nombre, cod)); b = reduce_a(base, tris_); borra(base); alisa(b, 50); q = np.asarray(centro); fr = m if abs(m[1]) > abs(l[1]) else l; return Pieza(o, b, luz, lambda ce, n_: ((ce - q) @ fr > 0).astype(int), anda, 0, .012, nombre)
def cuello_camisa(c, col, cod='tela', radio=(.066, .070), alto=.020, sube=-.004, abre=.03, tris_=70, prenda=None):
    n = c.p('neck01')
    if prenda is not None: return vuelta(prenda, n + [0, 0, -.02], (0, -.22, 1), alto, .006, col, cod, 200, nada, .6, -alto * .62, .002, sencillo=max(9, tris_ // 8 + 1))
    o = anillo(c, [0, n[1] + .004, n[2] + sube], (0, -.42, 1), *radio, .006, alto, col=col, cod=cod, tris_=tris_, nombre='cuello', z=lambda p: -abre * np.clip((-(p[:, 1] - n[1]) - .03) / .04, 0, 1) ** 2); return o
def suelta(o, col, cod, tris_, luz=.8, anda=nada, lejos=8, etiq=None, saca=.012, sub=1, contraste=3, base=None):
    """objeto cualquiera (cesta, cubo, borla): col(p)->color"""
    b0 = copia(base or o, 'b0'); subdivide(o, sub) if sub else None; color(o, col(P(o)) if callable(col) else hexa(col)); pliegues(o, contraste, (2, 6), (.65, 1.15)); viste(o, liso('suelto', cod)); b = reduce_a(b0, tris_); borra(b0); alisa(b, 50); return Pieza(o, b, luz, etiq or (lambda ce, n: np.where(abs(n[:, 2]) > .8, 2, (ce[:, 1] > P(o)[:, 1].mean()).astype(int))), anda, lejos, saca, 'suelto')
def tubito(pts, r, k=8, n=None): return Tubo(pts, r, k=k, n=n, lado=(1, .01, .02)).objeto()
PAJA = lambda p0, col='#c6a262': (lambda R: hexa(col) * (1 + .13 * np.sin(np.hypot(p0[:, 0], p0[:, 1]) * 2 * np.pi / .010) + .05 * R)[:, None])(np.random.default_rng(2).normal(size=len(p0)))
def sombrero_paja(c, sube=.062, cabeceo=2, vuelo=.235, tris_=170, borlas='#1d2433', cordon=True, atras=0):
    """sombrero rifeño de palma, ala ancha, con cordones y borlas de lana"""
    v = vuelo; o = torneado([(0, .128), (.035, .126), (.068, .114), (.090, .085), (.101, .045), (.106, .008), (.112, -.001), (.15, -.006), (v * .85, -.020), (v, -.034), (v - .003, -.039), (v * .85, -.026), (.15, -.012), (.104, -.008)], 56, 'sombrero'); subdivide(o); p0 = P(o); r = np.hypot(p0[:, 0], p0[:, 1]); f = np.arctan2(p0[:, 1], p0[:, 0]); C = PAJA(p0)
    if cordon: azul = hexa(borlas); C = mezcla(C, azul, suave(.0075, .004, abs(p0[:, 2] - .016)) * (r < .112)); d = np.abs((f / (np.pi / 2)) % 1 - .5) * np.pi / 2 * r; C = mezcla(C, azul, .95 * suave(.006, .003, d) * (r > .02))
    en_cabeza(c, o, sube, cabeceo, 0, atras, escala=None); z = gorro(c, o, C, tris_, lejos=26, luz=.8, saca=.012); ps = [z]; z.lejana = torneado([(0, .124), (.094, .078), (.112, 0), (v, -.034), (0, -.030)], 6, 'sombrero lejos'); en_cabeza(c, z.lejana, sube, cabeceo, 0, atras, escala=None); q0 = p0.copy()
    zz = np.where(q0[:, 2] > .004, 0, 1); q = P(o); nn = np.empty(len(q) * 3, np.float32); o.data.vertices.foreach_get('normal', nn); k = cKDTree(q); ar = (r[:, None][:, 0] > .108) & (nn.reshape(-1, 3)[:, 2] < -.3); z.eti = lambda ce, n: np.where((n[:, 2] < -.3), 1, 0)
    if cordon:
        B = []
        for g in (45, 135, 225, 315):
            a = math.radians(g); x, y = math.cos(a) * (v - .006), math.sin(a) * (v - .006); b = une([tubito([[x, y, -.030], [x * 1.03, y * 1.03, -.048], [x * 1.03, y * 1.03, -.070]], [.004, .012, .012], 8, 5), tubito([[x * 1.03, y * 1.03, -.066], [x * 1.03, y * 1.03, -.108]], [.007, .013], 8, 4)]); B.append(b)
        b = une(B); en_cabeza(c, b, sube, cabeceo, 0, atras, escala=None); ps.append(suelta(b, borlas, 'mate', 72, .5, lejos=0, etiq=lambda ce, n: np.zeros(len(ce), int)))
    return ps
def cara_lejos(capucha_, cabeza_, centro, rx, rz):
    """de lejos: la ventana de la capucha se cierra y la cara es un óvalo de ocho triángulos justo delante"""
    c = np.asarray(centro, float); b = P(capucha_.bajo); d = np.hypot((b[:, 0] - c[0]) / rx, (b[:, 2] - c[2]) / rz); fr = b[(d < 1.35) & (b[:, 1] < c[1])]; y = float(np.percentile(fr[:, 1], 25)) if len(fr) else c[1] - .08
    def retoca(o):
        q = P(o); d = np.hypot((q[:, 0] - c[0]) / rx, (q[:, 2] - c[2]) / rz); m = (d < 1.12) & (q[:, 1] < c[1] + .02); q[m, 1] = y; ponP(o, q); bm = bmesh.new(); bm.from_mesh(o.data); e = [e for e in bm.edges if e.is_boundary and all(abs(v.co.x - c[0]) < rx * 1.3 and abs(v.co.z - c[2]) < rz * 1.3 for v in e.verts)]; bmesh.ops.holes_fill(bm, edges=e, sides=0); bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.to_mesh(o.data); bm.free()
    capucha_.retoca = retoca; g = np.arange(8) * np.pi / 4 + np.pi / 8; v = [[c[0], y - .022, c[2]]] + [[c[0] + rx * 1.02 * math.cos(a), y - .010, c[2] + rz * 1.02 * math.sin(a)] for a in g]
    me = bpy.data.meshes.new('ovalo'); me.from_pydata(v, [], [[0, 1 + i, 1 + (i + 1) % 8] for i in range(8)]); o = bpy.data.objects.new('ovalo', me); bpy.context.collection.objects.link(o); cabeza_.lejana = o; cabeza_.lejos = 8
def pano_cabeza(c, cu, mat, bajo=1.20, cara=(.055, .072), tris_=300, dz=-.018, cuadros=36, lejos=26, luz=.75, choca=()):
    """paño blanco que envuelve cabeza, cuello y hombros con hueco para la cara"""
    ce = c.r[c.jo[c.hu['eye.L']['head']]].mean(0); tz = c.b[c.cuerpo][:, 2].max(); e = c.p('neck01')[2] / 1.465; m, s = ajusta(c, ce[2] + .045, .016, ('head', 'special', 'temporalis', 'orbicularis', 'oculi')); hm, hs = ajusta(c, 1.33 * e, .03, TRONCO + ('upperarm', 'shoulder')); bm_, bs = ajusta(c, bajo, .035, TRONCO + ('upperarm', 'shoulder'))
    T = Tubo([[0, m[1], tz + .014], [0, m[1], tz + .002], [0, m[1], tz - .03], [0, m[1], ce[2] + .03], [0, m[1] + .01, ce[2] - .05], [0, m[1] + .02, ce[2] - .12], [0, hm[1], 1.40 * e], [0, hm[1], 1.33 * e], [0, bm_[1], bajo - .04]], [.03, .060, s[0] * .97, s[0] + .002, .088, .092, .150, hs[0], bs[0] + .01], [.035, .075, s[1] * .97, s[1] + .002, .112, .112, .125, hs[1] + .015, bs[1] + .02], k=56, ondas=lambda t, f: 1 + .03 * suave(.5, 1, t) * np.cos(8 * f + 2))
    o = volumen([T], .011, 3); corta(o, ((0, 0, bajo), (0, .12, -1), 2)); ventana(o, (0, 0, ce[2] + dz), *cara, hasta=ce[1] + .035); labio(o, (0, ce[1] + .05, ce[2] + dz), *cara); r = P(o); simula(o, [cu, *choca], cuadros, dobla=.6, dist=.006, fija=lambda p: suave(ce[2] - .135, ce[2] - .100, p[:, 2])); plancha(o, 2); return ropa(o, r, [T], tris_, mat, luz, None, lejos, saca=.016, contraste=7, lupa=((0, ce[1] - .02, ce[2] - .02), .13, 1.5)), o
def solo_cara(c, x=.092, arriba=.098, abajo=.115): ce = c.r[c.jo[c.hu['eye.L']['head']]].mean(0); return lambda q: (abs(q[:, 0]) > x) | (q[:, 2] > ce[2] + arriba) | (q[:, 2] < ce[2] - abajo) | (q[:, 1] > ce[1] + .115)
def borde(o, cerca):
    """puntos ordenados del borde abierto de la prenda más próximo a un punto"""
    bm = bmesh.new(); bm.from_mesh(o.data); E = {e for e in bm.edges if e.is_boundary}; mejor = None
    while E:
        e = E.pop(); L = [e.verts[0], e.verts[1]]
        while True:
            g = next((k for k in L[-1].link_edges if k in E), None)
            if g is None: break
            E.discard(g); L.append(g.other_vert(L[-1]))
        p = np.array([v.co[:] for v in L]); d = np.linalg.norm(p.mean(0) - cerca)
        if len(L) > 14 and (mejor is None or d < mejor[0]): mejor = (d, p)
    bm.free(); return mejor[1]
def vuelta(o, cerca, eje, alto=.022, gordo=.007, col='#cccccc', cod='mate', tris_=44, anda=nada, luz=.5, sube=.016, mete=None, sencillo=0):
    """dobladillo vuelto (manga o pernera remangada) que sigue el borde de la prenda"""
    p = borde(o, np.asarray(cerca)); eje = np.asarray(eje, float); eje /= np.linalg.norm(eje); t = np.linspace(0, len(p), 33)[:-1]; q = np.stack([np.interp(t, np.arange(len(p) + 1), np.r_[p[:, i], p[0, i]]) for i in range(3)], 1)
    for _ in range(7 if sencillo else 1): q = (np.roll(q, 1, 0) + 2 * q + np.roll(q, -1, 0)) / 4
    if sencillo: q = np.roll(q, -int(q[:, 1].argmin()), 0)  # la abertura del cuello, delante
    m = q.mean(0); r = q - m; r -= eje * (r @ eje)[:, None]; q = q + r / np.linalg.norm(r, axis=1)[:, None] * (gordo * .35 if mete is None else -mete) - eje * sube; q = np.vstack([q, q[:1]])
    g = Tubo(q, alto, gordo, lado=eje, k=4 if sencillo else 10, n=sencillo or 33).objeto('vuelta'); lat = np.cross(eje, [0, 1, 0] if abs(eje[1]) < .7 else [1, 0, 0]); return suelta(g, col, cod, tris_, luz, anda, 0, lambda ce, n: ((ce - m) @ lat > 0).astype(int) + (2 * (((ce - m) * n).sum(1) - (ce - m) @ eje * (n @ eje) < 0) if sencillo else 0), contraste=0 if sencillo else 3)
def bajo_de(o, z, margen=.05):
    """altura a partir de la cual otra prenda queda tapada por el faldón de o"""
    return borde(o, np.array([0, 0, z]))[:, 2].max() + margen
