# Gente que no anda: playa, puertas, muelle y cafés. ~/alh/venv-b/bin/python -I herramientas/modelos/gente_quieta.py banista_hombre mujer_puerta ...
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gente_europea import *
import gente_europea as E
PUNO = {k: g * (1.9 if k[6] != '1' else 2.2) for k, g in DEDOS.items()}
from persona import _normal_fina
def _normal_fina_(fi, v): p = lambda: 0; p.fina = fi; return _normal_fina(p, v)
def agarre(c, l, dentro=.028): return c.j('finger3-1.' + l) * .55 + c.j('finger3-2.' + l) * .45 + c.palma(l) * dentro
MAN = ('finger', 'metacarpal', 'wrist')

def piel_entera(c, k, n, mira=(0, 0, 1), quita=None, dens=(.62, .62), lejos=34, pies=True, vello=0, bronce=0, mete=None, brazos=True):
    """cuerpo al aire de una pieza (sin cabeza ni manos). quita(P) -> True donde lo tapa la ropa"""
    f = c.caras['body']; ma = c.zona(*MAN); cu = c.zona(*CUERPO_H); f = f[(((cu - c.zona('neck03'))[f].mean(1) > .55) | (cu[f].mean(1) > .30)) & (ma[f].mean(1) < .75)]
    if not pies: f = f[c.zona('foot', 'toe')[f].mean(1) < .5]
    if quita is not None: br = c.zona('upperarm', 'lowerarm', 'shoulder', 'wrist')[f].mean(1) > .3; f = f[(br & brazos) | (~quita(c.v[f].mean(1)) & ~br) | (br & ~quita(c.v[f].mean(1)) & brazos)]
    v, f, pe = compacta(c.v, f, c.zona('foot', 'toe', 'lowerarm', 'upperarm', 'neck')); t = tris(f); M = np.array(mira, float); M /= np.linalg.norm(M); X = np.array([1., 0, 0]); Y = np.cross(M, X); pi = k.op['piel']; lo = [(v @ q).min() for q in (X, Y)]; hi = [(v @ q).max() for q in (X, Y)]; W, H = hi[0] - lo[0], hi[1] - lo[1]
    nor = lambda v, t: np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    def uv(q, N): x = np.clip((q @ X - lo[0]) / W, 0, 1) * .485 + .007; y = 1 - np.clip((q @ Y - lo[1]) / H, 0, 1); return np.stack([np.where((N @ M > 0)[:, None], x, x + .5), y * .99 + .005], -1)
    from mathutils import Vector
    ar = bvh(c.v, c.caras['body']); cn = nor(v, t); N = np.zeros_like(v); [np.add.at(N, t[:, j], cn) for j in range(3)]; N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12; r = np.random.default_rng(4); D = r.normal(size=(40, 3)); D /= np.linalg.norm(D, axis=1)[:, None]
    cav = np.array([np.mean([ar.ray_cast(Vector(v[i] + N[i] * .001), Vector(e), .07)[0] is None for e in D if e @ N[i] > .15] or [1]) for i in range(len(v))])
    kn = [c.j('lowerleg01.' + l) for l in 'LR'] + [c.j('lowerarm01.' + l) for l in 'LR']; pec = [c.j('breast.' + l) if 'breast.' + l in c.hu else None for l in 'LR']; zs = c.j('spine03')
    def foto(w, h):
        I = raster(uv(v[t], cn), np.c_[v, cav, N][t], w, h, 8, nor(v, t) @ M * np.where(nor(v, t) @ M > 0, 1, -1)); P = I[..., :3]; ca = I[..., 3]; q = tela(P, pi * (1 - bronce * np.array([.10, .16, .20])), .05, 45, 3); q = q * (.58 + .42 * esc(.3, .95, ca))[..., None] ** np.array([.8, 1.05, 1.15])
        for a in kn: q = q * (1 - np.exp(-(np.linalg.norm(P - a, axis=2) / .055) ** 2)[..., None] * np.array([.03, .10, .11]))
        if vello: b = np.exp(-(P[..., 0] / .075) ** 2 - ((P[..., 1] - zs[1] - .10) / .075) ** 2) * (I[..., 6] > 0) * (ruido(P, 260, 3, 2)); q = q * (1 - vello * b[..., None] * np.array([.5, .5, .45]))
        return np.clip(q, 0, 1), np.zeros((h, w))
    a, b = decima(v, f, n, 1 - .5 * pe); L = None
    if mete is not None: a = a - _normal_fina_(fina(v, f), a) * mete(a)[:, None]
    if lejos: la, lb = decima(v, f, lejos); L = (la, lb, uv(la[lb], nor(la, lb)))
    p = Pieza(a, b, uv(a[b], nor(a, b)), foto, 2 * W, H, dens, None, L, nombre='piel'); p.som = .55; p.fina = fina(v, f); return p
def entre(v, f, y0, y1):
    """corte limpio de una malla entre dos alturas"""
    import bmesh
    b = bmesh.new(); vs = [b.verts.new(q) for q in v]
    for t in f: 
        try: b.faces.new([vs[i] for i in t])
        except ValueError: pass
    for y, n in ((y0, 1), (y1, -1)): bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], dist=1e-5, plane_co=(0, y, 0), plane_no=(0, n, 0), clear_outer=True)
    bmesh.ops.triangulate(b, faces=b.faces[:]); b.verts.index_update(); a = np.array([q.co[:] for q in b.verts]); t = np.array([[q.index for q in g.verts] for g in b.faces]); b.free(); return a, t
def ajustada(c, y0, y1, hueco, n, pinta, dens=(.8, .8), lisa=6, lejos=None, nombre='ropa'):
    """prenda ceñida sacada del propio cuerpo: caras entre las alturas y1 (abajo) e y0, hinchadas hueco(P) metros. pinta(P, N) -> color, código"""
    f = c.caras['body']; br = c.zona('upperarm', 'lowerarm', 'shoulder', *MAN)[f].mean(1) > .3; Yf = c.v[f][..., 1]; f = f[(Yf.mean(1) < y0 + .03) & (Yf.mean(1) > y1 - .03) & ~br]; v, f = compacta(c.v, f); t = tris(f); v0 = v.copy(); A = [set() for _ in v]; [A[a].update((b, d)) or A[b].update((a, d)) or A[d].update((a, b)) for a, b, d in t.tolist()]; A = [np.array(sorted(q)) for q in A]
    N = fina(v, f)[1]; v = v + N * hueco(v)[:, None]
    for _ in range(lisa): v = np.array([v[i] * .5 + v[A[i]].mean(0) * .5 for i in range(len(v))]) + N * .0006
    lo, hi = v.min(0), v.max(0); W, H = hi[0] - lo[0], hi[1] - lo[1]; nor = lambda v, t: np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); uv = lambda q, n_: np.stack([np.where((n_[:, 2] > 0)[:, None], 0, .5) + np.clip((q[..., 0] - lo[0]) / W, 0, 1) * .485 + .007, (1 - np.clip((q[..., 1] - lo[1]) / H, 0, 1)) * .99 + .005], -1)
    fi = fina(v, f)
    def foto(w, h): cn = nor(v, t); I = raster(uv(v[t], cn), np.c_[v, fi[1]][t], w, h, 9, None); return pinta(I[..., :3], I[..., 3:])
    a, b = entre(*decima(v, f, n), y0, y1); L = None
    if lejos: la, lb = entre(*decima(v, f, lejos), y0, y1); L = (la, lb, uv(la[lb], nor(la, lb)))
    p = Pieza(a, b, uv(a[b], nor(a, b)), foto, 2 * W, H, dens, None, L, nombre=nombre); p.fina = fi; return p
