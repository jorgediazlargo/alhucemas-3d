# Taller de coches: rehace un escaneado (o un modelo tosco) como carrocería cerrada y limpia, con cristales, ruedas, faros y parachoques nuevos,
# y pinta su foto téxel a téxel. Lo usan peugeot404, juvaquatre, citroen2cv, citroen_ds y renault4. Ejes de Blender: frente en -Y, alto en Z; se trabaja con la mitad +X y se refleja.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from horno import *
from mathutils.bvhtree import BVHTree
from scipy import ndimage as nd, sparse as sp
import scipy.sparse.csgraph
from scipy.sparse.linalg import spsolve
from PIL import Image, ImageDraw, ImageFont
COCHES = os.path.expanduser('~/alh/im/coches/coches/coches/')
# acercaUV (gen/empaqueta.mjs) corre 60 unidades las uv que pasan de 100/128 y rompe la foto de los modelos; mientras siga así, la foto se reparte sólo en el 77 % de cada lado. Al arreglarlo basta con volver a hornear.
TOPE_UV = 1.0 if 'M.capa[q[0]] >= rotulo' in open(RAIZ + '/gen/empaqueta.mjs').read() else 0.775
A = lambda *a: np.array(a, float)
paso01 = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1)
suave = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(paso01(x, a, b))
mezcla = lambda a, b, t: a * (1 - t[..., None]) + np.asarray(b, float) * t[..., None]
def hexa(h): return np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
def ruido(P, esc, semilla=0):  # ruido suave 3D, 0-1
    r = np.random.default_rng(semilla).random((32, 32, 32)); return nd.map_coordinates(r, (P / esc).T % 32, order=1, mode='grid-wrap').reshape(len(P))

# ---------- mallas en numpy
def arr(o):
    me = o.data; me.calc_loop_triangles(); V = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', V); F = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('vertices', F); return V.reshape(-1, 3).astype(float), F.reshape(-1, 3)
def obj(V, F, n='m'):
    me = bpy.data.meshes.new(n); me.from_pydata(np.asarray(V).tolist(), [], np.asarray(F).tolist()); me.update(); o = bpy.data.objects.new(n, me); bpy.context.collection.objects.link(o); return o
def junta(*ms):
    V = []; F = []; k = 0
    for v, f in ms: V.append(np.asarray(v, float).reshape(-1, 3)); F.append(np.asarray(f, int).reshape(-1, 3) + k); k += len(V[-1])
    return np.vstack(V), np.vstack(F)
def espejo(m): return m[0] * A(-1, 1, 1), m[1][:, ::-1]
def mueve(m, x=0, y=0, z=0): return m[0] + A(x, y, z), m[1]
def limpiaM(V, F):  # quita vértices sueltos y triángulos nulos
    ar = np.linalg.norm(np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]), axis=1); F = F[ar > 1e-9]; u, i = np.unique(F, return_inverse=True); return V[u], i.reshape(-1, 3)

