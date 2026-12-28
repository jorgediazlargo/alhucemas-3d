# Camino común para hacer personas (europeas y rifeñas). ~/alh/venv-b/bin/python -I herramientas/modelos/<id>.py
# Ejes de trabajo = los de la web: metros, +y arriba, +z frente, +x = izquierda de la persona. Cuerpo: MakeHuman (CC0).
#   c = Cuerpo('h', edad=35, peso=.5, musculo=.5, alto=1.72)      # 'h' | 'm'; edad 3-85; peso y musculo 0-1
#   c.posa(BRAZOS_CAIDOS)  ·  c.posa({'upperarm01.L': (dx,dy,dz), ...})  # dirección a la que apunta cada hueso (hijos detrás)
#   c.v (19158,3)  ·  c.caras['body'] (quads)  ·  c.zona('head','neck')(peso 0-1 por vértice)  ·  c.j('upperarm01.L') punto
#   malla(v, quads) -> objeto de Blender  ·  ligera(v, quads, n) -> (v, tris) decimado
import os, json, math
import numpy as np
MH = os.path.expanduser('~/alh/mh/makehuman/makehuman/data/')

def _lee_obj():
    f = os.path.expanduser('~/alh/tmp/mh_base.npz')
    if os.path.exists(f): d = np.load(f, allow_pickle=True); return d['v'], d['g'].item()
    v = []; g = {}; k = None
    for l in open(MH + '3dobjs/base.obj'):
        if l[:2] == 'v ': v.append([float(q) for q in l.split()[1:4]])
        elif l[:2] == 'g ': k = l.split()[1]
        elif l[:2] == 'f ': g.setdefault(k, []).append([int(q.split('/')[0]) - 1 for q in l.split()[1:]])
    v = np.array(v); g = {k: np.array([(q + q[-1:])[:4] for q in c]) for k, c in g.items()}
    os.makedirs(os.path.dirname(f), exist_ok=True); np.savez(f, v=v, g=g); return v, g

def _blanco(f, dv, k):
    if k < 1e-4: return
    p = MH + 'targets/' + f + '.target'
    if not os.path.exists(p): raise Exception('no hay ' + p)
    a = np.array([l.split() for l in open(p) if l.strip() and l[0] != '#'], float).reshape(-1, 4)
    if len(a): dv[a[:, 0].astype(int)] += a[:, 1:] * k

def gira(a, b):  # matriz que lleva la dirección a hasta b
    a = a / np.linalg.norm(a); b = b / np.linalg.norm(b); w = np.cross(a, b); c = float(a @ b); s = np.array([[0, -w[2], w[1]], [w[2], 0, -w[0]], [-w[1], w[0], 0]])
    return np.eye(3) + s + s @ s / (1 + c + 1e-9)
def eje(w, g):  # giro de g grados alrededor de w
    w = np.asarray(w, float); w = w / np.linalg.norm(w); t = math.radians(g); s = np.array([[0, -w[2], w[1]], [w[2], 0, -w[0]], [-w[1], w[0], 0]]); return np.eye(3) + math.sin(t) * s + (1 - math.cos(t)) * s @ s

DEDOS = {f'finger{d}-{k}.{l}': (g if d > 1 else g * 0.45) for l in 'LR' for d in range(1, 6) for k, g in ((1, 18 + d * 4), (2, 34), (3, 22))}
BRAZOS_CAIDOS = {'clavicle.L': (.97, -.03, -.05), 'clavicle.R': (-.97, -.03, -.05), 'upperarm01.L': (.16, -1, -.02), 'upperarm01.R': (-.16, -1, -.02), 'lowerarm01.L': (.07, -1, .16), 'lowerarm01.R': (-.07, -1, .16), 'wrist.L': (.0, -1, .14), 'wrist.R': (-.0, -1, .14), 'upperleg01.L': (.045, -1, .01), 'upperleg01.R': (-.045, -1, .01), 'lowerleg01.L': (.02, -1, -.03), 'lowerleg01.R': (-.02, -1, -.03), 'foot.L': (.16, -.5, 1), 'foot.R': (-.16, -.5, 1)}
SENTADO = {'upperleg01.L': (.16, -.06, 1), 'upperleg01.R': (-.16, -.06, 1), 'lowerleg01.L': (.02, -1, .02), 'lowerleg01.R': (-.02, -1, .02), 'foot.L': (.12, -.32, 1), 'foot.R': (-.12, -.32, 1)}
FIN = {'upperarm01': 'lowerarm01', 'lowerarm01': 'wrist', 'upperleg01': 'lowerleg01', 'lowerleg01': 'foot', 'wrist': 'finger3-1', 'neck01': 'head', 'spine05': 'neck01', 'clavicle': 'upperarm01'}

class Cuerpo:
    def __init__(s, sexo='h', edad=30, peso=.5, musculo=.5, alto=None, extra={}, ideal=.5, pecho=.45):
        """extra: {'nose/nose-hump-incr': .4, ...} (ficheros de targets/), para que cada cara sea distinta"""
        v0, s.caras = _lee_obj(); d = np.zeros_like(v0); X = 'male' if sexo[0] == 'h' else 'female'; s.sexo = sexo
        e = [(1, 'baby'), (10, 'child'), (25, 'young'), (85, 'old')]; E = {}
        for (a, na), (b, nb) in zip(e, e[1:]):
            if a <= edad <= b: t = (edad - a) / (b - a); E = {na: 1 - t, nb: t}
        tres = lambda k, n: {'min' + n: max(0, 1 - 2 * k), 'average' + n: 1 - abs(2 * k - 1), 'max' + n: max(0, 2 * k - 1)}
        for q, ke in E.items():
            _blanco(f'macrodetails/caucasian-{X}-{q}', d, ke)
            for m, km in tres(musculo, 'muscle').items():
                for w, kw in tres(peso, 'weight').items():
                    k = ke * km * kw
                    if k < 1e-4: continue
                    _blanco(f'macrodetails/universal-{X}-{q}-{m}-{w}', d, k)
                    if q != 'baby': _blanco(f'macrodetails/proportions/{X}-{q}-{m}-{w}-idealproportions', d, k * ideal)
        for f, k in extra.items(): _blanco(f, d, k)
        s.v = (v0 + d) * .1; b = s.v[np.unique(s.caras['body'])]; e = alto / np.ptp(b[:, 1]) if alto else 1
        s.v = (s.v - [0, b[:, 1].min(), 0]) * e; s.alto = np.ptp(b[:, 1]) * e; s.v0 = s.v.copy()
        q = json.load(open(MH + 'rigs/default.mhskel')); s.hu = q['bones']; s.jo = q['joints']; s.pe = {k: np.array(x).reshape(-1, 2) for k, x in json.load(open(MH + 'rigs/default_weights.mhw'))['weights'].items()}
        s.G = {}; s.orden = []
        def baja(k):
            if k in s.orden: return
            if s.hu[k]['parent']: baja(s.hu[k]['parent'])
            s.orden.append(k)
        for k in s.hu: baja(k)
    def _r(s, h, q='head'): return s.v0[s.jo[s.hu[h][q]]].mean(0)
    def j(s, h, q='head'):
        """punto (articulación) de un hueso en la pose actual"""
        p = s._r(h, q); return s.G[h][0] @ p + s.G[h][1] if s.G else p
    def palma(s, l):
        """normal de la palma en la pose actual"""
        a, b, c = (s.j(k + '.' + l) for k in ('wrist', 'finger2-1', 'finger5-1')); n = np.cross(b - a, c - a) * (-1 if l == 'L' else 1); return n / np.linalg.norm(n)
    def palmas(s, pose, donde, dedos=DEDOS, giro={}):
        """posa girando los antebrazos para que cada palma mire a donde['L'|'R'] (dirección)"""
        s.posa(pose, dedos, giro); g = dict(giro)
        for l, d in donde.items():
            w = s.j('wrist.' + l) - s.j('lowerarm01.' + l); w /= np.linalg.norm(w); p = lambda q: q - w * (q @ w); a, b = p(s.palma(l)), p(np.array(d, float)); g['lowerarm02.' + l] = (w, math.degrees(math.atan2(np.cross(a, b) @ w, a @ b)))
        return s.posa(pose, dedos, g)
    def posa(s, pose=BRAZOS_CAIDOS, dedos=DEDOS, giro={}):
        """pose: {hueso: dirección} · giro: {hueso: (eje, grados)} añadido en ejes del mundo (p. ej. torcer la muñeca o inclinar la cabeza)"""
        s.G = {}
        for h in s.orden:
            p = s.hu[h]['parent']; R, t = s.G[p] if p else (np.eye(3), np.zeros(3)); o = s._r(h); o1 = R @ o + t; Q = np.eye(3)
            if h in pose:
                n, l = h.rsplit('.', 1) if '.' in h else (h, ''); f = FIN.get(n); fin = s._r(f + ('.' + l if l else '')) if f and (f + ('.' + l if l else '')) in s.hu else (s._r(f) if f in s.hu else s._r(h, 'tail'))
                Q = gira(R @ (fin - o), np.array(pose[h], float))
            if dedos and h[:6] == 'finger' and h[7:9] == '-1' and h[6] in '245':  # dedos juntos, no abiertos
                a3 = R @ (s._r('finger3-1' + h[-2:], 'tail') - s._r('finger3-1' + h[-2:])); a0 = R @ (s._r(h, 'tail') - o); a3 = a3 / np.linalg.norm(a3); a0 = a0 / np.linalg.norm(a0); Q = gira(a0, a0 * .3 + a3 * .7) @ Q
            if dedos and h[:7] == 'finger1' and h[7:9] in ('-1', '-2'):  # el pulgar, recogido junto a la mano
                a3 = R @ (s._r('finger2-1' + h[-2:], 'tail') - s._r('finger2-1' + h[-2:])) if h[8] == '2' else s.G['finger3-1' + h[-2:]][0] @ (s._r('finger3-1' + h[-2:], 'tail') - s._r('finger3-1' + h[-2:])) if 'finger3-1' + h[-2:] in s.G else R @ (s._r('finger3-1' + h[-2:], 'tail') - s._r('finger3-1' + h[-2:])); a0 = R @ (s._r(h, 'tail') - o); a3 = a3 / np.linalg.norm(a3); a0 = a0 / np.linalg.norm(a0); Q = gira(a0, a0 * .62 + a3 * .38) @ Q
            if h in giro: Q = eje(*giro[h]) @ Q
            if dedos and h in dedos:  # doblar hacia la palma
                l = h[-2:]; a, b, c = (s._r(k + l) for k in ('wrist', 'finger2-1', 'finger5-1')); palma = np.cross(b - a, c - a) * (-1 if l == '.L' else 1); w = np.cross(R @ (s._r(h, 'tail') - o), R @ palma); Q = eje(w, dedos[h]) @ Q
            R1 = Q @ R; s.G[h] = (R1, o1 - R1 @ o)
        A = np.zeros_like(s.v0); W = np.zeros(len(s.v0))
        for h, x in s.pe.items():
            if not len(x): continue
            i = x[:, 0].astype(int); w = x[:, 1]; R, t = s.G[h]; np.add.at(A, i, (s.v0[i] @ R.T + t) * w[:, None]); np.add.at(W, i, w)
        k = W > 1e-6; s.v = np.where(k[:, None], A / np.maximum(W, 1e-6)[:, None], s.v0); return s
    def mueve(s, x=0, y=0, z=0):
        o = np.array([x, y, z], float); s.v = s.v + o; s.G = {h: (R, t + o) for h, (R, t) in s.G.items()}; return s
    def zona(s, *prefijos):
        """suma de pesos (0-1) de los huesos cuyo nombre empieza por alguno de los prefijos"""
        z = np.zeros(len(s.v)); t = np.zeros(len(s.v))
        for h, x in s.pe.items():
            if len(x):
                np.add.at(t, x[:, 0].astype(int), x[:, 1])
                if h.startswith(prefijos): np.add.at(z, x[:, 0].astype(int), x[:, 1])
        return z / np.maximum(t, 1e-6)