def tirante(t, l, c, pinta, u0=.40, v0=.0, ancho=.013):
    """del borde del escote al de la espalda por encima del hombro"""
    s = 1 if l == 'L' else -1; G = t.rejilla(.8); a = t.toma(G, np.array(.5 + s * (.5 - u0)), np.array(v0)); b = t.toma(G, np.array(.5 + s * (.5 - .13)), np.array(v0)); j = c.j('neck01'); h = c.j('upperarm01.' + l); x = (a[0] + b[0]) / 2; ar = bvh(c.v, c.caras['body']); from mathutils import Vector
    P = []
    for w in np.linspace(0, 1, 9):
        z = a[2] + (b[2] - a[2]) * w; x_ = a[0] + (b[0] - a[0]) * w; q = ar.ray_cast(Vector((x_, j[1] + .3, z)), Vector((0, -1, 0)), 1); y = q[0][1] + .004 if q[0] is not None else 0; P.append([x_, max(y, a[1] + (b[1] - a[1]) * w), z])
    P[0] = a - [0, .012, 0]; P[-1] = b - [0, .012, 0]; t_ = barra(P, ancho, pinta, 4, 6, 'tirante', .7, frente=(1, 0, 0), ry=.005, redondeo=.01); return t_
def toalla(x0, x1, z0, z1, color, rayas, y=.012, dens=.5):
    nx, nz = 5, 7; g = np.random.default_rng(3); X, Z = np.meshgrid(np.linspace(0, 1, nx), np.linspace(0, 1, nz)); Y = y + .010 * g.random(X.shape) * ((X == 0) | (X == 1) | (Z == 0) | (Z == 1)); v = np.stack([x0 + (x1 - x0) * X + .012 * (g.random(X.shape) - .5), Y, z0 + (z1 - z0) * Z + .012 * (g.random(X.shape) - .5)], -1).reshape(-1, 3); i = np.arange((nz - 1) * nx).reshape(nz - 1, nx)[:, :-1].ravel(); f = np.vstack([np.stack([i, i + nx, i + 1], 1), np.stack([i + 1, i + nx, i + nx + 1], 1)]); uvv = np.stack([X, Z], -1).reshape(-1, 2) * .98 + .01
    def foto(w, h):
        U, V = np.meshgrid((np.arange(w) + .5) / w, (np.arange(h) + .5) / h); P = np.stack([U * (x1 - x0), 0 * U, V * (z1 - z0)], -1); q = tela(P, CLARO, .10, 120, 3); co = np.full(U.shape, TELA)
        for a, b, cl in rayas: m = (abs(V - .5) > a) & (abs(V - .5) < b); q = np.where(m[..., None], tela(P, cl, .10, 120, 4), q); co = np.where(m, 0, co)
        fl = (V < .02) | (V > .98); q = np.where((fl & (np.sin(U * 260) > 0))[..., None], q * .6, q); return q, co
    v4 = v[[0, nx - 1, len(v) - nx, len(v) - 1]]; f4 = np.array([[0, 2, 1], [1, 2, 3]]); return Pieza(v, f, uvv[f], foto, x1 - x0, z1 - z0, dens, None, (v4, f4, uvv[[0, nx - 1, len(v) - nx, len(v) - 1]][f4]), nombre='toalla')
def pelo_h(t): return lerp(t, (0, .84), (32, .87), (50, .78), (68, .60), (80, .42), (92, .46), (104, .30), (122, .14), (180, .08))

def banista_hombre():
    c = Cuerpo('h', 34, .50, .56, 1.71, cara(nose__nose_hump_incr=.3, chin__chin_width_incr=.3)).palmas(pose(upperarm01_L=(.62, -1, -.22), lowerarm01_L=(-.86, -.62, .30), wrist_L=(-.95, -.55, -.10), upperarm01_R=(-.15, -1, -.02), upperleg01_L=(.10, -1, .05), upperleg01_R=(-.07, -1, -.02), lowerleg01_L=(.04, -1, .0)), {'L': (-.8, -.3, .1), 'R': (1, 0, -.2)}, giro={'neck01': ((0, 1, 0), 14)}); c.mueve(y=-c.v[np.unique(c.caras['body'])][:, 1].min())
    k = Cabeza(c, '#21160f', barba=.5, ceja=1.2, arrugas=.15, corte=pelo_h, piel=PIEL * [.93, .86, .82], hebras=(300, 200, 30)); hy = c.j('upperleg01.L')[1]; yc = hy + .115; col = CLARO
    yh = hy - .155; ing = hy - .075
    def pinta(P, N):
        x, Y, z = P[..., 0], P[..., 1], P[..., 2]; q = tela(P, col, .04, 90, 2); q = q * (1 + .10 * (ruido(P * [1, .5, 1], 28, 5) - .5) * 2)[..., None]; co = np.full(x.shape, TELA); f_ = c.j('upperleg01.L')[2]; bl = tela(P, '#f6f3ea', .03); la = abs(Y - yh - .010) < .007; ci = Y > yc - .024; q = np.where((la | ci)[..., None], bl, q); co = np.where(la | ci, 0, co)
        q = q * (1 - .30 * raya(Y - yc + .025, .003) - .35 * raya(x, .003) * (Y < yc - .024) - .22 * raya(Y - yh - .022, .0025) - .30 * raya(abs(x) - .02 - (ing + .06 - Y).clip(0) * .1, .02) * esc(ing + .05, ing - .02, Y))[..., None]
        for sx in (-1, 1): d = np.hypot(x - sx * .006, Y - yc + .012); q = np.where(((d < .004) & (N[..., 2] > 0))[..., None], .55, q)
        return q * (1 - .5 * esc(yh + .006, yh, Y))[..., None], co
    t = ajustada(c, yc, yh, lambda P: .008 + .012 * esc(yc - .03, yh, P[:, 1]), 380, pinta, lisa=12, lejos=22, nombre='banador')
    ye = c.j('head')[1]; pi = piel_entera(c, k, 1000, quita=lambda P: (P[:, 1] < yc - .03) & (P[:, 1] > yh + .03), vello=.45, bronce=.4, mete=lambda P: .014 * (P[:, 1] < yc - .015) * (P[:, 1] > yh + .012) * (abs(P[:, 0]) < .2))
    k.op['piel'] = k.op['piel']; monta('banista_hombre', [k.pieza(500, 30), pi, t] + [mano(c, l, 110, piel=PIEL * [.90, .80, .75]) for l in 'LR'])