class Fuente:
    """el modelo de partida, con su foto, para lanzarle rayos"""
    def __init__(s, o):
        s.V, s.F = arr(o); me = o.data; n = len(me.loops); s.mat = np.empty(len(me.loop_triangles), np.int32); me.loop_triangles.foreach_get('material_index', s.mat); s.nom = [q.material.name if q.material else '' for q in o.material_slots]
        tl = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('loops', tl); s.uv = None; s.img = []
        if me.uv_layers: uv = np.empty(n * 2, np.float32); me.uv_layers[0].data.foreach_get('uv', uv); s.uv = uv.reshape(-1, 2)[tl].reshape(-1, 3, 2)
        for q in o.material_slots:
            nt = q.material.node_tree if q.material else None; pr = next((x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED'), None) if nt else None; im = None; c = (0.8, 0.8, 0.8)
            if nt:
                if pr: c = tuple(pr.inputs['Base Color'].default_value)[:3]
                t = next((x for x in nt.nodes if x.type == 'TEX_IMAGE' and x.image), None)
                if t: w, h = t.image.size; a = np.empty(w * h * 4, np.float32); t.image.pixels.foreach_get(a); im = a.reshape(h, w, 4)[..., :3]
            s.img.append(im if im is not None else np.array(c)[None, None] ** (1 / 2.2))
        s.haz()
    def haz(s): s.bvh = BVHTree.FromPolygons(s.V.tolist(), s.F.tolist())
    def quita(s, f):  # f(c: centros nx3) -> máscara de triángulos que sobran
        k = ~f(s.V[s.F].mean(1)); s.F = s.F[k]; s.mat = s.mat[k]; s.uv = s.uv[k] if s.uv is not None else None; s.haz()
    def islas(s):
        """trozo suelto al que pertenece cada triángulo, y [mínimo, máximo] de cada trozo"""
        _, v = np.unique(np.round(s.V * 5000).astype(int), axis=0, return_inverse=True); v = v.reshape(-1); F = v[s.F]; n = v.max() + 1; g = sp.csr_matrix((np.ones(len(F) * 2), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), (n, n)); k, l = sp.csgraph.connected_components(g, False); L = np.unique(l[F[:, 0]], return_inverse=True)[1].reshape(-1); T = s.V[s.F]; lo = np.full((L.max() + 1, 3), 9.); hi = -lo; np.minimum.at(lo, L, T.min(1)); np.maximum.at(hi, L, T.max(1)); return L, lo, hi
    def color(s, tri, P):
        """color sRGB de la foto en los puntos P del triángulo tri"""
        a, b, c = (s.V[s.F[tri, i]] for i in range(3)); v0 = b - a; v1 = c - a; v2 = P - a; d00 = (v0 * v0).sum(1); d01 = (v0 * v1).sum(1); d11 = (v1 * v1).sum(1); d20 = (v2 * v0).sum(1); d21 = (v2 * v1).sum(1); q = d00 * d11 - d01 * d01 + 1e-18
        v = np.clip((d11 * d20 - d01 * d21) / q, 0, 1); w = np.clip((d00 * d21 - d01 * d20) / q, 0, 1); u = 1 - v - w; R = np.zeros((len(tri), 3)); 
        for k, im in enumerate(s.img):
            m = s.mat[tri] == k
            if not m.any(): continue
            if im.shape[0] == 1 or s.uv is None: R[m] = im[0, 0]; continue
            t = s.uv[tri[m]]; t = t[:, 0] * u[m, None] + t[:, 1] * v[m, None] + t[:, 2] * w[m, None]; h, l = im.shape[:2]
            for ch in range(3): R[m, ch] = nd.map_coordinates(im[..., ch], [(t[:, 1] % 1) * h - 0.5, (t[:, 0] % 1) * l - 0.5], order=1, mode='grid-wrap')
        return R

EJE = {'x+': (0, 1, 1, 2), 'x-': (0, -1, 1, 2), 'y-': (1, -1, 0, 2), 'y+': (1, 1, 0, 2), 'z+': (2, 1, 0, 1)}  # lado desde el que se mira: eje, signo, eje a, eje b
def mapa(bvh, lado, a0, a1, b0, b1, h):
    """mapa de profundidad (nan = nada) mirando desde `lado`; filas = b, columnas = a, en el centro de cada celda. Devuelve también el triángulo tocado."""
    e, s, ia, ib = EJE[lado]; a = np.arange(a0 + h / 2, a1, h); b = np.arange(b0 + h / 2, b1, h); D = np.full((len(b), len(a)), np.nan); T = np.full(D.shape, -1); d = [0, 0, 0]; d[e] = -s; d = Vector(d); p = [0, 0, 0]; p[e] = 9 * s
    for j, vb in enumerate(b):
        p[ib] = vb
        for i, va in enumerate(a):
            p[ia] = va; q = bvh.ray_cast(p, d)
            if q[0] is not None: D[j, i] = q[0][e]; T[j, i] = q[2]
    return a, b, D, T
def orto(fu, lado, a0, a1, b0, b1, h, sal, cada=0.1, k=2):
    """foto ortográfica con cuadrícula acotada, para leer medidas"""
    a, b, D, T = mapa(fu.bvh, lado, a0, a1, b0, b1, h); e, s, ia, ib = EJE[lado]; aa, bb = np.meshgrid(a, b); P = np.zeros(aa.shape + (3,)); P[..., ia] = aa; P[..., ib] = bb; P[..., e] = np.nan_to_num(D); m = T >= 0; R = np.ones(aa.shape + (3,)) * 0.9; R[m] = fu.color(T[m], P[m])
    im = Image.fromarray((np.clip(R[::-1], 0, 1) * 255).astype(np.uint8)).resize((len(a) * k, len(b) * k)); g = ImageDraw.Draw(im)
    for v in np.arange(math.ceil(a0 / cada) * cada, a1, cada): x = (v - a0) / h * k; g.line([(x, 0), (x, im.height)], fill=(255, 0, 0) if abs(v % 0.5) < 1e-3 or abs(v % 0.5 - 0.5) < 1e-3 else (255, 170, 170)); g.text((x + 2, 1), f'{v:.1f}', fill=(200, 0, 0))
    for v in np.arange(math.ceil(b0 / cada) * cada, b1, cada): y = im.height - (v - b0) / h * k; g.line([(0, y), (im.width, y)], fill=(0, 0, 255) if abs(v % 0.5) < 1e-3 or abs(v % 0.5 - 0.5) < 1e-3 else (170, 170, 255)); g.text((1, y - 11), f'{v:.1f}', fill=(0, 0, 200))
    im.save(sal); return a, b, D, T

# ---------- polígonos: distancia con signo (dentro > 0), con esquinas redondeadas
def dpol(X, Y, pol, r=0.0):
    pol = np.asarray(pol, float)
    if r: pol = encoge(pol, r)
    d = np.full(np.shape(X), 1e9); dentro = np.zeros(np.shape(X), bool); n = len(pol)
    for i in range(n):
        a = pol[i]; b = pol[(i + 1) % n]; e = b - a; wx = X - a[0]; wy = Y - a[1]; t = np.clip((wx * e[0] + wy * e[1]) / (e @ e + 1e-12), 0, 1); d = np.minimum(d, np.hypot(wx - t * e[0], wy - t * e[1])); c = (a[1] > Y) != (b[1] > Y)
        with np.errstate(all='ignore'): dentro ^= c & (X < (b[0] - a[0]) * (Y - a[1]) / (b[1] - a[1] + 1e-15) + a[0])
    return np.where(dentro, d, -d) + r
def encoge(pol, r):
    pol = np.asarray(pol, float); n = len(pol); ar = sum(pol[i][0] * pol[(i + 1) % n][1] - pol[(i + 1) % n][0] * pol[i][1] for i in range(n)); s = 1 if ar > 0 else -1; R = []
    for i in range(n):
        a, b, c = pol[i - 1], pol[i], pol[(i + 1) % n]; e1 = (b - a) / np.linalg.norm(b - a); e2 = (c - b) / np.linalg.norm(c - b); n1 = s * A(-e1[1], e1[0]); n2 = s * A(-e2[1], e2[0]); q = 1 + n1 @ n2; R.append(b + (n1 + n2) * r / max(q, 0.3))
    return np.array(R)
def curva(pts, n=6, cerrada=False):  # Catmull-Rom
    p = np.asarray(pts, float); m = len(p); g = (lambda i: p[i % m]) if cerrada else (lambda i: p[min(max(i, 0), m - 1)]); R = []
    for i in range(m if cerrada else m - 1):
        a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2)
        for k in range(n): t = k / n; R.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    if not cerrada: R.append(p[-1])
    return np.array(R)

# ---------- carrocería: relleno de huecos, volumen y piel
def rellena(D, m, peso=None):
    """rellena los puntos de la máscara m con una membrana apoyada en el borde"""
    m = m & np.ones_like(D, bool); idx = np.full(D.shape, -1); idx[m] = np.arange(m.sum()); n = m.sum(); J, I = np.nonzero(m); f = []; c = []; v = []; b = np.zeros(n); g = np.zeros(n)
    for dj, di in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        j = J + dj; i = I + di; ok = (j >= 0) & (j < D.shape[0]) & (i >= 0) & (i < D.shape[1]); j2 = np.clip(j, 0, D.shape[0] - 1); i2 = np.clip(i, 0, D.shape[1] - 1); k = idx[j2, i2]; w = ok & (k >= 0); f.append(np.nonzero(w)[0]); c.append(k[w]); v.append(-np.ones(w.sum())); g += w; q = ok & (k < 0) & np.isfinite(D[j2, i2]); b[q] += D[j2, i2][q]; g += q
    M = sp.csr_matrix((np.r_[np.concatenate(v), g + 1e-9], (np.r_[np.concatenate(f), np.arange(n)], np.r_[np.concatenate(c), np.arange(n)])), (n, n)); R = D.copy(); R[m] = spsolve(M, b); return R
def sin_huecos(D):  # tapa los agujeros encerrados en la silueta
    k = np.isfinite(D); return rellena(D, nd.binary_fill_holes(k) & ~k)
def lamina(lado, a, b, D, m):  # malla de la membrana, para taparle los cristales al original
    e, s, ia, ib = EJE[lado]; idx = np.full(D.shape, -1); m = m & np.isfinite(D); idx[m] = np.arange(m.sum()); J, I = np.nonzero(m); V = np.zeros((len(J), 3)); V[:, ia] = a[I]; V[:, ib] = b[J]; V[:, e] = D[m]; q = [idx[:-1, :-1], idx[:-1, 1:], idx[1:, 1:], idx[1:, :-1]]; k = np.all([x >= 0 for x in q], 0); q = [x[k] for x in q]; return V, np.vstack([np.stack([q[0], q[1], q[2]], 1), np.stack([q[0], q[2], q[3]], 1)])

def redes(f, o, h):
    """surface nets: piel de f = 0 (f > 0 dentro). f[ix, iy, iz], origen o, celda h"""
    s = f > 0; nx, ny, nz = f.shape; ac = np.zeros((nx - 1, ny - 1, nz - 1, 3)); ct = np.zeros((nx - 1, ny - 1, nz - 1)); E = [(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)]; corte = lambda c: (slice(c[0], nx - 1 + c[0]), slice(c[1], ny - 1 + c[1]), slice(c[2], nz - 1 + c[2]))
    for c in E:
        for e in range(3):
            if c[e]: continue
            d = list(c); d[e] = 1; fa = f[corte(c)]; fb = f[corte(d)]; m = s[corte(c)] != s[corte(d)]; t = fa[m] / (fa[m] - fb[m]); q = np.tile(np.array(c, float), (len(t), 1)); q[:, e] = t; ac[m] += q; ct[m] += 1
    m = ct > 0; idx = np.full(ct.shape, -1); idx[m] = np.arange(m.sum()); I = np.stack(np.nonzero(m), 1); V = (I + ac[m] / ct[m][:, None]) * h + o; F = []
    for e in range(3):
        u, v = (e + 1) % 3, (e + 2) % 3; a = np.moveaxis(s, (e, u, v), (0, 1, 2)); ix = np.moveaxis(idx, (e, u, v), (0, 1, 2)); g = a[:-1, 1:-1, 1:-1] != a[1:, 1:-1, 1:-1]; J = np.stack(np.nonzero(g), 1); d = a[:-1, 1:-1, 1:-1][g]; q = [ix[J[:, 0], J[:, 1] + p, J[:, 2] + r] for p, r in ((0, 0), (1, 0), (1, 1), (0, 1))]; Q = np.stack(q, 1); Q[~d] = Q[~d][:, ::-1]; F += [Q[:, [0, 1, 2]], Q[:, [0, 2, 3]]]
    F = np.vstack(F); return V, F[(F >= 0).all(1)]

class Campo:
    def __init__(s, f, o, h): s.f, s.o, s.h = f, np.asarray(o, float), h; s.g = None
    def normal(s, P):
        if s.g is None: s.g = np.gradient(nd.gaussian_filter(s.f, 1.0))
        c = ((np.asarray(P) - s.o) / s.h).T; N = -np.stack([nd.map_coordinates(g, c, order=1, mode='nearest') for g in s.g], 1); return N / (np.linalg.norm(N, axis=1)[:, None] + 1e-12)

def talla(maps, caja_, h=0.01, blando=0.8, extra=None, tope=0.03):
    """volumen de la mitad +X a partir de mapas {lado: (a, b, D)}; D nan = fuera de la silueta. extra(X, Y, Z) -> campo que también recorta (min)."""
    x1, y0, y1, z0, z1 = caja_; xs = np.arange(-4, int(x1 / h) + 4) * h; ys = np.arange(int(y0 / h) - 4, int(y1 / h) + 5) * h; zs = np.arange(int(z0 / h) - 4, int(z1 / h) + 5) * h; X, Y, Z = np.meshgrid(np.abs(xs), ys, zs, indexing='ij'); C = {0: X, 1: Y, 2: Z}; f = np.full(X.shape, tope); 
    for l, (a, b, D) in maps.items():
        e, s, ia, ib = EJE[l]; D = np.where(np.isfinite(D), D, -9 * s); ka = (C[ia] - a[0]) / (a[1] - a[0]); kb = (C[ib] - b[0]) / (b[1] - b[0]); d = nd.map_coordinates(D, [kb.ravel(), ka.ravel()], order=1, mode='constant', cval=-9 * s).reshape(X.shape); f = np.minimum(f, np.clip(s * (d - C[e]), -tope, tope))
    if extra is not None: f = np.minimum(f, np.clip(extra(X, Y, Z), -tope, tope))
    f = nd.gaussian_filter(f, blando); lb, n = nd.label(f > 0)
    if n > 1: t = nd.sum(f > 0, lb, range(1, n + 1)); f[(lb != np.argmax(t) + 1) & (f > 0)] = -0.001
    return Campo(f, (xs[0], ys[0], zs[0]), h)

def piel(campo, n, quita=None, plano=0.0):
    """malla de la mitad +X con n triángulos, cortada en x = 0"""
    import bmesh
    V, F = redes(campo.f, campo.o, campo.h); o = obj(V, F, 'piel'); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(1, 0, 0), clear_inner=True)
    if quita: bmesh.ops.delete(bm, geom=[f for f in bm.faces if quita(*f.calc_center_median())], context='FACES')
    bm.to_mesh(o.data); bm.free(); alto = arr(o); reduce(o, n, 0); V, F = arr(o); bpy.data.objects.remove(o); V[np.abs(V[:, 0]) < 0.006, 0] = 0; return limpiaM(V, F), alto