def tris(q):
    q = np.asarray(q)
    if q.shape[1] == 3: return q
    t = np.vstack([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]); return t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]
def compacta(v, f, *otros):
    u, i = np.unique(f, return_inverse=True); return (v[u], i.reshape(f.shape), *[o[u] for o in otros])
def malla(v, f, nombre='m'):
    """arrays (ejes web) -> objeto de Blender (z arriba, frente −Y)"""
    import bpy
    me = bpy.data.meshes.new(nombre); me.from_pydata(np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1).tolist(), [], [list(dict.fromkeys(q)) for q in np.asarray(f).tolist()]); me.update(); o = bpy.data.objects.new(nombre, me); bpy.context.collection.objects.link(o); return o

# ---------- tubos: la ropa (y brazos y piernas al aire) son tubos r(u,v) alrededor de un eje, medidos sobre el cuerpo con rayos ----------
# u: 0 espalda · .25 lado derecho de la persona (−x) · .5 frente · .75 lado izquierdo (+x) · 1 espalda;  v: 0 arriba · 1 abajo
def bvh(v, f):
    from mathutils.bvhtree import BVHTree
    return BVHTree.FromPolygons(v.tolist(), tris(f).tolist())
def suave(a, s, eje=0, vuelta=False):
    from scipy.ndimage import gaussian_filter1d
    return gaussian_filter1d(a, s, axis=eje, mode='wrap' if vuelta else 'nearest')
def lerp(x, *pares):
    """lerp(v, (0,1), (.5,2), ...) interpolación suave por puntos"""
    from scipy.interpolate import PchipInterpolator
    a = np.array(pares, float); return PchipInterpolator(a[:, 0], a[:, 1], extrapolate=False)(np.clip(x, a[0, 0], a[-1, 0]))
def esc(a, b, x): t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

class Tubo:
    """C (m,3) centros · A (m,3) lado (+x) · B (m,3) frente · R (m,n) radios. Atributos para monta(): pinta, peso, caras_lejos, densidad"""
    def __init__(s, C, A, B, R): s.C, s.A, s.B, s.R = [np.asarray(q, float) for q in (C, A, B, R)]; s.d = np.zeros_like(s.R); s.tapa = [None, None]; s.dens = 1.0; s.pinta = None; s.peso = None; s.filas = None; s.lados = 10; s.lej = (5, [0, .5, 1]); s.nombre = ''; s.baja = None; s.Rn = None; s.som = 1.0
    @property
    def m(s): return s.R.shape[0]
    @property
    def n(s): return s.R.shape[1]
    def rejilla(s, d=1.0):
        t = (np.arange(s.n) / s.n - .5) * 2 * np.pi; r = (s.R + s.d * d)[..., None]; P = s.C[:, None] + r * (np.sin(t)[None, :, None] * s.A[:, None] + np.cos(t)[None, :, None] * s.B[:, None])
        if s.baja is not None: P[..., 1] -= s.baja
        return P
    def UV(s): return np.meshgrid(np.arange(s.n) / s.n, np.arange(s.m) / (s.m - 1))
    def toma(s, G, u, v):  # muestreo bilineal de una rejilla (m,n,...)
        x = (np.asarray(u) % 1) * s.n; y = np.clip(np.asarray(v), 0, 1) * (s.m - 1); i = np.floor(x).astype(int) % s.n; j = np.minimum(np.floor(y).astype(int), s.m - 2); fx = x - np.floor(x); fy = y - j
        if G.ndim == 3: fx = fx[..., None]; fy = fy[..., None]
        k = (i + 1) % s.n; return (G[j, i] * (1 - fx) + G[j, k] * fx) * (1 - fy) + (G[j + 1, i] * (1 - fx) + G[j + 1, k] * fx) * fy
    def medida(s):
        P = s.rejilla(); return np.linalg.norm(np.diff(np.concatenate([P, P[:, :1]], 1), axis=1), axis=2).sum(1).max(), np.linalg.norm(np.diff(P, axis=0), axis=2).sum(0).mean()

def mide(arbol, C, A, B, n=96, rmax=.6, falta=None):
    """radio exterior del cuerpo visto desde el eje. falta: radio donde no hay nada"""
    from mathutils import Vector
    R = np.full((len(C), n), np.nan)
    for i in range(len(C)):
        for k in range(n):
            t = (k / n - .5) * 2 * math.pi; d = math.sin(t) * A[i] + math.cos(t) * B[i]; q = arbol.ray_cast(Vector(C[i] + d * rmax), Vector(-d), rmax)
            if q[0] is not None: R[i, k] = rmax - q[3]
    if falta is not None: return np.where(np.isnan(R), falta, R)
    for i in range(len(C)):
        b = np.isnan(R[i])
        if b.all(): R[i] = R[i - 1] if i else 0.01
        elif b.any(): x = np.arange(n); g = ~b; R[i, b] = np.interp(x[b], np.concatenate([x[g] - n, x[g], x[g] + n]), np.tile(R[i, g], 3))
    return R

def eje_curvo(pts, m, redondeo=.05):
    """camino suave por los puntos, con m anillos: centros y tangentes"""
    p = np.array(pts, float); l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); t = np.linspace(0, l[-1], 400); q = np.stack([np.interp(t, l, p[:, k]) for k in range(3)], 1)
    s = redondeo / (l[-1] / 400); a = q[0] - (q[1] - q[0]) * np.arange(200, 0, -1)[:, None]; b = q[-1] + (q[-1] - q[-2]) * np.arange(1, 201)[:, None]; q = suave(np.vstack([a, q, b]), s)[200:-200]; i = np.linspace(0, 399, m); c = np.stack([np.interp(i, np.arange(400), q[:, k]) for k in range(3)], 1); T = np.gradient(c, axis=0); return c, T / np.linalg.norm(T, axis=1)[:, None]
def marcos(T, frente=(0, 0, 1)):
    f = np.tile(np.array(frente, float), (len(T), 1)); A = np.cross(-T, f); A /= np.linalg.norm(A, axis=1)[:, None]; B = np.cross(A, -T); return A, B  # A: +x cuando el eje baja

def parte(c, zona_, sin=(), umbral=.5):
    """BVH de las caras del cuerpo que pertenecen a esos huesos"""
    z = c.zona(*zona_) - (c.zona(*sin) if sin else 0); f = c.caras['body']; f = f[z[f].mean(1) > umbral]; return bvh(c.v, f)

def torso(c, y0, y1, m=80, n=96, hueco=.012, cae=0.0, alisa=2.5, sin_pecho=0):
    """tubo del tronco de y0 (arriba) a y1 (abajo), sin brazos. cae 0-1: la tela cuelga recta desde lo más ancho"""
    ar = parte(c, ('spine', 'neck', 'pelvis', 'clavicle', 'shoulder', 'breast', 'root', 'upperleg'), umbral=.45); y = np.linspace(y0, y1, m); b = c.v[np.unique(c.caras['body'])]; w = c.zona('upperarm', 'lowerarm', 'wrist', 'finger', 'metac')[np.unique(c.caras['body'])]; b = b[w < .3]
    z = np.array([(lambda q: (np.percentile(q, 3) + np.percentile(q, 97)) / 2 if len(q) else np.nan)(b[(abs(b[:, 1] - k) < .02) & (abs(b[:, 0]) < .12), 2]) for k in y]); g = ~np.isnan(z); z = suave(np.interp(np.arange(m), np.arange(m)[g], z[g]), 4)
    C = np.stack([0 * y, y, z], 1); A = np.tile([1., 0, 0], (m, 1)); B = np.tile([0., 0, 1], (m, 1)); R = mide(ar, C, A, B, n); R = (R + R[:, (-np.arange(n)) % n]) / 2
    R = suave(suave(np.maximum(R, suave(R, 5, 1, True)), alisa, 1, True), 2, 0) + hueco
    if cae:
        M = R.copy()
        for i in range(1, m): M[i] = np.maximum(R[i], M[i - 1] * (1 if y[i] < y0 - .2 else 0))
        R = R * (1 - cae) + suave(M, 3, 0) * cae
    t = Tubo(C, A, B, R); t.y = y; return t

def brazo(c, l, hasta=1.0, m=60, n=48, hueco=.012, cupula=.05, hombro=1.0, desde=0.0, liso=1.5):
    """manga (o brazo al aire si hueco=0). hasta: 1 = muñeca, .45 = manga corta. cupula: alto de la cabeza de la manga"""
    a, b, d = c.j('upperarm01.' + l), c.j('lowerarm01.' + l), c.j('wrist.' + l); La = np.linalg.norm(b - a); Lb = np.linalg.norm(d - b); L = (La + Lb) * hasta; w = b + (d - b) / Lb * max(0, L - La); q = [a, a + (b - a) * min(1, L / La)] + ([w] if L > La else [])
    q[0] = a + (b - a) * desde; C, T = eje_curvo(q, m); A, B = marcos(T); ar = parte(c, ('upperarm', 'shoulder', 'lowerarm', 'wrist'), umbral=.35); ar = bvh(c.v, (lambda f: f[(c.zona(*[k + '.' + l for k in ('upperarm01', 'upperarm02', 'shoulder01', 'lowerarm01', 'lowerarm02', 'wrist')])[f].mean(1) > .35)])(c.caras['body']))
    R = mide(ar, C, A, B, n, .16); R = suave(suave(np.minimum(R, .085 * c.alto / 1.7), liso, 1, True), 2.5, 0) + hueco
    if cupula:
        k = max(3, int(m * .1)); h = np.linspace(1, 0, k, endpoint=False); C2 = C[0] - T[0] * (h * cupula)[:, None]; r = np.sqrt(np.maximum(1 - h * h, .02)); R2 = R[:1] * r[:, None] * hombro; C = np.vstack([C2, C]); A = np.vstack([np.tile(A[0], (k, 1)), A]); B = np.vstack([np.tile(B[0], (k, 1)), B]); R = np.vstack([R2, R])
    t = Tubo(C, A, B, R); t.L = L; t.lado = l; return t

