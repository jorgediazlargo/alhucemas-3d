# Convierte un modelo pesado (glb) en uno ligero con una sola foto horneada. Se usa desde herramientas/modelos/<id>.py con ~/alh/venv-b/bin/python
import bpy, sys, os, json, math, struct
import numpy as np
from mathutils import Matrix, Vector, Euler
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CODIGO = dict(mate=0.0, tela=0.25, chapa=0.5, brillo=0.7, vidrio=1.0)  # alfa de la foto: tela y chapa toman el color de cada copia (píntalas casi blancas)

def limpia(): bpy.ops.wm.read_factory_settings(use_empty=True)

def carga(f):
    """importa un glb/obj y devuelve UNA malla con las transformaciones aplicadas (sin esqueleto)."""
    antes = set(bpy.data.objects)
    if f.endswith('.obj'): bpy.ops.wm.obj_import(filepath=f)
    else: bpy.ops.import_scene.gltf(filepath=f)
    nuevos = [o for o in bpy.data.objects if o not in antes]; dg = bpy.context.evaluated_depsgraph_get(); ms = []
    for o in nuevos:
        if o.type != 'MESH' or o.hide_render: continue
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg); me.transform(o.matrix_world)
        if o.matrix_world.determinant() < 0: me.flip_normals()
        q = bpy.data.objects.new(o.name, me); bpy.context.collection.objects.link(q); ms.append(q)
    for o in nuevos: bpy.data.objects.remove(o)
    return une(ms)

def une(ms):
    bpy.ops.object.select_all(action='DESELECT')
    for o in ms: o.select_set(True)
    bpy.context.view_layer.objects.active = ms[0]
    if len(ms) > 1: bpy.ops.object.join()
    return bpy.context.object

def caja(o): v = np.array([p.co[:] for p in o.data.vertices]); return v.min(0), v.max(0)

def encaja(o, largo=None, alto=None, giro=0, eje=1, tumba=None):
    """Blender: z arriba. Deja el frente mirando a -Y (que en la web es +z), centrado, ruedas o pies en z=0. giro en grados alrededor de z antes de medir."""
    if tumba: o.data.transform(Euler([math.radians(a) for a in tumba]).to_matrix().to_4x4())
    o.data.transform(Matrix.Rotation(math.radians(giro), 4, 'Z')); a, b = caja(o)
    e = largo / (b[1] - a[1]) if largo else alto / (b[2] - a[2]) if alto else 1
    o.data.transform(Matrix.Scale(e, 4) @ Matrix.Translation(Vector((-(a[0] + b[0]) / 2, -(a[1] + b[1]) / 2, -a[2])))); return caja(o)

def recorta(o, quita):
    """borra las caras cuyo centro cumple quita(x,y,z)."""
    import bmesh
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if quita(*f.calc_center_median())], context='FACES'); bm.to_mesh(o.data); bm.free()

def sin_islas(o, minimo):
    """borra trozos sueltos de menos de `minimo` metros."""
    import bmesh
    bm = bmesh.new(); bm.from_mesh(o.data); vistos = set(); fuera = []
    for v in bm.verts:
        if v in vistos: continue
        pila = [v]; isla = []; vistos.add(v)
        while pila:
            q = pila.pop(); isla.append(q)
            for e in q.link_edges:
                w = e.other_vert(q)
                if w not in vistos: vistos.add(w); pila.append(w)
        c = np.array([q.co[:] for q in isla]); 
        if (c.max(0) - c.min(0)).max() < minimo: fuera += isla
    bmesh.ops.delete(bm, geom=fuera, context='VERTS'); bm.to_mesh(o.data); bm.free()

def copia(o, n):
    q = o.copy(); q.data = o.data.copy(); q.name = n; bpy.context.collection.objects.link(q); return q

