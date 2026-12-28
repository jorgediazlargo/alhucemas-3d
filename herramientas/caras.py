# Las caras de la gente: 16 cabezas inventadas (cuerpo MakeHuman, CC0) con pelo, cejas y barba hechos hebra a hebra, horneadas en UNA lámina común de 4x4 casillas.
#   ~/alh/venv-b/bin/python -I herramientas/caras.py [casilla ...]  (o «lamina»: sólo la monta con lo ya cocido)     deja gen/modelos/caras/{foto,codigo}.webp, malla.json y web/src/caras.json (tono de piel y de pelo)
# Todas las cabezas comparten la misma piel desplegada (rejilla sobre los vértices de MakeHuman), así que cualquier persona puede llevar cualquier cara y el visor elige una por copia.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rifenos import *
from horno import _emite, _deshace
import persona
from scipy.ndimage import map_coordinates, gaussian_filter as gf
NU, NV = 128, 84; INC = math.radians(14); CASILLA = 256
TMP = os.path.expanduser('~/alh/tmp/'); os.makedirs(TMP, exist_ok=True)

# ---------------------------------------------------------------- la rejilla común
def _u2t(u): x = np.linspace(-1, 1, 2001); return np.interp(u, .5 + .5 * np.sign(x) * abs(x) * (1 + .92 * (1 - abs(x))), x) * np.pi
ELEV = np.interp(np.linspace(0, 1, NV), [0, .20, .30, 1], [89, 44, 31, -80])  # la cara se lleva casi toda la casilla; el casco de pelo, poco
def rejilla():
    """para cada punto (v,u) de la lámina: qué cara de MakeHuman hay y sus coordenadas dentro de ella. Se calcula una vez con un hombre medio"""
    f = TMP + 'rejilla_cara.npz'
    if os.path.exists(f): d = np.load(f); return d['i'], d['w'], d['ojo']
    from mathutils.bvhtree import BVHTree
    c = Cuerpo('h', 32, .5, .5, 1.72); q = [c.caras['body']]; z = c.zona('head', 'neck', 'jaw', 'special', 'eye', 'oris', 'levator', 'temporalis', 'orbicularis', 'risorius', 'oculi', 'tongue', 'spine01', 'clavicle'); b = c.caras['body']; b = b[z[b].mean(1) > .5]; o = np.vstack([c.caras['helper-l-eye'], c.caras['helper-r-eye']]); T = np.vstack([persona.tris(b), persona.tris(o)]); es = np.r_[np.zeros(len(persona.tris(b))), np.ones(len(persona.tris(o)))]
    v = c.v0; ar = BVHTree.FromPolygons(v.tolist(), T.tolist()); cen = centro(v, c); I = np.zeros((NV, NU, 3), int); W = np.zeros((NV, NU, 3)); O = np.zeros((NV, NU)); last = None
    for i, g in enumerate(np.radians(ELEV)):
        for j in range(NU):
            t = _u2t(j / NU); r = math.cos(g); x, y, zz = math.sin(t) * r, math.sin(g), math.cos(t) * r; d = np.array([x, y * math.cos(INC) + zz * math.sin(INC), -y * math.sin(INC) + zz * math.cos(INC)])
            h = ar.ray_cast(Vector(cen + d * .45), Vector(-d), .45)
            if h[0] is None: I[i, j], W[i, j], O[i, j] = I[i - 1, j], W[i - 1, j], O[i - 1, j]; continue
            k = T[h[2]]; A, B, C = v[k]; e0, e1, e2 = B - A, C - A, np.array(h[0]) - A; d00, d01, d11, d20, d21 = e0 @ e0, e0 @ e1, e1 @ e1, e2 @ e0, e2 @ e1; de = d00 * d11 - d01 * d01 or 1e-12; b1 = (d11 * d20 - d01 * d21) / de; b2 = (d00 * d21 - d01 * d20) / de; I[i, j] = k; W[i, j] = [1 - b1 - b2, b1, b2]; O[i, j] = es[h[2]]
    np.savez(f, i=I, w=W, ojo=O); return I, W, O
def centro(v, c):
    e = v[np.unique(np.vstack([c.caras['helper-l-eye'], c.caras['helper-r-eye']]))].mean(0); return np.array([0, e[1] + .012, e[2] - .085])
def malla_cara(v, suaviza=0):
    """puntos (NV, NU, 3) de la rejilla sobre unos vértices de MakeHuman"""
    I, W, _ = rejilla(); G = (v[I] * W[..., None]).sum(2)
    for _ in range(suaviza): G = (G * 2 + np.roll(G, 1, 1) + np.roll(G, -1, 1)) / 4
    return G
