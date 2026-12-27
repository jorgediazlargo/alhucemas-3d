# ~/alh/venv-b/bin/python -I herramientas/modelos/barcas.py barca_verde bote_blanco
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from horno import *
import bmesh
from mathutils.bvhtree import BVHTree
B = os.path.expanduser('~/alh/im/naturaleza-y-gente/naturaleza-y-gente/barca-remos/')

def islas(o):
    """trozos sueltos: [(nº de vértices, mínimo, máximo, índices)]"""
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=0.0005); bm.to_mesh(o.data); bm.verts.ensure_lookup_table(); vistos = set(); L = []
    for v in bm.verts:
        if v.index in vistos: continue
        pila = [v]; I = []; vistos.add(v.index)
        while pila:
            q = pila.pop(); I.append(q.index)
            for e in q.link_edges:
                w = e.other_vert(q)
                if w.index not in vistos: vistos.add(w.index); pila.append(w)
        c = np.array([bm.verts[i].co[:] for i in I]); L.append((len(I), c.min(0), c.max(0), I))
    bm.free(); return L

def aristas(o, I):
    """puntos cada centímetro y medio por las aristas de un trozo"""
    S = set(I); P = []; v = o.data.vertices
    for e in o.data.edges:
        if e.vertices[0] in S: a, b = (np.array(v[i].co[:]) for i in e.vertices); t = np.linspace(0, 1, max(2, int(np.linalg.norm(b - a) / 0.015)))[:, None]; P.append(a * (1 - t) + b * t)
    return np.concatenate(P)

def quita(o, idx):
    bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.verts[i] for i in idx], context='VERTS'); bm.to_mesh(o.data); bm.free()

def tumba_remo(o, I, centro, sentido, cabeceo=0.02):
    """el remo pasa de estar bogando a ir recogido a lo largo sobre las bancadas, con la pala plana"""
    v = np.array([o.data.vertices[i].co[:] for i in I]); c = v.mean(0); _, _, A = np.linalg.svd(v - c, full_matrices=False)
    p = (v - c) @ A.T; p[:, 0] -= (p[:, 0].min() + p[:, 0].max()) / 2; m = np.abs(p[:, 0]) > 0.75 * np.abs(p[:, 0]).max(); an = [np.ptp(p[m & (p[:, 0] * s > 0)][:, 1]) for s in (1, -1)]; s = sentido * (1 if an[0] > an[1] else -1)  # la pala, hacia `sentido`
    e = np.array([[0.04 * sentido, s, cabeceo * s], [1, 0, 0], [0, 0, 1.0]]); e[0] /= np.linalg.norm(e[0]); e[1] -= e[0] * (e[1] @ e[0]); e[1] /= np.linalg.norm(e[1]); e[2] = np.cross(e[0], e[1]); q = p @ e
    if np.linalg.det(A) * np.linalg.det(e) < 0: q = (p * [1, 1, -1]) @ e
    q += np.array(centro) - np.array([0, (q[:, 1].min() + q[:, 1].max()) / 2, q[:, 2].min()])
    for i, k in zip(I, q): o.data.vertices[i].co = k