def pierna(c, l, y0=None, y1=.03, m=70, n=48, hueco=.012, liso=1.5, z_abajo=None):
    """pernera (o pierna al aire con hueco=0), de y0 a y1 por cadera, rodilla y tobillo; sirve también sentado (entonces y0=None)"""
    a, b, d = c.j('upperleg01.' + l), c.j('lowerleg01.' + l), c.j('foot.' + l); T0 = d - b; e = d + T0 / abs(T0[1]) * (d[1] - y1); q = [a, b, e]
    if y0 is not None: q[0] = a + (b - a) * (a[1] - y0) / (a[1] - b[1])
    C, T = eje_curvo(q, m); A, B = marcos(T, (0, 0, 1) if y0 is not None else (0, .7, .7)); ar = bvh(c.v, (lambda f: f[(c.zona(*[k + '.' + l for k in ('upperleg01', 'upperleg02', 'lowerleg01', 'lowerleg02', 'pelvis')])[f].mean(1) > .4)])(c.caras['body']))
    R = mide(ar, C, A, B, n, .22); R = suave(suave(np.minimum(R, .125 * c.alto / 1.7), liso, 1, True), 2, 0) + hueco; t = Tubo(C, A, B, R); t.lado = l; return t

class Rejilla(Tubo):
    """tubo dado directamente por una rejilla de puntos (m,n,3)"""
    def __init__(s, G): m, n = G.shape[:2]; super().__init__(G.mean(1), np.tile([1., 0, 0], (m, 1)), np.tile([0., 0, 1], (m, 1)), np.zeros((m, n))); s.G = G
    def rejilla(s, d=1.0): return s.G
def solapa(t, pinta, v1=.10, sube=.006, abre=.07, puntas=.03, sep=.012, us=None, dens=1.2, nombre='cuello_camisa', filas=(0, .25, 1), detras=1.0, ancho_p=.07):
    """cuello vuelto pegado al borde de arriba del tronco t: siempre queda por encima de la tela. abre: hueco delante (en vueltas); puntas: pico"""
    n = 72; m = 14; u = (np.arange(n) / n + .5) % 1; q = np.minimum(np.arange(n), n - np.arange(n)) / n; G = t.rejilla(.8); a = t.toma(G, u, 0 * u); vv = v1 * (1 + (detras - 1) * q * 2) + puntas * np.exp(-((q - abre) / ancho_p) ** 2); c = t.C[0]; W = np.linspace(0, 1, m); O = []
    for w in W: p = t.toma(G, u, vv * w); d = p - c; d[:, 1] = 0; d /= np.linalg.norm(d, axis=1)[:, None]; O.append(p + d * (sep * min(1, .35 + w * 2.2)) + [0, sube * (1 - w) ** 2, 0])
    s = Rejilla(np.array(O)); s.pinta = pinta; s.lados = us or [abre] + [k_ / t.lados for k_ in range(t.lados) if abre + .02 < k_ / t.lados < 1 - abre - .02] + [1 - abre]; s.filas = filas; s.lej = (0, None); s.nombre = nombre; s.dens = dens; return s
def funde(t, u, arriba=.10, abajo=0.0, fuerza=.75):
    """mete hacia dentro los bordes de un tubo para que nazca dentro de otro"""
    V = np.linspace(0, 1, t.m)[:, None]; f = 1
    if arriba: f = f * (fuerza + (1 - fuerza) * esc(0, arriba, V))
    if abajo: f = f * (fuerza + (1 - fuerza) * esc(1, 1 - abajo, V))
    t.Rn = t.R if t.Rn is None else t.Rn; t.R = t.R * f; return t
def escota(t, delante, detras=0, hasta=.25, lados=0):
    """baja el borde de arriba del tubo por delante (escote, cuello)"""
    U, V = t.UV(); fr = np.cos((U - .5) * 2 * np.pi); t.baja = (delante * np.clip(fr, 0, 1) ** 1.2 + detras * np.clip(-fr, 0, 1) + lados * (1 - abs(fr))) * (1 - esc(0, hasta, V)); return t
def pliegue(U, V, u, v, ang, largo, ancho, alto, prop=1.0):
    """un pliegue alargado (cresta) en (u,v); ang en grados: 0 horizontal, 90 vertical; prop = largo del tubo / contorno"""
    du = (U - u + .5) % 1 - .5; dv = (V - v) * prop; a = math.radians(ang); x = du * math.cos(a) + dv * math.sin(a); y = -du * math.sin(a) + dv * math.cos(a); y = y + x * x * .8 / max(largo, .01) * .2; return alto * np.exp(-(x / largo) ** 2) * (np.exp(-(y / ancho) ** 2) - .55 * np.exp(-((y - 1.7 * ancho) / ancho) ** 2))
def pliegues(t, azar, lista):
    """lista de (n, u, ±u, v, ±v, ang, ±ang, largo, ancho, alto): n pliegues al azar"""
    U, V = t.UV(); w, h = t.medida(); D = np.zeros_like(U)
    for n, u, du, v, dv, a, da, l, an, al in lista:
        for _ in range(n): r = azar.uniform(-1, 1, 6); D += pliegue(U, V, u + du * r[0], v + dv * r[1], a + da * r[2], l * (1 + .4 * r[3]), an * (1 + .4 * r[4]), al * (.75 + .5 * r[5]), h / w)
    t.d = t.d + D; return t

def ruido(P, esc_=1.0, semilla=0, oct=3):
    """ruido suave 0-1 por posición (…,3)"""
    r = np.random.default_rng(semilla); g = r.random((32, 32, 32)); o = 0; k = 1; s = 0
    from scipy.ndimage import map_coordinates
    for _ in range(oct): q = np.moveaxis(np.asarray(P) * esc_, -1, 0).reshape(3, -1) + 7.3 * k; o = o + map_coordinates(g, q, order=1, mode='grid-wrap').reshape(P.shape[:-1]) / k; s += 1 / k; k *= 2; esc_ *= 2
    return o / s
def hexa(h): return np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])

# ---------- piezas de malla con carta propia (cabeza, manos, cosas) ----------
class Pieza:
    """v, f (tris), uv por esquina (t,3,2) en 0-1, foto(w,h) -> rgb (h,w,3), codigo. lejos: otra (v,f,uv) o None"""
    def __init__(s, v, f, uv, foto, w, h, dens=1.0, peso=None, lejos=None, liso=True, nombre=''): s.v, s.f, s.uv, s.foto, s.w, s.h, s.dens, s.peso, s.lejos, s.liso, s.nombre = v, f, uv, foto, w, h, dens, peso, lejos, liso, nombre; s.som = 1.0

def decima(v, f, n, pesos=None, factor=1.0):
    import bpy
    o = malla(v, f); bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); m = o.modifiers.new('t', 'TRIANGULATE'); bpy.ops.object.modifier_apply(modifier='t')
    if pesos is not None: g = o.vertex_groups.new(name='g'); [g.add([i], float(w), 'REPLACE') for i, w in enumerate(pesos)]
    m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, n / len(o.data.polygons)); m.use_collapse_triangulate = True
    if pesos is not None: m.vertex_group = 'g'; m.vertex_group_factor = factor
    bpy.ops.object.modifier_apply(modifier='d'); p = np.array([q.co[:] for q in o.data.vertices]); t = np.array([list(q.vertices) for q in o.data.polygons]); bpy.data.objects.remove(o); return np.stack([p[:, 0], p[:, 2], -p[:, 1]], 1), t
def visibles(v, f, arbol=None, n=28, umbral=1, lejos=1.0):
    """qué caras se ven desde fuera (lanza n rayos desde cada una)"""
    from mathutils import Vector
    ar = arbol or bvh(v, f); r = np.random.default_rng(1); D = r.normal(size=(n, 3)); D /= np.linalg.norm(D, axis=1)[:, None]; q = np.asarray(f); c = v[q].mean(1); N = np.cross(v[q[:, 1]] - v[q[:, 0]], v[q[:, 2]] - v[q[:, 0]]); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12; o = np.zeros(len(q), int)
    for i in range(len(q)):
        for d in D:
            if d @ N[i] < 0: d = -d
            if d @ N[i] > .12 and ar.ray_cast(Vector(c[i] + N[i] * .0006), Vector(d), lejos)[0] is None:
                o[i] += 1
                if o[i] >= umbral: break
    return o >= umbral
def subdivide(v, f, veces=1):
    import bpy
    o = malla(v, f); m = o.modifiers.new('s', 'SUBSURF'); m.levels = m.render_levels = veces; bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier='s'); p = np.array([q.co[:] for q in o.data.vertices]); t = np.array([(list(q.vertices) * 2)[:4] if len(q.vertices) > 3 else list(q.vertices) + [q.vertices[2]] for q in o.data.polygons]); bpy.data.objects.remove(o); return np.stack([p[:, 0], p[:, 2], -p[:, 1]], 1), t
def raster(uv, at, w, h, k=6, orden=None):
    """pinta atributos por esquina (t,3,a) en una carta de w×h (uv 0-1 con v hacia abajo); rellena huecos con lo más cercano"""
    from scipy.ndimage import distance_transform_edt
    b = np.array([(i / k, j / k) for i in range(k + 1) for j in range(k + 1 - i)]); b = np.c_[b, 1 - b.sum(1)]
    if orden is not None: o = np.argsort(orden, kind='stable'); uv = uv[o]; at = at[o]
    q = np.einsum('kb,tbd->tkd', b, uv).reshape(-1, 2); a = np.einsum('kb,tbd->tkd', b, at).reshape(-1, at.shape[2]); x = np.floor(q[:, 0] * w).astype(int); y = np.floor(q[:, 1] * h).astype(int); g = (x >= 0) & (x < w) & (y >= 0) & (y < h); i = y[g] * w + x[g]; I = np.zeros((h * w, at.shape[2])); I[i] = a[g]; L = np.zeros(h * w, bool); L[i] = True; L = L.reshape(h, w); I = I.reshape(h, w, -1)
    j = distance_transform_edt(~L, return_distances=False, return_indices=True); return I[j[0], j[1]]