def con_cuello(G, c, M, tubo=None, corte=.010, grueso=1.0):
    """la rejilla sigue por debajo de la mandíbula y baja por el cuello, para que cara y cuello sean una sola superficie. Devuelve (rejilla, primera fila de cuello en cada columna)
    tubo(altura sobre neck01, ángulo) -> radio del cuello que asoma por la ropa"""
    nk, hd = c.j('neck01'), c.j('head'); k = c.alto / 1.72 * (1 if c.alto > 1.45 else 1.1); g0 = malla_cara(c.v0, 1)[..., 1]; jj = np.arange(NU); ba = g0 < M['barbilla'] - .001 * M['k']; ic = np.where(ba.any(0), ba.argmax(0), NV - 1); ic = np.minimum(gf(ic.astype(float), 1.5, mode='wrap').round().astype(int), NV - 9); H = G.copy()
    P0 = G[ic - 1, jj]; P0 = np.stack([gf(P0[:, e], .8, mode='wrap') for e in range(3)], 1); y1 = nk[1] + corte * k; eje = lambda y: nk + (hd - nk) * np.clip((y - nk[1]) / max(hd[1] - nk[1], .02), -.1, 1.3)[..., None] * [1, 0, 1]
    d = P0 - eje(P0[:, 1]); an = np.arctan2(d[:, 0], d[:, 2]); rt = (tubo(np.full(NU, corte * k), an) + .0010) if tubo is not None else np.full(NU, .0605 * k * grueso); Q = eje(np.full(NU, y1)) * [1, 0, 1] + np.stack([np.sin(an) * rt, np.full(NU, y1), np.cos(an) * rt], 1); y0 = np.maximum(P0[:, 1], y1 + .004); de = suave(.0, .045, np.linalg.norm((P0 - Q)[:, [0, 2]], axis=1))[:, None]
    K = Q + (P0 - Q) * [.16, 0, .16] * de + (P0 - Q) * .5 * [1, 0, 1] * (1 - de); K[:, 1] = Q[:, 1] + (y0 - Q[:, 1]) * (.5 + .32 * de[:, 0])
    for j in jj: t = (np.arange(ic[j] - 1, NV) - (ic[j] - 1))[:, None] / (NV - ic[j]); t = t ** .9; H[ic[j] - 1:, j] = P0[j] * (1 - t) ** 2 + K[j] * 2 * t * (1 - t) + Q[j] * t ** 2
    q = np.arange(NV); S = H.copy()
    for _ in range(3): S = (S * 2 + np.roll(S, 1, 1) + np.roll(S, -1, 1)) / 4; S[1:-1] = (S[1:-1] * 2 + S[2:] + S[:-2]) / 4
    w = np.clip((q[:, None] - ic[None] + 3) / 4, 0, 1)[..., None]; w[-1] = 0; return H * (1 - w) + S * w, ic
def medidas(c):
    """de una cabeza en reposo: ojos, cráneo, barbilla y boca (ejes web, metros)"""
    v = c.v0; oL = v[np.unique(c.caras['helper-l-eye'])]; e = oL.mean(0); b = np.unique(c.caras['body']); z = c.zona('head', 'jaw', 'special', 'eye', 'oris', 'levator', 'temporalis', 'orbicularis', 'oculi'); h = v[b][z[b] > .8]; top = h[:, 1].max(); m = h[abs(h[:, 0]) < .01]; fr = m[m[:, 2] > e[2] - .02]; ch = fr[:, 1].min(); bo = (v[c.jo[c.hu['oris01']['head']]].mean(0)[1] + v[c.jo[c.hu['oris05']['head']]].mean(0)[1]) / 2; nz = v[c.jo[c.hu['levator06.L']['head']]].mean(0)[1]
    return dict(ojo=e, ro=np.ptp(oL[:, 1]) / 2, alto=top, barbilla=ch, boca=bo - .001, nariz=nz, k=(top - e[1]) / .108, oreja=e[2] - .105 * (top - e[1]) / .108)
# ---------------------------------------------------------------- dónde crece el pelo: ángulo desde el frente y altura sobre los ojos
def fi_z(p, M): return np.degrees(np.arctan2(abs(p[..., 0]), p[..., 2] - M['ojo'][2] + .075 * M['k'])), (p[..., 1] - M['ojo'][1]) / M['k']
LINEA = {'hombre': ([0, 22, 40, 52, 62, 74, 84, 97, 112, 128, 180], [.066, .067, .062, .046, .036, .004, -.012, .012, -.018, -.045, -.056]), 'entradas': ([0, 14, 28, 44, 58, 70, 82, 97, 112, 128, 180], [.072, .076, .086, .082, .048, .012, -.010, .012, -.018, -.045, -.056]), 'calvo': ([0, 40, 66, 80, 97, 112, 128, 180], [.150, .140, .060, .020, .022, .014, -.030, -.050]), 'mujer': ([0, 22, 40, 55, 66, 78, 90, 100, 115, 130, 180], [.064, .065, .058, .038, .018, .000, -.008, .010, -.020, -.040, -.050]), 'nino': ([0, 22, 40, 54, 66, 78, 88, 98, 114, 130, 180], [.056, .056, .054, .044, .030, .006, .000, .014, -.014, -.036, -.046])}
def cuero(p, M, tipo, ancho=.006):
    f, z = fi_z(p, M); x, y = LINEA[tipo]; return suave(-ancho, ancho, z - np.interp(f, x, y))
def grosor_pelo(p, M, tipo='hombre', g=.012):
    f, z = fi_z(p, M); return g * M['k'] * cuero(p, M, tipo, .010) * (.62 + .38 * suave(-.02, .07, z)) * (1 + .25 * suave(.06, .10, z) * suave(80, 20, f))
def orejas(c): 
    v = c.v0; d = np.zeros((19158, 3)); [persona._blanco(f'ears/{l}-ear-trans-up', d, 1) for l in 'lr']; m = np.linalg.norm(d, axis=1); return np.clip((m / m.max() - .4) * 3, 0, 1)

