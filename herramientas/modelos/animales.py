# ~/alh/venv-b/bin/python -I herramientas/modelos/animales.py burro cabra ...  (sin nombres: todos)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from horno import *
B = os.path.expanduser('~/alh/im/naturaleza-y-gente/naturaleza-y-gente/')

def mayor(o):
    """se queda sólo con el trozo suelto más grande"""
    import bmesh
    bm = bmesh.new(); bm.from_mesh(o.data); vistos = set(); L = []
    for v in bm.verts:
        if v in vistos: continue
        pila = [v]; isla = []; vistos.add(v)
        while pila:
            q = pila.pop(); isla.append(q)
            for e in q.link_edges:
                w = e.other_vert(q)
                if w not in vistos: vistos.add(w); pila.append(w)
        L.append(isla)
    L.sort(key=len, reverse=True); bmesh.ops.delete(bm, geom=[v for i in L[1:] for v in i], context='VERTS'); bm.to_mesh(o.data); bm.free()

def sin_alfombra(o):
    """el gato viene escaneado sobre una alfombra: se ajusta el plano del suelo por el borde y se corta todo lo que no levanta de él"""
    v = np.array([p.co[:] for p in o.data.vertices]); a, b = v[:, :2].min(0), v[:, :2].max(0); d = np.minimum(v[:, :2] - a, b - v[:, :2]).min(1); m = d < 0.03
    for _ in range(4): A = np.c_[v[m][:, :2], np.ones(m.sum())]; c = np.linalg.lstsq(A, v[m][:, 2], rcond=None)[0]; r = v[:, 2] - np.c_[v[:, :2], np.ones(len(v))] @ c; m = (d < 0.05) & (np.abs(r) < 0.004)
    for p in o.data.vertices: p.co.z -= c[0] * p.co.x + c[1] * p.co.y + c[2] + CORTE
    import bmesh; bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(0, 0, 1), clear_inner=True); bm.to_mesh(o.data); bm.free()
    activa(o); w = o.modifiers.new('w', 'WELD'); w.merge_threshold = 1e-5; bpy.ops.object.modifier_apply(modifier='w'); mayor(o)
CORTE = 0.0045

def hunde(o, h):
    """baja el borde cortado h metros para que no quede luz entre el gato y el suelo"""
    if h:
        for p in o.data.vertices: p.co.z -= h if p.co.z < 0.004 else 0

def animal(id, glb, alto=None, largo=None, giro=0, cerca=1700, lejos=110, saca_=0.02, antes=None, despues=None, suelda=0.0005, sombra=0.4, gris=0, luz=1, falda=0):
    limpia(); o = carga(B + glb)
    if antes: antes(o)
    encaja(o, alto=alto, largo=largo, giro=giro)
    if despues: despues(o)
    b = copia(o, 'bajo'); reduce(b, cerca, suelda); alisa(b, 180); desdobla(b, 0.006); f = hornea(o, b, 512, saca_, lambda n: 0.0, sombra); g = f[..., :3].mean(2, keepdims=True); f[..., :3] = np.clip((f[..., :3] * (1 - gris) + g * gris) * luz, 0, 1); hunde(b, falda); l = copia(b, 'lejos'); reduce(l, lejos, 0.004); alisa(l, 180); guarda(id, b, l, f)

def limpia_cascos(o):  # el decimado del autor dejó púas bajo los cascos: se aplanan al suelo
    v = np.array([p.co[:] for p in o.data.vertices]); s = np.percentile(v[:, 2], 0.6)
    for p in o.data.vertices: p.co.z = max(p.co.z, s)

T = dict(
    burro=lambda: animal('burro', 'burro/burro-gris.glb', alto=1.54, giro=-101, cerca=1950, gris=0.25, luz=1.12, antes=limpia_cascos),
    cabra=lambda: animal('cabra', 'cabra/cabra-parda.glb', alto=0.92, cerca=1500, saca_=0.012, gris=0.22),
    perro=lambda: animal('perro', 'perro/perro-pardo.glb', alto=0.66, cerca=1500, saca_=0.01, gris=0.38, luz=1.25),
    gato=lambda: animal('gato', 'gato/gato-tumbado.glb', giro=90, cerca=1100, saca_=0.006, antes=sin_alfombra, falda=0.012),
    gaviota_posada=lambda: animal('gaviota_posada', 'gaviota/gaviota-posada.glb', alto=0.43, cerca=1200, lejos=90, saca_=0.006))
for i in [a for a in sys.argv[1:] if a in T] or T: T[i]()