def banista_mujer():
    c = Cuerpo('m', 29, .48, .42, 1.62, cara(head__head_oval=.4)).palmas(pose(upperarm01_L=(.17, -1, .0), upperarm01_R=(-.22, -1, .10), lowerarm01_R=(.30, -.62, .75), wrist_R=(.35, -.45, .8), upperleg01_L=(.05, -1, .02), upperleg01_R=(-.02, -1, -.02)), {'L': (-1, 0, -.2), 'R': (.8, 0, -.3)}, giro={'neck01': ((0, 1, 0), -12)}); c.mueve(y=-c.v[np.unique(c.caras['body'])][:, 1].min()); s = c.alto / 1.72; pie_ = PIEL * [.97, .93, .90]
    k = Cabeza(c, '#4a2c19', pelo_corto_m, labios=(.76, .30, .27), ceja=.8, rubor=1.2, piel=pie_); ab = lambda y: lerp(y, (-.3, 84), (.1, 84), (.45, 80), (.66, 62), (.78, 44), (.84, 24), (.88, 0)); me = peinado(k, .14, .32, .018, 1.09, ab, -.06, .006, 3.6, 7, .014, semilla=6)
    hy = c.j('upperleg01.L')[1]; y0 = c.j('upperarm01.L')[1] - .062 * s; t = torso(c, y0, hy - .05, 80, hueco=.012, cae=.0); escota(t, .020, .10, .4); ycin = c.j('spine05')[1] + .115 * s; W = lambda q: (y0 - q) / (y0 - t.y[-1])
    pliegues(t, np.random.default_rng(6), [(16, .5, .5, W(ycin), .10, 10, 25, .10, .014, .003)])
    def dib(P, sem=1): q = tela(P, CLARO, .035, 90, sem); return q, np.full(P.shape[:-1], TELA)
    def pinta(U, V, P): q, co = dib(P); b = V < .05; q = np.where(b[..., None], tela(P, '#f6f3ea', .02), q); q = q * (1 - .3 * raya(V - .05, .006))[..., None]; ci = abs(P[..., 1] - ycin) < .013; q = np.where(ci[..., None], tela(P, '#f6f3ea', .02), q); q = q * (1 - .22 * (raya(P[..., 1] - ycin + .013, .003) + raya(abs(P[..., 0]) - .062, .002) * (V > .05)))[..., None]; return q, np.where(b | ci, 0, co)
    t.pinta = pinta; t.lados = 18; t.filas = [0, .08, .18, .30, .42, .55, .70, .85, 1]; t.tapa = [.03, None]; t.lej = (6, [0, .5, 1]); t.nombre = 'banador'
    def pf(U, V, P): q, co = dib(P, 3); b = (V > .90); q = np.where(b[..., None], tela(P, '#f6f3ea', .02), q); q = q * (1 - .3 * raya(V - .90, .01))[..., None]; return tapa_oscura(q, V), np.where(b, 0, co)
    fa = falda(c, hy + .085, hy - .165, .215, 9, .010, .010, 4, pf, lados=22, filas=(0, .3, .65, 1), lej=(6, [0, 1])); fa.peso = None; tb = lambda U, V, P: (tela(P, '#f6f3ea', .02), 0 * U)
    pi = piel_entera(c, k, 880, quita=lambda P: (P[:, 1] < y0 - .07) & (P[:, 1] > hy - .13), bronce=.25)
    monta('banista_mujer', [me, k.pieza(450, 28, dentro=lambda P: (P[:, 1] > k.barbilla + k.h * .94) | ((P[:, 2] < k.z0 - .03) & (P[:, 1] > k.barbilla + .3 * k.h))), pi, t, fa] + [tirante(t, l, c, tb) for l in 'LR'] + [mano(c, l, 104, piel=pie_ * [.97, .95, .93]) for l in 'LR'])

def falda_sentada(c, y_bajo, w, h, pinta, zf=.035, alza=.012, atras=-.06, filas=(0, .15, .35, .52, .62, .72, .85, 1), lados=16, m=70, n_=9, amp=.006, redondeo=.055, z_=0.0):
    """tela sobre los muslos: de las caderas a las rodillas y, si y_bajo no es None, cayendo por delante hasta esa altura. w, h: puntos (v, medio ancho/alto)"""
    a = (c.j('upperleg01.L') + c.j('upperleg01.R')) / 2; b = (c.j('lowerleg01.L') + c.j('lowerleg01.R')) / 2; q0 = [a + [0, -.004, atras], b + [0, alza, z_]] + ([[b[0], y_bajo, b[2] + zf]] if y_bajo is not None else []); C, T = eje_curvo(q0, m, redondeo); A, B = marcos(T, (0, .7, .7)); th = (np.arange(96) / 96 - .5) * 2 * np.pi; v = np.linspace(0, 1, m)[:, None]; R = 1 / (abs(np.sin(th) / lerp(v, *w)) ** 2.6 + abs(np.cos(th) / lerp(v, *h)) ** 2.6) ** (1 / 2.6); fa = Tubo(C, A, B, R); U, V = fa.UV(); fa.d = amp * np.sin(U * 2 * np.pi * n_ + 3 * V) * esc(.5, 1, V) - .012 * raya(U - .5, .05) * esc(.1, .3, V) * esc(.85, .55, V)
    pliegues(fa, np.random.default_rng(3), [(10, .5, .3, .3, .2, 0, 35, .2, .03, .006), (6, .5, .4, .06, .05, 10, 30, .2, .02, .006)]); fa.pinta = pinta; fa.lados = lados; fa.filas = list(filas); fa.tapa = [None, .03]; fa.lej = (5, [0, .6, 1]); fa.nombre = 'falda'; return fa
def sienta(c, y): c.mueve(y=y - c.j('upperleg01.L')[1], z=-.10 - c.j('upperleg01.L')[2]); return c