def liso(campo, zc, s=3.):
    """copia del campo, suavizada por encima de zc (zona de cristales): sólo para las normales, que si no el reflejo del vidrio sale a triángulos"""
    c = campo.__class__.__new__(campo.__class__); c.__dict__.update(campo.__dict__); z = campo.o[2] + campo.h * np.arange(campo.f.shape[2]); w = paso01(z, zc - .02, zc + .03)[None, None, :]; c.f = (campo.f * (1 - w) + nd.gaussian_filter(campo.f, s) * w).astype(campo.f.dtype); return c
def lejana(campo, suelo, tramos=10, techo=1.0, alto=.22):
    """carrocería del nivel lejano: costillas del volumen cosidas entre sí (cerrada por fuera, sin pasos de rueda: van pintados)"""
    f, o, h = campo.f, campo.o, campo.h; ix = int(round(-o[0] / h)); y = o[1] + h * np.arange(f.shape[1]); zs = o[2] + h * np.arange(f.shape[2]); m = f[ix] > 0; ok = np.flatnonzero((m & (zs > .55)).sum(1) * h > alto); tz = np.array([zs[np.flatnonzero(m[j])[-1]] for j in ok]); sel = {0, len(ok) - 1}
    while len(sel) < tramos: q = sorted(sel); e = np.abs(tz - np.interp(ok, ok[q], tz[q])) + 1e-4 * np.min(np.abs(np.arange(len(ok))[:, None] - np.array(q)), 1); sel.add(int(np.argmax(e)))
    def ancho(j, z): c = f[ix:, j, int(np.clip(round((z - o[2]) / h), 0, len(zs) - 1))] > 0; return h * np.flatnonzero(c)[-1] if c.any() else 0.
    V = []; n = 5
    for q in sorted(sel):
        j = ok[q]; t = tz[q]; z0 = float(suelo(y[j])) + .01; b = min(t - .04, .97 * techo); lv = [z0, z0 + .6 * (b - z0), b, max(t - .055, b)]; zz = np.arange(z0, b, .02); aw = np.array([ancho(j, v) for v in zz]) if len(zz) else A(0.); w = [ancho(j, v) for v in lv]; lv[1] = min(zz[np.flatnonzero(aw > .94 * aw.max())[-1]], b - .03) if len(zz) > 2 else lv[1]; w[1] = max(aw.max(), .9 * w[2]); w[0] = max(w[0], w[1] * .94); w[2] = max(w[2], .84 * w[1]); w[3] = max(w[3], .8 * w[2]); V += [(w[i], y[j], lv[i]) for i in range(4)] + [(0, y[j], t)]
    F = []; k = len(sel)
    for i in range(k - 1):
        for a in range(n - 1): p = i * n + a; F += [(p, p + n, p + n + 1), (p, p + n + 1, p + 1)]
    V += [(0, V[0][1], V[0][2]), (0, V[-1][1], V[-5][2])]; c0, c1 = len(V) - 2, len(V) - 1; F += [(c0, a, a + 1) for a in range(n - 1)] + [(c1, (k - 1) * n + a + 1, (k - 1) * n + a) for a in range(n - 1)]; V = np.array(V, float); return limpiaM(V, np.array(F))

def normales(V, F, campo=None, grados=38, mete=0.25):
    """normal por esquina: del campo (lisa) o de las caras; se parte donde hay arista"""
    fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); ar = np.linalg.norm(fn, axis=1); fn /= ar[:, None] + 1e-15; T = V[F]; c = T.mean(1, keepdims=True)
    if campo is not None: N = campo.normal((T * (1 - mete) + c * mete).reshape(-1, 3)); mal = (N * np.repeat(fn, 3, 0)).sum(1) < 0.5; N[mal] = np.repeat(fn, 3, 0)[mal]
    else: N = np.repeat(fn, 3, 0)
    e = [T[:, (i + 1) % 3] - T[:, i] for i in range(3)]; ang = np.stack([np.arccos(np.clip(-(e[i] * e[i - 1]).sum(1) / (np.linalg.norm(e[i], axis=1) * np.linalg.norm(e[i - 1], axis=1) + 1e-15), -1, 1)) for i in range(3)], 1).ravel() * np.sqrt(np.repeat(ar, 3) + 1e-9)
    _, vi = np.unique(np.round(V[F.ravel()] * 2000).astype(int), axis=0, return_inverse=True); vi = vi.reshape(-1); od = np.argsort(vi, kind='stable'); cor = np.flatnonzero(np.r_[True, np.diff(vi[od]) > 0, True]); R = N.copy(); cs = math.cos(math.radians(grados))
    for a, b in zip(cor[:-1], cor[1:]):
        k = od[a:b]; M = N[k] @ N[k].T > cs; W = M * ang[k]; q = W @ N[k]; R[k] = q / (np.linalg.norm(q, axis=1)[:, None] + 1e-12)
    return R.reshape(-1, 3, 3)