# ---------- montaje: cartas, foto, sombra propia, niveles ----------
def _tubo_malla(t, lados, filas):
    us = np.arange(lados + 1) / lados if np.isscalar(lados) else np.array(lados, float); vs = np.array(filas, float); G = t.rejilla(.8); a, b = np.meshgrid(us, vs); P = t.toma(G, a, b); e = .012
    if t.Rn is not None: r0 = t.R; t.R = t.Rn; G = t.rejilla(.8); t.R = r0
    du = t.toma(G, a + e, b) - t.toma(G, a - e, b); dv = t.toma(G, a, np.clip(b + e, 0, 1)) - t.toma(G, a, np.clip(b - e, 0, 1)); N = np.cross(dv, du); r = P - t.toma(t.C[:, None].repeat(t.n, 1), a, b); N *= np.sign((N * r).sum(2).mean() or 1); N /= np.linalg.norm(N, axis=2)[..., None] + 1e-9
    n = len(us); m = len(vs); i = np.arange((m - 1) * n).reshape(m - 1, n)[:, :-1].ravel(); f = np.vstack([np.stack([i, i + n, i + 1], 1), np.stack([i + 1, i + n, i + n + 1], 1)]); v = P.reshape(-1, 3); nn = N.reshape(-1, 3); uv = np.stack([a, b], 2).reshape(-1, 2)
    c = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    if (c * nn[f[:, 0]]).sum() < 0: f = f[:, ::-1]
    c = np.linalg.norm(c, axis=1); f = f[c > 1e-9]
    for q, x in ((0, 0), (1, m - 1)):  # tapas
        if t.tapa[q] is None: continue
        hondo = t.tapa[q]; s0 = np.arange(n) + x * n; k = len(v); cc = v[s0[:-1]].mean(0); T = t.C[-1] - t.C[-2] if q else t.C[0] - t.C[1]; T = T / np.linalg.norm(T); v = np.vstack([v, v[s0], cc - T * hondo]); nn = np.vstack([nn, np.tile(T, (n + 1, 1))]); uv = np.vstack([uv, np.c_[us, np.full(n, float(q))], [[.5, float(q)]]]); j = np.arange(n - 1) + k; g = np.stack([j, j + 1, np.full(n - 1, k + n)], 1); w = np.cross(v[g[0, 1]] - v[g[0, 0]], v[g[0, 2]] - v[g[0, 0]])
        if w @ T < 0: g = g[:, ::-1]
        f = np.vstack([f, g])
    return v, nn, uv, f
def fina(v, f):
    """normales de la malla fina, para que la ligera no enseñe las facetas: pieza.fina = fina(v, f)"""
    t = tris(f); c = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); N = np.zeros_like(v); [np.add.at(N, t[:, k], c) for k in range(3)]; return v, N / (np.linalg.norm(N, axis=1)[:, None] + 1e-12)
def _normal_fina(p, v):
    from scipy.spatial import cKDTree
    d, i = cKDTree(p.fina[0]).query(v, 6); w = 1 / (d + .002); N = (p.fina[1][i] * w[..., None]).sum(1); return N / (np.linalg.norm(N, axis=1)[:, None] + 1e-12)
def _pieza_malla(p, q, lod=0):
    v, f, uv = q
    if not lod and getattr(p, 'fina', None): N = _normal_fina(p, v)[f]; return v[f].reshape(-1, 3), N.reshape(-1, 3), uv.reshape(-1, 2), np.arange(len(f) * 3).reshape(-1, 3)
    c = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); N = np.zeros_like(v); [np.add.at(N, f[:, k], c) for k in range(3)]; N = N[f] if p.liso else np.repeat(c[:, None], 3, 1); N = N / (np.linalg.norm(N, axis=2)[..., None] + 1e-12); return v[f].reshape(-1, 3), N.reshape(-1, 3), uv.reshape(-1, 2), np.arange(len(f) * 3).reshape(-1, 3)
def _coloca(cs, L):  # estantes
    e = 1.7
    while True:
        o = {}; x = y = h = 0; ok = True
        for i in sorted(range(len(cs)), key=lambda i: -cs[i][1]):
            w, k = [max(6, int(q * e)) for q in cs[i]]
            if w + 4 > L: ok = False; break
            if x + w + 4 > L: x = 0; y += h; h = 0
            if y + k + 4 > L: ok = False; break
            o[i] = (x + 2, y + 2, w, k); x += w + 4; h = max(h, k + 4)
        if ok: return o, e
        e *= .985