def banista_sentada():
    c = Cuerpo('m', 38, .56, .40, 1.61, cara(head__head_oval=.3, nose__nose_volume_incr=.15)).palmas(pose(spine05=(0, 1, -.16), upperleg01_L=(-.03, .40, 1), upperleg01_R=(.07, .36, 1), lowerleg01_L=(.05, -.62, 1), lowerleg01_R=(.09, -.56, 1), foot_L=(.16, .75, .55), foot_R=(-.18, .75, .55), upperarm01_L=(.26, -1, -.42), lowerarm01_L=(.10, -1, -.34), wrist_L=(.25, -.30, -1), upperarm01_R=(-.26, -1, -.42), lowerarm01_R=(-.10, -1, -.34), wrist_R=(-.25, -.30, -1)), {'L': (0, -1, 0), 'R': (0, -1, 0)}, giro={'neck01': ((0, 1, 0), 12)})
    b = c.v[np.unique(c.caras['body'])]; pz = c.j('upperleg01.L')[2]; b = b[abs(b[:, 2] - pz) < .12]; c.mueve(y=.018 - b[:, 1].min(), z=-.42 - pz); s = c.alto / 1.72; pie_ = PIEL * [.96, .92, .89]
    k = Cabeza(c, '#33211a', pelo_corto_m, labios=(.72, .30, .27), ceja=.8, rubor=1.2, arrugas=.2, piel=pie_); ab = lambda y: lerp(y, (-.3, 84), (.1, 84), (.45, 80), (.66, 62), (.78, 44), (.84, 24), (.88, 0)); me = peinado(k, .04, .28, .014, 1.07, ab, -.05, .005, 3.6, 7, .004, semilla=8); so = sombrero(k, '#e3cf9c', '#b8433a', ala=.095, alto=.095, y=.80, inclina=-9, chafado=False, dens=.7, lados=14)
    hy = c.j('upperleg01.L')[1]; y0 = c.j('upperarm01.L')[1] - .062 * s; t = torso(c, y0, hy + .02, 70, hueco=.011); i_ = int(np.argmin(abs(t.y - hy - .235))); t.C[i_:, 2] = t.C[i_, 2] + np.linspace(0, .02, t.m - i_); t.R[i_:] = np.minimum(t.R[i_:], t.R[i_] * np.linspace(1, 1.22, t.m - i_)[:, None]); escota(t, .018, .07, .4); ycin = c.j('spine05')[1] + .13 * s; yy = lambda Y: Y
    def dib(P, a, sem=1): q = tela(P, CLARO, .035, 90, sem); r_ = abs((a / .034) % 1 - .5) < .17; return np.where(r_[..., None], tela(P, '#f7f4ea', .02), q), np.where(r_, 0, TELA)
    def pinta(U, V, P): q, co = dib(P, U * .82); b = V < .05; q = np.where(b[..., None], tela(P, '#f6f3ea', .02), q) * (1 - .3 * raya(V - .05, .006))[..., None]; ci = abs(P[..., 1] - ycin) < .014; q = np.where(ci[..., None], tela(P, '#f6f3ea', .02) * (1 - .25 * raya(abs(P[..., 1] - ycin) - .013, .003))[..., None], q); return q, np.where(b | ci, 0, co)
    pliegues(t, np.random.default_rng(6), [(14, .5, .5, .55, .10, 85, 25, .08, .014, .005), (8, .5, .4, .8, .1, 10, 25, .14, .016, .005)]); t.pinta = pinta; t.lados = 16; t.filas = [0, .08, .2, .34, .48, .62, .8, 1]; t.tapa = [.03, None]; t.lej = (5, [0, .5, 1]); t.nombre = 'cuerpo'
    fa = falda_sentada(c, c.j('lowerleg01.L')[1] - .10, [(0, .200), (.3, .198), (.6, .165), (.8, .140), (1, .135)], [(0, .100), (.4, .102), (.75, .088), (1, .080)], lambda U, V, P: (lambda q, co: (q * (1 - .3 * raya(V - .95, .008) - .55 * esc(.990, .996, V))[..., None], co))(*dib(P, U * .95, 3)), zf=.17, alza=.012, atras=-.07, z_=.0, filas=(0, .2, .42, .60, .72, .84, 1), lados=16, amp=.008, n_=11, redondeo=.05); fa.tapa = [None, .04]; tb = lambda U, V, P: (tela(P, '#f6f3ea', .02), 0 * U); zk = c.j('lowerleg01.L')[2]
    br = lambda P: (P[:, 1] < y0 - .06) & (P[:, 2] < zk - .06)
    pi = piel_entera(c, k, 740, (0, .62, .78), quita=br, bronce=.2, lejos=34); dn = lambda P: (P[:, 1] > so_y) | ((P[:, 2] < k.z0 - .03) & (P[:, 1] > k.barbilla + .3 * k.h)); so_y = k.barbilla + .84 * k.h
    monta('banista_sentada', [me, so, k.pieza(420, 26, dentro=dn), pi, t, fa, toalla(-.42, .42, -.86, .82, CLARO, [(.10, .14, '#f4efe2'), (.18, .26, '#f4efe2'), (.32, .35, '#f4efe2'), (.43, .47, '#f4efe2')], .012, .42)] + [tirante(t, l, c, tb, ancho=.018) for l in 'LR'] + [mano(c, l, 90, piel=pie_ * [.97, .95, .93]) for l in 'LR'])

def claro(p, col):  # el hueco del bajo, sin negro
    q = p.pinta; p.pinta = lambda U, V, P: (np.where((V > .985)[..., None], tela(P, col, .05) * .6, q(U, V, P)[0]), q(U, V, P)[1]); p.lados = 9; p.tapa = [None, .03]; return p