def hebras(P0, D, N, largo, n=6, r=.0004, cae=0., pega=None, rizo=0., sem=1, col=None, var=.25):
    """mechones finos: raíz P0, dirección D, normal N. pega: función(punto)->(punto de superficie, normal) para que corran pegados al cráneo"""
    g = np.random.default_rng(sem); m = len(P0); largo = np.broadcast_to(largo, (m,)); P = [P0]; q = P0.copy(); d = D / np.linalg.norm(D, axis=1)[:, None]; fase = g.random(m) * 6.28; lado = np.cross(d, N)
    for i in range(1, n):
        q = q + d * (largo / (n - 1))[:, None]
        if pega is not None: s, nn = pega(q); al = (.0015 + .010 * (i / (n - 1)) * g.random(m) ** 2)[:, None] * 1.0; q = s + nn * np.maximum(((q - s) * nn).sum(1)[:, None] * .4 + al * .6, .0012); d = d - nn * (d * nn).sum(1)[:, None] * .8; d /= np.linalg.norm(d, axis=1)[:, None] + 1e-9
        d = d + np.array([0, 0, -cae]) * .3; d /= np.linalg.norm(d, axis=1)[:, None]; P.append(q + lado * (rizo * np.sin(fase + i * 1.9))[:, None] + N * (rizo * np.cos(fase + i * 1.9))[:, None])
    P = np.stack(P, 1); T = np.gradient(P, axis=1); T /= np.linalg.norm(T, axis=2)[..., None] + 1e-9; A = np.cross(T, N[:, None]); A /= np.linalg.norm(A, axis=2)[..., None] + 1e-9; B = np.cross(T, A); rr = r * np.r_[np.ones(n - 1), .25][None, :, None] * (.7 + .6 * g.random((m, 1, 1)))
    V = np.stack([P + A * rr, P - A * .5 * rr + B * .87 * rr, P - A * .5 * rr - B * .87 * rr], 2).reshape(-1, 3); base = (np.arange(m)[:, None] * n * 3 + np.arange(n - 1)[None] * 3).reshape(-1, 1); F = np.concatenate([np.stack([base[:, 0] + a, base[:, 0] + (a + 1) % 3, base[:, 0] + 3 + (a + 1) % 3, base[:, 0] + 3 + a], 1) for a in range(3)])
    me = bpy.data.meshes.new('hebras'); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.astype(np.float32).ravel()); me.loops.add(len(F) * 4); me.loops.foreach_set('vertex_index', F.astype(np.int32).ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(len(F), dtype=np.int32) * 4); me.update(calc_edges=True); o = bpy.data.objects.new('hebras', me); bpy.context.collection.objects.link(o)
    c = np.asarray(col, float); c = np.broadcast_to(c, (m, 3)) * np.exp(var * g.normal(size=(m, 1))); c = np.repeat(c[:, None], n * 3, 1); punta = np.repeat(np.linspace(.72, 1.18, n), 3)[None, :, None]; color(o, (c * punta).reshape(-1, 3)); return o

def cab(sexo, edad, piel, pelo, linea, canas=0, barba=0, bigote=0, sombra=0, cejas=1, labios=None, rubor=1, sol=0, peina='atras', largo=.030, rizo=0., extra={}, ojos='#3a2415', arruga=0, n_pelo=9000, sem=1, alto=None, **k): return dict(sexo=sexo, edad=edad, piel=piel, pelo=pelo, linea=linea, canas=canas, barba=barba, bigote=bigote, sombra=sombra, cejas=cejas, labios=labios, rubor=rubor, sol=sol, peina=peina, largo=largo, rizo=rizo, extra=extra, ojos=ojos, arruga=arruga, n_pelo=n_pelo, sem=sem, alto=alto or (1.72 if sexo == 'h' else 1.62), **k)
CARAS = [ # vecinos españoles y rifeños de Alhucemas, inventados; ninguna sale de una persona real
    cab('h', 29, '#c99c7c', '#2b1b12', 'hombre', sombra=.45, peina='raya', sem=11, extra={'head/head-oval': .4, 'nose/nose-scale-vert-incr': .2}),
    cab('h', 46, '#c08f6e', '#1f1510', 'entradas', canas=.18, sombra=.7, peina='atras', arruga=.55, sem=12, extra={'nose/nose-hump-incr': .5, 'chin/chin-width-incr': .4, 'head/head-square': .3}),
    cab('h', 66, '#c1937a', '#4a4540', 'entradas', canas=.85, sombra=.35, peina='atras', arruga=1, rubor=1.4, sem=13, extra={'nose/nose-hump-incr': .5, 'nose/nose-scale-vert-incr': .3, 'head/head-rectangular': .3}),
    cab('h', 23, '#a97852', '#15100d', 'hombre', sombra=.25, peina='rizo', rizo=.0016, largo=.022, sem=14, extra={'head/head-oval': .5, 'nose/nose-hump-incr': .2, 'mouth/mouth-lowerlip-volume-incr': .3}),
    cab('h', 37, '#a4744f', '#17110e', 'hombre', bigote=1, sombra=.6, peina='atras', arruga=.35, sol=.4, sem=15, extra={'nose/nose-hump-incr': .55, 'head/head-rectangular': .3}),
    cab('h', 50, '#9b6d4a', '#1b1512', 'entradas', canas=.3, barba=.8, bigote=.9, peina='corto', largo=.010, arruga=.8, sol=.6, sem=16, extra={'nose/nose-hump-incr': .6, 'nose/nose-scale-vert-incr': .3}),
    cab('h', 72, '#a57a59', '#6a645c', 'calvo', canas=1, barba=1, bigote=1, peina='corto', largo=.010, arruga=1.25, sol=.5, sem=17, extra={'nose/nose-hump-incr': .6, 'head/head-oval': .3}),
    cab('h', 32, '#93633f', '#120e0c', 'hombre', sombra=.85, peina='corto', largo=.014, arruga=.35, sol=1, sem=18, extra={'cheek/l-cheek-bones-incr': .5, 'cheek/r-cheek-bones-incr': .5, 'chin/chin-prominent-incr': .3}),
    cab('m', 26, '#d0a384', '#38210f', 'mujer', labios='#b0443c', peina='recogido', cejas=.75, rubor=1.2, sem=21, ojos='#4a3018', extra={'head/head-oval': .6, 'nose/nose-point-up': .3, 'cheek/l-cheek-bones-incr': .3, 'cheek/r-cheek-bones-incr': .3}),
    cab('m', 43, '#cb9c7e', '#241610', 'mujer', labios='#a04a40', peina='recogido', cejas=.8, arruga=.4, sem=22, extra={'head/head-round': .3, 'nose/nose-volume-incr': .2}),
    cab('m', 68, '#c89d84', '#5a5450', 'mujer', canas=.9, peina='recogido', cejas=.6, arruga=1.1, rubor=1.4, sem=23, extra={'head/head-round': .4, 'nose/nose-volume-incr': .3}),
    cab('m', 30, '#b07f5a', '#17100c', 'mujer', peina='recogido', cejas=1, sol=.3, rubor=1.3, sem=24, extra={'head/head-oval': .4, 'nose/nose-hump-incr': .25}),
    cab('m', 53, '#a37350', '#1d1613', 'mujer', canas=.35, peina='recogido', cejas=.9, arruga=.95, sol=.6, rubor=1.4, sem=25, extra={'nose/nose-hump-incr': .4, 'cheek/l-cheek-bones-incr': .4, 'cheek/r-cheek-bones-incr': .4}),
    cab('h', 9, '#c4956f', '#3a2415', 'nino', peina='flequillo', largo=.034, cejas=.6, rubor=1.5, sem=31, alto=1.30, extra={'nose/nose-point-up': .3}),
    cab('h', 10.5, '#a06f4a', '#14100d', 'nino', peina='corto', largo=.012, cejas=.7, rubor=1.1, sol=.4, sem=32, alto=1.36, extra={'head/head-oval': .4}),
    cab('m', 8, '#c0916c', '#2f1c10', 'nino', peina='recogido', cejas=.55, rubor=1.5, labios='#b56a5c', sem=33, alto=1.24, extra={'head/head-round': .4})]