def paneles(o, z, y0, y1, color, tablas=6, n=18):
    """piso de tablas ajustado al casco por dentro: tapa la sentina y queda por encima del agua"""
    bm = bmesh.new(); bm.from_mesh(o.data); T = BVHTree.FromBMesh(bm); Y = np.linspace(y0, y1, n); W = []
    for y in Y:
        w = []
        for s in (-1, 1):
            d = [h[3] for h in (T.ray_cast(Vector((0, y + dy, z)), Vector((s, 0, 0)), 3) for dy in (-0.03, 0, 0.03)) if h[0]]; w.append(s * (max(d) if d else 0.02))
        W.append(w)
    bm.free(); V = []; F = []; W = np.array(W); mx = np.abs(W).max() + 0.01; paso = 2 * mx / tablas
    for t in range(tablas):
        a = -mx + t * paso + 0.004; b = a + paso - 0.008
        for j in range(n - 1):
            q = [(np.clip(a, W[j][0], W[j][1]), Y[j]), (np.clip(b, W[j][0], W[j][1]), Y[j]), (np.clip(b, W[j + 1][0], W[j + 1][1]), Y[j + 1]), (np.clip(a, W[j + 1][0], W[j + 1][1]), Y[j + 1])]
            if abs(q[1][0] - q[0][0]) + abs(q[2][0] - q[3][0]) < 0.004: continue
            k = len(V); V += [(x, y, z) for x, y in q]; F.append((k, k + 1, k + 2, k + 3))
    k = len(V); V += [(-mx, y0, z - 0.015), (mx, y0, z - 0.015), (mx, y1, z - 0.015), (-mx, y1, z - 0.015)]
    me = bpy.data.meshes.new('piso'); me.from_pydata(V, [], F); q = bpy.data.objects.new('piso', me); bpy.context.collection.objects.link(q); q.data.uv_layers.new(name=o.data.uv_layers[0].name)
    m = bpy.data.materials.new('piso'); m.use_nodes = True; nt = m.node_tree; r = nt.nodes.new('ShaderNodeTexNoise'); g = nt.nodes.new('ShaderNodeNewGeometry'); e = nt.nodes.new('ShaderNodeVectorMath'); e.operation = 'MULTIPLY'; e.inputs[1].default_value = (60, 3, 1); nt.links.new(g.outputs['Position'], e.inputs[0]); nt.links.new(e.outputs[0], r.inputs['Vector']); r.inputs['Scale'].default_value = 1
    x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; nt.links.new(r.outputs[0], x.inputs[0]); c = np.array(color); x.inputs[6].default_value = (*(c * 0.5), 1); x.inputs[7].default_value = (*(c * 1.4), 1); p = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); nt.links.new(x.outputs[2], p.inputs['Base Color']); me.materials.append(m); return q

def mapa(alto, bajo, lado, saca_, que):
    """hornea la posición o la normal del modelo original en las uv del ligero (para pintar franjas por altura)"""
    ms = []
    for s in alto.material_slots:
        nt = s.material.node_tree; sal = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'); g = nt.nodes.new('ShaderNodeNewGeometry'); a = nt.nodes.new('ShaderNodeVectorMath'); a.operation = 'ADD'; a.inputs[1].default_value = (5, 5, 5); em = nt.nodes.new('ShaderNodeEmission'); nt.links.new(g.outputs[que], a.inputs[0]); nt.links.new(a.outputs[0], em.inputs[0]); ms.append((nt, sal, sal.inputs[0].links[0].from_socket)); nt.links.new(em.outputs[0], sal.inputs[0])
    im = bpy.data.images.new(que, lado, lado, float_buffer=True, is_data=True); im.colorspace_settings.name = 'Non-Color'; bajo.data.materials[0].node_tree.nodes.active.image = im; bpy.ops.object.select_all(action='DESELECT'); alto.select_set(True); bajo.select_set(True); bpy.context.view_layer.objects.active = bajo; bpy.context.scene.cycles.samples = 1; bpy.ops.object.bake(type='EMIT')
    for nt, sal, s in ms: nt.links.new(s, sal.inputs[0])
    a = np.empty(lado * lado * 4, np.float32); im.pixels.foreach_get(a); return a.reshape(lado, lado, 4)[::-1][..., :3] - 5