def nino_pescando():
    c = Cuerpo('h', 10.5, .42, .5, 1.38, cara(.6, nose__nose_point_up=.2)).palmas(pose(upperarm01_R=(-.18, -1, .12), lowerarm01_R=(.16, -.16, 1), wrist_R=(.20, .02, 1), upperarm01_L=(.14, -1, .42), lowerarm01_L=(-.42, .02, 1), wrist_L=(-.40, .10, 1), upperleg01_L=(.07, -1, .06), upperleg01_R=(-.07, -1, -.03)), {'L': (-.5, .8, 0), 'R': (.8, .5, 0)}, PUNO, giro={'neck01': ((1, 0, 0), 8)}); c.mueve(y=-c.v[np.unique(c.caras['body'])][:, 1].min()); pie_ = PIEL * [.86, .78, .72]
    k = Cabeza(c, '#1d130d', lambda t: lerp(t, (0, .78), (30, .76), (52, .74), (70, .56), (82, .44), (94, .46), (106, .30), (124, .14), (180, .08)), vol=lambda t, y: .010 + .010 * esc(.7, .95, y), ceja=.8, rubor=1.2, labios=(.64, .38, .33), piel=pie_, hebras=(260, 120, 120)); so = sombrero(k, '#d9c08a', '#8c7446', ala=.070, alto=.085, y=.80, inclina=-10, chafado=False, dens=.7); ycin = c.j('spine05')[1] + .045; hy = c.j('upperleg01.L')[1]; kn = c.j('lowerleg01.L')[1]; t = busto(c, hy - .085, .013, .3, .034, .062, 9); y = t.y[:, None]; y0 = t.y0; W = t.W; t.R += .009 * np.exp(-((y - ycin - .035) / .025) ** 2); pliegues(t, np.random.default_rng(3), [(12, .5, .5, W(ycin + .035), .03, 88, 22, .07, .013, .006)]); cp = '#6b5d49'
    def pinta(U, V, P):
        x, Y = P[..., 0], P[..., 1]; de = abs(U - .5) < .25; q = tela(P, CLARO, .05, 90, 2); q = q * (1 - .22 * (raya(abs(x) - .015, .0014) * de))[..., None]; cod = np.full(U.shape, TELA)
        for yb in np.arange(ycin + .05, y0 - .06, .07): q = np.where(((np.hypot(x, Y - yb) < .005) & de)[..., None], .6, q)
        pan = Y < ycin; pq = tela(P, cp, .08, 90, 1); pq = pq * (1 - .35 * raya(x, .003) * de - .3 * raya(Y - ycin + .022, .002))[..., None]; return np.where(pan[..., None], pq, q), np.where(pan, 0, cod)
    t.pinta = pinta; t.lados = 16; t.filas = [0, .06, .14, .26, .42, .56, W(ycin + .035), W(ycin), .88, 1]; t.lej = (5, [0, W(ycin), 1]); t.nombre = 'tronco'; t.dens = 1.0; funde(t, 0, 0, .09, .74)
    pm = lambda U, V, P: (tela(P, CLARO, .05, 80, 2) * (1 - .22 * raya(V - .88, .02))[..., None], np.full(U.shape, TELA)); cc = solapa(t, lambda U, V, P: (tela(P, CLARO, .03) * (1 - .22 * raya(V - .88, .03))[..., None], np.full(U.shape, TELA)), .062, .004, .06, .045)
    a, b = agarre(c, 'R', .016), agarre(c, 'L', .016); d = b - a; d[1] = 0; d[0] *= .5; d = d / np.linalg.norm(d) + [0, .46, 0]; d /= np.linalg.norm(d); p0 = a - d * .30; p1 = p0 + d * 2.9; cue = lambda U, V, P: (hexa('#a98a4e') * (1 - .35 * (np.sin(V * 90) > .93) + .15 * (ruido(P, 40, 2) - .5))[..., None], 0 * U); cana = barra([p0, (p0 + p1) / 2 + [0, .02, 0], p1 - [0, .05, 0]], .011, cue, 5, 5, 'cana', .45, lej=(3, [0, 1]), redondeo=.3); cana.R *= np.linspace(1.15, .35, cana.m)[:, None]; pt = cana.C[-1]; hilo = barra([pt, pt + [0, -.7, .10], pt + [0, -1.75, .16]], .0022, lambda U, V, P: (np.where((V > .93)[..., None], hexa('#b8332a'), np.array([.80, .80, .76])), 0 * U), 3, [0, .5, .93, .95, .985, 1], 'hilo', .3, redondeo=.2); hilo.R *= lerp(np.linspace(0, 1, 24)[:, None], (0, 1), (.92, 1), (.955, 7), (.985, 6), (1, 1)); hilo.dens = (2.0, .12); cana.dens = (1.0, .30)
    dn = lambda P: P[:, 1] > k.barbilla + .88 * k.h
    pi = piel_entera(c, k, 420, quita=lambda P: P[:, 1] > kn + .07, lejos=14, brazos=False, mete=lambda P: .010 * esc(kn + .03, kn + .06, P[:, 1])); br = [brazo_aire(c, l, .26, k) for l in 'LR']; monta('nino_pescando', [borde(t, k), cc, so, k.pieza(420, 28, dentro=dn), cuello(c, k, .06, dens=.8), pi, cana, hilo] + [manga(c, l, .44, pm, .013, .010, lados=8, k_=1) for l in 'LR'] + br + [mano(c, l, 104, piel=pie_) for l in 'LR'] + [claro(pantalon(c, l, cp, .012, corto=kn + .045, muslo=.098, rodilla=.096, bajo=.092, raya_=False), cp) for l in 'LR'])

def boina(k, color='#1c1b1f', y=.86, r=.128, ladea=.10):
    c = k.o + [0, 0, 0]; c = np.array([.006, k.barbilla + y * k.h + .028, k.z0 - .006]); up = np.array([ladea, 1, .16]); b = bola(c, (r, .045, r * 1.06), lambda U, V, P: (tela(P, color, .10, 130, 3) * (1 + .35 * raya(V - .12, .05) - .3 * esc(.6, .8, V))[..., None], 0 * U), 14, [0, .10, .22, .36, .5, .66, .82], (5, [0, .36, .82]), None, 'boina', .9, arriba=up); q = np.linspace(0, 1, b.m)[:, None]; b.R = b.R * lerp(q, (0, 1), (.5, 1), (.75, .98), (1, 3.2)); b.R = np.minimum(b.R, r * 1.06); rab = barra([c + up * .040, c + up * .058], .004, lambda U, V, P: (tela(P, color), 0 * U), 3, 2, 'boina', .6, frente=(1, 0, 0)); return [k.mundo(b), k.mundo(rab)]