def cabeza_alta(q):
    """la cabeza con todo su detalle (malla fina pintada por vértice + hebras). Devuelve (objetos, medidas, cuerpo)"""
    ab = {f'eyes/{l}-eye-{n}': v for l in 'lr' for n, v in (('height2-incr', .25), ('height1-incr', .15), ('height3-incr', .15), ('scale-incr', .15))}
    c = Cuerpo(q['sexo'], q['edad'], .46 if q['edad'] < 60 else .42, .5, q['alto'], {**ab, **q['extra']}); c.v = c.v0.copy(); M = medidas(c); k = M['k']; ex, ez, ey = M['ojo']; sem = q['sem']; rg = np.random.default_rng(sem)
    z = c.zona('head', 'neck', 'jaw', 'special', 'eye', 'oris', 'levator', 'temporalis', 'orbicularis', 'risorius', 'oculi', 'tongue', 'spine01', 'clavicle'); o = c.malla('cabeza', lambda f: z[f].mean() > .4); ore = orejas(c); a = o.data.attributes.new('ore', 'FLOAT', 'POINT'); a.data.foreach_set('value', ore[o_orig(o)].astype(np.float32)); subdivide(o, 3); p = P(o); w = np.stack([p[:, 0], p[:, 2], -p[:, 1]], 1); x, y, d = w.T; X = abs(x); zz = (y - ez) / k; Xk = X / k; fr = suave(.035, .070, d - ey + .085 * k + .02); ore = atributo(o, 'ore', 'value', 1); n = np.empty(len(p) * 3, np.float32); o.data.vertices.foreach_get('normal', n); n = n.reshape(-1, 3).astype(float); nw = np.stack([n[:, 0], n[:, 2], -n[:, 1]], 1)
    R = lambda e, s, oc=3: persona.ruido(w, e, sem * 10 + s, oc) - .5
    bz = (M['boca'] - ez) / k; nz = (M['nariz'] - ez) / k; pi = hexa(q['piel']); ar = q['arruga']
    # piel: manchas anchas, poros, rojeces y sol
    A = np.broadcast_to(pi, (len(p), 3)) * (1 + .24 * R(24, 1) + .16 * R(95, 2) + .15 * R(520, 3, 2))[:, None]; A = A * (1 + R(18, 4)[:, None] * np.array([.09, -.08, -.16])); rojo = pi * [1.10, .70, .60]; G = lambda a, s: np.exp(-(a / s) ** 2)
    A = mezcla(A, rojo, .34 * q['rubor'] * fr * G(Xk - .042, .020) * G(zz - nz - .003, .020) * (1 + R(60, 5))); A = mezcla(A, rojo, .42 * q['rubor'] * fr * G(Xk, .014) * G(zz - nz - .004, .012)); A = mezcla(A, rojo, .26 * ore); A = mezcla(A, pi * [.80, .80, .84], (.20 if q['sexo'] == 'h' and q['edad'] > 16 else .06) * fr * suave(bz + .012, bz - .012, zz)); A = mezcla(A, pi * [.90, .84, .80], .5 * fr * G(Xk - .047, .010) * G(zz + .004, .020)); A = mezcla(A, pi * [.86, .78, .74], .5 * fr * G(Xk - .056, .014) * G(zz - bz - .010, .022)); A = mezcla(A, rojo, .16 * fr * G(Xk, .02) * G(zz - bz + .030, .010)); A = mezcla(A, pi * [1.10, 1.08, 1.0], .4 * fr * G(Xk, .035) * G(zz - .050, .020)); A = A * (1 - .13 * q['sol'] * fr * (G(Xk - .03, .03) * G(zz + .03, .02) + G(zz - .05, .02)))[:, None]
    ojera = fr * G(Xk - ex / k, .016) * (G(zz + .013, .007) * (.5 + .5 * ar) + .55 * G(zz - .010, .006)); A = mezcla(A, pi * [.66, .50, .48], .38 * ojera)
    for _ in range(int(3 + 5 * q['sol'] + 6 * (ar > .9))): m = rg.uniform([-.05, -.09, .0], [.05, .07, .12]); A = mezcla(A, pi * [.45, .33, .28], .55 * G(np.hypot(x / k - m[0], zz - m[1]) - .0, rg.uniform(.0007, .0017)) * fr)
    if q['edad'] > 60: A = mezcla(A, pi * [.78, .64, .56], .30 * suave(.08, .24, R(75, 7)) * fr)
    # surcos: hunden la malla y la oscurecen un poco
    S = np.zeros(len(p))
    if ar:
        su = lambda dist, s: np.exp(-(dist / s) ** 2); on = .0022 * np.sin(Xk * 95 + sem) + .003 * R(40, 8)
        for h_, g_ in ((.036, .8), (.045, 1), (.054, 1), (.062, .6)): S += .8 * g_ * su(zz - h_ - on - .25 * Xk ** 1.6, .0011) * suave(.046, .030, Xk)
        for m_ in (-.55, -.18, .20, .58): S += .8 * su(zz - .000 - m_ * (Xk - .044) - .2 * on, .0009) * suave(.0445, .049, Xk) * suave(.066, .056, Xk)
        S += 1.0 * su(zz + .017 + .20 * (Xk - .016) - 3 * (Xk - .032) ** 2 * 2, .0013) * suave(.012, .018, Xk) * suave(.046, .036, Xk); S += .7 * su(Xk - .0065 - .1 * (zz - .02), .0010) * suave(.008, .016, zz) * suave(.034, .024, zz)
        S += 1.3 * su(Xk - .0175 - (nz - zz) * .30 - .006 * suave(nz, bz, zz) ** 2, .0017) * suave(nz + .010, nz, zz) * suave(bz - .016, bz - .004, zz); S += .5 * su(Xk - .031 - (bz - zz) * .1, .0014) * suave(bz + .002, bz - .006, zz) * suave(bz - .034, bz - .022, zz)
        S += .6 * su(((zz + .125) * 1.0 + .004 * np.sin(Xk * 70)) % .017 - .0085, .0012) * suave(-.10, -.115, zz)
        S = np.clip(S, 0, 1.4) * ar * fr; A = A * (1 - .20 * np.clip(S, 0, 1))[:, None]
    # labios: la línea de la boca y el contorno
    xb = Xk / .0245; li = zz - bz - .0021 * np.clip(xb, 0, 1.1) ** 2; arr = .0066 * np.clip(1 - xb ** 2.1, 0, 1) * (1 - .25 * G(xb, .13)); aba = -.0088 * np.clip(1 - xb ** 2.5, 0, 1); la = np.where(li > 0, suave(.0009, -.0009, li - arr), suave(.0011, -.0009, aba - li)) * (xb < 1.02) * fr; lab = hexa(q['labios']) if q['labios'] else pi * ([.86, .52, .48] if q['sexo'] == 'h' or q['edad'] < 16 else [.92, .48, .44]); A = mezcla(A, lab * (1 + .5 * R(300, 9))[:, None], (.92 if q['labios'] else .72) * la); A = mezcla(A, pi * [.22, .10, .09], .85 * G(li + .0012 * xb ** 2, .0008) * suave(1.06, .9, xb) * fr); A = mezcla(A, pi * .16, .8 * fr * G(np.hypot((Xk - .0085) / 1.35, zz - nz + .0065), .0036))
    pelo = hexa(q['pelo']); gris = hexa('#c9c5bd'); cu = cuero(w, M, q['linea'], .005) * (1 - np.clip(ore * 1.6, 0, 1)); f_, _z = fi_z(w, M)
    # la barba: región, y el azulado de la barba afeitada
    lin = bz + .004 + .62 * np.clip(Xk - .030, 0, .05) + .022 * suave(.050, .066, Xk); reg = suave(lin + .006, lin - .008, zz) * suave(-.128, -.108, zz) * suave(98, 84, f_) * (1 - np.clip(ore * 2, 0, 1)); reg_b = np.maximum(reg, suave(bz + .023, bz + .016, zz) * suave(.030, .024, Xk) * fr * (zz > bz)) * (1 - np.clip(la * 1.5, 0, 1)); bi = suave(.0305, .024, Xk) * suave(bz + .0065, bz + .009, zz) * suave(nz - .0045, nz - .0095, zz) * fr
    if q['sombra']: s_ = np.clip(reg_b, 0, 1) * q['sombra'] * (.75 + .9 * R(700, 10, 1) + .6 * R(60, 11)); A = mezcla(A, pi * [.36, .38, .43], .74 * np.clip(s_, 0, 1))
    if q['barba'] or q['bigote']: A = mezcla(A, (pelo * (1 - q['canas']) + gris * .6 * q['canas']), .55 * np.maximum(reg_b * q['barba'], bi * q['bigote']))
    A = mezcla(A, pelo * .75 + pi * .12, .93 * cu); A = np.clip(A, .002, 1)
    # el borde de los párpados
    oj = c.malla('ojos', grupo=['helper-l-eye', 'helper-r-eye']); subdivide(oj, 3); po = P(oj); dist, _i = cKDTree(po).query(p); arriba = suave(-.003, .002, zz - .001); A = mezcla(A, pi * [.10, .06, .05], suave(.0024, .0006, dist) * fr * (.40 + .60 * arriba) * (.9 if q['sexo'] == 'm' else .75)); 
    ponP(o, p - n * (S * .0009 * k)[:, None] + n * (R(420, 12, 2) * .00035 + R(90, 13) * .0006)[:, None]); color(o, A)
    # ojos
    e = np.stack([po[:, 0], po[:, 2], -po[:, 1]], 1); dx = abs(e[:, 0]) - ex; dy = e[:, 1] - ez + .0005; r_ = np.hypot(dx, dy) / M['ro']; an = np.arctan2(dy, dx); B = np.broadcast_to(hexa('#d8d0c4'), (len(e), 3)).copy(); B = mezcla(B, hexa('#b98a78'), .55 * suave(.55, 1.1, abs(dx) / M['ro'])); iris = hexa(q['ojos']); rad = 1 + .5 * np.sin(an * 23 + 3 * np.sin(an * 7)) * .4; B = mezcla(B, iris * 1.5, suave(.50, .46, r_)); B = np.where((r_ < .47)[:, None], B * (rad * (.75 + .8 * suave(.40, .2, r_)))[:, None], B); B = mezcla(B, iris * .25, suave(.38, .46, r_) * suave(.52, .48, r_)); B = mezcla(B, hexa('#060404'), suave(.23, .19, r_)); br = np.hypot((e[:, 0] - np.sign(e[:, 0]) * ex) / M['ro'] + .17, dy / M['ro'] - .20); B = mezcla(B, np.array([1.2, 1.2, 1.2]), .95 * suave(.10, .05, br)); color(oj, B)
    for m in (o, oj): m.data.attributes.new('sombra', 'FLOAT', 'POINT').data.foreach_set('value', np.ones(len(m.data.vertices), np.float32))
    mt = liso('piel', 0.0); viste(o, mt); mo = liso('ojo', .7); viste(oj, mo); L = [o, oj]; mp = liso('hebra', 0.0)
    # hebras: se siembran por área sobre las caras finas
    pol = np.empty(len(o.data.polygons) * 4, np.int32); o.data.polygons.foreach_get('vertices', pol); pol = pol.reshape(-1, 4); p = P(o); ce = p[pol].mean(1); area = np.linalg.norm(np.cross(p[pol[:, 2]] - p[pol[:, 0]], p[pol[:, 3]] - p[pol[:, 1]]), axis=1); nc = n[pol].mean(1); nc /= np.linalg.norm(nc, axis=1)[:, None]; arb = cKDTree(ce)
    def siembra(peso, cuantas): pr = peso[pol].mean(1) * area; i = rg.choice(len(pol), cuantas, p=pr / pr.sum()); t = rg.random((cuantas, 2)); q4 = p[pol[i]]; return (q4[:, 0] * (1 - t[:, :1]) + q4[:, 1] * t[:, :1]) * (1 - t[:, 1:]) + (q4[:, 3] * (1 - t[:, :1]) + q4[:, 2] * t[:, :1]) * t[:, 1:], nc[i]
    def pega(q_): i = arb.query(q_)[1]; s = q_ - nc[i] * ((q_ - ce[i]) * nc[i]).sum(1)[:, None]; return s, nc[i]
    def tinte(m, can, base=pelo): g = rg.random(m) < can; return np.where(g[:, None], gris * (.55 + .3 * rg.random((m, 1))), base)
    pc = np.array([0, -M['ojo'][2] + .09 * k, M['alto'] + .01])  # remolino de la coronilla
    if q['n_pelo']:
        N_ = q['n_pelo'] if q['linea'] != 'calvo' else 5000; r0, nr = siembra(cu, N_); pe = q['peina']; f0 = np.arctan2(r0[:, 0], -(r0[:, 1] + ey - .075 * k)); alt = suave(.045 * k, .085 * k, r0[:, 2] - ez); D = np.zeros((N_, 3))
        atras_ = np.stack([.25 * np.sign(r0[:, 0]) * suave(0, .05, abs(r0[:, 0])), np.ones(N_), -.55 + .3 * alt], 1)
        if pe == 'raya': s_ = np.where(r0[:, 0] > .028, 1., -1.); D = np.stack([s_ * (.95 * alt + .15), .35 + .4 * (1 - alt), -.35 - .6 * (1 - alt)], 1)
        elif pe == 'flequillo': rad = r0 - pc; D = np.stack([rad[:, 0], rad[:, 1], -.06 + 0 * rad[:, 0]], 1) / .08 + rg.normal(size=(N_, 3)) * .12
        elif pe in ('corto', 'rizo'): D = atras_ * .5 + rg.normal(size=(N_, 3)) * (.35 if pe == 'corto' else .8) + [0, 0, -.2]
        elif pe == 'recogido': D = np.stack([.12 * np.sign(r0[:, 0]), np.ones(N_), .05 - .25 * alt], 1) + rg.normal(size=(N_, 3)) * .05
        else: D = atras_ + rg.normal(size=(N_, 3)) * .10
        D = D - nr * (D * nr).sum(1)[:, None] * .9; me = .82 + .36 * (persona.ruido(np.stack([r0[:, 0], r0[:, 2], -r0[:, 1]], 1), 70, sem, 2)); lg = q['largo'] * k * (.45 + .55 * alt + .1 * rg.random(N_)) * rg.uniform(.7, 1.15, N_); h = hebras(r0, D, nr, np.minimum(lg, .016 + .02 * alt) if pe != 'recogido' else .030, 7, .00042, .0, pega, q['rizo'] * k, sem, tinte(N_, q['canas'] * .9) * me[:, None], .22); viste(h, mp); L.append(h)
    ce_w = np.zeros(len(p)); cx = (Xk - .0085) / .0480; cy = .0196 + .0026 * np.sin(np.clip(cx, 0, 1) * 2.4) - .0010 * np.clip(cx - .6, 0, 1) * 2; ga = np.interp(cx, [0, .12, .6, 1], [.0022, .0030, .0022, .0006]) * (1.10 if q['sexo'] == 'h' else .88); ce_w = suave(1.25, .5, abs(zz - cy) / np.maximum(ga, 1e-5)) * (cx > 0) * (cx < 1) * fr
    m_ = int((430 if q['sexo'] == 'h' else 560) * q['cejas']); r0, nr = siembra(ce_w, m_); sx = np.sign(r0[:, 0]); D = np.stack([sx * 1.0, .25 + 0 * sx, .55 * suave(.03, .012, abs(r0[:, 0]) / k) + .12], 1) + rg.normal(size=(m_, 3)) * .14; D -= nr * (D * nr).sum(1)[:, None] * .8; h = hebras(r0, D, nr, .0075 * k, 4, .00017, 0, pega, 0, sem + 1, tinte(m_, q['canas'] * .6, pelo * .8 + pi * (.10 if q['sexo'] == 'h' else .17)), .3); viste(h, mp); L.append(h)
    if q['bigote']:
        m_ = 1500; r0, nr = siembra(bi, m_); D = np.stack([np.sign(r0[:, 0]) * (.5 + 12 * abs(r0[:, 0])), 0 * r0[:, 0] - .15, -.9 + 0 * r0[:, 0]], 1) + rg.normal(size=(m_, 3)) * .15; h = hebras(r0, D, nr, .0095 * k, 5, .00022, .2, None, .0002, sem + 2, tinte(m_, q['canas'] * .8, pelo * .9), .22); viste(h, mp); L.append(h)
    if q['barba']:
        m_ = int(9000 * q['barba']); r0, nr = siembra(np.clip(reg_b, 0, 1) ** 1.4, m_); D = nr * .55 + np.array([0, -.1, -.85]) + rg.normal(size=(m_, 3)) * .28; h = hebras(r0, D, nr, (.007 + .006 * suave(bz * k, (bz - .03) * k, r0[:, 2] - ez)) * k, 4, .00024, .3, None, .0003, sem + 3, tinte(m_, q['canas']), .25); viste(h, mp); L.append(h)
    if q['sexo'] == 'm' or q['edad'] < 16:  # pestañas
        s_ = suave(.0022, .0008, dist) * fr * (zz > .0015); r0, nr = siembra(s_ + 1e-9, 260); D = nr * .7 + np.stack([np.sign(r0[:, 0]) * .25, 0 * r0[:, 0] - .5, .5 + 0 * r0[:, 0]], 1); h = hebras(r0, D, nr, .0055 * k, 4, .00014, -.4, None, 0, sem + 4, hexa('#0d0806'), .1); viste(h, mp); L.append(h)
    for h in L[2:]: h.data.attributes.new('sombra', 'FLOAT', 'POINT').data.foreach_set('value', np.ones(len(h.data.vertices), np.float32))
    return L, M, c