def barca(id, glb, largo, giro, flot, piso, cerca, retoca, franja, retinta=None, color=(0.2, 0.15, 0.1), y0=-1.5, y1=1.8, saca_=0.02):
    limpia(); o = carga(B + glb); encaja(o, largo=largo, giro=giro); casco = retoca(o); cx = (casco[:, 0].min() + casco[:, 0].max()) / 2; casco = casco - [cx, 0, 0]; o.data.transform(Matrix.Translation((-cx, 0, 0))); q = paneles(o, piso, y0, y1, color); o = une([o, q])
    v = casco; ys = np.linspace(v[:, 1].min(), v[:, 1].max(), 41); k = np.clip(np.digitize(v[:, 1], ys) - 1, 0, 39); arrufo = np.array([v[k == i][:, 2].max() for i in range(40)]); manga = np.array([np.abs(v[k == i][:, 0]).max() for i in range(40)]); ys = (ys[1:] + ys[:-1]) / 2  # altura de la regala a lo largo
    b = copia(o, 'bajo'); reduce(b, cerca, 0.0008); alisa(b, 35); desdobla(b, 0.004); f = hornea(o, b, 1024, saca_, lambda n: 0.0, 0.5); P = mapa(o, b, 1024, saca_, 'Position'); N = mapa(o, b, 1024, saca_, 'Normal')
    h = np.interp(P[..., 1], ys, arrufo) - P[..., 2]; fuera = (P[..., 0] * N[..., 0] > 0.0) & (np.abs(N[..., 2]) < 0.75) & (np.abs(P[..., 0]) > np.interp(P[..., 1], ys, manga) - 0.1); m = fuera & (h > franja[0]) & (h < franja[1]) & (P[..., 1] < ys[-1] - 0.05)
    if retinta: f[..., :3] = retinta(f[..., :3], P, N, h, fuera)
    g = f[..., :3].mean(2); u = np.clip(0.86 * (g / max(g[m].mean(), 1e-3)) ** 0.6, 0, 1); f[m, :3] = u[m][:, None]; d = m.copy()
    for _ in range(3): d[1:] |= d[:-1].copy(); d[:-1] |= d[1:].copy(); d[:, 1:] |= d[:, :-1].copy(); d[:, :-1] |= d[:, 1:].copy()
    f[d, 3] = 0.25
    for k in (b, ): 
        for p in k.data.vertices: p.co.z -= flot
    l = copia(b, 'lejos'); sin_islas(l, 1.3); reduce(l, 240, 0.03); alisa(l, 50); guarda(id, b, l, f)

def verde(o):
    L = islas(o); fuera = []; casco = None
    for n, a, b, I in L:
        if 1000 < n < 2500 and b[2] > 0.8: fuera += I  # chalecos salvavidas modernos
        elif a[1] > 1.35 and n > 2500: fuera += I  # red deshilachada de popa
        elif n > 200 and a[0] < -1.5: tumba_remo(o, I, (-0.27, 0.05, 0.475), 1)
        elif n > 200 and b[0] > 1.5: tumba_remo(o, I, (0.2, 0.12, 0.475), -1)
        elif b[1] - a[1] > 4: casco = aristas(o, I)
    quita(o, fuera); return casco
def blanco(o):
    im = next(i for i in bpy.data.images if i.name.startswith('Image_0')); a = np.empty(1024 * 1024 * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(1024, 1024, 4)[::-1].copy()
    a[834:859, 520:605] = a[806:831, 520:605]; a[974:998, 34:114] = a[947:971, 34:114]; im.pixels.foreach_set(a[::-1].ravel()); im.update()  # fuera el nombre inglés
    L = islas(o); casco = None
    for n, a, b, I in L:
        if a[0] < -1.1: tumba_remo(o, I, (-0.2, -0.1, 0.495), 1)
        elif b[0] > 1.1: tumba_remo(o, I, (0.24, 0.0, 0.495), -1)
        elif b[1] - a[1] > 3.5: casco = aristas(o, I)
    return casco
T = dict(barca_verde=lambda: barca('barca_verde', 'barca-verde-remos.glb', 4.2, 180, 0.13, 0.225, 3900, verde, (0.015, 0.10), color=(0.24, 0.21, 0.18), retinta=lambda f, P, N, h, e: np.clip(f * 1.35, 0, 1)),
    bote_blanco=lambda: barca('bote_blanco', 'bote-remos-blanco.glb', 3.8, 0, 0.15, 0.26, 3600, blanco, (0.05, 0.135), color=(0.22, 0.15, 0.1), y0=-1.45, y1=1.7, retinta=lambda f, P, N, h, e: np.clip(f * np.where(e, 1.18, 1.25)[..., None], 0, 1)))
for i in [a for a in sys.argv[1:] if a in T] or T: T[i]()