def activa(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o

def reduce(o, n, suelda=0.002, une_uv=True):
    """decimado hasta n triángulos"""
    activa(o)
    if suelda: m = o.modifiers.new('w', 'WELD'); m.merge_threshold = suelda; bpy.ops.object.modifier_apply(modifier='w')
    m = o.modifiers.new('t', 'TRIANGULATE'); bpy.ops.object.modifier_apply(modifier='t')
    for _ in range(3):
        k = len(o.data.polygons)
        if k <= n * 1.02: break
        m = o.modifiers.new('d', 'DECIMATE'); m.ratio = n / k; m.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d')
    return len(o.data.polygons)

def alisa(o, grados=40):
    activa(o); bpy.ops.object.shade_smooth()
    try: bpy.ops.object.shade_auto_smooth(angle=math.radians(grados))
    except Exception: pass
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)

def desdobla(o, margen=0.004, grados=66):
    for l in list(o.data.uv_layers): o.data.uv_layers.remove(l)
    o.data.uv_layers.new(name='horno'); activa(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(grados), island_margin=margen, area_weight=0.3, correct_aspect=True, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')

def _emite(o, codigo):  # cambia cada material por una luz plana de su color (o de su código)
    guarda = []
    for i, s in enumerate(o.material_slots):
        m = s.material
        if m is None: m = s.material = bpy.data.materials.new('vacio'); m.use_nodes = True
        nt = m.node_tree; sal = next((n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL' and n.is_active_output), None) or nt.nodes.new('ShaderNodeOutputMaterial'); pr = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
        em = nt.nodes.new('ShaderNodeEmission'); em.name = '_horno'
        if codigo is not None:
            k = codigo(m.name) if callable(codigo) else codigo.get(m.name, 0); k = CODIGO.get(k, k); em.inputs[0].default_value = (k, k, k, 1)
        elif pr:
            c = pr.inputs['Base Color']; em.inputs[0].default_value = c.default_value
            if c.links: nt.links.new(c.links[0].from_socket, em.inputs[0])
        else:  # materiales sin luz: la foto cuelga de otro nodo
            im = next((n for n in nt.nodes if n.type == 'TEX_IMAGE'), None)
            if im: nt.links.new(im.outputs[0], em.inputs[0])
        guarda.append((nt, sal, sal.inputs[0].links[0].from_socket if sal.inputs[0].links else None, em)); nt.links.new(em.outputs[0], sal.inputs[0])
    return guarda
def _deshace(g):
    for nt, sal, s, em in g:
        if s: nt.links.new(s, sal.inputs[0])
        nt.nodes.remove(em)

def hornea(alto, bajo, lado=1024, saca=0.03, codigo=None, sombra=0.35):
    """foto RGBA (0-1, sRGB) de `alto` sobre las uv de `bajo`. codigo: {material: 'mate'|'tela'|'chapa'|'brillo'|'vidrio'|número} o función(nombre)."""
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 4; sc.render.threads_mode = 'FIXED'; sc.render.threads = 2; sc.view_settings.view_transform = 'Standard'
    mb = bpy.data.materials.new('horno'); mb.use_nodes = True; t = mb.node_tree.nodes.new('ShaderNodeTexImage'); mb.node_tree.nodes.active = t; bajo.data.materials.clear(); bajo.data.materials.append(mb)
    for p in bajo.data.polygons: p.material_index = 0
    b = sc.render.bake; b.use_selected_to_active = True; b.cage_extrusion = saca; b.max_ray_distance = saca * 2.5; b.margin = 12; b.use_clear = True
    bpy.ops.object.select_all(action='DESELECT'); alto.select_set(True); bajo.select_set(True); bpy.context.view_layer.objects.active = bajo; R = []
    for paso in ['color', 'codigo'] + (['ao'] if sombra else []):
        im = bpy.data.images.new(paso, lado, lado, float_buffer=True, is_data=paso != 'color'); im.colorspace_settings.name = 'Non-Color'; t.image = im
        if paso == 'ao': sc.cycles.samples = 24; bpy.ops.object.bake(type='AO')
        else: g = _emite(alto, None if paso == 'color' else (codigo or {})); bpy.ops.object.bake(type='EMIT'); _deshace(g)
        a = np.empty(lado * lado * 4, np.float32); im.pixels.foreach_get(a); R.append(a.reshape(lado, lado, 4)[::-1])
    c = np.clip(R[0][..., :3], 0, 1)
    if sombra: c = c * (1 - sombra + sombra * R[2][..., :1])
    c = np.where(c <= 0.0031308, c * 12.92, 1.055 * np.power(np.maximum(c, 1e-6), 1 / 2.4) - 0.055)
    return np.dstack([c, R[1][..., :1]])

def saca(o):
    """malla -> arrays en ejes de la web (x, y arriba, +z frente)"""
    me = o.data; me.calc_loop_triangles(); me.calc_tangents if False else None; n = len(me.loops); co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); vi = np.empty(n, np.int32); me.loops.foreach_get('vertex_index', vi)
    no = np.empty(n * 3, np.float32); me.corner_normals.foreach_get('vector', no); no = no.reshape(-1, 3); uv = np.empty(n * 2, np.float32); me.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
    tr = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('loops', tr); p = co[vi]; g = lambda v: np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1)
    t = np.round(np.hstack([g(p) * 500, g(no) * 60, uv * 2048])).astype(np.int32); _, i, inv = np.unique(t, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1); return g(p)[i], g(no)[i], uv[i], inv[tr]

def guarda(id, cerca, lejos, foto, **meta):
    """gen/modelos/<id>/{malla.json, foto.webp, codigo.webp}. cerca/lejos: objetos de Blender con las mismas uv."""
    from PIL import Image
    d = f'{RAIZ}/gen/modelos/{id}'; os.makedirs(d, exist_ok=True); niv = []
    for o in (cerca, lejos):
        p, n, uv, t = saca(o); niv.append(dict(p=np.round(p, 4).ravel().tolist(), n=np.round(n, 3).ravel().tolist(), uv=np.round(uv, 5).ravel().tolist(), i=t.ravel().tolist()))
    f = np.clip(foto * 255 + 0.5, 0, 255).astype(np.uint8); Image.fromarray(f[..., :3]).save(d + '/foto.webp', quality=92, method=4); Image.fromarray(f[..., 3]).save(d + '/codigo.webp', quality=90)
    a = np.array(niv[0]['p']).reshape(-1, 3); json.dump(dict(id=id, lado=f.shape[0], tri=[len(q['i']) // 3 for q in niv], caja=[a.min(0).round(3).tolist(), a.max(0).round(3).tolist()], niveles=niv, **meta), open(d + '/malla.json', 'w'))
    print(id, 'tri', [len(q['i']) // 3 for q in niv], 'vert', [len(q['p']) // 3 for q in niv], 'caja', a.min(0).round(2), a.max(0).round(2))

def materiales(o): 
    from collections import Counter
    c = Counter(p.material_index for p in o.data.polygons); return {s.material.name if s.material else None: c[i] for i, s in enumerate(o.material_slots)}

def vehiculo(id, glb, largo, giro=0, cerca=3600, lejos=260, lado=1024, codigo=None, antes=None, saca_=0.03, **meta):
    """el camino corriente: cargar, encajar, reducir, hornear y guardar. antes(o): retoques al modelo original ya encajado."""
    limpia(); o = carga(glb); encaja(o, largo=largo, giro=giro)
    if antes: antes(o)
    print(id, 'materiales', materiales(o), 'caras', len(o.data.polygons)); b = copia(o, 'bajo'); reduce(b, cerca); alisa(b); desdobla(b); f = hornea(o, b, lado, saca_, codigo); l = copia(b, 'lejos'); reduce(l, lejos, 0.02); alisa(l, 60); guarda(id, b, l, f, **meta)