UV0 = 3 / 256
def _reparto(cortes, pesos):  # la casilla se reparte a favor de la cara: los ojos y la boca salen con el doble de puntos que el casco de pelo
    x = np.linspace(0, 1, 2001); w = gf(np.interp(x, cortes, pesos), 60, mode='nearest'); y = np.concatenate([[0], np.cumsum((w[1:] + w[:-1]) / 2)]); y /= y[-1]; return lambda u: np.interp(u, x, y)
WU = _reparto([0, .27, .31, .69, .73, 1], [.62, .62, 1.5, 1.5, .62, .62]); WV = _reparto([0, .38, .44, .84, .90, 1], [.60, .60, 1.4, 1.4, .7, .7])
def objeto_rejilla(G, nombre='cara'):
    """la rejilla como malla de Blender con su uv (v hacia abajo en la foto)"""
    nv, nu = G.shape[:2]; V = np.concatenate([G, G[:, :1]], 1); V = g2(V.reshape(-1, 3)); n = nu + 1; i = (np.arange(nv - 1)[:, None] * n + np.arange(nu)[None]).ravel(); F = np.stack([i, i + n, i + n + 1, i + 1], 1); me = bpy.data.meshes.new(nombre); me.from_pydata(V.tolist(), [], F.tolist()); u = np.tile(np.arange(n) / nu, nv); v = np.repeat(np.arange(nv) / (nv - 1), n); l = me.uv_layers.new(name='horno'); l.data.foreach_set('uv', np.stack([UV0 + (1 - 2 * UV0) * WU(u[F.ravel()]), 1 - (UV0 + (1 - 2 * UV0) * WV(v[F.ravel()]))], 1).astype(np.float32).ravel()); o = bpy.data.objects.new(nombre, me); bpy.context.collection.objects.link(o); me.update()
    return o