def hombre_mayor_sentado():
    c = Cuerpo('h', 74, .50, .36, 1.66, cara(nose__nose_hump_incr=.6, nose__nose_scale_vert_incr=.3, head__head_rectangular=.3)).palmas(pose(**{**QUIETO_P, 'spine03': (0, 1, .10), 'neck01': (0, 1, .32), 'lowerleg01_L': (.03, -1, .06), 'lowerleg01_R': (-.03, -1, .06)}, upperarm01_L=(.16, -1, .30), lowerarm01_L=(-.40, .02, 1), wrist_L=(-.62, -.24, 1), upperarm01_R=(-.16, -1, .30), lowerarm01_R=(.40, .06, 1), wrist_R=(.60, -.20, 1)), {'L': (0, -1, 0), 'R': (0, -1, 0)}, giro={'neck01': ((0, 1, 0), -8)}); sienta(c, .455 + .090)
    k = Cabeza(c, '#b9b4ab', barba=.5, ceja=1.4, arrugas=1.2, corte=pelo_h, piel=PIEL * [.94, .88, .85], hebras=(300, 200, 30)); hy = c.j('upperleg01.L')[1]; t = busto(c, hy - .085, .017, .35, .034, .062, 6, 1.2); y0 = t.y0; W = t.W; y = t.y[:, None]; ycin = hy + .085; ym = hy + .045; yb = ycin + .24; ga = '#5b5753'; pa = '#5a5450'
    pliegues(t, np.random.default_rng(8), [(6, .5, .2, W(ycin + .10), .05, 0, 15, .16, .014, .006), (5, .5, .5, W(ycin + .25), .08, 20, 30, .16, .016, .005)])
    def pinta(U, V, P):
        x, Y = P[..., 0], P[..., 1]; de = abs(U - .5) < .25; ab = (Y - yb) * .36; cam = tela(P, CLARO, .03, 80, 2) * (1 - .22 * raya(abs(x - .004) - .017, .0016) * de)[..., None]
        for b in np.arange(yb, y0, .075): cam = np.where(((np.hypot(x - .002, Y - b) < .0055) & de)[..., None], .7, cam)
        q = tela(P, ga, .09, 120, 4) * (1 - .10 * (np.sin(np.arctan2(x, P[..., 2]) * 130) > .6))[..., None]; q = np.where((~de)[..., None], tela(P, '#67605a', .05, 60, 3), q); so = de & (abs(x) < ab) & (Y > yb); q = np.where(so[..., None], cam, q); q = q * (1 - .5 * raya(abs(x) - ab, .004) * de * (Y > yb) - .45 * raya(x + .010, .0025) * de * (Y < yb))[..., None]
        for b in np.arange(ym + .03, yb, .058): q = np.where(((np.hypot(x - .002, Y - b) < .0065) & de)[..., None], .10, q)
        for sx in (-1, 1): q = q * (1 - .45 * raya(Y - ycin - .055 - .1 * (sx * x - .1), .003) * (abs(sx * x - .10) < .035) * de)[..., None]
        ca = de & (Y > ycin + .052) & (Y < ycin + .11) & (raya((x - .06) * 1.0 , .034) > .4) & (abs(Y - ycin - .088 + .030 * np.sqrt(np.clip(1 - ((x - .06) / .04) ** 2, 0, 1))) < .0022); q = np.where(ca[..., None], np.array([.75, .66, .40]), q); pan = Y < ym; q = np.where(pan[..., None], tela(P, pa, .05, 90), q); return q, np.where(so, TELA, 0)
    t.pinta = pinta; t.lados = 18; t.filas = [0, .05, .10, .18, .30, .44, .60, .74, W(ycin), W(ym), 1]; t.tapa = [.018, .0]; t.lej = (5, [0, .5, 1]); t.nombre = 'tronco'; t.dens = 1.05
    pm = lambda U, V, P: (tela(P, CLARO, .04, 80, 2) * (1 - .25 * raya(V - .94, .006) - .3 * raya(V - .985, .01))[..., None], np.full(U.shape, TELA)); cc = solapa(t, lambda U, V, P: (tela(P, CLARO, .03) * (1 - .22 * raya(V - .88, .03))[..., None], np.full(U.shape, TELA)), .060, .004, .060, .035)
    m = (c.j('finger3-1.L') + c.j('finger3-1.R')) / 2 - [0, .035, 0]; ma = lambda U, V, P: (hexa('#6b4527') * (1 + .4 * (ruido(P * [60, 10, 60], 1, 5) - .5))[..., None], 0 * U); g = barra([m + [0, .0, -.075], m + [0, .012, -.02], m + [0, .0, .035], m + [0, -.06, .045], [m[0] * .6, 0, m[2] + .10]], .0125, ma, 6, [0, .05, .10, .15, .22, .6, 1], 'garrota', (1.0, .5), tapas=(.004, .0), lej=(3, [.1, 1]), redondeo=.018)
    monta('hombre_mayor_sentado', [borde(t, k), cc, k.pieza(430, 26, dentro=lambda P: P[:, 1] > k.barbilla + .93 * k.h), cuello(c, k, .12, dens=.8), g] + boina(k) + [puno_(manga(c, l, .97, pm, .014, .008, lados=8, filas=[0, .08, .22, .44, .56, .84, .94, 1])) for l in 'LR'] + [mano(c, l, 96, piel=PIEL * [.94, .88, .85]) for l in 'LR'] + [pernera_sentada(c, l, pa) for l in 'LR'] + [zapato(c, l, '#1d1a19', lados=7, filas=6) for l in 'LR'] + silla_(c, z=-.075, color='#5a3a20'))

def puno_(m, k=.74, v0=.86):
    V = np.linspace(0, 1, m.m)[:, None]; m.R = m.R * (1 - (1 - k) * esc(v0, v0 + .08, V)); m.lej = (3, [.05, 1]); return m
def silla_(c, **o):
    q = silla(c, **o); q[1].lej = q[3].lej = (0, None); return q
def turbante(k, y=.70, col='#efe9dc', inclina=.16):
    fo = np.ptp(k.P[k.scalp > .5][:, 2]) / 2; an = k.ancho; p = [(-.012, .99), (-.004, 1.10), (.012, 1.22), (.032, 1.25), (.052, 1.17), (.070, .98), (.086, .74), (.096, .40), (.100, .04)]; i = np.linspace(0, len(p) - 1, 40); p = np.array(p); h = np.interp(i, np.arange(len(p)), p[:, 0]); r = np.interp(i, np.arange(len(p)), p[:, 1]); r = suave(r, 1.2); n = 48; th = (np.arange(n) / n - .5) * 2 * np.pi; ov = 1 / np.sqrt((np.sin(th) / (an + .008)) ** 2 + (np.cos(th) / (fo + .010)) ** 2); up = np.array([.05, 1, inclina]); up /= np.linalg.norm(up); B = np.array([0, -inclina, 1.]); B /= np.linalg.norm(B); base = np.array([0, k.barbilla + y * k.h, k.z0 - .004]); C = base + up * h[:, None]; t = Tubo(C, np.tile([1., 0, 0], (40, 1)), np.tile(B, (40, 1)), ov[None] * r[:, None]); U, V = t.UV(); on = lambda U, V: np.sin(2 * np.pi * (V * 7 + .9 * np.sin(2 * np.pi * U + .6) + .5 * np.sin(4 * np.pi * U))); t.d = .0045 * on(U, V) * esc(0, .1, V) * esc(1, .85, V)
    t.pinta = lambda U, V, P: (tela(P, col, .05, 110, 6) * (1 - .30 * esc(.2, -1, on(U, V)))[..., None], 0 * U); t.lados = 15; t.filas = [0, .10, .22, .38, .54, .68, .84, 1]; t.lej = (4, [0, .3, .62, 1]); t.nombre = 'turbante'; t.dens = 1.0; return k.mundo(t)

