# Hornea un vehículo por partes separadas: cada parte ligera sólo «ve» su original, así una rueda no mancha la horquilla.
# Las partes iguales (ruedas, radios, faros) se hornean una vez y se repiten; el nivel lejano es una maqueta propia con su rincón de la misma foto.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from horno import *
import bmesh
from mathutils.bvhtree import BVHTree
from PIL import Image, ImageDraw, ImageFilter, ImageFont
C = os.path.expanduser('~/alh/im/coches/coches/'); CODIGOS = {}
def lin(h):
    if isinstance(h, str): h = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in h]
def mat(nombre, color='#888888', codigo='mate', imagen=None, ruido=0, escala=6, estira=(1, 1, 1), ruido2=0):
    """material plano; ruido oscurece a manchas (0-1), escala en manchas por metro, estira alarga la veta"""
    if nombre in bpy.data.materials: return bpy.data.materials[nombre]
    m = bpy.data.materials.new(nombre); m.use_nodes = True; nt = m.node_tree; pr = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); c = lin(color); pr.inputs['Base Color'].default_value = (*c, 1); CODIGOS[nombre] = codigo; sal = None
    if imagen is not None:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = imagen; t.extension = 'EXTEND'; sal = t.outputs[0]
    for q, e in ((ruido, escala), (ruido2, escala * 7)):
        if not q: continue
        g = nt.nodes.new('ShaderNodeNewGeometry'); mp = nt.nodes.new('ShaderNodeVectorMath'); mp.operation = 'MULTIPLY'; mp.inputs[1].default_value = estira; n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = e; n.inputs['Detail'].default_value = 5; r = nt.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value = 0.3; r.inputs[2].default_value = 0.7; r.inputs[3].default_value = 1 - q; r.inputs[4].default_value = 1
        x = nt.nodes.new('ShaderNodeVectorMath'); x.operation = 'SCALE'; nt.links.new(g.outputs['Position'], mp.inputs[0]); nt.links.new(mp.outputs[0], n.inputs['Vector']); nt.links.new(n.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], x.inputs['Scale'])
        if sal: nt.links.new(sal, x.inputs[0])
        else: x.inputs[0].default_value = c
        sal = x.outputs[0]
    if sal: nt.links.new(sal, pr.inputs['Base Color'])
    return m
def lamina(nombre, a):
    """numpy RGB(A) sRGB 0-1 -> imagen de Blender"""
    h, w = a.shape[:2]; im = bpy.data.images.new(nombre, w, h, alpha=True); b = np.ones((h, w, 4), np.float32); b[..., :3] = a[..., :3]; im.pixels.foreach_set(b[::-1].ravel()); im.pack(); return im