def monta(id, partes, lado=512, sombra=.45, relieve=1.0, ver=True, **meta):
    """partes: Tubo y Pieza. Pinta las cartas, calcula la sombra propia y guarda gen/modelos/<id>/ (malla.json con los pesos del paso)."""
    from PIL import Image
    from mathutils import Vector
    from scipy.ndimage import zoom, gaussian_filter, map_coordinates
    cs = []
    for p in partes:
        w, h = p.medida() if isinstance(p, Tubo) else (p.w, p.h); a, b = p.dens if isinstance(p.dens, (tuple, list)) else (p.dens, p.dens); cs.append((w * a * 400, h * b * 400))
    o, e = _coloca(cs, lado); F = np.zeros((lado, lado, 3)); K = np.zeros((lado, lado)); mv = []; mf = []; b = 0
    for p in partes:
        if isinstance(p, Tubo): v, _, _, f = _tubo_malla(p, 20, np.linspace(0, 1, 24))
        else: v, f = p.v, tris(p.f)
        mv.append(v); mf.append(f + b); b += len(v)
    ar = bvh(np.vstack(mv), np.vstack(mf)); r = np.random.default_rng(3); D = r.normal(size=(36, 3)); D[:, 1] = abs(D[:, 1]) * 1.0 - .35; D /= np.linalg.norm(D, axis=1)[:, None]
    def ao(P, N):
        s = np.zeros(len(P)); t = np.zeros(len(P))
        for i in range(len(P)):
            for d in D:
                k = d @ N[i]
                if k > .05: t[i] += k; s[i] += 0 if ar.ray_cast(Vector(P[i] + N[i] * .006), Vector(d), .4)[0] is not None else k
        return np.where(t > 0, s / np.maximum(t, 1e-6), 1)
    for i, p in enumerate(partes):
        x, y, w, h = o[i]; X, Y = np.meshgrid(np.arange(-2, w + 2), np.arange(-2, h + 2)); U = np.clip((X + .5) / w, 0, 1); V = np.clip((Y + .5) / h, 0, 1)
        if isinstance(p, Tubo):
            G = p.rejilla(1); c, k = p.pinta(U, V, p.toma(G, U, V)); mw, mh = p.medida(); d = p.d; gv = np.gradient(d, axis=0) / (mh / p.m); gu = (np.roll(d, -1, 1) - np.roll(d, 1, 1)) / (2 * mw / p.n); cav = d - gaussian_filter(d, (p.m * .03 + 1, p.n * .03 + 1), mode=('nearest', 'wrap')); L = 1 + relieve * (np.clip(gv, -.7, .9) * .30 + np.clip(gu, -.8, .8) * .10 + np.clip(cav / .004, -1.2, .8) * .13); c = c * np.clip(p.toma(L, U, V), .45, 1.3)[..., None]
            q, nq, uq, _ = _tubo_malla(p, 24, np.linspace(0, 1, 26)); q = q[:25 * 26]; nq = nq[:25 * 26]; A = ao(q, nq).reshape(26, 25); A[:, -1] = A[:, 0] = (A[:, 0] + A[:, -1]) / 2; A = gaussian_filter(A, .7); A = map_coordinates(A, [V * 25, U * 24], order=1)
        else:
            c, k = p.foto(w, h); c = np.pad(c, ((2, 2), (2, 2), (0, 0)), 'edge'); k = np.pad(k, 2, 'edge'); v, N, uv, f = _pieza_malla(p, p.lejos0 if hasattr(p, 'lejos0') else (p.v, p.f, p.uv)); A = ao(v, N); A = np.clip(raster(uv[f], A[f][..., None], w, h)[..., 0], 0, 1); A = gaussian_filter(np.pad(A, 2, 'edge'), 1.2)
        so = sombra * getattr(p, 'som', 1); c = c * (1 - so + so * A)[..., None]; F[y - 2:y + h + 2, x - 2:x + w + 2] = c; K[y - 2:y + h + 2, x - 2:x + w + 2] = k
    niv = []; pasos = []
    for lod in (0, 1):
        q = dict(p=[], n=[], uv=[], i=[]); W = []; b = 0; cuenta = {}
        for i, p in enumerate(partes):
            x, y, w, h = o[i]
            if isinstance(p, Tubo):
                l, fi = p.lej if lod else (p.lados, p.filas if not np.isscalar(p.filas) else np.linspace(0, 1, p.filas))
                if not l: continue
                tp = p.tapa
                R0 = p.R
                if lod: p.tapa = [None, None]; p.R = p.R * {3: 1.28, 4: 1.15}.get(l if np.isscalar(l) else 9, 1.0)  # con pocos lados el tubo adelgaza
                v, n, uv, f = _tubo_malla(p, l, fi); p.tapa = tp; p.R = R0
            else:
                s = p.lejos if lod else (p.v, p.f, p.uv)
                if s is None: continue
                v, n, uv, f = _pieza_malla(p, s, lod)
            z = np.zeros(len(v)) if p.peso is None else np.asarray(p.peso(v)) * np.ones(len(v)); uv = np.c_[(x + uv[:, 0] * w) / lado, 1 - (y + uv[:, 1] * h) / lado]; t = np.c_[np.round(v * 2000), np.round(n * 60), np.round(uv * 4096)].astype(int); _, j, k = np.unique(t, axis=0, return_index=True, return_inverse=True); k = k.reshape(-1)
            q['p'] += np.round(v[j], 4).ravel().tolist(); q['n'] += np.round(n[j], 3).ravel().tolist(); q['uv'] += np.round(uv[j], 5).ravel().tolist(); q['i'] += (k[f] + b).ravel().tolist(); W += np.round(z[j], 3).tolist(); b += len(j); cuenta[p.nombre] = cuenta.get(p.nombre, 0) + len(f)
        pasos.append(W); niv.append(q); print(id, 'lejos' if lod else 'cerca', len(q['i']) // 3, cuenta)
    d = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/gen/modelos/' + id; os.makedirs(d, exist_ok=True); f = (np.clip(F, 0, 1) * 255 + .5).astype(np.uint8); Image.fromarray(f).save(d + '/foto.webp', quality=92, method=4); Image.fromarray((np.clip(K, 0, 1) * 255 + .5).astype(np.uint8)).save(d + '/codigo.webp', quality=95)
    a = np.array(niv[0]['p']).reshape(-1, 3); json.dump(dict(id=id, lado=lado, tri=[len(q['i']) // 3 for q in niv], caja=[a.min(0).round(3).tolist(), a.max(0).round(3).tolist()], niveles=niv, paso=pasos, **meta), open(d + '/malla.json', 'w'))

# ---------- cabeza, cuello, manos, zapatos ----------
CUERPO_H = ('spine', 'neck', 'clavicle', 'shoulder', 'upperarm', 'lowerarm', 'wrist', 'finger', 'metacarpal', 'breast', 'pelvis', 'upperleg', 'lowerleg', 'foot', 'toe', 'root')
PIEL = np.array([.845, .665, .55])
def _masc(*fs):  # máscara 0-1 de los vértices que mueve un «target»
    d = np.zeros((19158, 3)); [_blanco(f, d, 1) for f in fs]; m = np.linalg.norm(d, axis=1); return m / m.max()
def hebra(P, color, semilla=0, dir_=(250, 250, 35), contraste=.5):
    """color de pelo con hebras: dir_ = frecuencia por eje (baja en el sentido en que corre el pelo)"""
    n = ruido(P * np.array(dir_), 1, semilla, 2); m = ruido(P, 40, semilla + 1, 2); return np.asarray(color) * (1 + contraste * ((n - .5) * 1.7 + (m - .5) * .9))[..., None]

class Cabeza:
    """k = Cabeza(c, pelo='#2a1c14', corte=función(θ grados 0 frente-180 nuca) -> altura 0-1 de la línea del pelo, vol=función(θ,y) -> metros)
       k.pieza(tris) -> Pieza. Opciones: piel (rgb), labios, barba 0-1, ceja (grosor), cana 0-1, arrugas 0-1, iris"""
    def __init__(s, c, pelo='#2a1c14', corte=None, vol=None, piel=PIEL, labios=(.68, .40, .34), barba=0, ceja=1.0, arrugas=0, iris=(.23, .13, .07), hebras=(250, 250, 35), rubor=1.0, semilla=0, tapado=None, sonrisa=1.0):
        s.c = c; f = c.caras['body']; z = 1 - c.zona(*CUERPO_H); z3 = c.zona('neck03'); f = f[(z + z3)[f].mean(1) > .4]; eL, eR = c.caras['helper-l-eye'], c.caras['helper-r-eye']; s.Rm, s.tm = c.G['head'] if c.G else (np.eye(3), np.zeros(3)); V = s.local(c.v); s.ojo = [V[np.unique(q)].mean(0) for q in (eL, eR)]; s.ro = np.ptp(V[np.unique(eL)][:, 1]) / 2; s.k = s.ojo[0][0] / .0315
        cab = V[np.unique(c.caras['body'][z[c.caras['body']].mean(1) > .9])]; s.arriba = cab[:, 1].max(); g = abs(cab[:, 0]) < .012; s.barbilla = cab[g & (cab[:, 2] > np.median(cab[:, 2]))][:, 1].min(); s.h = s.arriba - s.barbilla; s.z0 = (cab[:, 2].min() + cab[:, 2].max()) / 2 - .01 * s.k; s.o = np.array([0, s.barbilla + s.h * .5, s.z0]); s.ancho = np.ptp(cab[:, 0]) / 2
        q = np.vstack([f, eL, eR]); es = np.r_[np.zeros(len(f)), np.ones(len(eL) + len(eR))]; todo = bvh(V, np.vstack([c.caras['body'], eL, eR])); vis = np.zeros(len(q)); vis = visibles(V, q, todo, 24, 2, .3); q = q[vis]; es = es[vis]; s.q = q; s.es = es
        lab = np.maximum(_masc('mouth/mouth-lowerlip-volume-incr'), _masc('mouth/mouth-upperlip-volume-incr')); ore = np.maximum(*[_masc(f'ears/{l}-ear-trans-up') for l in 'lr']); ore = np.clip((ore - .45) * 4, 0, 1); s.ore = ore
        P = V.copy(); s.corte = corte or (lambda t: lerp(t, (0, .84), (35, .855), (58, .74), (70, .55), (80, .40), (92, .44), (104, .30), (122, .13), (180, .07))); s.vol = vol or (lambda t, y: .012 + .010 * esc(.75, .95, y) * esc(80, 20, t)); s.scalp = s.mascara(P) * (1 - ore)
        d = (P - s.o); d /= np.linalg.norm(d, axis=1)[:, None]; t, y = s.ty(P); P = P + d * (s.scalp * s.vol(t, y))[:, None] * s.k; s.P = P
        at = np.c_[V, lab, s.scalp, ore]; n = len(q); s.at = at; s.op = dict(pelo=hexa(pelo) if isinstance(pelo, str) else np.array(pelo), piel=np.array(piel), labios=np.array(labios), barba=barba, ceja=ceja, arrugas=arrugas, iris=np.array(iris), hebras=hebras, rubor=rubor, semilla=semilla, sonrisa=sonrisa); s.tapado = tapado
    def mundo(s, q):
        """punto(s), Tubo o Pieza del sistema de la cabeza al del mundo (cabeza girada o inclinada)"""
        if isinstance(q, Tubo):
            if isinstance(q, Rejilla): q.G = s.mundo(q.G)
            q.C = s.mundo(q.C); q.A = q.A @ s.Rm.T; q.B = q.B @ s.Rm.T; p0 = q.pinta; q.pinta = lambda U, V, P: p0(U, V, s.local(P)); return q
        if isinstance(q, Pieza): q.v = s.mundo(q.v); q.fina = getattr(q, 'fina', None) and (s.mundo(q.fina[0]), q.fina[1] @ s.Rm.T); q.lejos = q.lejos and (s.mundo(q.lejos[0]), *q.lejos[1:]); return q
        return np.asarray(q) @ s.Rm.T + s.tm
    def local(s, q): return (np.asarray(q) - s.tm) @ s.Rm
    def ty(s, P): return np.degrees(np.arctan2(abs(P[..., 0]), P[..., 2] - s.z0 - .012 * s.k)), (P[..., 1] - s.barbilla) / s.h
    def mascara(s, P, borde=.035): t, y = s.ty(P); L = s.corte(t); return esc(-borde, borde, y - L)
    def uv(s, P):  # proyección en estrella desde el centro de la cabeza, polo en la coronilla
        d = P - s.o; a = math.radians(14); y = d[..., 1] * math.cos(a) - d[..., 2] * math.sin(a); z = d[..., 1] * math.sin(a) + d[..., 2] * math.cos(a); x = d[..., 0]; r = np.hypot(x, z); t = np.arctan2(x, z) / np.pi; u = .5 + .5 * np.sign(t) * abs(t) * (1 + .75 * (1 - abs(t))); f = np.arctan2(y, r) / np.pi * 2; v = np.clip((.92 - f) / 1.78, 0, 1); return np.stack([.03 + .94 * u, .01 + .98 * v], -1)
    def _cose(s, uv, P):  # caras que cruzan la nuca
        uv = uv.copy(); w = np.ptp(uv[..., 0], axis=1) > .5; q = uv[w]; q[..., 0] = np.where(q[..., 0] < .5, q[..., 0] + .94, q[..., 0]); uv[w] = np.clip(q, 0, 1); return uv
    def foto(s, w, h):
        o = s.op; q = tris(s.q); i4 = np.r_[np.arange(len(s.q)), np.arange(len(s.q))][:len(q)] if len(q) == 2 * len(s.q) else None
        if i4 is None: a, b = s.q[:, [0, 1, 2]], s.q[:, [0, 2, 3]]; q = np.vstack([a, b]); i4 = np.r_[np.arange(len(a)), np.arange(len(a))]; g = (q[:, 0] != q[:, 2]) & (q[:, 1] != q[:, 2]) & (q[:, 0] != q[:, 1]); q = q[g]; i4 = i4[g]
        P = s.P; c0 = np.cross(P[q[:, 1]] - P[q[:, 0]], P[q[:, 2]] - P[q[:, 0]]); N = np.zeros_like(P); [np.add.at(N, q[:, k], c0) for k in range(3)]; N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12
        from mathutils import Vector
        ar = bvh(P, s.q); r = np.random.default_rng(2); D = r.normal(size=(40, 3)); D[:, 1] = abs(D[:, 1]) - .3; D /= np.linalg.norm(D, axis=1)[:, None]; us = np.unique(q); cav = np.ones(len(P))
        for i in us: m = D[D @ N[i] > .1]; cav[i] = np.mean([ar.ray_cast(Vector(P[i] + N[i] * .0008), Vector(d), .05)[0] is None for d in m]) if len(m) else .5
        at = np.c_[s.at, cav, N[:, 1], N[:, 2]]; A = at[q]; E = np.repeat(s.es[i4][:, None], 3, 1)[..., None]; A = np.concatenate([A, E], 2); uv = s._cose(s.uv(P[q]), P[q]); R = np.linalg.norm(P[q].mean(1) - s.o, axis=1) - .02 * s.es[i4] * 0
        S = 2; I = raster(uv, A, w * S, h * S, 7, R); p = I[..., :3]; lab, pel, ore, cv, ny, nz, ojo = [I[..., k] for k in range(3, 10)]; ym = np.average(s.at[:, 1], weights=(s.at[:, 3] * (s.at[:, 2] > s.z0)) ** 3); yb = (p[..., 1] - ym) / s.k + .0005; xb = np.clip(abs(p[..., 0]) / s.k / .0235, 0, 1.2); lin = yb - .0012 * xb ** 2 * np.sign(s.op['sonrisa']) * abs(s.op['sonrisa']); arr = .0062 * (1 - xb ** 2.2).clip(0) * (1 - .22 * np.exp(-(xb / .12) ** 2)); aba = -.0085 * (1 - xb ** 2.6).clip(0); raya = np.exp(-(lin / .0009) ** 2) * esc(1.1, .9, xb) * (p[..., 2] > s.z0); lab = np.where(lin > 0, esc(.0012, -.0006, lin - arr), esc(.0014, -.0008, aba - lin)) * (p[..., 2] > s.z0) * (xb < 1.02); from scipy.ndimage import gaussian_filter as gf, distance_transform_edt as edt
        k = s.k; X = abs(p[..., 0]); Yo = (p[..., 1] - s.ojo[0][1]) / k; Xk = X / k; nn = ruido(p, 60, o['semilla'] + 5, 3) - .5; frente = esc(.02, .06, p[..., 2] - s.z0)
        c = o['piel'] * (1 + nn * .10)[..., None]; ru = np.exp(-((Xk - .042) / .02) ** 2 - ((Yo + .036) / .018) ** 2) * .5 + np.exp(-(Xk / .013) ** 2 - ((Yo + .040) / .012) ** 2) * .45 + ore * .5; c = c * (1 - (ru * o['rubor'] * frente.clip(.3, 1))[..., None] * np.array([.02, .13, .14]))
        oj = np.exp(-((Xk - .031) / .017) ** 2 - ((Yo + .004) / .012) ** 2) * frente; c = c * (1 - oj[..., None] * np.array([.14, .19, .18]))
        c = c * (1 - (np.exp(-((Xk - .030) / .013) ** 2 - ((Yo - .009) / .0025) ** 2) * frente * .16)[..., None])
        if o['barba']: b = esc(-.036, -.066, Yo - .010 * esc(.02, .05, Xk) + nn * .02) * frente * (1 - lab) + esc(-.052, -.066, Yo) * esc(.0, .03, p[..., 2] - s.z0) * .6; b = np.clip(b, 0, 1) * o['barba']; c = c * (1 - b[..., None] * np.array([.20, .165, .12]))
        if o['arrugas']:
            a = o['arrugas']; surco = np.exp(-((Xk - .030 - (-.050 - Yo) * .45) / .0025) ** 2) * esc(-.028, -.036, Yo) * esc(-.078, -.062, Yo); fr = sum(np.exp(-((Yo - y0 - .003 * np.cos(Xk * 60)) / .0014) ** 2) for y0 in (.040, .049, .058)) * esc(.05, .03, Xk) * .6; pata = sum(np.exp(-((Yo - m * (Xk - .043)) / .0013) ** 2) for m in (-.5, 0, .45)) * esc(.045, .049, Xk) * esc(.064, .056, Xk); bol = np.exp(-((Xk - .031) / .012) ** 2 - ((Yo + .016) / .003) ** 2) * .8; c = c * (1 - (np.clip(surco + fr + pata + bol, 0, 1) * frente * a * .22)[..., None])
        c = c * (1 - gf(lab, .6)[..., None].clip(0, 1) ** .7) + o['labios'] * gf(lab, .6)[..., None].clip(0, 1) ** .7
        c = c * (1 - raya[..., None] * .5)
        # cejas
        cy = .0205 + .0035 * np.sin(np.clip((Xk - .012) / .042, 0, 1) * 2.9); an = lerp(Xk, (.010, .0), (.015, .0026), (.035, .0026), (.050, .0014), (.056, 0)) * o['ceja']; ce = esc(1.5, .6, abs(Yo - cy) / np.maximum(an, 1e-5)) * (an > 1e-4) * frente; ce = ce * (.72 + .5 * nn * 2).clip(0, 1); c = c * (1 - ce[..., None] * .85) + (o['pelo'] * .8) * ce[..., None] * .85
        c = c * (.60 + .40 * np.clip(cv * 1.15, 0, 1))[..., None] ** np.array([.8, 1.05, 1.15]); c = c * (1 + .10 * ny)[..., None]
        # ojos
        oo = (ojo > .5) & (pel < .5)
        if oo.any():
            dx = (Xk - s.ojo[0][0] / k) / (s.ro / k); dy = (p[..., 1] - s.ojo[0][1]) / s.ro + .03; d = np.hypot(dx, dy); bl = np.array([.86, .82, .78]) * (1 - .25 * esc(-.05, .45, dy))[..., None] * (1 - .25 * esc(.45, .95, abs(dx)))[..., None]; ir = esc(.56, .48, d)[..., None]; bl = bl * (1 - ir) + (o['iris'] * (1.2 - .5 * esc(.3, .52, d))[..., None]) * ir; pu = esc(.27, .20, d)[..., None]; bl = bl * (1 - pu) + .02 * pu; br = np.exp(-(((dx * np.sign(p[..., 0]) + .18) / .1) ** 2 + ((dy - .2) / .1) ** 2))[..., None]; bl = bl + br * .6; c = np.where(oo[..., None], bl, c)
            D, j = edt(~oo, return_indices=True); pj = p[j[0], j[1]]; dist = np.linalg.norm(p - pj, axis=2) / k; sube = (p[..., 1] - pj[..., 1]) / k > -.0004; li = np.where(sube, esc(.0034, .0008, dist), .45 * esc(.0022, .0004, dist)) * (~oo) * frente; c = c * (1 - .82 * li[..., None]) + np.array([.10, .06, .05]) * .82 * li[..., None]
        # pelo
        m = esc(.25, .7, pel + (ruido(p * np.array(o['hebras']), 1.2, 9, 2) - .5) * .7)[..., None]; H = hebra(p, o['pelo'], o['semilla'], o['hebras']) * (1 + .22 * ny + .0)[..., None] * (.62 + .38 * cv)[..., None]; c = c * (1 - m) + H * m
        c = np.clip(c, 0, 1).reshape(h, S, w, S, 3).mean((1, 3)); return c, np.zeros((h, w))
    def pieza(s, n=620, lejos=36, dens=1.75, dentro=None):
        """dentro: función(P) -> True donde lo tapa otra cosa (sombrero, melena) y se puede quitar"""
        q = s.q; P = s.P
        if dentro is not None: q = q[~dentro(P[q].mean(1))]
        # superficie en estrella, sin huecos (ojos y boca cerrados), que luego se decima
        ar = bvh(P, q); nu, nv = 120, 76; uu = np.arange(nu) / nu; from mathutils import Vector
        tt = np.interp(uu, .5 + .5 * np.sign(np.linspace(-1, 1, 999)) * abs(np.linspace(-1, 1, 999)) * (1 + .75 * (1 - abs(np.linspace(-1, 1, 999)))), np.linspace(-1, 1, 999)) * np.pi; g = np.linspace(.985, -.86, nv) * np.pi / 2; A = math.radians(14); G = np.zeros((nv, nu)); D = np.zeros((nv, nu, 3))
        for i in range(nv):
            for j in range(nu): r_ = math.cos(g[i]); x, y, z = math.sin(tt[j]) * r_, math.sin(g[i]), math.cos(tt[j]) * r_; d = np.array([x, y * math.cos(A) + z * math.sin(A), -y * math.sin(A) + z * math.cos(A)]); D[i, j] = d; h = ar.ray_cast(Vector(s.o + d * .4), Vector(-d), .4); G[i, j] = np.nan if h[0] is None else .4 - h[3]
        from scipy.ndimage import distance_transform_edt
        ok = ~np.isnan(G); hay = np.maximum.accumulate(ok[::-1], 0)[::-1]; j_ = distance_transform_edt(~ok, return_distances=False, return_indices=True); G = G[j_[0], j_[1]]; ok = hay; V = s.o + np.nan_to_num(G)[..., None] * D; i, j = np.meshgrid(np.arange(nv - 1), np.arange(nu), indexing='ij'); k = (j + 1) % nu; F = np.stack([i * nu + j, i * nu + k, (i + 1) * nu + k, (i + 1) * nu + j], -1).reshape(-1, 4); F = F[ok.ravel()[F].all(1)]; V = V.reshape(-1, 3)
        if ok[0].all(): c0 = len(V); V = np.vstack([V, V[:nu].mean(0)]); F = np.vstack([F, np.stack([np.full(nu, c0), (np.arange(nu) + 1) % nu, np.arange(nu), np.arange(nu)], 1)])
        cn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); F = F[:, ::-1] if (cn * (V[F].mean(1) - s.o)).sum() < 0 else F
        v, f = compacta(V, F); t, y = s.ty(v); w = esc(95, 50, t) * esc(.92, .72, y) * esc(-.12, .02, y); w = np.maximum(w, .75 * (np.linalg.norm(v - s.o, axis=1) > s.ancho * .93) * esc(.12, .2, y) * esc(.62, .52, y) * esc(65, 75, t) * esc(125, 110, t)); a, b = decima(v, f, n, 1 - .6 * w, 1.0); L = None
        if lejos: vl, fl = compacta(v, f[y[f].min(1) > -.30]) if (y < -.6).any() else (v, f); la, lb = decima(vl, fl, lejos); L = (la, lb, s._cose(s.uv(la[lb]), la[lb]))
        p = Pieza(a, b, s._cose(s.uv(a[b]), a[b]), s.foto, .40, .27, dens, None, L, nombre='cabeza'); p.som = .30; p.fina = fina(v, f); return s.mundo(p)

def cuello(c, k, baja=.10, m=24, piel=None, dens=1.0, ancho=1.16):
    """tubo de piel del cuello, desde dentro de la cabeza hasta `baja` metros bajo su base (escote)"""
    a = c.j('neck01'); b = c.j('head'); yb_ = k.mundo([0, k.barbilla, k.z0 + .5 * k.ancho])[1]; y0 = yb_ + .088 * k.k; T = torso(c, y0, a[1] - baja, m, 64, 0.0, 0, 1.0)
    ar = parte(c, ('neck', 'spine', 'clavicle', 'shoulder'), umbral=.5); T.R = suave(np.minimum(mide(ar, T.C, T.A, T.B, 64, .3), .22), 1.2, 1, True) - .001; ic = int(np.argmin(abs(T.y - yb_ + .015 * k.k))); T.R[ic] = np.minimum(T.R[ic], .072 * c.alto / 1.7 if c.alto > 1.45 else .056); T.R[:ic] = T.R[ic] * np.linspace(.90, 1, ic)[:, None]; T.R = np.minimum(T.R, suave(T.R[ic] * ancho, 2, 0, True)[None])
    pi = k.op['piel'] if piel is None else np.array(piel)
    def pinta(U, V, P): n = ruido(P, 45, 3) - .5; c_ = pi * (1 + n * .1)[..., None] * (.80 + .20 * esc(0, .5, V))[..., None]; return c_, 0 * U
    T.pinta = pinta; T.lados = 12; T.filas = 5; T.lej = (3, [.05, 1]); T.nombre = 'cuello'; T.dens = dens; T.som = .4; return T

def mano(c, l, n=130, piel=PIEL, dens=1.3, lejos=False):
    z = c.zona('finger', 'metacarpal', 'wrist') * (c.v[:, 0] * (1 if l == 'L' else -1) > 0) + c.zona('lowerarm02.' + l) * .0; f = c.caras['body']; f = f[z[f].mean(1) > .3]; v, f = compacta(c.v, f); a, b, d, g = c.j('wrist.' + l), c.j('finger2-1.' + l), c.j('finger5-1.' + l), c.j('finger3-3.' + l, 'tail'); X = g - a; Lm = np.linalg.norm(X) * 1.12; X /= np.linalg.norm(X); Z = np.cross(b - a, d - a); Z /= np.linalg.norm(Z); Y = np.cross(Z, X)
    def uv(q, N): p = q - a; x = np.clip((p @ X / Lm + .12) / 1.12, 0, 1); y = np.clip(p @ Y / .13 + .5, 0, 1); s = N @ Z > 0; return np.stack([np.where(s[:, None], y * .5, .5 + y * .5), x], -1)
    nor = lambda v, t: np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    from mathutils import Vector
    t = tris(f); ar = bvh(v, f); cn = nor(v, t); N = np.zeros_like(v); [np.add.at(N, t[:, k], cn) for k in range(3)]; N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12; r = np.random.default_rng(4); D = r.normal(size=(24, 3)); D /= np.linalg.norm(D, axis=1)[:, None]; A = np.array([np.mean([ar.ray_cast(Vector(v[i] + N[i] * .0008), Vector(e), .03)[0] is None for e in D if e @ N[i] > .1] or [1]) for i in range(len(v))])
    def foto(w, h): at = np.c_[v, A][t]; I = raster(uv(v[t], cn), at, w, h, 7, None); k = I[..., 3]; n_ = ruido(I[..., :3], 90, 6) - .5; co = np.asarray(piel) * (1 + .1 * n_)[..., None] * ((.45 + .55 * k)[..., None] ** np.array([.8, 1.1, 1.2])); return co, np.zeros((h, w))
    v2, t2 = decima(v, f, n); L = None
    if lejos: v3, t3 = decima(v, f, 8); L = (v3, t3, uv(v3[t3], nor(v3, t3)))
    p = Pieza(v2, t2, uv(v2[t2], nor(v2, t2)), foto, .17, .18, dens, None, L, nombre='mano' + l); p.fina = fina(v, f); return p

def zapato(c, l, color='#2b1d14', tacon=.0, hueco=.006, cana=.075, escote=None, piel=PIEL, calcetin=None, suela='#15100c', punta=1.0, lados=9, filas=9, dens=.9, vira=.0):
    """tubo a lo largo del pie, de talón a punta. cana: altura del zapato por detrás. escote: (v0,v1) tramo del empeine donde se ve la piel o el calcetín (zapato de salón, sandalia)"""
    s = 1 if l == 'L' else -1; ar = bvh(c.v, (lambda f: f[c.zona('foot.' + l, 'toe')[f].mean(1) > .5])(c.caras['body'])); f = c.caras['body']; f = f[(c.zona('foot.' + l, 'toe', 'lowerleg02.' + l)[f].mean(1) > .6)]; p = c.v[np.unique(f)]; p = p[(p[:, 0] * s > 0)]; pj = c.j('foot.' + l); D = c.G['foot.' + l][0] @ (c._r('foot.' + l, 'tail') - c._r('foot.' + l)); D[1] = 0; D /= np.linalg.norm(D); S = np.array([D[2], 0, -D[0]]); y0 = p[:, 1].min(); pie = p[p[:, 1] < y0 + .09 * c.alto / 1.7]; x = (pie - pj) @ D; a, b = x.min() - hueco, x.max() + hueco * 1.6 * punta; m = 40; t = np.linspace(0, 1, m); t = .5 - .5 * np.cos(np.pi * t) * (1 - .15 * np.sin(np.pi * t) ** 2); n = 40; C = []; R = np.zeros((m, n)); th = (np.arange(n) / n - .5) * 2 * np.pi
    kz = c.alto / 1.7 if c.alto > 1.45 else (b - a) / .27
    for i, q in enumerate(t):
        z = a + (b - a) * q; r = pie[abs(x - z) < .012]; e = (r - pj) @ S if len(r) else np.zeros(1); lo, hi = (np.percentile(e, 1), np.percentile(e, 99)) if len(r) else (0, 0); C.append([(lo + hi) / 2, max(hi - lo, .02) / 2])
    C = np.array(C); C[:3] = C[3]; C[-5:] = C[-6]; C = suave(C, 2); an = (C[:, 1] + hueco) * np.sqrt(np.clip(1 - np.clip((t - .80) / .20, 0, 1) ** 2.6, .16, 1)) * np.sqrt(np.clip(1 - np.clip((.12 - t) / .12, 0, 1) ** 2.4, .30, 1)); alto = lerp(t, (0, cana * .93), (.10, cana), (.28, cana * 1.02), (.42, cana * .92), (.6, .060), (.8, .046), (.93, .040), (1, .030)) * np.where(t > .5, kz, 1); alza = tacon * lerp(t, (0, 1), (.3, .85), (.55, .25), (.7, 0), (1, 0.02)); cen = np.array([pj + D * (a + (b - a) * q) + S * C[i, 0] for i, q in enumerate(t)]); cy = y0 * 0 + alza + alto * .42; cen[:, 1] = cy
    for i in range(m):
        co, si = np.cos(th), np.sin(th); w = an[i]; up = alto[i] * .58; dn = alto[i] * .42; vv = np.where(co > 0, up, dn); pw = np.where(co > 0, 2.1, 6.0); R[i] = 1 / (abs(si / w) ** pw + abs(co / vv) ** pw) ** (1 / pw)
    T = Tubo(cen, np.tile(S, (m, 1)), np.tile([0., 1, 0], (m, 1)), R); T.lados = lados; T.filas = np.linspace(0, 1, filas); T.tapa = [0.0, 0.0]; T.lej = (3, [.06, .9]); T.nombre = 'zapato' + l; T.dens = dens; co_ = hexa(color); su = hexa(suela); T.eje = D; T.talon = cen[0]
    def pinta(U, V, P):
        k = ruido(P, 60, 8) - .5; c_ = np.tile(co_, U.shape + (1,)) * (1 + k * .25)[..., None]; cod = np.full(U.shape, .38 * 0); d = abs(U - .5)
        if escote: e = esc(.012, -.012, np.abs(V - (escote[0] + escote[1]) / 2) - (escote[1] - escote[0]) / 2 + np.clip(d - .16, 0, 1) * .9)[..., None]; pi = np.asarray(piel) * (.92 + k * .1)[..., None] if calcetin is None else np.tile(hexa(calcetin), U.shape + (1,)) * (.95 + .1 * (np.sin(V * 160) > 0))[..., None]; c_ = c_ * (1 - e) + pi * e
        else: cor = (d < .06) & (V > .36) & (V < .58) & (np.sin(V * 150) > .2); c_ = np.where(cor[..., None], co_ * .45, c_); c_ = c_ * (1 - .35 * np.exp(-((V - .66 + d * .25) / .008) ** 2) * (d < .22))[..., None]
        c_ = c_ * (1 + .35 * np.exp(-(d / .10) ** 2) * esc(.62, .85, V))[..., None]; w = esc(.275, .30, d)[..., None]; c_ = c_ * (1 - w) + su * w; return c_, cod
    T.pinta = pinta; return T

# ---------- pesos del paso para la rama PASO de web/src/material.js ----------
# Hoy el motor gira alrededor de 0,92 si el peso es positivo y de 1,38 si es negativo (hasta |0,3|). Aquí se compensa por altura, para que cadera y hombro queden quietos en cualquier estatura.
AMPLIO = .3
def peso_pierna(c, l, k=1.0):
    h = c.j('upperleg01.L')[1]
    def f(v): d = np.maximum(h - v[:, 1], 0); return k * AMPLIO * d / np.maximum(.92 - v[:, 1], .05) * (v[:, 1] < h) * np.where(v[:, 1] > .85, np.clip(d / .07, 0, 1), 1) if l == 'L' else -k * AMPLIO * d / (1.38 - v[:, 1]) * .92 / max(h, .5) ** 0
    return lambda v: np.clip(f(np.asarray(v)), -AMPLIO, AMPLIO)
def peso_brazo(c, l, k=1.0):  # sólo el izquierdo puede balancear con la fórmula actual (pesos negativos); el derecho lleva algo o va quieto
    h = c.j('upperarm01.L')[1]; return (lambda v: np.clip(-k * AMPLIO * np.maximum(h - np.asarray(v)[:, 1], 0) / np.maximum(1.38 - np.asarray(v)[:, 1], .05), -AMPLIO, 0)) if l == 'L' else (lambda v: np.zeros(len(v)))
def peso_falda(c, k=.6):
    a, b = peso_pierna(c, 'L', k), peso_pierna(c, 'R', k); return lambda v: np.where(v[:, 0] > 0, a(v), b(v)) * esc(0, .13 * c.alto / 1.7, abs(v[:, 0]))
def tela(P, color, k=.06, esc_=70, semilla=0): return np.tile(np.asarray(hexa(color) if isinstance(color, str) else color, float), P.shape[:-1] + (1,)) * (1 + k * 2 * (ruido(P, esc_, semilla, 2) - .5) + k * 2 * (ruido(P, 9, semilla + 1, 2) - .5))[..., None]

# ---------- pelo suelto y sombrero ----------
def melena(k, bajo, vol=.02, abre=None, infla=1.06, punta=0.0, m=40, n=64, dens=.9, lados=12, filas=9, semilla=0, onda=.0, lej=(4, [0, .35, 1]), cinta=None):
    """casco de pelo. bajo(θ) → altura 0-1 (barbilla-coronilla) donde acaba (constante aquí: mínimo); vol metros; abre(y 0-1) → grados que deja libres delante; punta: vuelta de las puntas (+ fuera, − dentro)"""
    P = k.P; ar = bvh(P, k.q); o = k.o; top = o[1] + (P[:, 1].max() - o[1]) * infla + vol * .7; yb = k.barbilla + bajo * k.h; a = np.linspace(.12, 1, m); y = yb + (top - yb) * (1 - (a - .12) / .88) ** 1.0; y = top - (top - yb) * (np.linspace(0, 1, m) ** 1.5 * .985 + .012)
    C = np.stack([0 * y, y, np.full(m, k.z0 + .012 * k.k)], 1); yq = o[1] + (y - o[1] - vol * .7 * esc(o[1], top, y)) / infla; ym = o[1] - k.h * .02; yq2 = np.maximum(yq, ym); D = C.copy(); D[:, 1] = yq2; A = np.tile([1., 0, 0], (m, 1)); B = np.tile([0., 0, 1], (m, 1)); R0 = mide(ar, D, A, B, n, .3); R0[~np.isfinite(R0)] = .01
    R0 = np.minimum(R0, k.ancho * 1.5); R0 = suave(np.where(R0 > 0, R0, .01), 1, 1, True); th = np.degrees((np.arange(n) / n - .5) * 2 * np.pi); yn = (y - k.barbilla) / k.h; R = R0 * infla + vol * esc(top, top - .03, y)[:, None]; yk = o[1] + .20 * k.h; ik = int(np.argmin(abs(y - yk))); g_ = np.clip((y[:ik] - yk) / (top - yk), 0, 1) * .97; R[:ik] = R[ik] * np.sqrt(1 - g_ ** 2.3)[:, None]; q = esc(.35, bajo, yn)[:, None]; R = R * (1 + punta * q ** 2); R = suave(R, 1.2, 0); an = np.array([abre(v) if abre else 0 for v in yn])[:, None]; dentro = esc(0, -13, abs(th)[None] - an - 4); Rh = mide(ar, C, A, B, n, .3); Rh = np.where(np.isfinite(Rh), Rh, .02); R = R * (1 - dentro) + np.minimum(R, Rh - .025) * dentro; R = np.maximum(R, .004)
    t = Tubo(C, A, B, R); U, V = t.UV(); t.d = onda * np.sin(U * 2 * np.pi * 7 + 2 * V) * esc(.2, .6, V) if onda else t.d; col = k.op['pelo']
    def pinta(U, V, P):
        w = U * 2 * np.pi; Q = np.stack([np.sin(w) * .1, P[..., 1] * .10 + .02 * np.sin(w * 3) * V, np.cos(w) * .1], -1); c = hebra(Q, col, semilla, (420, 420, 420), .75) * (.82 + .36 * raya_(P[..., 1] - (o[1] + k.h * .30), .035))[..., None] * (1 - .35 * esc(.85, 1, V))[..., None]
        if cinta: b = abs(P[..., 1] - (k.barbilla + cinta[0] * k.h) - (P[..., 2] - k.z0) * cinta[2]) < .011; c = np.where(b[..., None], hexa(cinta[1]), c)
        return c, 0 * U
    t.pinta = pinta; t.lados = lados; t.filas = filas if not np.isscalar(filas) else np.linspace(0, 1, filas); t.nombre = 'melena'; t.dens = dens; t.tapa = [0.0, .0]; t.lej = lej; t.som = .7; return k.mundo(t)
def peinado(k, bajo=.05, bajo_cara=None, vol=.018, infla=1.10, abre=None, punta=.0, onda=.004, ondas=3.2, ladea=5, corona=.012, m=44, n=96, dens=1.0, semilla=0, cinta=None, filas=(0, .06, .17, .31, .46, .60, .74, .88, 1), lados=None, lej=None):
    """pelo de mujer con el borde limpio alrededor de la cara. bajo: altura 0-1 (barbilla-coronilla) donde acaba en la nuca; bajo_cara: donde acaba junto a la cara; abre(y) -> grados libres a cada lado;
       punta: + vuelve las puntas hacia fuera, - hacia dentro; onda: metros de las ondas; ladea: grados que se corre la raya del flequillo; corona: ahuecado de arriba"""
    P = k.P; ar = bvh(P, k.q); o = k.o; bc = bajo if bajo_cara is None else bajo_cara; top = P[:, 1].max() + corona + vol * .5; th0 = np.degrees((np.arange(n) / n - .5) * 2 * np.pi); q = abs(np.arange(n) / n - .5) * 2; sg = np.sign(np.arange(n) / n - .5); v = np.linspace(0, 1, m); ye = k.barbilla + (bc + (bajo - bc) * esc(.15, .75, q)) * k.h; Y = top - (top - ye)[None] * (v[:, None] ** 1.45 * .99 + .01)
    yr = np.linspace(P[:, 1].min(), P[:, 1].max() - .001, 60); D = np.stack([0 * yr, yr, np.full(60, k.z0 + .012 * k.k)], 1); A = np.tile([1., 0, 0], (60, 1)); B = np.tile([0., 0, 1], (60, 1)); R0 = np.minimum(np.nan_to_num(mide(ar, D, A, B, n, .3), nan=.01), k.ancho * 1.5)
    def toma(y, th):  # radio de la cabeza en altura y, ángulo th (grados)
        from scipy.ndimage import map_coordinates
        return map_coordinates(np.pad(R0, ((0, 0), (0, 1)), 'wrap'), [np.clip((y - yr[0]) / (yr[-1] - yr[0]) * 59, 0, 59), (th / 360 + .5) % 1 * n], order=1)
    yn = (Y - k.barbilla) / k.h; an = abre(yn) + ladea * sg * esc(.45, .7, yn); an = np.maximum(an, 0); th = sg * (an + (180 - an) * q); th[:, n // 2] = 0; ym = o[1] + .02 * k.h; yq = np.where(Y > ym, ym + (Y - ym) * (P[:, 1].max() - ym) / (top - ym), np.maximum(Y, o[1] - .16 * k.h)); piel = toma(yq, th); base = toma(np.full_like(Y, ym + .10 * k.h), th)
    g = np.clip((Y - ym - .10 * k.h) / (top - ym - .10 * k.h), 0, 1); R = np.where(g > 0, np.maximum(base * np.sqrt(np.maximum(1 - g ** 2.9, 0)), .004), np.maximum(piel, base * .86)) * infla + vol * np.sqrt(np.maximum(1 - g ** 4, 0)); R = R * (1 + punta * esc(.62, 1, v)[:, None] ** 1.6); nuca = esc(.55, .9, q)[None] * esc(.5, .15, yn); R = R * (1 - .10 * nuca); R = suave(R, 1.2, 0)
    on = onda * np.sin(ondas * 2 * np.pi * v[:, None] ** 1.1 + 1.4 * np.sin(np.radians(th) * 2 + 1 + semilla) + .8 * np.sin(np.radians(th) * 5)) * esc(.12, .4, v)[:, None]; R = R + on; fino = toma(Y, th) - .006; bor = esc(.0, .11, q)[None]; R = np.where((yn < .9) | (an > 1), fino * (1 - bor) + R * bor, R); h = n // 2; R[:, h] = (R[:, h - 1] + R[:, h + 1]) / 2 * np.cos(np.radians(an[:, h - 1] + an[:, h + 1]) / 2)
    t = np.radians(th); G = np.stack([R * np.sin(t), Y, k.z0 + .012 * k.k + R * np.cos(t)], -1); s = Rejilla(G); s.C[:, 1] = Y.mean(1); col = k.op['pelo']; s.on = on / max(onda, 1e-6)
    def pinta(U, V, P_):
        w = U * 2 * np.pi; o_ = s.toma(s.on, U, V); Q = np.stack([np.sin(w) * .1, P_[..., 1] * .06 + .012 * o_, np.cos(w) * .1], -1); c = hebra(Q, col, semilla, (420, 420, 420), .8) * (.86 + .30 * esc(-.3, 1, o_) * (1 if onda else 0) + .22 * raya_(P_[..., 1] - (o[1] + k.h * .32), .03))[..., None] * (1 - .40 * esc(.86, 1, V))[..., None] * (1 - .35 * esc(.05, .0, abs(U - .5)))[..., None]
        if cinta: b = abs(P_[..., 1] - (k.barbilla + cinta[0] * k.h) - (P_[..., 2] - k.z0) * cinta[2]) < .011; c = np.where(b[..., None], hexa(cinta[1]), c)
        return c, 0 * U
    d = [1 / n + .0002, .035, .075, .13, .19, .27, .35, .43]; s.pinta = pinta; s.lados = lados or [0] + [.5 - x for x in d[::-1]] + [.5 + x for x in d] + [1]; s.filas = list(filas); s.nombre = 'melena'; s.dens = dens; s.tapa = [-.008, .012]; s.lej = lej or ([0, .25, .5 - d[1], .5 + d[1], .75, 1], [0, .35, 1]); s.som = .7; return k.mundo(s)
def raya_(x, a): return np.exp(-(x / a) ** 2)
def sombrero(k, color='#6b6458', cinta='#2a2623', ala=.052, alto=.105, y=.80, inclina=-6, lados=14, dens=.8, chafado=True, lej=(4, [0, .26, .5, 1])):
    y0 = k.barbilla + y * k.h; g = k.at[:, :3]; an = (k.ancho + .012) ; fo = np.ptp(k.P[k.scalp > .5][:, 2]) / 2 + .010; perf = [(-.004, .90), (-.002, 1.0 + ala / an * .98), (.004, 1.0 + ala / an), (.010, 1.03), (.035, 1.0), (alto * .8, .93), (alto, .78), (alto * .97, .55), (alto * .84, .05)]; p = np.array(perf); l = np.arange(len(p)); i = np.linspace(0, len(p) - 1, 48); h = np.interp(i, l, p[:, 0]); r = np.interp(i, l, p[:, 1]); a = math.radians(inclina); up = np.array([0, math.cos(a), math.sin(a)]); B = np.array([0, -math.sin(a), math.cos(a)]); m = len(i); n = 48; th = (np.arange(n) / n - .5) * 2 * np.pi; ov = 1 / np.sqrt((np.sin(th) / an) ** 2 + (np.cos(th) / fo) ** 2); R = np.zeros((m, n)); base = np.array([0, y0, (k.P[k.scalp > .5][:, 2].max() + k.P[k.scalp > .5][:, 2].min()) / 2])
    R = np.where(r[:, None] > 1.04, ov[None] + (r[:, None] - 1) * an, ov[None] * r[:, None]); C = base + up * h[:, None]; t = Tubo(C, np.tile([1., 0, 0], (m, 1)), np.tile(B, (m, 1)), R); al = (r > 1.1)[:, None]; t.baja = np.where(al, .010 * np.cos(th * 1)[None] + -.008 * np.abs(np.sin(th))[None], 0) + (np.where(h[:, None] > alto * .8, .016 * np.exp(-((th[None]) / .5) ** 2), 0) if chafado else 0); vf = lambda V: V * (len(p) - 1)
    def pinta(U, V, P): q = tela(P, color, .07, 90, 4); f = vf(V); b = (f > 3.05) & (f < 4.0); q = np.where(b[..., None], hexa(cinta), q); q = q * (1 - .35 * (f < 1))[..., None] * (1 - .25 * raya_(f - 7.6, .5))[..., None]; return q, 0 * U
    t.pinta = pinta; t.lados = lados; t.filas = [q / (len(p) - 1) for q in (0, 1.1, 2, 3, 5, 6, 7, 8)]; t.nombre = 'sombrero'; t.dens = dens; t.lej = lej; t.y0 = y0; return k.mundo(t)