def chilaba_sentado():
    c = Cuerpo('h', 50, .48, .45, 1.70, cara(nose__nose_hump_incr=.5, head__head_oval=.4)).palmas(pose(**{**QUIETO_P, 'spine03': (0, 1, .06), 'lowerleg01_L': (.03, -1, .10), 'lowerleg01_R': (-.03, -1, .02)}, upperarm01_L=(.24, -1, .24), lowerarm01_L=(-.30, -.34, 1), wrist_L=(-.30, -.36, 1), upperarm01_R=(-.24, -1, .30), lowerarm01_R=(.30, .10, 1), wrist_R=(.45, .16, 1)), {'L': (0, -1, 0), 'R': (1, .1, -.2)}, {h: g * (1.7 if h[-1] == 'R' else 1) for h, g in DEDOS.items()}, giro={'neck01': ((0, 1, 0), 10)}); sienta(c, .455 + .090); pie_ = np.array([.70, .50, .37])
    k = Cabeza(c, '#1a120d', barba=.9, ceja=1.4, arrugas=.7, corte=pelo_h, piel=pie_, labios=(.52, .32, .27), hebras=(300, 200, 30), rubor=.6); tu = turbante(k); hy = c.j('upperleg01.L')[1]; t = busto(c, hy - .06, .030, .75, .040, .045, 6, 1.6); y0 = t.y0; W = t.W; per = .068
    def lana(P, a, sem=1): q = tela(P, CLARO, .06, 130, sem); f = (a / per) % 1; b1 = (f < .16); b2 = (f > .30) & (f < .36); q = np.where(b1[..., None], tela(P, '#6b5442', .08, 130, 3), q); q = np.where(b2[..., None], tela(P, '#8f7a63', .08, 130, 4), q); return q, np.where(b1 | b2, 0, TELA)
    def pinta(U, V, P): q, co = lana(P, np.arctan2(P[..., 0], P[..., 2] - c.j('spine03')[2]) * .19 + .5); de = abs(U - .5) < .25; pe = de & (abs(P[..., 0]) < .011) & (P[..., 1] > y0 - .30); q = np.where(pe[..., None], tela(P, '#d9cdb4', .06) * (.72 + .28 * (np.sin(P[..., 1] * 600) > -.3))[..., None], q); return q, np.where(pe, 0, co)
    pliegues(t, np.random.default_rng(8), [(8, .5, .3, .45, .2, 80, 25, .22, .022, .010), (8, .5, .4, .8, .1, 10, 25, .2, .022, .010)]); t.pinta = pinta; t.lados = 16; t.filas = [0, .05, .11, .2, .32, .46, .6, .8, 1]; t.lej = (6, [0, .5, 1]); t.nombre = 'tronco'; t.dens = 1.0
    fa = falda_sentada(c, .115, [(0, .222), (.3, .225), (.5, .225), (.7, .228), (1, .235)], [(0, .118), (.3, .112), (.5, .105), (.7, .125), (1, .155)], lambda U, V, P: (lambda q, co: (tapa_oscura(q, V), co))(*lana(P, (U - .5) * 1.02 + .5 * per * .16, 3)), zf=.02, alza=.004, atras=-.09, filas=(0, .12, .26, .38, .46, .54, .66, .82, 1), lados=18, amp=.016, n_=7, redondeo=.06)
    pm = lambda U, V, P: (lambda q, co: (q * (1 - .3 * raya(V - .96, .01))[..., None], co))(*lana(P, U * .42, 5)); ms = []
    for l in 'LR':
        m = manga(c, l, .93, pm, .020, .030, lados=8, filas=[0, .07, .2, .42, .58, .78, .9, 1], k_=1.8); U, V = m.UV(); m.R = m.R + .022 * esc(.5, 1, V) * (1 + 0 * U); m.baja = .030 * esc(.55, 1, V) * (.5 - .5 * np.cos((U - .5) * 2 * np.pi)) * 1.0; m.tapa[1] = .05; p_ = m.pinta; m.pinta = lambda U, V, P: (pm(U, V, P)[0] * (1 - .55 * esc(.988, .996, V))[..., None], pm(U, V, P)[1]); m.lej = (3, [.05, 1]); ms.append(m)
    j = c.j('neck01'); ga = lambda U, V, P: lana(P, P[..., 0] + .5 * per * .3, 7); cap = bola((0, j[1] - .055, j[2] - .135), (.125, .150, .060), lambda U, V, P: (lambda q, co: (q * (1 - .45 * raya(V - .20, .05))[..., None], co))(*ga(U, V, P)), 10, [0, .10, .24, .42, .62, .84, 1], (4, [0, .4, 1]), None, 'capucha', .9, arriba=(0, 1, -.28)); q = np.linspace(0, 1, cap.m)[:, None]; cap.R *= lerp(q, (0, 2.0), (.15, 1.15), (.5, .92), (.8, .75), (1, .4)); cap.R = np.maximum(cap.R, .006)
    cu = solapa(t, lambda U, V, P: (lambda q, co: (q * (1 - .3 * raya(V - .9, .05))[..., None], co))(*lana(P, U * .5, 9)), .050, .020, .035, .0, .020, nombre='cuello_camisa', detras=2.2)
    va = agarre(c, 'R', .036); vaso = barra([va + [0, .048, 0], va - [0, .045, 0]], .029, lambda U, V, P: (np.where((V < .28)[..., None], np.array([.82, .86, .84]), hexa('#8a5a20') * (1 + .5 * raya(U - .4, .05))[..., None]), np.full(U.shape, .85)), 7, 2, 'vaso', .8, tapas=(-.0, .0)); vaso.R *= np.linspace(1, .78, vaso.m)[:, None]
    t.tapa = [.03, None]; p1_ = t.pinta; t.pinta = lambda U, V, P: (p1_(U, V, P)[0] * (1 - .55 * esc(.010, .006, V))[..., None], p1_(U, V, P)[1])
    monta('chilaba_sentado', [t, fa, cap, cu, tu, k.pieza(390, 26, dentro=lambda P: P[:, 1] > k.barbilla + .84 * k.h), cuello(c, k, .08, piel=pie_, dens=.8), vaso] + ms + [mano(c, l, 96, piel=pie_) for l in 'LR'] + [zapato(c, l, '#c79a3a', suela='#6b4a2c', cana=.050, lados=7, filas=6, escote=(.16, .40), piel=pie_) for l in 'LR'] + silla_(c, z=-.075))