def texto(t, w, h, fondo, tinta, alto=0.7, fuente='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', ancho=0.94, filo=None):
    im = Image.new('RGB', (w * 2, h * 2), fondo); f = ImageFont.truetype(fuente, 200); b = f.getbbox(t); q = Image.new('L', (b[2] - b[0], b[3] - b[1])); ImageDraw.Draw(q).text((-b[0], -b[1]), t, font=f, fill=255); H = int(h * 2 * alto); W = min(int(w * 2 * ancho), int(q.width * H / q.height * 1.15)); q = q.resize((W, H)); im.paste(Image.new('RGB', q.size, tinta), ((w * 2 - W) // 2, (h * 2 - H) // 2), q)
    if filo: ImageDraw.Draw(im).rectangle((4, 4, w * 2 - 5, h * 2 - 5), outline=filo, width=max(3, h // 16))
    return np.asarray(im.resize((w, h), Image.LANCZOS), np.float32) / 255
# --- mallas ---
def malla(nombre, v, c, material=None, uv=None):
    me = bpy.data.meshes.new(nombre); me.from_pydata([tuple(map(float, p)) for p in v], [], [tuple(map(int, f)) for f in c]); o = bpy.data.objects.new(nombre, me); bpy.context.collection.objects.link(o)
    if material: me.materials.append(material)
    if uv is not None:
        l = me.uv_layers.new(name='UVMap').data
        for i, q in enumerate(uv): l[i].uv = q
    return o
def cajon(a, b, material=None, sin='', bisel=0):
    """caja de a a b en ejes de Blender; sin: caras que sobran entre x X y Y z Z (mayúscula = lado positivo)"""
    x, y, z = zip(a, b); v = [(x[i], y[j], z[k]) for k in (0, 1) for j in (0, 1) for i in (0, 1)]; F = dict(z=(0, 2, 3, 1), Z=(4, 5, 7, 6), y=(0, 1, 5, 4), Y=(2, 6, 7, 3), x=(0, 4, 6, 2), X=(1, 3, 7, 5)); return malla('caja', v, [f for k, f in F.items() if k not in sin], material)
def torno(perfil, n=24, material=None, eje='x', cierra=False, giro=0):
    """perfil [(a, r)] alrededor del eje; con a creciente las caras miran hacia fuera; si el perfil se cierra se orienta solo"""
    v = []; c = []; m = len(perfil)
    for i in range(n):
        t = 2 * math.pi * i / n + giro
        for a, r in perfil: v.append(dict(x=(a, math.cos(t) * r, math.sin(t) * r), y=(math.sin(t) * r, a, math.cos(t) * r), z=(math.cos(t) * r, math.sin(t) * r, a))[eje])
    for i in range(n):
        j = (i + 1) % n
        for k in range(m if cierra else m - 1):
            q = (k + 1) % m; f = [i * m + k, j * m + k, j * m + q, i * m + q]
            if perfil[k][1] < 1e-6: f = [i * m + k, j * m + q, i * m + q]
            elif perfil[q][1] < 1e-6: f = [i * m + k, j * m + k, i * m + q]
            c.append(f)
    o = malla('torno', v, c, material); activa(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=1e-5); (cierra or perfil[0][1] < 1e-6 and perfil[-1][1] < 1e-6) and bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); return o
def tubo(p, r, n=6, material=None, cerrado=False, tapas=False, giro=0):
    """tubo por los puntos p; r número o lista"""
    p = [Vector(q) for q in p]; m = len(p); v = []; c = []; r = r if hasattr(r, '__len__') else [r] * m; t0 = (p[1] - p[0]).normalized(); u = t0.orthogonal().normalized()
    for i, q in enumerate(p):
        a = p[i - 1] if i or cerrado else q; b = p[(i + 1) % m] if i < m - 1 or cerrado else q; t = (b - a).normalized(); u = (u - t * u.dot(t)).normalized(); w = t.cross(u); d1 = (q - a).normalized() if q != a else t; co = max(0.5, abs(d1.dot(t)))
        for k in range(n): s = 2 * math.pi * k / n + giro; v.append(q + (u * math.cos(s) + w * math.sin(s)) * r[i] / (co if i and i < m - 1 or cerrado else 1))
    for i in range(m if cerrado else m - 1):
        j = (i + 1) % m
        for k in range(n): l = (k + 1) % n; c.append((i * n + k, i * n + l, j * n + l, j * n + k))
    if tapas: c += [tuple(range(n))[::-1], tuple((m - 1) * n + k for k in range(n))]
    return malla('tubo', v, c, material)
def bola(c, r, n=8, m=5, material=None):
    r = r if hasattr(r, '__len__') else (r, r, r); o = torno([(-math.cos(math.pi * i / m), max(0, math.sin(math.pi * i / m))) if 0 < i < m else (-1 if i == 0 else 1, 0) for i in range(m + 1)], n, material, 'z'); o.data.transform(Matrix.Translation(Vector(c)) @ Matrix.Diagonal((*r, 1))); return o
def junta(*o):
    o = [q for q in o if q]; return une(list(o)) if len(o) > 1 else o[0]
def mueve(o, m): o.data.transform(m); (m.determinant() < 0) and o.data.flip_normals(); return o
def tr(x=0, y=0, z=0): return Matrix.Translation(Vector((x, y, z)))
def rot(g, eje='Z'): return Matrix.Rotation(math.radians(g), 4, eje)
ESPEJO = Matrix.Diagonal((-1, 1, 1, 1))
def corta(o, f, nombre='trozo'):
    """saca de o a un objeto nuevo las caras cuyo centro (y material) cumple f(x,y,z,m)"""
    q = copia(o, nombre); N = [s.material.name if s.material else '' for s in o.material_slots]
    for b, dentro in ((o, True), (q, False)):
        bm = bmesh.new(); bm.from_mesh(b.data); bmesh.ops.delete(bm, geom=[c for c in bm.faces if bool(f(*c.calc_center_median(), N[c.material_index] if N else '')) == dentro], context='FACES'); bm.to_mesh(b.data); bm.free()
    return q
def islas(o):
    """caja (min,max) y caras de cada trozo suelto"""
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); vistos = set(); R = []
    for v in bm.verts:
        if v in vistos: continue
        pila = [v]; isla = []; vistos.add(v); fs = set()
        while pila:
            q = pila.pop(); isla.append(q); fs.update(q.link_faces)
            for e in q.link_edges:
                w = e.other_vert(q)
                if w not in vistos: vistos.add(w); pila.append(w)
        c = np.array([q.co[:] for q in isla]); R.append((c.min(0), c.max(0), len(fs)))
    bm.free(); return R
def normales(bajo, alto):
    """copia al ligero la curva suave del original"""
    activa(bajo); m = bajo.modifiers.new('n', 'DATA_TRANSFER'); m.object = alto; m.use_loop_data = True; m.data_types_loops = {'CUSTOM_NORMAL'}; m.loop_mapping = 'POLYINTERP_NEAREST'; bpy.ops.object.modifier_apply(modifier='n')
def ligero(alto, n, grados=40, suelda=0.0002, curva=False):
    b = copia(alto, 'b'); [b.data.uv_layers.remove(l) for l in list(b.data.uv_layers)]; reduce(b, n, suelda); alisa(b, grados)
    if curva: normales(b, alto)
    return b
def rayo(o):
    d = bpy.context.evaluated_depsgraph_get(); bm = bmesh.new(); bm.from_mesh(o.data); t = BVHTree.FromBMesh(bm); bm.free(); return lambda p, d: t.ray_cast(Vector(p), Vector(d).normalized())[0]
# --- el lote ---
class Lote:
    def __init__(s, id, lado=1024): s.id = id; s.lado = lado; s.P = []; s.masc = {}
    def pon(s, nombre, alto, bajo, uv=1.0, copias=(None,), saca=0.02, grados=40):
        """alto: original (o el propio bajo si es None). copias: matrices donde se repite (None = donde está)."""
        if alto is None: alto = copia(bajo, 'a')
        if not bajo.data.has_custom_normals: alisa(bajo, grados)
        revisa(bajo, nombre); (a0, a1), (b0, b1) = caja(alto), caja(bajo); d = max((a0 - b0).max(), (b1 - a1).max()); d > 0.012 and print('  OJO', nombre, 'se sale', round(float(d), 3))
        s.P.append(dict(n=nombre, a=alto, b=bajo, uv=uv, c=[Matrix.Identity(4) if c is None else c for c in copias], saca=saca))
    def cocina(s, lejos, uv_lejos=0.35, saca_lejos=0.12, retoca=None, sombra=0.35, margen=0.004, codigo=None, **meta):
        cod = lambda n: (codigo(n) if codigo and codigo(n) is not None else CODIGOS.get(n, CODIGOS.get(n.rsplit('.', 1)[0], 'mate'))); D = 12.0
        ent = []
        for p in s.P: # el original entero, para la maqueta lejana
            for m in p['c']: q = copia(p['a'], 'e'); mueve(q, m); ent.append(q)
        entero = junta(*ent); lejos = lejos if isinstance(lejos, list) else [(lejos, saca_lejos)]; nf = len(lejos); [alisa(q[0], 40) for q in lejos]; T = [dict(n=f'lejos{i or ""}', a=None, b=q[0], uv=uv_lejos, c=[Matrix.Identity(4)], saca=q[1]) for i, q in enumerate(lejos)] + s.P # lejos: malla o [(malla, saca)]: las ruedas con saca corta para no chocar con el guardabarros
        for i, p in enumerate(T):
            me = p['b'].data; n = np.empty(len(me.loops) * 3, np.float32); me.corner_normals.foreach_get('vector', n); at = me.attributes.new('nn', 'FLOAT_VECTOR', 'CORNER'); at.data.foreach_set('vector', n); at = me.attributes.new('lote', 'INT', 'FACE'); at.data.foreach_set('value', np.full(len(me.polygons), i, np.int32)); p['d'] = Vector(((i % 5) * D, (i // 5) * D, 0)) if i >= nf else Vector((0, 0, 0))
            if i >= nf: me.transform(Matrix.Translation(p['d'])); p['a'].data.transform(Matrix.Translation(p['d']))
        s.tri = {p['n']: sum(len(q.vertices) - 2 for q in p['b'].data.polygons) * len(p['c']) for p in T}
        B = junta(*[p['b'] for p in T]); desdobla(B, margen)
        lo = np.empty(len(B.data.polygons), np.int32); B.data.attributes['lote'].data.foreach_get('value', lo); uv = B.data.uv_layers[0].data
        for f in B.data.polygons:
            k = T[lo[f.index]]['uv']
            for l in f.loop_indices: uv[l].uv = uv[l].uv * k
        activa(B); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, scale=True, margin=margen, margin_method='FRACTION'); bpy.ops.object.mode_set(mode='OBJECT')
        me = B.data; me.calc_loop_triangles(); nl = len(me.loops); U = np.empty(nl * 2, np.float32); me.uv_layers[0].data.foreach_get('uv', U); U = U.reshape(-1, 2); tl = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('loops', tl); tl = tl.reshape(-1, 3); tp = np.empty(len(me.loop_triangles), np.int32); me.loop_triangles.foreach_get('polygon_index', tp); tq = lo[tp]
        L = s.lado; F = np.zeros((L, L, 4), np.float32); print(s.id, 'uso de la foto %.0f%%' % (50 * np.abs((lambda a, b: a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0])(U[tl[:, 1]] - U[tl[:, 0]], U[tl[:, 2]] - U[tl[:, 0]])).sum()))
        def raster(k, crece):
            im = Image.new('L', (L, L)); d = ImageDraw.Draw(im)
            for t in tl[np.isin(tq, k)]: d.polygon([(U[j, 0] * L, (1 - U[j, 1]) * L) for j in t], fill=255, outline=255)
            return np.asarray(im.filter(ImageFilter.MaxFilter(crece * 2 + 1)) if crece else im) > 127
        quien = np.full((L, L), -1)
        for crece in (0, 1, 2, 4):
            for i in range(len(T)): m = raster([i], crece) & (quien < 0); quien[m] = i
        for i, p in enumerate(T): s.masc[p['n']] = s.masc.get(p['n'], np.zeros((L, L), bool)) | (quien == i)
        for sa in sorted({(p['saca'], i < nf) for i, p in enumerate(T)}):
            lj = sa[1]; sa = sa[0]; k = [i for i, p in enumerate(T) if (i < nf) == lj and p['saca'] == sa]; b = copia(B, 'g'); bm = bmesh.new(); bm.from_mesh(b.data); la = bm.faces.layers.int['lote']; bmesh.ops.delete(bm, geom=[f for f in bm.faces if f[la] not in k], context='FACES'); bm.to_mesh(b.data); bm.free(); activa(b); q = b.modifiers.new('s', 'EDGE_SPLIT'); q.split_angle = math.radians(28); q.use_edge_sharp = False; bpy.ops.object.modifier_apply(modifier='s') # sin esto los rayos se tuercen en las aristas
            if lj: a = entero
            else: a = junta(*[copia(T[i]['a'], 'x') for i in k])
            R = hornea(a, b, L, sa, cod, sombra); m = np.isin(quien, k); F[m] = R[m]; bpy.data.objects.remove(b); (not lj) and bpy.data.objects.remove(a)
        if retoca: F = retoca(F, s.masc)
        fuera = quien < 0; F[fuera, :3] = np.median(F[~fuera, :3], 0); F[fuera, 3] = np.median(F[~fuera, 3])
        co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); vi = np.empty(nl, np.int32); me.loops.foreach_get('vertex_index', vi); N = np.empty(nl * 3, np.float32); me.attributes['nn'].data.foreach_get('vector', N); N = N.reshape(-1, 3); niv = []
        for ks in (range(nf, len(T)), range(nf)):
            P_, N_, U_, I_ = [], [], [], []; base = 0
            for i in ks:
                t = tl[tq == i]; ls, inv = np.unique(t, return_inverse=True); inv = inv.reshape(-1, 3); p = co[vi[ls]] - np.array(T[i]['d']); n = N[ls]
                for m in T[i]['c']: M = np.array(m); q = p @ M[:3, :3].T + M[:3, 3]; w = n @ np.linalg.inv(M[:3, :3]); w /= np.maximum(np.linalg.norm(w, axis=1, keepdims=True), 1e-6); P_.append(q); N_.append(w); U_.append(U[ls]); I_.append((inv[:, ::-1] if np.linalg.det(M[:3, :3]) < 0 else inv) + base); base += len(ls)
            g = lambda v: np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1); p, n, u, t = g(np.vstack(P_)), g(np.vstack(N_)), np.vstack(U_), np.vstack(I_); k = np.round(np.hstack([p * 2000, n * 60, u * 4096])).astype(np.int32); _, a, inv = np.unique(k, axis=0, return_index=True, return_inverse=True); t = inv.reshape(-1)[t]; t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]; niv.append(dict(p=np.round(p[a], 4).ravel().tolist(), n=np.round(n[a], 3).ravel().tolist(), uv=np.round(u[a], 5).ravel().tolist(), i=t.ravel().tolist()))
        d = f'{RAIZ}/gen/modelos/{s.id}'; os.makedirs(d, exist_ok=True); f = np.clip(F * 255 + 0.5, 0, 255).astype(np.uint8); Image.fromarray(f[..., :3]).save(d + '/foto.webp', quality=92, method=4); Image.fromarray(f[..., 3]).save(d + '/codigo.webp', quality=92)
        a = np.array(niv[0]['p']).reshape(-1, 3); json.dump(dict(id=s.id, lado=L, tri=[len(q['i']) // 3 for q in niv], caja=[a.min(0).round(3).tolist(), a.max(0).round(3).tolist()], niveles=niv, **meta), open(d + '/malla.json', 'w'))
        print(s.id, 'TRI', [len(q['i']) // 3 for q in niv], 'vert', [len(q['p']) // 3 for q in niv], 'caja', a.min(0).round(2), a.max(0).round(2)); print('  ', s.tri)
def creditos(id, glb, cambios):
    import csv
    for f in csv.DictReader(open(C + 'licencias.csv')):
        if f['archivo'] == glb: os.makedirs(f'{RAIZ}/datos/creditos_modelos', exist_ok=True); json.dump(dict(id=id, titulo=f['titulo_original'], autor=f['autor'], licencia=f['licencia'], enlace=f['enlace'], cambios=cambios), open(f'{RAIZ}/datos/creditos_modelos/{id}.json', 'w'), ensure_ascii=False, indent=1)
def grupos(o, f):
    """reparte los trozos sueltos de o: f(min, max, caras) -> nombre de grupo (None = se tira). Devuelve {nombre: objeto}. Las caras se cuentan como en islas()"""
    I = islas(o); IA = np.array([np.r_[a, b] for a, b, _ in I]); g_ = f; f = lambda a, b, n: g_(a, b, (lambda d: I[int(d.argmin())][2] if d.min() < 1e-3 else n)(np.abs(IA - np.r_[a, b]).max(1)))
    me = o.data; n = len(me.vertices); co = np.empty(n * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); _, cl = np.unique(np.round(co * 20000).astype(np.int64), axis=0, return_inverse=True); cl = cl.reshape(-1); pa = np.arange(cl.max() + 1)
    def raiz(a):
        while pa[a] != a: pa[a] = pa[pa[a]]; a = pa[a]
        return a
    for p in me.polygons:
        a = raiz(cl[p.vertices[0]])
        for v in p.vertices[1:]:
            b = raiz(cl[v])
            if a != b: pa[b] = a
    rz = np.array([raiz(i) for i in range(len(pa))])[cl]; fr = np.array([rz[p.vertices[0]] for p in me.polygons]); G = {}
    orden = np.argsort(rz, kind='stable'); cor = np.flatnonzero(np.diff(rz[orden])) + 1; cu = {}
    for q in fr: cu[q] = cu.get(q, 0) + 1
    for ix in np.split(orden, cor):
        r = rz[ix[0]]
        if r in cu: k = f(co[ix].min(0), co[ix].max(0), cu[r]); k is not None and G.setdefault(k, set()).add(r)
    R = {}
    for k, rs in G.items():
        q = copia(o, k); bm = bmesh.new(); bm.from_mesh(q.data); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[c for c in bm.faces if fr[c.index] not in rs], context='FACES'); bm.to_mesh(q.data); bm.free(); R[k] = q
    return R
def viste(o, m): o.data.materials.clear(); o.data.materials.append(m); o.data.polygons.foreach_set('material_index', [0] * len(o.data.polygons)); return o
def foto_de(o): # la primera imagen que use el objeto
    for s in o.material_slots:
        for n in s.material.node_tree.nodes:
            if n.type == 'TEX_IMAGE': return n.image
def rueda_de(alto, radios, n=22, R=None, banda=(0.75, 1.0), lados=(1, -1), hueco=False, detras=None):
    """rueda ligera y redonda a partir de una original centrada en el origen con el eje en x: sigue su perfil en los radios dados (de fuera adentro; el último se cierra en 0). banda: ancho plano de la rodadura y del hombro"""
    ray = rayo(alto); v = np.array([p.co[:] for p in alto.data.vertices]); R = R or np.percentile(np.hypot(v[:, 1], v[:, 2]), 99.5); W = np.abs(v[:, 0]).max(); per = {}
    for s in lados:
        q = []
        for r in (detras if detras and s < 0 else radios):
            h = [ray((s * W * 3, math.cos(t) * r, math.sin(t) * r), (-s, 0, 0)) for t in np.linspace(0, 2 * math.pi, 48, endpoint=False)]; h = [s * p[0] for p in h if p is not None]; q.append((s * float(np.quantile(h, 0.75)) if h else 0.0, r))
        per[s] = q
    a, b = per.get(1), per.get(-1); w = min(abs(q[0][0]) for q in per.values()); cor = [(w * banda[1], R * 0.975), (w * banda[0], R), (-w * banda[0], R), (-w * banda[1], R * 0.975)]
    p = ([] if hueco else [(a[-1][0], 0)] if a else []) + (a[::-1] if a else []) + cor + (b or []) + ([] if hueco else [(b[-1][0], 0)] if b else []); p = [q for i, q in enumerate(p) if i == 0 or (abs(q[0] - p[i - 1][0]) + abs(q[1] - p[i - 1][1]) > 1e-4)]; print('  perfil', [(round(x, 3), round(r, 3)) for x, r in p]); return torno(p, n, None, 'x', cierra=hueco)
def cinta(p, w, material, grueso=0.0):
    """rectángulo por 4 puntos con uv 0-1 (abajo izq, abajo der, arriba der, arriba izq) para placas y rótulos"""
    return malla('placa', p, [(0, 1, 2, 3)], material, [(0, 0), (1, 0), (1, 1), (0, 1)])
def placa(nombre, t='MA-12-34', w=256, h=64): return mat(nombre, codigo='mate', imagen=lamina(nombre, texto(t, w, h, '#15161a', '#e9e7df', 0.62)))
def casco(o, n=40):
    """envolvente convexa reducida: para piezas que sólo asoman"""
    q = copia(o, 'casco'); bm = bmesh.new(); [bm.verts.new(v.co) for v in o.data.vertices]; bmesh.ops.convex_hull(bm, input=bm.verts); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS'); bm.to_mesh(q.data); bm.free(); return ligero(q, n)
def muelle(a, b, r, g, vueltas, material, pv=6, n=3):
    a = Vector(a); d = Vector(b) - a; t = d.normalized(); u = t.orthogonal().normalized(); w = t.cross(u); m = int(vueltas * pv); return tubo([a + d * (i / m) + (u * math.cos(i * 2 * math.pi / pv) + w * math.sin(i * 2 * math.pi / pv)) * r for i in range(m + 1)], g, n, material)
def correa(p1, r1, p2, r2, x, ancho, material, n=8, g=0.006):
    """cadena: bucle alrededor de dos piñones (y, z), a la altura x"""
    a = math.atan2(p2[1] - p1[1], p2[0] - p1[0]); q = [(p1[0] + math.cos(a + t) * r1, p1[1] + math.sin(a + t) * r1) for t in np.linspace(math.pi / 2, 3 * math.pi / 2, n)] + [(p2[0] + math.cos(a + t) * r2, p2[1] + math.sin(a + t) * r2) for t in np.linspace(-math.pi / 2, math.pi / 2, n)]
    c = (np.array(p1) + np.array(p2)) / 2; v = []; f = []; m = len(q)
    for y, z in q:
        for s, dx in ((g, ancho / 2), (-g, ancho / 2), (-g, -ancho / 2), (g, -ancho / 2)):
            k = p1 if math.hypot(y - p1[0], z - p1[1]) < math.hypot(y - p2[0], z - p2[1]) else p2; h = Vector((y - k[0], z - k[1])).normalized(); v.append((x + dx, y + h.x * s, z + h.y * s))
    for i in range(m):
        j = (i + 1) % m; f += [(i * 4 + k, i * 4 + (k + 1) % 4, j * 4 + (k + 1) % 4, j * 4 + k) for k in range(4)]
    return malla('cadena', v, f, material)
def hacia_fuera(o): # orienta las caras de una malla cerrada
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
def pixeles(im): a = np.empty(len(im.pixels), np.float32); im.pixels.foreach_get(a); return a.reshape(im.size[1], im.size[0], 4)[::-1].copy()
def repinta(im, a): im.pixels.foreach_set(a[::-1].ravel()); im.update()
def rueda_carro(alto, n=22, lados_rayo=4):
    """rueda de madera ligera que calca la original (eje x, centrada): aro torneado, radios donde estén y cubo"""
    ray = rayo(alto); v = np.array([p.co[:] for p in alto.data.vertices]); rr = np.hypot(v[:, 1], v[:, 2]); R = rr.max(); T = np.linspace(0, 2 * math.pi, 720, endpoint=False); x0, x1 = v[:, 0].min() - 1, v[:, 0].max() + 1
    def corte(r, s): return np.array([(lambda p: np.nan if p is None else p[0])(ray((x1 if s > 0 else x0, math.cos(t) * r, math.sin(t) * r), (-s, 0, 0))) for t in T])
    aro = v[rr > R * 0.97]; xa, xb = aro[:, 0].min(), aro[:, 0].max(); ri = R * 0.7
    for r in np.arange(R * 0.97, R * 0.5, -R * 0.01):
        if np.mean(~np.isnan(corte(r, 1))) < 0.72: ri = r + R * 0.005; break
    rm = ri * 0.72; h = corte(rm, 1); o = ~np.isnan(h); k = np.flatnonzero(o & ~np.roll(o, 1)); C_ = []
    for a in k:
        b = a
        while o[(b + 1) % 720]: b += 1
        if b - a > 1: C_.append(((a + b) / 2 * math.pi / 360, (b - a + 1) * math.pi / 360 * rm))
    an = np.median([c[1] for c in C_]); xf = np.nanmedian(h); xt = np.nanmedian(corte(rm, -1)); rc = ri * 0.5
    for r in np.arange(ri * 0.6, R * 0.03, -R * 0.01):
        if np.mean(~np.isnan(corte(r, 1))) > 0.9: rc = r; break
    cu = v[rr < rc * 1.02]; ca, cb = cu[:, 0].min(), cu[:, 0].max(); print('  rueda R %.3f aro %.3f radios %d de %.3f cubo %.3f' % (R, ri, len(C_), an, rc)); P = [torno([(xb, ri), (xb, R), (xa, R), (xa, ri)], n, cierra=True)]; ancho_x = max(xf - xt, 0.015)
    for t, _ in C_:
        u = Vector((0, math.cos(t), math.sin(t))); w = Vector((0, -math.sin(t), math.cos(t))); m = (xf + xt) / 2; q = [u * r + w * a * an / 2 + Vector((m + b * ancho_x / 2, 0, 0)) for r in (rc * 0.8, ri * 1.01) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; P.append(malla('radio', q, [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)]))
    P.append(torno([(cb, 0), (cb, rc * 0.62), (cb * 0.45 + xf * 0.55, rc), (ca * 0.45 + xt * 0.55, rc), (ca, rc * 0.62), (ca, 0)], 9)); return hacia_fuera(junta(*P))
def aclara(o, k=1.5, gama=0.85, tono=(1, 1, 1), desv=0.0):
    """aviva las fotos de un modelo oscuro: brillo, gama, tono y pérdida de color"""
    vistos = set()
    for s in o.material_slots:
        for q in s.material.node_tree.nodes:
            if q.type == 'TEX_IMAGE' and q.image.name not in vistos and q.outputs[0].links and any(l.to_socket.name in ('Base Color', 'A', 'B', 'Color1', 'Color2', 'Color') for l in q.outputs[0].links):
                vistos.add(q.image.name); a = pixeles(q.image); f = a[..., :3]; g = f.mean(2, keepdims=True); f[:] = np.clip(np.power(np.clip(f * (1 - desv) + g * desv, 0, 1), gama) * k * np.array(tono), 0, 0.95); repinta(q.image, a)
def carga_con(f, gancho):
    """como carga(), pero deja tocar los objetos sueltos (nombres, materiales) antes de unirlos: gancho(objeto) -> False para tirarlo"""
    bpy.ops.import_scene.gltf(filepath=f); ms = []
    for o in list(bpy.data.objects):
        if o.type != 'MESH' or gancho(o) is False: continue
        me = o.data.copy(); me.transform(o.matrix_world)
        if o.matrix_world.determinant() < 0: me.flip_normals()
        q = bpy.data.objects.new(o.name, me); bpy.context.collection.objects.link(q); ms.append(q)
    for o in list(bpy.data.objects):
        if o not in ms: bpy.data.objects.remove(o)
    return une(ms)
def revisa(o, nombre=''):
    """avisa si una pieza cerrada tiene las caras del revés (volumen negativo)"""
    bm = bmesh.new(); bm.from_mesh(o.data); v = bm.calc_volume(signed=True); bm.free(); v < -1e-6 and print('  OJO', nombre, 'parece del revés', round(v, 5)); return v