# ---------- piezas nuevas
def torno(perfil, n, eje='x', desde=0, hasta=2 * math.pi):
    """perfil [(x, radio)] girado alrededor del eje x; la cara mira hacia fuera si el perfil avanza de dentro a fuera (x creciente = fuera, radio decreciente al final)"""
    p = np.asarray(perfil, float); c = abs(hasta - desde - 2 * math.pi) < 1e-6; m = n if c else n + 1; t = desde + (hasta - desde) * np.arange(m) / n; V = np.array([[x, r * math.cos(a), r * math.sin(a)] for x, r in p for a in t]); F = []
    for i in range(len(p) - 1):
        for j in range(n):
            a = i * m + j; b = i * m + (j + 1) % m; d = a + m; e = b + m
            if p[i][1] > 1e-6: F.append((a, b, e))
            if p[i + 1][1] > 1e-6: F.append((a, e, d))
    V, F = np.array(V), np.array(F); return V, F
def suelda(m, tol=1e-5):
    V, F = m; _, i, inv = np.unique(np.round(V / tol).astype(np.int64), axis=0, return_index=True, return_inverse=True); return limpiaM(V[i], inv.reshape(-1)[F])
def barre(camino, perfil, tapa=(False, False), arriba=(0, 0, 1)):
    """perfil [(fuera, alto)] a lo largo del camino [x, y, z]; fuera = derecha del avance. Perfil de abajo arriba por la cara de fuera."""
    C = np.asarray(camino, float); Q = np.asarray(perfil, float); m = len(Q); V = []; up = np.asarray(arriba, float); T = np.gradient(C, axis=0)
    for i in range(len(C)):
        t0 = C[i] - C[i - 1] if i else C[1] - C[0]; t1 = C[i + 1] - C[i] if i < len(C) - 1 else t0; s0 = np.cross(t0 / np.linalg.norm(t0), up); s1 = np.cross(t1 / np.linalg.norm(t1), up); s0 /= np.linalg.norm(s0); s1 /= np.linalg.norm(s1); s = (s0 + s1); s = s / (1 + s0 @ s1); u = up; V += [C[i] + s * q[0] + u * q[1] for q in Q]
    F = []
    for i in range(len(C) - 1):
        for j in range(m - 1): a = i * m + j; b = a + 1; c = a + m; d = c + 1; F += [(a, c, d), (a, d, b)]
    k = (len(C) - 1) * m
    if tapa[0]: F += [(0, j + 1, j) for j in range(1, m - 1)][:]; F[-(m - 2):] = [(0, j, j + 1) for j in range(1, m - 1)]
    if tapa[1]: F += [(k, k + j + 1, k + j) for j in range(1, m - 1)]
    return np.array(V), np.array(F)
def orienta(m, fuera):  # pone los triángulos mirando hacia donde diga fuera(centro) -> vector
    V, F = m; c = V[F].mean(1); n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); k = (n * fuera(c)).sum(1) < 0; F = F.copy(); F[k] = F[k][:, ::-1]; return V, F
def losa(x0, x1, y, z0, z1, frente=-1, inc=0.0, g=0.012):  # placa (matrícula) con canto, mirando a -Y o +Y; inc: cuánto se mete por arriba
    s = frente; V = A(*[[x, y + s * d - s * inc * t, z] for d in (0, g) for z, t in ((z0, 0), (z1, 1)) for x in (x0, x1)]).reshape(-1, 3); F = [(4, 5, 7), (4, 7, 6), (0, 1, 5), (0, 5, 4), (2, 6, 7), (2, 7, 3), (0, 4, 6), (0, 6, 2), (1, 3, 7), (1, 7, 5)]; c = V.mean(0); return orienta((V, np.array(F)), lambda q: q - c)
def rueda(R, ancho, llanta, n=16, tapa=None):
    """rueda centrada en el origen, cara de fuera en +x. llanta: radio de la llanta. tapa: perfil [(x, r)] del tapacubos hasta r = 0"""
    a = ancho / 2; fl = R - llanta; tapa = tapa or [(a * 0.55, llanta * 0.9), (a * 0.45, llanta * 0.55), (a * 0.72, llanta * 0.42), (a * 0.9, 0)]
    return suelda(orienta(torno([(-a * 0.75, 0), (-a * 0.75, R), (a * 0.66, R), (a * 0.97, R - 0.03), (a * 0.84, llanta)] + tapa, n), lambda c: np.where(np.hypot(c[:, 1], c[:, 2])[:, None] > R * 0.96, c * A(0, 1, 1), np.where(c[:, :1] < -a * 0.7, A(-1, 0, 0), A(1, 0, 0)))))
def faro(r, prof, n=16, aro=0.018, bomba=0.03):
    """faro redondo mirando a +x (luego se gira): aro cromado y cristal abombado"""
    return suelda(orienta(torno([(-prof, r * 0.92), (0, r + aro * 0.4), (aro * 0.7, r - aro * 0.3), (aro * 0.35, r - aro), (aro * 0.35 + bomba * 0.7, (r - aro) * 0.6), (aro * 0.35 + bomba, 0)], n), lambda c: np.where(c[:, :1] < 0.001, c * A(0.2, 1, 1), A(1, 0, 0))))
def gira(m, z=0, y=0, x=0): return m[0] @ np.array(Euler([math.radians(q) for q in (x, y, z)]).to_matrix()).T, m[1]