def mujer_puerta():
    c = Cuerpo('m', 48, .66, .42, 1.58, cara(head__head_round=.4, nose__nose_volume_incr=.25)).palmas(pose(upperarm01_R=(-.22, -1, .24), lowerarm01_R=(.34, .42, 1), wrist_R=(.40, .40, 1), upperarm01_L=(.14, -1, .34), lowerarm01_L=(-.72, -.04, .80), wrist_L=(-.70, .02, .80), upperleg01_L=(.04, -1, .02), upperleg01_R=(-.03, -1, -.01)), {'L': (-.4, .1, -1), 'R': (.9, 0, -.2)}, PUNO, giro={'neck01': ((0, 1, 0), 9)}); s = c.alto / 1.72
    k = Cabeza(c, '#2c1e16', pelo_corto_m, vol=lambda t, y: .012 + .006 * esc(.7, .95, y), labios=(.68, .40, .35), ceja=.9, arrugas=.6, rubor=1.4, hebras=(330, 60, 60)); mo = bola(k.o + [0, -.022, -np.ptp(k.P[k.scalp > .5][:, 2]) / 2 - .020], (.050, .044, .036), lambda U, V, P: (hebra(np.stack([P[..., 0] * .3, P[..., 1], P[..., 2] * .3], -1), k.op['pelo'], 3, (300, 420, 300), .8), 0 * U), 8, 5, (3, [0, .5, 1]), None, 'mono', .9); k.mundo(mo)
    ycin = c.j('spine05')[1] + .10 * s; t = busto(c, ycin - .012, .013, .25, .034, .080, 3); y0 = t.y0; W = t.W; pliegues(t, np.random.default_rng(6), [(12, .5, .5, W(ycin + .03), .03, 88, 22, .07, .014, .006)])
    def dib(P, sem): q = tela(P, CLARO, .05, 80, sem); a = np.arctan2(P[..., 0], P[..., 2]) * .17; p = .030; i = np.floor(P[..., 1] / p); x = (a / p + .5 * (i % 2)) % 1 - .5; y = (P[..., 1] / p) % 1 - .5; d = np.hypot(x, y); m = d < .20; return np.where(m[..., None], tela(P, '#f7f3e8', .02), q), np.where(m, 0, TELA)
    def pinta(U, V, P):
        x, Y = P[..., 0], P[..., 1]; q, co = dib(P, 2); ti = ((abs(abs(x) - .070 - (Y - ycin) * .06) < .017) & (Y < y0 - .01)); pe = (abs(U - .5) < .25) & (abs(x) < .085) & (Y < ycin + .155); ap = ti | pe | (Y < ycin + .012); w = tela(P, '#efece2', .04, 100, 7); q = q * (1 - .25 * raya(abs(x) - .085, .006) * (abs(U - .5) < .25) * (Y < ycin + .155))[..., None]; w = w * (1 - .2 * raya(Y - ycin - .010, .003) - .15 * raya(Y - ycin - .145, .002))[..., None]; return np.where(ap[..., None], w, q), np.where(ap, 0, co)
    t.pinta = pinta; t.lados = 16; t.filas = [0, .06, .14, .26, .40, .55, .70, .86, 1]; t.lej = (5, [0, .3, 1]); t.nombre = 'cuerpo'; t.dens = 1.05; funde(t, 0, 0, .05, .90)
    def pf(U, V, P):
        q, co = dib(P, 4); d = abs(U - .5); ap = (d < .235) & (V < .83); w = tela(P, '#efece2', .04, 100, 7); bo = raya(d - .228, .004) + raya(V - .815, .006) + raya(V - .035, .006); w = w * (1 - .22 * bo.clip(0, 1))[..., None]; pk = (abs(P[..., 0] + .075) < .06) & (V > .22) & (V < .42) & (d < .2); pb = pk & ((abs(abs(P[..., 0] + .075) - .057) < .003) | (V < .235) | (V > .408)); w = np.where(pb[..., None], w * .74, w); q = q * (1 - .35 * raya(d - .243, .007) * (V < .85) - .3 * raya(V - .84, .008) * (d < .24))[..., None]; la = (d > .42) & (V < .035); q = np.where((ap | la)[..., None], w, q); return tapa_oscura(q, V, .99), np.where(ap | la, 0, co)
    fa = falda(c, ycin + .014, c.j('lowerleg01.L')[1] - .09, .215, 9, .013, .012, 7, pf, lados=22, filas=(0, .1, .3, .65, 1), dens=(.8, .8)); fa.peso = None; pm = lambda U, V, P: (lambda q, co: (q * (1 - .3 * raya(V - .92, .012))[..., None], co))(*dib(P, 5)); cc = solapa(t, lambda U, V, P: (tela(P, '#f2f0ea', .03) * (1 - .22 * raya(V - .88, .03))[..., None], 0 * U), .070, .004, .06, .03)
    a, b = agarre(c, 'R', .020), agarre(c, 'L', .020); m = (a + b) / 2; d = np.array([-.05, -1, .10]); d /= np.linalg.norm(d); a = m; p0 = m - d * .42; k0 = (m[1] - .30) / -d[1]; p1 = m + d * k0; p2 = m + d * (m[1] - .012) / -d[1]; pal = barra([p0, p1], .0125, lambda U, V, P: (hexa('#a3814f') * (1 + .35 * (ruido(P * [60, 8, 60], 1, 5) - .5))[..., None], 0 * U), 5, 2, 'escoba', (1.0, .4), tapas=(.004, None), lej=(3, [0, 1]))
    pj = barra([p1 - d * .03, p1 + d * .05, p2], .10, lambda U, V, P: (hexa('#c2a468') * (.72 + .5 * ruido(np.stack([U * 60, V * 2, 0 * U], -1), 1, 5, 2) - .35 * raya(V - .16, .02) - .35 * raya(V - .24, .02) - .3 * esc(.85, 1, V))[..., None], 0 * U), 8, [0, .14, .30, .6, 1], 'escoba', .8, tapas=(None, .005), lej=(4, [0, .3, 1]), ry=.045); vq = np.linspace(0, 1, pj.m)[:, None]; pj.R *= lerp(vq, (0, .18), (.14, .30), (.30, .52), (.6, .85), (1, 1.15))
    md = np.array([.64, .49, .40]); monta('mujer_puerta', [borde(t, k), fa, cc, mo, k.pieza(500, 30), cuello(c, k, .12, dens=.9), pal, pj] + [manga(c, l, .40, pm, .013, .006, lados=8, k_=.8) for l in 'LR'] + [brazo_aire(c, l, .24, k) for l in 'LR'] + [mano(c, l, 104) for l in 'LR'] + [pierna_aire(c, l, c.j('lowerleg01.L')[1] - .02, k, media=md, filas=(0, .4, .8, 1)) for l in 'LR'] + [zapato(c, l, color='#22262f', cana=.050, escote=(.30, .46), piel=md, suela='#b49a63', lados=8, filas=8) for l in 'LR'])
if __name__ == '__main__':
    for i in sys.argv[1:]: globals()[i]()