TONO_CUELLO = .96  # el mismo tono que el tubo de piel que sale de la ropa
def hornea_cara(i, lado=CASILLA, S=2):
    limpia(); q = CARAS[i]; L, M, c = cabeza_alta(q); v = c.v0; G = con_cuello(malla_cara(v, 1), c, M)[0]; g = grosor_pelo(G, M, q['linea'], .006 if q['peina'] in ('corto', 'recogido') else .009); ce = centro(v, c); n = G - ce; n /= np.linalg.norm(n, axis=2)[..., None]; b = objeto_rejilla(G + n * (g + .0005)[..., None]); activa(b); bpy.ops.object.shade_smooth()
    alto = une([a for a in L]); alto.name = 'alto'; sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.render.threads_mode = 'FIXED'; sc.render.threads = 2; sc.view_settings.view_transform = 'Standard'; wd = bpy.data.worlds.get('w') or bpy.data.worlds.new('w'); sc.world = wd; wd.light_settings.distance = .06
    k = sc.render.bake; k.use_selected_to_active = True; k.margin = 10 * S; k.use_clear = True; k.cage_extrusion = .016; k.max_ray_distance = .045; mb = bpy.data.materials.new('h'); mb.use_nodes = True; t = mb.node_tree.nodes.new('ShaderNodeTexImage'); mb.node_tree.nodes.active = t; viste(b, mb); bpy.ops.object.select_all(action='DESELECT'); alto.select_set(True); b.select_set(True); bpy.context.view_layer.objects.active = b; R = []; T = lado * S
    for paso in ('color', 'codigo', 'ao', 'cerca', 'normal'):
        im = bpy.data.images.new(paso, T, T, float_buffer=True, is_data=True); im.colorspace_settings.name = 'Non-Color'; t.image = im
        if paso == 'normal': sc.cycles.samples = 16; k.normal_space = 'OBJECT'; bpy.ops.object.bake(type='NORMAL')
        elif paso in ('ao', 'cerca'): wd.light_settings.distance = .10 if paso == 'ao' else .012; sc.cycles.samples = 96; bpy.ops.object.bake(type='AO')
        else: sc.cycles.samples = 16 if paso == 'color' else 4; g_ = _emite(alto, None if paso == 'color' else {s.material.name: s.material.get('codigo', 0) for s in alto.material_slots}); bpy.ops.object.bake(type='EMIT'); _deshace(g_)
        a = np.empty(T * T * 4, np.float32); im.pixels.foreach_get(a); R.append(a.reshape(T, T, 4)[::-1]); bpy.data.images.remove(im)
    ao = gf(R[2][..., 0], .8); ce_ = gf(R[3][..., 0], .7); lz = np.clip(ao, 0, 1) ** 1.0; som = (.30 + .70 * lz) * (.45 + .55 * np.clip(ce_, 0, 1)); C = np.clip(R[0][..., :3], 0, 1) * (som[..., None] ** np.array([.80, 1.05, 1.16])) * 1.16; cod = R[1][..., 0]
    z_ = R[4][..., 2] * 2 - 1; y_ = -(R[4][..., 1] * 2 - 1); re_ = lambda q, s_: q - gf(q, s_ * S); C = C * np.clip(1 + .42 * re_(z_, 6) + .20 * re_(z_, 2) + .16 * re_(y_, 5), .55, 1.5)[..., None]  # la luz de arriba, ya puesta en lo menudo: párpados, aletas de la nariz, labios, surcos y mechones
    C = C.reshape(lado, S, lado, S, 3).mean((1, 3)); cod = cod.reshape(lado, S, lado, S).mean((1, 3)); C = np.where(C <= .0031308, C * 12.92, 1.055 * np.power(np.maximum(C, 1e-6), 1 / 2.4) - .055)
    v_ = np.linspace(0, 1, lado); piel = np.array([int(q['piel'][j:j + 2], 16) / 255 for j in (1, 3, 5)]); w = suave(WV(.93), .995, v_)[:, None, None]; C = C * (1 - w) + piel * .90 * (.90 + .10 * C.mean(2, keepdims=True) / C[-lado // 7:].mean()) * w; return np.dstack([C, np.where(cod > .35, .7, 0)])
if __name__ == '__main__':
    from PIL import Image
    D = f'{RAIZ}/gen/modelos/caras'; os.makedirs(D, exist_ok=True); cu = [int(a) for a in sys.argv[1:] if a.isdigit()] or ([] if 'lamina' in sys.argv else range(16))
    for i in cu: f = hornea_cara(i); np.save(f'{TMP}cara_{i}.npy', f.astype(np.float32)); di('cara', i)
    if all(os.path.exists(f'{TMP}cara_{i}.npy') for i in range(16)):
        F = np.zeros((1024, 1024, 4)); [F.__setitem__((slice(i // 4 * 256, i // 4 * 256 + 256), slice(i % 4 * 256, i % 4 * 256 + 256)), np.load(f'{TMP}cara_{i}.npy')) for i in range(16)]; yy, xx = np.mgrid[:1024, :1024]; F[..., :3] *= 1 + (TONO_CUELLO / .90 - 1) * suave(WV(.80), WV(.93), (yy % 256) / 255)[..., None]; g = sum(np.exp(-(((xx % 256) - 256 * WU(ex / 256)) / 24) ** 2 - (((yy % 256) - 256 * WV(160 / 256)) / 15) ** 2) for ex in (105, 151)); F[..., :3] = F[..., :3] * (1 + .20 * g[..., None] * (F[..., :3].max(2, keepdims=True) > .16))  # abre las cuencas de los ojos: a la luz de la calle quedaban en sombra
        f = np.clip(F * 255 + .5, 0, 255).astype(np.uint8); Image.fromarray(f[..., :3]).save(D + '/foto.webp', quality=95, method=4); Image.fromarray(f[..., 3]).save(D + '/codigo.webp', quality=90)
        json.dump(dict(id='caras', lado=1024, tri=[0, 0], niveles=[]), open(D + '/malla.json', 'w')); h3 = lambda h: [round(int(h[j:j + 2], 16) / 255, 3) for j in (1, 3, 5)]; mix = lambda a, b, t: [round(x * (1 - t) + y * t, 3) for x, y in zip(h3(a), h3(b))]; json.dump(dict(piel=[h3(q['piel']) for q in CARAS], pelo=[mix(q['pelo'], '#bdb8b0', q['canas'] * .8) for q in CARAS]), open(f'{RAIZ}/web/src/caras.json', 'w')); di('lámina')