# ---------- foto del original
def muestrea(fu, P, N, fuera=0.05, dentro=0.09, cerca=0.06, parte=3):
    """color del original en cada punto: rayo hacia dentro, o lo más cercano; los huecos, del vecino más próximo"""
    from scipy.spatial import cKDTree
    P0 = P; el = np.random.default_rng(1).permutation(len(P))[:max(len(P) // parte, 1)]; P = P[el]; N = N[el]
    T = np.full(len(P), -1); Q = np.zeros_like(P)
    for i in range(len(P)):
        h = fu.bvh.ray_cast(Vector(P[i] + N[i] * fuera), Vector(-N[i]), fuera + dentro)
        if h[0] is None or np.dot(h[1], N[i]) < 0.2:
            g = fu.bvh.find_nearest(Vector(P[i]), cerca)
            if g[0] is not None: h = g
        if h[0] is not None: T[i] = h[2]; Q[i] = h[0]
    ok = T >= 0; C = np.zeros_like(P); C[ok] = fu.color(T[ok], Q[ok])
    if ok.any() and (~ok).any(): C[~ok] = C[ok][cKDTree(P[ok]).query(P[~ok])[1]]
    d, i = cKDTree(P).query(P0, k=min(4, len(P))); w = 1 / (d + 0.001) ** 2; return (C[i] * w[..., None]).sum(1) / w.sum(1)[:, None]
def parche(P, c, centro, r):  # borra una mancha redonda con el color de su alrededor
    d = np.linalg.norm(P - np.asarray(centro), axis=1); a = (d >= r) & (d < r * 1.7); m = d < r * 1.15
    if a.any() and m.any(): c[m] = mezcla(c[m], np.median(c[a], 0), 1 - suave(d[m], r, r * 1.15))
def dlin(X, Y, pts):  # distancia a una línea quebrada
    d = np.full(len(X), 9.)
    for p, q in zip(pts[:-1], pts[1:]): e = A(q[0] - p[0], q[1] - p[1]); t = np.clip(((X - p[0]) * e[0] + (Y - p[1]) * e[1]) / (e @ e), 0, 1); d = np.minimum(d, np.hypot(X - p[0] - t * e[0], Y - p[1] - t * e[1]))
    return d
def marco(c, k, d, luz, ancho=0.022):
    """goma y junquillo cromado alrededor de un cristal; d > 0 dentro del hueco"""
    g = (d > -ancho) & (d <= 0); s = -d / ancho; cr = np.stack([.78 - .5 * np.exp(-((s - .62) / .14) ** 2)] * 3, 1); c[g] = (cr * (.85 + .15 * luz[:, None]))[g]; k[g] = 1.0; j = (d > -0.003) & (d < .009); c[j] = .045; k[j] = 1.0; f = (d <= -ancho) & (d > -ancho - .005); c[f] *= .6
def cura(fu, lado, caja2, mala, h=0.006, dilata=1):
    """foto ortográfica con las zonas malas (mala(a, b, color) -> máscara) rellenas desde su borde. Devuelve f(P) -> color"""
    a, b, D, T = mapa(fu.bvh, lado, *caja2, h); e, s, ia, ib = EJE[lado]; aa, bb = np.meshgrid(a, b); P = np.zeros(aa.shape + (3,)); P[..., ia] = aa; P[..., ib] = bb; P[..., e] = np.nan_to_num(D); m = T >= 0; R = np.full(P.shape, np.nan); R[m] = fu.color(T[m], P[m]); q = (mala(aa, bb, R) if mala.__code__.co_argcount > 2 else mala(aa, bb)) & m; q = nd.binary_dilation(q, iterations=dilata); R[q] = np.nan
    R = np.stack([rellena(R[..., k], q) for k in range(3)], -1); R = np.where(np.isfinite(R), R, np.nanmean(R, (0, 1))); return lambda P: np.stack([nd.map_coordinates(R[..., k], [(P[:, ib] - b[0]) / h, (P[:, ia] - a[0]) / h], order=1, mode='nearest') for k in range(3)], 1)

def costuras(fu, id_, lado, caja2, h=0.005):
    """líneas de unión entre piezas del original (id_: número de pieza de cada triángulo) vistas desde un lado: f(P) -> distancia en metros"""
    a, b, D, T = mapa(fu.bvh, lado, *caja2, h); e, s, ia, ib = EJE[lado]; q = np.where(T >= 0, id_[T], -1); r = np.zeros(q.shape, bool); r[:, 1:] |= (q[:, 1:] != q[:, :-1]) & (q[:, 1:] >= 0) & (q[:, :-1] >= 0); r[1:] |= (q[1:] != q[:-1]) & (q[1:] >= 0) & (q[:-1] >= 0); d = nd.distance_transform_edt(~r) * h if r.any() else np.full(q.shape, 9.)
    return lambda P: nd.map_coordinates(d, [(P[:, ib] - b[0]) / h, (P[:, ia] - a[0]) / h], order=1, mode='nearest')
def pieza_de(fu, P, N, id_, fuera=0.03):
    """número de pieza del original que hay debajo de cada punto"""
    R = np.zeros(len(P), int)
    for i in range(len(P)):
        h = fu.bvh.ray_cast(Vector(P[i] + N[i] * fuera), Vector(-N[i]), 0.09)
        if h[0] is None: h = fu.bvh.find_nearest(Vector(P[i]))
        R[i] = id_[h[2]]
    return R
def chapa_blanca(P, N, polvo=0.5, semilla=0):
    """base casi blanca para que la chapa tome el color de cada copia: sol y sombra suaves, polvo en los bajos"""
    c = np.tile(A(.86, .86, .855), (len(P), 1)) * (0.95 + 0.07 * ruido(P, .35, semilla + 1) + 0.03 * (ruido(P, .04, semilla + 2) - .5))[:, None]; c *= (0.90 + 0.10 * suave(N[:, 2], -.6, .5))[:, None]
    return mezcla(c, (.62, .56, .46), polvo * suave(-P[:, 2], -.75, -.25) * (.35 + .65 * ruido(P, .07, semilla + 3)))
def raya(c, d, ancho=.0035, fuerza=.72): c *= (1 - fuerza * np.exp(-(d / ancho) ** 2))[:, None]

# ---------- montaje: desdobla, pinta y guarda
class Pieza:
    """nombre, malla (V, F), pinta(P, N, L) -> (rgb sRGB, código). detalle: cuánta foto le toca (1 = como la chapa). copias: función malla->lista de mallas (por defecto ella y su reflejo). lejos: malla del nivel lejano (None = no sale; True = la misma)"""
    def __init__(s, nombre, m, pinta, detalle=1.0, copias='espejo', campo=None, grados=38, lejos=None, suelo=True):
        s.n, s.m, s.pinta, s.detalle, s.copias, s.campo, s.grados, s.lejos, s.suelo = nombre, limpiaM(*m), pinta, detalle, copias, campo, grados, lejos, suelo; s.N = normales(*s.m, campo, grados)
def rastrea(uv, V, N, lado):
    """para cada téxel: punto y normal 3D, e índice de triángulo"""
    P = np.zeros((lado, lado, 3), np.float32); Q = np.zeros((lado, lado, 3), np.float32); T = np.full((lado, lado), -1); U = uv * lado
    for k in range(len(U)):
        a, b, c = U[k]; x0, y0 = np.floor(U[k].min(0) - 1).astype(int); x1, y1 = np.ceil(U[k].max(0) + 1).astype(int); x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, lado), min(y1, lado); X, Y = np.meshgrid(np.arange(x0, x1) + 0.5, np.arange(y0, y1) + 0.5); d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(d) < 1e-9: continue
        v = ((X - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (Y - a[1])) / d; w = ((b[0] - a[0]) * (Y - a[1]) - (X - a[0]) * (b[1] - a[1])) / d; u = 1 - v - w; e = -0.7 * max(np.linalg.norm(b - a), np.linalg.norm(c - a), np.linalg.norm(c - b)) / abs(d); m = (u >= e) & (v >= e) & (w >= e); est = (u >= 0) & (v >= 0) & (w >= 0); s = T[y0:y1, x0:x1]; m &= est | (s < 0); J, I = np.nonzero(m)
        if not len(J): continue
        B = np.stack([u[m], v[m], w[m]], 1); P[y0 + J, x0 + I] = B @ V[k]; Q[y0 + J, x0 + I] = B @ N[k]; T[y0 + J, x0 + I] = k
    return P, Q / (np.linalg.norm(Q, axis=2, keepdims=True) + 1e-12), T
def sombraAO(P, N, bvh, n=20, dist=0.35, suelo=True):
    r = np.random.default_rng(3); d = r.normal(size=(n, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; R = np.zeros(len(P))
    for i in range(len(P)):
        p = P[i]; nn = N[i]; c = 0; q0 = Vector(p + nn * 0.006)
        for e in d:
            v = e + nn * 1.02; h = bvh.ray_cast(q0, Vector(v / np.linalg.norm(v)), dist); 
            if h[0] is None: c += 1
            else: c += min(1, h[3] / dist) * 0.8
        R[i] = c / n
    return R
def monta(id, piezas, lado=1024, ao=0.55, margen=0.004, reserva=0.17, calidad=93, ss=int(os.environ.get('SS', 2)), **meta):
    """reparte la foto entre las piezas, la pinta (a ss veces su tamaño, para que los bordes salgan suaves) y guarda los dos niveles"""
    final = lado; lado = lado * ss
    ls = [p for p in piezas if p.lejos is not None and p.lejos is not True]; planas = [p for p in ls if not isinstance(p.copias, list)]
    ob = [obj(p.m[0] * p.detalle, p.m[1], p.n) for p in piezas]; k = sum(len(p.m[1]) for p in piezas); esq = lambda m: m[0][m[1]]
    if planas:
        tot = sum(np.linalg.norm(np.cross(esq(p.m)[:, 1] - esq(p.m)[:, 0], esq(p.m)[:, 2] - esq(p.m)[:, 0]), axis=1).sum() / 2 * p.detalle ** 2 for p in piezas); q = math.sqrt(tot / 0.62) * reserva; ob.append(obj(A([0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]) * q, [(0, 1, 2), (0, 2, 3)], 'hueco'))
    o = une(ob); desdobla(o, margen); activa(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(margin=margen, rotate=True, rotate_method='AXIS_ALIGNED', shape_method='CONCAVE'); bpy.ops.object.mode_set(mode='OBJECT')
    me = o.data; me.calc_loop_triangles(); tl = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('loops', tl); uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)[tl].reshape(-1, 3, 2).astype(float); assert len(uv) == k + (2 if planas else 0)
    uv *= TOPE_UV; UV = []; j = 0
    for p in piezas: UV.append(uv[j:j + len(p.m[1])]); j += len(p.m[1])
    def suelta(V3): V3 = V3.reshape(-1, 3); return V3, np.arange(len(V3)).reshape(-1, 3)
    todo = junta(*[suelta(t[0]) for p in piezas for t in trozos(p, p.m, p.N, np.zeros((len(p.m[1]), 3, 2)))], (A([-9, -9, 0], [9, -9, 0], [9, 9, 0], [-9, 9, 0]), [(0, 1, 2), (0, 2, 3)])); bv = BVHTree.FromPolygons(todo[0].tolist(), todo[1].tolist()); foto = np.zeros((lado, lado, 4), np.float32); hay = np.zeros((lado, lado), bool); solape = 0
    for p, u in zip(piezas, UV):
        P, N, T = rastrea(u, esq(p.m), p.N, lado); m = (T >= 0) & ~hay; c, cod = p.pinta(P[m], N[m]); c = np.clip(np.broadcast_to(c, (m.sum(), 3)), 0, 1)
        if ao:  # sombra de rincón, calculada uno de cada 16 téxeles
            M, t = p.copias[0] if isinstance(p.copias, list) else (np.eye(3), A(0, 0, 0)); g = np.zeros_like(m); g[::4 * ss, ::4 * ss] = True; g &= m; cc = np.zeros((lado, lado), np.float32); w = np.zeros((lado, lado), np.float32); cc[g] = sombraAO(P[g] @ M.T + t, N[g] @ M.T, bv); w[g] = 1; cc = nd.gaussian_filter(cc, 3.2 * ss); w = nd.gaussian_filter(w, 3.2 * ss); a = np.where(w[m] > 1e-5, cc[m] / np.maximum(w[m], 1e-5), 1); c = c * (1 - ao + ao * np.clip(a * 1.12, 0, 1))[:, None]
        foto[m, :3] = c; foto[m, 3] = cod; hay |= m; solape = solape + ((T >= 0).sum() - m.sum())
    niv = [[], []]
    for p, u in zip(piezas, UV):
        niv[0] += trozos(p, p.m, p.N, u)
        if p.lejos is True: niv[1] += trozos(p, p.m, p.N, u)
    if planas:  # nivel lejano: vistas planas (lado, arriba, delante, detrás) en el hueco reservado, copiadas de la foto de cerca
        q = uv[-2:]; e0 = q[0, 0]; ex = q[0, 1] - q[0, 0]; ey = q[1, 2] - q[1, 0]; pp = 3 * ss / (np.linalg.norm(ex) * lado); base = [(p, limpiaM(*p.lejos)) for p in planas]; bx = np.vstack([m[0] for _, m in base]); lo, hi = bx.min(0), bx.max(0); lo[0] = 0; L = hi - lo; rl = [p for p in ls if isinstance(p.copias, list)]; Rr = max([np.abs(p.lejos[0][:, 1]).max() for p in rl] + [0]); b0 = L[2] + 2 * L[0] + 0.16; esc = (1 - 4 * pp) / max(L[1], b0 + 2 * Rr); BV = []
        for p, u in zip(piezas, UV):
            for M_, t_ in (p.copias[:2] if isinstance(p.copias, list) else [(np.eye(3), A(0, 0, 0))]): v = p.m[0] @ M_.T + t_; BV.append((BVHTree.FromPolygons(v.tolist(), p.m[1].tolist()), v[p.m[1]], u, p))
        bases = base + [(p, limpiaM(*p.lejos)) for p in rl]; kf = 4 * ss + 1; pe = nd.uniform_filter(hay.astype(np.float32), kf) + 1e-6; bo = np.dstack([nd.uniform_filter((foto[..., c] * hay).astype(np.float32), kf) / pe for c in range(3)])  # foto suavizada: de lejos hay muchos menos puntos
        for p, m in bases:
            V3 = esq(m); fn = np.cross(V3[:, 1] - V3[:, 0], V3[:, 2] - V3[:, 0]); fn /= np.linalg.norm(fn, axis=1)[:, None] + 1e-15; r = V3 - lo; ab = np.abs(fn); cual = np.where(ab[:, 0] >= np.maximum(ab[:, 1], ab[:, 2]) * 0.8, 0, np.where(ab[:, 2] > ab[:, 1] * 0.9, 1, np.where(fn[:, 1] < 0, 2, 3)))[:, None]
            a_ = np.where(cual < 2, r[..., 1], np.where(cual == 2, r[..., 2], L[2] + 0.06 + r[..., 2])); b_ = np.where(cual == 0, r[..., 2], np.where(cual == 1, L[2] + 0.04 + r[..., 0], L[2] + L[0] + 0.08 + r[..., 0])); U3 = e0 + (a_ * esc + 2 * pp)[..., None] * ex + (b_ * esc + 2 * pp)[..., None] * ey
            if p in rl:  # rueda lejana: cara redonda vista de lado; la banda, un punto del borde
                g = np.where((ab[:, 0] > .5)[:, None, None], V3[..., 1:], A(.96 * Rr, 0)); U3 = e0 + ((g[..., :1] + Rr) * esc + 2 * pp) * ex + ((g[..., 1:] + Rr + b0) * esc + 2 * pp) * ey
            BVp = [(BVHTree.FromPolygons(p.m[0].tolist(), p.m[1].tolist()), esq(p.m), UV[piezas.index(p)], p)] if p in rl else BV
            P, N, T = rastrea(U3, V3, np.repeat(fn[:, None], 3, 1), lado); mm = (T >= 0) & ~hay; Pm = P[mm]; Nm = N[mm]; R = np.zeros((len(Pm), 4)); R[:, :3] = 0.1
            for i in range(len(Pm)):
                mejor = 9; o_ = Vector(Pm[i] + Nm[i] * 0.12); dd = Vector(-Nm[i])
                for b, W3, uu, due in BVp:
                    h = b.ray_cast(o_, dd, 0.7); f = 0
                    if h[0] is None: h = b.find_nearest(Vector(Pm[i]), 0.12); f = 1
                    if h[0] is not None and h[3] + f < mejor: mejor = h[3] + f; sel = (W3[h[2]], uu[h[2]], np.array(h[0]))
                if mejor < 9: t, uu3, pt = sel; B = np.linalg.lstsq(np.vstack([t.T, np.ones(3)]), np.r_[pt, 1], rcond=None)[0]; g = np.clip(B @ uu3 * lado, 0, lado - 1).astype(int); R[i, :3] = bo[g[1], g[0]]; q3 = foto[g[1], g[0], 3]; R[i, 3] = q3 if q3 < .85 else 0  # cristal mate: en caras planas el espejo daría lunas blancas
            foto[mm] = R; hay |= mm; niv[1] += trozos(p, m, normales(*m, None, 50), U3)
    j_, i_ = nd.distance_transform_edt(~hay, return_indices=True)[1]; foto = foto[j_, i_].reshape(final, ss, final, ss, 4); cod = np.sort(foto[..., 3].transpose(0, 2, 1, 3).reshape(final, final, -1), -1)[..., (ss * ss - 1) // 2]; foto = np.dstack([foto[..., :3].mean((1, 3)), cod])[::-1]; lado = final; S = []  # se rellena alrededor de cada trozo; la fila 0 del webp es v = 1
    for q in niv:
        V3, N3 = (np.vstack([a[k] for a in q]).reshape(-1, 3) for k in (0, 1)); U3 = np.vstack([a[2] for a in q]).reshape(-1, 2); g = lambda v: np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1); t = np.round(np.hstack([g(V3) * 1000, g(N3) * 40, U3 * 2048])).astype(np.int64); _, i, inv = np.unique(t, axis=0, return_index=True, return_inverse=True); S.append(dict(p=np.round(g(V3)[i], 4).ravel().tolist(), n=np.round(g(N3)[i], 3).ravel().tolist(), uv=np.round(U3[i], 5).ravel().tolist(), i=inv.reshape(-1).tolist()))
    dr = f'{RAIZ}/gen/modelos/{id}'; os.makedirs(dr, exist_ok=True); f = np.clip(foto * 255 + 0.5, 0, 255).astype(np.uint8); Image.fromarray(f[..., :3]).save(dr + '/foto.webp', quality=calidad, method=5); Image.fromarray(f[..., 3]).save(dr + '/codigo.webp', quality=95); a = np.array(S[0]['p']).reshape(-1, 3)
    json.dump(dict(id=id, lado=lado, tri=[len(q['i']) // 3 for q in S], caja=[a.min(0).round(3).tolist(), a.max(0).round(3).tolist()], niveles=S, **meta), open(dr + '/malla.json', 'w')); print(id, 'tri', [len(q['i']) // 3 for q in S], 'vert', [len(q['p']) // 3 for q in S], 'caja', a.min(0).round(2), a.max(0).round(2), 'por pieza', {p.n: len(p.m[1]) for p in piezas}, 'solape', int(solape / ss / ss), 'foto llena', round(hay.mean() / TOPE_UV ** 2, 2))
def trozos(p, m, N3, U3):
    """las copias de una pieza como (vértices, normales, uv) por esquina. copias: 'espejo', None o lista de (matriz 3x3, traslado)"""
    V3 = m[0][m[1]]; L = [(np.eye(3), A(0, 0, 0)), (np.diag([-1., 1, 1]), A(0, 0, 0))] if p.copias == 'espejo' else [(np.eye(3), A(0, 0, 0))] if p.copias is None else p.copias; R = []
    for M, t in L:
        s = np.linalg.det(M) < 0; a = V3 @ M.T + t; b = N3 @ M.T; c = U3; R.append((a[:, ::-1], b[:, ::-1], c[:, ::-1]) if s else (a, b, c))
    return R
def cuatro(y0, y1, x, r):  # copias de la rueda: delantera y trasera, a los dos lados
    E = np.diag([-1., 1, 1]); return [(np.eye(3), A(x, y0, r)), (np.eye(3), A(x, y1, r)), (E, A(-x, y0, r)), (E, A(-x, y1, r))]

def tubo_rect(p, q, r):  # tubo cuadrado fino entre dos puntos
    p, q = np.asarray(p, float), np.asarray(q, float); d = (q - p) / np.linalg.norm(q - p); u = np.cross(d, A(0, 1, 0) if abs(d[1]) < .9 else A(1, 0, 0)); u /= np.linalg.norm(u); v = np.cross(d, u); V = np.vstack([[e + r * (math.cos(t) * u + math.sin(t) * v) for t in (.785, 2.356, 3.927, 5.498)] for e in (p, q)]); F = [(i, (i + 1) % 4, 4 + (i + 1) % 4) for i in range(4)] + [(i, 4 + (i + 1) % 4, 4 + i) for i in range(4)]; return orienta((V, np.array(F)), lambda c: (c - p) - ((c - p) @ d)[:, None] * d)
def palo(x, y, z0, z1, r, n=6):  # tubo vertical con las puntas redondeadas
    m = torno([(z0, r * .4), (z0 + .012, r), (z1 - .012, r), (z1, r * .4)], n); return orienta((m[0][:, [2, 1, 0]] + A(x, y, 0), m[1]), lambda c: (c - A(x, y, 0)) * A(1, 1, 0))
def tirador(x, y0, y1, h, s=.028):  # manilla de puerta
    return orienta(barre([[x - .004 + d, y, h] for y, d in ((y0, 0), (y0 + .012, s), (y1 - .02, s * .9), (y1, .01))], [(0, -.009), (.007, 0), (0, .009)]), lambda c: np.tile(A(1, 0, 0), (len(c), 1)))
def rueda_lejos(R, llanta, a, n=7): return suelda(orienta(torno([(-a * .7, R), (a, R), (a, llanta), (a * .9, 0)], n), lambda c: np.where(c[:, :1] > a * .8, A(1, 0, 0), c * A(0, 1, 1))))
def borde(campo, eje, s, a, b, lim=(0, 2.6)):  # hasta dónde llega el volumen en un eje (0 x, 1 y) y sentido s, pasando por (a, b) = los otros dos ejes
    q = s * np.arange(lim[0], lim[1], .004)[::-1]; P = np.zeros((len(q), 3)); o = [i for i in range(3) if i != eje]; P[:, eje] = q; P[:, o[0]] = a; P[:, o[1]] = b; v = nd.map_coordinates(campo.f, ((P - campo.o) / campo.h).T, order=1, mode='constant', cval=-1); return q[np.argmax(v > 0)]
def negro(P, N): return np.tile(A(.07, .068, .065), (len(P), 1)), 0.
def fuera_de(m, y, s, z0): return orienta(m, lambda c: np.stack([np.where(c[:, 1] * s < y, 1., c[:, 0] * .6), np.where(c[:, 1] * s < y, 0, s), (c[:, 2] - z0) * 30], 1))  # parachoques envolvente
def parte_bajos(V, F, paso, zmax=.85, xmax=.75, morro=-9):  # separa pasos de rueda y vientre, que van negros y con poca foto
    n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); n /= np.linalg.norm(n, axis=1)[:, None] + 1e-12; c = V[F].mean(1); return ((paso(c[:, 1], c[:, 2]) > -.004) | (n[:, 2] < -.7)) & (n[:, 0] < xmax) & (c[:, 2] < zmax) & ~((c[:, 1] < morro) & (n[:, 1] < -.3))

# ---------- pinturas comunes
def cromo(P, N, sucio=0.25):
    """cromo pintado: cielo arriba, raya oscura del horizonte, suelo claro abajo"""
    z = N[:, 2] + 0.05 * (ruido(P, 0.05, 5) - 0.5); c = mezcla(np.tile(A(0.62, 0.60, 0.55), (len(P), 1)), (0.20, 0.20, 0.20), suave(z, -0.35, -0.02)); c = mezcla(c, (0.80, 0.84, 0.88), suave(z, 0.02, 0.35)); c = mezcla(c, (0.93, 0.95, 0.96), suave(z, 0.6, 1)); return c * (1 - sucio * ruido(P, 0.02, 6)[:, None] * 0.6), 1.0
def goma(P, N): return np.tile(A(0.13, 0.125, 0.12), (len(P), 1)) * (0.85 + 0.3 * ruido(P, 0.03, 7))[:, None], 0.0
def pinta_rueda(R, llanta, color=(0.80, 0.78, 0.72), cod_llanta=0.7, tapa=0.5, cromada=True, ranuras=0, tuercas=3, polvo=0.35):
    """neumático con canto, polvo y dibujo; llanta pintada; tapacubos cromado hasta tapa*llanta"""
    def f(P, N):
        r = np.hypot(P[:, 1], P[:, 2]); t = np.arctan2(P[:, 2], P[:, 1]); n = len(P); c = np.tile(A(0.155, 0.15, 0.145), (n, 1)); k = np.zeros(n); w = R - llanta; q = (r - llanta) / w
        c = c * (1 + 0.35 * (np.exp(-((q - 0.55) / 0.035) ** 2) + 0.7 * np.exp(-((q - 0.2) / 0.03) ** 2) - 0.6 * np.exp(-((q - 0.62) / 0.03) ** 2)))[:, None]
        banda = np.abs(N[:, 0]) < 0.6; surco = (np.minimum(np.abs(np.abs(P[:, 0]) - 0.018), np.abs(np.abs(P[:, 0]) - 0.045)) < 0.0035) | ((np.sin(t * 90 + np.sign(P[:, 0]) * 0.8) > 0.86) & (np.abs(P[:, 0]) > 0.02)); c[banda & surco] *= 0.45
        c = mezcla(c, (0.52, 0.46, 0.37), polvo * (0.35 + 0.65 * ruido(P, 0.035, 11)) * suave(q, 0.1, 1.0)); L = (r < llanta) & (P[:, 0] > 0)
        s = r / llanta; ll = np.tile(np.asarray(color, float), (n, 1)); som = 1 - 0.55 * np.exp(-((s - 0.80) / 0.05) ** 2) - 0.35 * np.exp(-((s - tapa * 1.12) / 0.05) ** 2) + 0.12 * np.exp(-((s - 0.95) / 0.02) ** 2)
        if ranuras: som = som * np.where((np.abs(s - 0.80) < 0.055) & (np.cos(t * ranuras) > 0.45), 0.22, 1)
        ll = ll * som[:, None] * (0.86 + 0.2 * ruido(P, 0.03, 12))[:, None]; ll = mezcla(ll, (0.45, 0.39, 0.31), 0.35 * ruido(P, 0.05, 13) * suave(s, 0.5, 1)); c[L] = ll[L]; k[L] = cod_llanta; T = L & (s < tapa)
        if cromada:
            u = s / tapa; al = P[:, 2] / (tapa * llanta); cr = mezcla(np.tile(A(0.42, 0.40, 0.37), (n, 1)), (0.16, 0.16, 0.16), suave(al, -0.45, -0.05)); cr = mezcla(cr, (0.85, 0.88, 0.90), suave(al, 0.0, 0.35)); cr = cr * (1 - 0.35 * np.exp(-((u - 0.62) / 0.05) ** 2) - 0.5 * np.exp(-((u - 0.98) / 0.03) ** 2))[:, None]; c[T] = cr[T]; k[T] = 1.0
        for i in range(tuercas):
            a = 2 * math.pi * i / tuercas + 0.4; d = np.hypot(P[:, 1] - 0.64 * llanta * math.cos(a), P[:, 2] - 0.64 * llanta * math.sin(a)); m = L & ~T & (d < 0.013); c[m] = A(0.5, 0.5, 0.48) * (0.6 + 0.6 * paso01(d[m], 0.013, 0.004))[:, None]
        c[P[:, 0] < -0.02] *= 0.45; return c, k
    return f
def pinta_faro(r, centro, dirn, aro=0.018, tinte=(1.0, 0.97, 0.86), aro_color=None):
    """cristal estriado con su cazoleta, y aro cromado. centro y dirn: dónde está y a dónde mira"""
    cen = np.asarray(centro, float); d = np.asarray(dirn, float) / np.linalg.norm(dirn); lat = np.cross(A(0, 0, 1), d); lat /= np.linalg.norm(lat); up = np.cross(d, lat)
    def f(P, N):
        q = P - cen; u = q @ lat / r; v = q @ up / r; s = np.hypot(u, v); c, k = cromo(P, N); k = np.full(len(P), 1.0); L = s < (r - aro * 0.9) / r
        g = 0.62 + 0.25 * v; g = g + 0.10 * np.sin(u * 42) * (np.abs(v) < 0.75) - 0.30 * np.exp(-((s - 0.86) / 0.07) ** 2); g = g + 0.30 * np.exp(-((u + 0.25) ** 2 + (v - 0.4) ** 2) / 0.05) - 0.33 * np.exp(-(u ** 2 + (v + 0.02) ** 2) / 0.045); c[L] = (np.clip(g, 0.1, 1)[:, None] * np.asarray(tinte))[L]; b = (s > (r - aro * 1.15) / r) & (s < (r - aro * 0.8) / r); c[b] = 0.08
        if aro_color is not None: a = ~L & ~b; c[a] = np.asarray(aro_color) * (0.75 + 0.3 * N[a, 2:3]); k[a] = 0.5
        return c, k
    return f
def cristal(P, u, v, d, semilla=1, asientos=(), claro=1.0):
    """vidrio con interior oscuro: u, v en metros sobre el hueco, d = distancia al borde. asientos: [(u, v, ancho, alto)] siluetas"""
    n = len(P); z = P[:, 2]; c = np.tile(A(0.070, 0.082, 0.086), (n, 1)) * claro; lo, hi = np.percentile(z, 1), np.percentile(z, 99) + 1e-6; t = paso01(z, lo, hi); c = mezcla(c, A(0.13, 0.145, 0.15) * claro, suave(t, 0.35, 0.8) * 0.8); c = mezcla(c, A(0.045, 0.05, 0.052) * claro, suave(t, 0.82, 1.0) * 0.8)
    for a in asientos:
        us, vs, an, al = a[:4]; col = a[4] if len(a) > 4 else (0.17, 0.12, 0.10); e = np.maximum(np.abs(u - us) / (an / 2), np.abs(v - vs) / (al / 2)); e = (np.abs((u - us) / (an / 2)) ** 5 + np.abs((v - vs) / (al / 2)) ** 5) ** 0.2; c = mezcla(c, np.asarray(col) * claro, (1 - suave(e, 0.88, 1.05)) * 0.8)
    c = c * (0.55 + 0.45 * suave(d, 0.0, 0.05))[:, None]; pol = 0.10 * suave(ruido(P, 0.11, semilla), 0.35, 0.9) * (1 - 0.6 * t); return mezcla(c, (0.42, 0.40, 0.36), pol), np.ones(n)
def matricula(texto='MA-12-34', w=0.46, h=0.11, px=1100):
    """imagen de matrícula de Marruecos: blanco sobre negro"""
    H = int(px * h / w); im = Image.new('RGB', (px, H), (16, 16, 17)); g = ImageDraw.Draw(im); g.rounded_rectangle([5, 5, px - 6, H - 6], 14, outline=(150, 150, 145), width=4)
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'):
        if os.path.exists(f): fu = ImageFont.truetype(f, int(H * 0.68)); break
    else: fu = ImageFont.load_default(int(H * 0.68))
    b = g.textbbox((0, 0), texto, font=fu); t = Image.new('L', (b[2] - b[0] + 4, b[3] - b[1] + 4)); ImageDraw.Draw(t).text((2 - b[0], 2 - b[1]), texto, font=fu, fill=255); e = min(1, px * 0.9 / t.width); t = t.resize((int(t.width * e), t.height)); im.paste((226, 224, 214), ((px - t.width) // 2, (H - t.height) // 2), t); return np.asarray(im, float) / 255
def pinta_placa(im, x0, x1, z0, z1, frente=-1):
    H, W = im.shape[:2]
    def f(P, N):
        u = paso01(P[:, 0], x0, x1); u = 1 - u if frente > 0 else u; v = paso01(P[:, 2], z0, z1); c = np.stack([nd.map_coordinates(im[..., k], [(1 - v) * (H - 1), u * (W - 1)], order=1) for k in range(3)], 1); c = mezcla(c, (0.5, 0.45, 0.37), 0.22 * ruido(P, 0.03, 21)); b = N[:, 1] * frente < 0.5; c[b] = 0.06; return c, 0.7
    return f
