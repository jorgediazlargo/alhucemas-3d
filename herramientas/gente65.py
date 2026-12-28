# Lo común de la gente de 1965: cuerpo MakeHuman (CC0), ropa que cae con la tela de Blender, cabeza con la lámina común de caras (caras.py) y huesos para andar de verdad.
# Lo usan herramientas/modelos/gente.py. Ejes de Blender: z arriba, la persona mira a −y y su izquierda es +x.
# Cada vértice lleva tres octetos de color y un cuarto dato: (parte·8 + miembro + 64·tocado, peso 1.ª articulación, peso 2.ª, peso 3.ª). Los lee la rama GENTE de web/src/material.js.
from rifenos import *
from caras import hebras, rejilla, malla_cara, con_cuello, centro, medidas, cuero, grosor_pelo, NU, NV, UV0, WU, WV
import persona
PARTE = dict(nada=0, ropa=1, ropa2=2, piel=3, cara=4, pelo=5, toca=6)      # quién le da el color: la copia, la paleta del tipo, la piel o el pelo de su cara...
MIEMBRO = dict(tronco=0, pierna_L=1, pierna_R=2, brazo_L=3, brazo_R=4, falda=5, cabeza=6, quieto=7)
CLARO = '#e9e5db'; PIEL_BASE = '#cfcfcf'  # lo teñible se pinta casi blanco
LADO = {'L': 1, 'R': -1}
REPOSO = juntos({'clavicle.L': (.97, -.10, -.06), 'clavicle.R': (-.97, -.10, -.06), 'upperarm01.L': (.18, -1, -.04), 'upperarm01.R': (-.18, -1, -.04), 'lowerarm01.L': (.05, -1, .20), 'lowerarm01.R': (-.05, -1, .20), 'wrist.L': (-.04, -1, .16), 'wrist.R': (.04, -1, .16), 'upperleg01.L': (.035, -1, .035), 'upperleg01.R': (-.035, -1, .035), 'lowerleg01.L': (.02, -1, -.045), 'lowerleg01.R': (-.02, -1, -.045), 'foot.L': (.17, -.5, 1), 'foot.R': (-.17, -.5, 1)})
def pose(base=REPOSO, **o): return juntos({**base, **{k[:-2] + '.' + k[-1] if k[-2] == '_' else k: v for k, v in o.items()}})
def persona65(sexo, edad, peso, musculo, alto, ideal=.5, **extra):
    c = Cuerpo(sexo, edad, peso, musculo, alto, {**{f'eyes/{l}-eye-{n}': v for l in 'lr' for n, v in (('scale-incr', .12), ('height2-incr', .28))}, 'mouth/mouth-angles-up': .45, **{k.replace('__', '/').replace('_', '-'): v for k, v in extra.items()}}, ideal=ideal); c.varon = sexo == 'h'; return c
def marca(z, parte='nada', miembro=None, tocado=0, w=None): z.parte, z.miembro, z.tocado, z.w = parte, miembro, tocado, w; return z

# ---------------------------------------------------------------- cabeza
def _cierra(G):
    V = np.vstack([G.reshape(-1, 3), G[0].mean(0)]); i, j = np.meshgrid(np.arange(NV - 1), np.arange(NU), indexing='ij'); k = (j + 1) % NU; F = np.stack([i * NU + j, (i + 1) * NU + j, (i + 1) * NU + k, i * NU + k], -1).reshape(-1, 4).tolist() + [[len(V) - 1, a, (a + 1) % NU] for a in range(NU)]; me = bpy.data.meshes.new('cab'); me.from_pydata(g2(V).tolist(), [], F); o = bpy.data.objects.new('cab', me); bpy.context.collection.objects.link(o); return o
def _muestra(G, uv): from scipy.ndimage import map_coordinates as m; A = np.concatenate([G, G[:, :1]], 1); return np.stack([m(A[..., i], [np.clip(uv[:, 1], 0, 1) * (NV - 1), (uv[:, 0] % 1) * NU], order=1) for i in range(A.shape[2])], 1)
def red_cabeza(n):
    """la malla ligera de la cabeza, la misma para todos: (uv de cada vértice, triángulos)"""
    if n < 200:  # de lejos, una rejilla de 8 lados con una columna en la nariz
        fi = [.16, .36, .52, .66, .82, 1.0]; uv = np.array([[j / 8, v] for v in fi for j in range(8)] + [[.5, 0]]); t = [[i * 8 + a, (i + 1) * 8 + a, (i + 1) * 8 + (a + 1) % 8] for i in range(5) for a in range(8)] + [[i * 8 + a, (i + 1) * 8 + (a + 1) % 8, i * 8 + (a + 1) % 8] for i in range(5) for a in range(8)] + [[48, a, (a + 1) % 8] for a in range(8)]; return uv, np.array(t)
    f = os.path.expanduser(f'~/alh/tmp/red3_{n}_{NU}.npz')
    if os.path.exists(f): d = np.load(f); return d['uv'], d['t']
    c = Cuerpo('h', 32, .5, .5, 1.72); M = medidas(c); G, ic = con_cuello(malla_cara(c.v0, 0), c, M); o = _cierra(G); k = M['k']; e = M['ojo']
    def cuida(p): x, y, z = abs(p[:, 0]), p[:, 2], -p[:, 1]; d = lambda cx, cy, sx, sy: np.exp(-((x - cx) / sx) ** 2 - ((y - cy) / sy) ** 2) * (z > e[2] - .055); return np.clip(np.maximum.reduce([1.0 * d(e[0], e[1], .020, .013), .95 * d(0, M['nariz'] + .006, .020, .022), .80 * d(0, M['boca'], .030, .014), .45 * d(0, e[1] - .02, .06, .08), .72 * np.exp(-((z - M['oreja']) / .028) ** 2) * (x > .064) * (abs(y - e[1] + .008) < .045), .42 * np.exp(-((y - M['barbilla'] - .012 - .35 * np.clip(e[2] - z, 0, .1)) / .016) ** 2), .25 * (y > e[1] + .035)]), 0, 1)
    b = reduce_a(o, n, cuida if n > 200 else None, 1.0); q = P(b); S = 6; uu = np.arange(NU * S) / (NU * S); vv = np.linspace(0, 1, NV * S); U, V = np.meshgrid(uu, vv); uv = np.stack([U.ravel(), V.ravel()], 1); fino = g2(_muestra(G, uv)); i = cKDTree(fino).query(q)[1]; t = np.array([list(p.vertices) for p in b.data.polygons]); bo = np.unique([v for l in bordes(b) for v in l]).astype(int); uv = uv[i]; uv[bo, 1] = 1.0; np.savez(f, uv=uv, t=t); borra(o); borra(b); return uv, t
def afina_nuca(G, c):
    """por los lados y por detrás el cuello no es más ancho arriba que donde entra en la ropa: sin esto quedaba una esquina en la nuca"""
    nk, hd = c.j('neck01'), c.j('head'); k = c.alto / 1.72 * (1 if c.alto > 1.45 else 1.1); y = G[..., 1]; e = nk + (hd - nk) * np.clip((y - nk[1]) / max(hd[1] - nk[1], .02), -.1, 1.3)[..., None] * [1, 0, 1]; d = (G - e) * [1, 0, 1]; r = np.linalg.norm(d, axis=2) + 1e-9; an = abs(np.degrees(np.arctan2(d[..., 0], d[..., 2]))); s = np.maximum(y - G[-1, :, 1][None], 0) / k; tope = r[-1][None] + k * (.0005 + .10 * s + 1.1 * np.maximum(s - .035, 0)); q = np.minimum(r, tope + .15 * np.maximum(r - tope, 0)); w = suave(72, 100, an) * suave(.095, .070, s); return G + d / r[..., None] * ((q - r) * w)[..., None]
def cabeza65(c, pelo='hombre', grosor=.010, n=1300, lejos=52, hunde=None, cuello=None):
    """arrays de la cabeza con su cuello: [(p, n, uv, t) cerca, (…) lejos] en ejes web; uv 0-1 dentro de la casilla. cuello: el tubo de piel que asoma por la ropa (sin mover por c.mv)"""
    from scipy.ndimage import gaussian_filter1d as g1; M = medidas(c); G0 = malla_cara(c.v0, 1); tubo = None
    libre = cuello is None; cuello = _gola(c, 48, [(h, 0) for h in np.linspace(.050, .0, 8)], (), 1.7) if libre else cuello; A = _arboles(cuello)[0]; nk, hd = c.p('neck01'), c.p('head'); kk = c.alto / 1.72 * (1 if c.alto > 1.45 else 1.1); T = np.linspace(-np.pi, np.pi, 49); HH = np.linspace(.004, .030, 5) * kk; tab = np.array([[(lambda x: x[3] if x[0] is not None else np.nan)(A.ray_cast(Vector(nk + (hd - nk) * [1, 1, 0] * np.clip(h / max(hd[2] - nk[2], .02), -.1, 1.3) + [0, 0, h]), Vector((np.sin(t), -np.cos(t), 0)))) for t in T] for h in HH]); mal = np.isnan(tab); tab[mal] = np.nanmedian(tab) if not mal.all() else .055
    from scipy.interpolate import RegularGridInterpolator as RI; ri = RI((HH, T), tab, bounds_error=False, fill_value=None); tubo = lambda h, a: ri(np.stack([np.clip(h, HH[0], HH[-1]), a], -1)); borra(cuello) if libre else None
    G, ic = con_cuello(malla_cara(c.v, 1), c, M, tubo, corte=.012 if libre else .010); cu_ = np.arange(NV)[:, None] >= ic[None]; G = afina_nuca(G, c)
    def normal(G):
        du = np.roll(G, -1, 1) - np.roll(G, 1, 1); dv = np.gradient(G, axis=0); N = np.cross(dv, du); N /= np.linalg.norm(N, axis=2)[..., None] + 1e-9; ce = G[NV // 3:NV // 2].mean((0, 1)); return N * np.sign(((G - ce) * N).sum(2).mean())
    N = normal(G); G = G + N * ((grosor_pelo(G0, M, pelo, grosor) if pelo else np.zeros((NV, NU))) * ~cu_)[..., None]
    if hunde is not None: G = G - N * (hunde(G0, M) * ~cu_)[..., None]
    N = normal(G); w = np.clip((np.arange(NV)[:, None] - ic[None] + 1) / (NV - ic[None]), 0, 1)[..., None] ** 1.5; r = G - G[-1].mean(0); r[..., 1] = 0; r /= np.linalg.norm(r, axis=2)[..., None] + 1e-9; N = N * (1 - w) + (r + [0, -.10, 0]) * w; N[0] = N[1].mean(0);  # abajo, las mismas normales que el tubo del cuello
    N = g1(g1(N, .9, axis=0), .9, axis=1, mode='wrap'); N /= np.linalg.norm(N, axis=2)[..., None] + 1e-9; sal = []
    for k in (n, lejos):
        uv, t = red_cabeza(k); p, m = _muestra(G, uv), _muestra(N, uv); m /= np.linalg.norm(m, axis=1)[:, None]; q = uv[t]; w = np.ptp(q[..., 0], axis=1) > .5; q[w, :, 0] = np.where(q[w, :, 0] < .5, 1.0, q[w, :, 0]); a = np.concatenate([p[t], m[t], q], 2).reshape(-1, 8); _, i, inv = np.unique(np.round(a, 4), axis=0, return_index=True, return_inverse=True); a = a[i]; T = inv.reshape(-1, 3); cr = np.cross(a[T[:, 1], :3] - a[T[:, 0], :3], a[T[:, 2], :3] - a[T[:, 0], :3]); mal = (cr * a[T[:, 0], 3:6]).sum(1); T = T if (mal > 0).mean() > .5 else T[:, ::-1]; sal.append((a[:, :3], a[:, 3:6], np.stack([UV0 + (1 - 2 * UV0) * WU(a[:, 6]), 1 - UV0 - (1 - 2 * UV0) * WV(a[:, 7])], 1), T))
    return sal
def casco65(c, linea, saca, cols=20, filas=(0, .22, .42, .60, .76, .90, 1), nombre='melena', cierra=.040, cuelga=.78, fino=(96, 40)):
    """cáscara sobre el cráneo (melena, pañuelo), sacada de la rejilla de la cabeza: (fina, ligera). linea: (ángulos, alturas) por encima de la cual hay pelo; saca(f, z) -> metros que se levanta; el borde se cierra contra la cabeza"""
    from caras import fi_z
    from scipy.ndimage import gaussian_filter as gf, map_coordinates as mc
    M = medidas(c); G0 = malla_cara(c.v0, 1); G = malla_cara(c.v, 1); f, z = fi_z(G0, M); L = np.interp(f, *linea); dn = z - L; jj = np.arange(NU); i1 = np.clip((dn <= 0).argmax(0), 1, NV - 1); i0 = i1 - 1 + np.clip(dn[i1 - 1, jj] / np.maximum(dn[i1 - 1, jj] - dn[i1, jj], 1e-6), 0, 1); from scipy.ndimage import gaussian_filter1d as g1; i0 = g1(i0, 1.2, mode='wrap')
    lisa = np.stack([gf(G[..., i], (4, 4), mode=('nearest', 'wrap')) for i in range(3)], 2); du = np.roll(lisa, -2, 1) - np.roll(lisa, 2, 1); dv = np.gradient(lisa, axis=0); N = np.cross(dv, du); N /= np.linalg.norm(N, axis=2)[..., None] + 1e-9; ce = G[NV // 3:NV // 2].mean((0, 1)); N *= np.sign(((G - ce) * N).sum(2).mean()); N[0] = N[1].mean(0); D = gf(saca(f, z), (2, 2), mode=('nearest', 'wrap')) * M['k']; S = np.maximum(((G - lisa) * N).sum(2), 0)
    T = lambda A, i, j: mc(np.concatenate([A, A[:, :1]], 1), [i, j % NU], order=1); sal = []
    for C_, R in ((fino[0], np.linspace(0, 1, fino[1])), (cols, np.array(filas))):
        j = np.arange(C_) * NU / C_; lim = np.interp(j, np.r_[jj, NU], np.r_[i0, i0[0]]); lim = lim if C_ > 40 else (np.roll(lim, 1) + 2 * lim + np.roll(lim, -1)) / 4; X = []
        for t in R:
            i = t * lim; p = np.stack([T(lisa[..., k], i, j) for k in range(3)], 1); n = np.stack([T(N[..., k], i, j) for k in range(3)], 1); n /= np.linalg.norm(n, axis=1)[:, None]; d = (T(D, i, j) + T(S, i, j) * .8) * (1 - (1 - min(1, (1 - t) / .10 + .30)) ** 2); X.append(p + n * d[:, None])
        Y = np.array(X); eje_ = np.array([0, 0, ce[2] - .012 * M['k']]); h_ = Y - eje_; h_[..., 1] = 0; ra = np.linalg.norm(h_, axis=2)  # el pelo y el paño caen desde lo ancho del cráneo: no se ciñen a la nuca
        for i in range(1, len(R)): ra[i] = np.maximum(ra[i], ra[i - 1] * cuelga ** (R[i] - R[i - 1])) if R[i] > .3 else ra[i]
        ra = np.array([(q + np.roll(q, 1) + np.roll(q, -1)) / 3 if C_ == cols else gf(q, 3 if C_ < 100 else 1.6, mode='wrap') for q in ra]); u_ = h_ / (np.linalg.norm(h_, axis=2)[..., None] + 1e-9); Y[1:, :, 0] = (eje_ + u_ * ra[..., None])[1:, :, 0]; Y[1:, :, 2] = (eje_ + u_ * ra[..., None])[1:, :, 2]; X = list(Y); p = Y[-1]
        X.append(p - u_[-1] * cierra + [0, .006, 0]); X = np.array(X); m = len(X); V = np.vstack([g2(X[1:].reshape(-1, 3)), g2(X[0].mean(0)[None])]) + c.mv; F = [[(i) * C_ + k, (i + 1) * C_ + k, (i + 1) * C_ + (k + 1) % C_, i * C_ + (k + 1) % C_] for i in range(m - 2) for k in range(C_)] + [[len(V) - 1, k, (k + 1) % C_] for k in range(C_)]; me = bpy.data.meshes.new(nombre); me.from_pydata(V.tolist(), [], F); me.update(); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(nombre, me); bpy.context.collection.objects.link(o); p_ = P(o); n_ = np.empty(len(p_) * 3, np.float32); me.vertices.foreach_get('normal', n_); me.flip_normals() if ((p_ - p_.mean(0)) * n_.reshape(-1, 3)).sum(1).mean() < 0 else None; sal.append(o)
    return sal
def reduce_lupa(o, n, cl, R, k):
    """como reduce_a, pero agranda antes lo que está a menos de R de cl para que se quede con más caras"""
    b1 = copia(o, 'lp'); cl = np.asarray(cl, float); f = lambda r: r * (1 + k * np.exp(-(r / R) ** 2)); rr = np.linspace(0, 3, 6000); ff = np.maximum.accumulate(f(rr)); d = P(b1) - cl; r = np.linalg.norm(d, axis=1); ponP(b1, cl + d * (np.interp(r, rr, ff) / np.maximum(r, 1e-9))[:, None]); b = reduce_a(b1, n); borra(b1); d = P(b) - cl; r = np.linalg.norm(d, axis=1); ponP(b, cl + d * (np.interp(r, ff, rr) / np.maximum(r, 1e-9))[:, None]); return b
def bordes(o):
    """los contornos abiertos de una malla, cada uno como lista ordenada de vértices"""
    from collections import defaultdict; me = o.data; cu = defaultdict(int)
    for p in me.polygons:
        for e in p.edge_keys: cu[tuple(sorted(e))] += 1
    v = defaultdict(list); [(v[a].append(b), v[b].append(a)) for (a, b), n in cu.items() if n == 1]; L = []; visto = set()
    for a in v:
        if a in visto: continue
        l = [a]; visto.add(a)
        while True:
            q = [b for b in v[l[-1]] if b not in visto]
            if not q: break
            l.append(q[0]); visto.add(q[0])
        L.append(l)
    return L
def tapona(o, maxi=.16):
    """cierra los agujeros pequeños que dejan los cortes"""
    p = P(o); L = [l for l in bordes(o) if sum(np.linalg.norm(p[l[i]] - p[l[i - 1]]) for i in range(len(l))) < maxi]
    if L: bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table(); S = set(i for l in L for i in l); bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary and e.verts[0].index in S], sides=0); bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4]); bm.to_mesh(o.data); bm.free()
    return o
def dobladillo(o, mini=.18, plano=.75, vueltas=6, salvo=None):
    """endereza bocas de manga, bajos y cinturas: cada contorno largo se suaviza y se acerca a su plano"""
    p = P(o)
    for l in bordes(o):
        q = p[l]; 
        if len(l) < 6 or np.linalg.norm(q - np.roll(q, 1, 0), axis=1).sum() < mini: continue
        libre = salvo is not None and salvo(q.mean(0))
        for _ in range(vueltas if not libre else min(vueltas, 1 + len(l) // 10)): q = q * .5 + (np.roll(q, 1, 0) + np.roll(q, -1, 0)) * .25
        c = q.mean(0); n = np.linalg.svd(q - c)[2][2]; hondo = abs((q - c) @ n).max() > .05  # el bajo de una falda sentada no es plano: sólo se le quitan los picos
        if hondo and not libre: from scipy.ndimage import gaussian_filter1d as g1; libre = True; q = g1(q, max(1, len(q) / 34), axis=0, mode='wrap')
        q = q - np.outer((q - c) @ n, n) * plano * (not libre); p[l] = q
    ponP(o, p); return o
# ---------------------------------------------------------------- piel: cuello, brazos, piernas, manos y pies, en gris claro: el tono lo pone la cara
def _piel(o, base, n, luz, nombre, eti, lejos, lupa=None, grado=.6):
    p = P(o); w = np.stack([p[:, 0], p[:, 2], -p[:, 1]], 1); R = lambda e, s: persona.ruido(w, e, s, 2) - .5; C = np.broadcast_to(hexa(PIEL_BASE), (len(p), 3)) * (1 + .10 * R(28, 1) + .10 * R(160, 2))[:, None] * (1 + R(22, 3)[:, None] * [.02, -.03, -.05]); color(o, C); pliegues(o, 3.5, (2, 6), (.55, 1.12)); viste(o, bpy.data.materials.get('piel65') or liso('piel65', 'tela')); b = reduce_lupa(base, n, *lupa) if lupa else reduce_a(base, n); borra(base); normales_de(b, o, grado); return marca(Pieza(o, b, luz, eti, None, lejos, .006, nombre), 'piel')
def trozo(c, nombre, elige, n, luz=.5, eti=None, lejos=8, sub=1):
    """piel al aire: caras del cuerpo que cumplen elige(centro z.., peso por hueso)"""
    o = c.malla(nombre, elige); base = copia(o, 'b'); subdivide(o, sub); return _piel(o, base, n, luz, nombre, eti or (lambda ce, m: (m[:, 1] > 0).astype(int)), lejos)
def _arboles(*os_): from mathutils.bvhtree import BVHTree; return [BVHTree.FromPolygons(P(q_).tolist(), [list(q.vertices) for q in q_.data.polygons]) for q_ in os_ if q_ is not None]
def _gola(c, N, filas, choca=(), grueso=1.0, f=1.0, vuelo=.28, dentro=1.0):
    """tubo de cuello y escote: rayos desde el eje del cuello hasta el cuerpo; dentro de la cabeza se cierra. filas: (altura sobre neck01, ángulo hacia abajo)"""
    nk = c.p('neck01'); hd = c.p('head'); k = c.alto / 1.72 if c.alto > 1.45 else c.alto / 1.72 * 1.1; z = c.zona('upperarm02', 'lowerarm', 'wrist', 'finger', 'metacarpal'); no = c.zona('jaw', 'tongue', 'oris', 'levator', 'special', 'risorius'); v = c.b; o = c.malla('g', lambda f: z[f].mean() < .3 and no[f].max() < .5 and v[f, 2].min() > nk[2] - .35 * k); A = _arboles(o); borra(o); H = _arboles(*choca); G = []; T = np.linspace(0, 2 * np.pi, N, endpoint=False); ej = lambda h: nk + (hd - nk) * np.clip(h * k / (hd[2] - nk[2]), -.1, 1.3) * [1, 1, 0] + [0, 0, h * k] + np.array([0, -.004, 0])
    for h, ang in filas:
        O = Vector(ej(h)); R = []
        for t in T:
            d = Vector((np.sin(t) * np.cos(ang), -np.cos(t) * np.cos(ang), -np.sin(ang))); x = A[0].ray_cast(O, d); r = x[3] if x[0] is not None else np.nan
            if ang == 0: r = min(r if r == r else 1, (.0605 + vuelo * max(0, .030 - h)) * k * grueso) * (1 - 5.5 * max(0, h - .040))
            R.append(r)
        R = np.array(R); m = np.isnan(R); R[m] = np.nanmedian(R) if not m.all() else .06; R = (R * 2 + np.roll(R, 1) + np.roll(R, -1)) / 4 * f * (dentro if h < .02 else 1)
        for i, t in enumerate(T):
            d = Vector((np.sin(t) * np.cos(ang), -np.cos(t) * np.cos(ang), -np.sin(ang)))
            for q in H:
                x = q.ray_cast(O, d)
                if x[0] is not None and x[3] < R[i] + .012: R[i] = min(R[i], max(.02, x[3] - .012))
        G.append([np.array(O) + r * np.array([np.sin(t) * np.cos(ang), -np.cos(t) * np.cos(ang), -np.sin(ang)]) for r, t in zip(R, T)])
    G = np.array(G); F = [[a * N + b, (a + 1) * N + b, (a + 1) * N + (b + 1) % N, a * N + (b + 1) % N] for a in range(len(G) - 1) for b in range(N)]; me = bpy.data.meshes.new('cuello'); me.from_pydata(G.reshape(-1, 3).tolist(), [], F); me.update(); o = bpy.data.objects.new('cuello', me); bpy.context.collection.objects.link(o); q = me.polygons[min(N + 1, len(me.polygons) - 1)]
    if np.array(q.normal) @ ((np.array(q.center) - nk) * np.array([1., 1., 0.])) < 0: me.flip_normals()
    return o
def isla(o):
    """quita los retales sueltos que deja el corte: sin atar a nada, la simulación los tiraba al suelo"""
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    n = len(o.data.vertices); e = np.empty(len(o.data.edges) * 2, int); o.data.edges.foreach_get('vertices', e); e = e.reshape(-1, 2); k, l = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(n, n)), False); m = np.bincount(l); q = l != m.argmax()
    if q.any(): bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.verts[i] for i in np.where(q)[0]], context='VERTS'); bm.to_mesh(o.data); bm.free(); o.data.update()
def triangula_(o): bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.to_mesh(o.data); bm.free()
def grueso_de(c): return (.88 if not getattr(c, 'varon', True) else 1.0) * (1.0 if c.alto > 1.45 else .94)
def cuello65(c, baja=.11, n=130, prenda=None, holgura=.007, choca=None, grueso=None, vuelo=.28, dentro=1.0):
    """el cuello, de dentro de la cabeza a la ropa (y el escote si baja mucho). prenda: lo que tape se mete debajo"""
    grueso = grueso or grueso_de(c); arr = [(.024, 0), (.012, 0), (.0, 0)]; aba = [(-.0, x) for x in np.radians([28, 50, 66, 76]) if baja > .06 + .1 * x - .05]; H = [q for q in (prenda, choca) if q is not None]
    o = _gola(c, 48, [(h, 0) for h in np.linspace(.034, .0, 8)] + [(0, x) for x in np.linspace(.08, aba[-1][1] if aba else .3, 12)], H, grueso, vuelo=vuelo, dentro=dentro); base = _gola(c, 16, arr + aba, H, grueso, vuelo=vuelo, dentro=dentro); triangula_(base); normales_de(base, o, .6)
    z = _piel(o, base, 9999, .5, 'cuello', lambda ce, m: (m[:, 1] > 0).astype(int), 10); z.lejana = _gola(c, 6, [(.030, 0), (.0, 0)] + aba[:3 if baja > .16 else 1], H, grueso, .90, vuelo, dentro); z.lejana.hide_render = True; return z
def _de(c, l, *hs): return np.char.endswith(c.dom.astype(str), '.' + l) & empieza(c.dom, hs)
def brazo65(c, l, desde=.0, n=350, lejos=17):
    """brazo al aire con su mano, de una pieza; desde: 0 hombro, .5 codo, 1 muñeca. Las caras se gastan sobre todo en la mano"""
    s, e, m = c.p('upperarm01.' + l), c.p('lowerarm01.' + l), c.p('wrist.' + l); d1, d2 = e - s, m - e; L1, L2 = np.linalg.norm(d1), np.linalg.norm(d2); v = c.b; no = c.zona('neck', 'head', 'jaw'); t = np.maximum(np.clip(((v - s) @ d1) / L1 ** 2, -1, 1) * .5, np.where(((v - e) @ d2) / L2 ** 2 > 0, .5 + ((v - e) @ d2) / L2 ** 2 * .5, 0)); ok = _de(c, l, 'upperarm', 'lowerarm', 'shoulder', 'wrist', 'finger', 'metacarpal'); L = c.p('finger2-1.' + l) - c.p('finger5-1.' + l); pal = np.cross(-d2, L); pal /= np.linalg.norm(pal)
    o = c.malla('brazo ' + l, lambda f: (ok[f].all() and t[f].mean() > desde - .06) or (desde <= 0 and no[f].max() < .3 and np.linalg.norm(v[f].mean(0) - s - [0, 0, -.03]) < .105)); base = copia(o, 'b'); subdivide(o, 1); z = _piel(o, base, n, .7, 'brazo ' + l, lambda ce, k: (k @ pal > 0).astype(int), lejos, lupa=(c.p('finger3-1.' + l), .085, 1.3)); n3 = c.p('finger3-1.' + l); q = c.p('finger3-3.' + l); x = [(s + (e - s) * min(1, desde * 2), .042), (e, .036)] if desde < .45 else [(e + (m - e) * (desde * 2 - 1 if desde > .5 else 0), .033)]; g = c.alto / 1.72; pp, rr = zip(*x, (m, .024), (n3, .034), (q, .018)); z.lejana = _varilla(pp, np.array(rr) * g); return z
def _varilla(pts, r, k=4):
    """tubo de k lados con la punta cerrada, para el nivel lejano"""
    pts = np.array(pts, float); r = np.array(r, float); G = []
    for i, (p, a) in enumerate(zip(pts, r)):
        d = pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]; d /= np.linalg.norm(d); u = np.cross(d, [0, 1, .01]); u /= np.linalg.norm(u); w = np.cross(d, u); G += [p + a * (np.cos(t) * u + np.sin(t) * w) for t in np.arange(k) * 2 * np.pi / k + np.pi / k]
    n = len(pts); F = [[i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j] for i in range(n - 1) for j in range(k)] + [[(n - 1) * k + j for j in range(k)]]; me = bpy.data.meshes.new('varilla'); me.from_pydata([list(x) for x in G], [], F); me.update(); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('varilla', me); bpy.context.collection.objects.link(o); o.hide_render = True; return o
def pierna65(c, l, alto, bajo=.06, n=170, lejos=12):
    v = c.b; ok = _de(c, l, 'upperleg', 'lowerleg', 'foot') | (_de(c, l, 'pelvis') if alto > .8 else False); return trozo(c, 'pierna ' + l, lambda f: ok[f].all() and bajo < v[f, 2].mean() < alto, n, .55, None, lejos)
def mano65(c, l, n=230, hasta=.035, lejos=9):
    w = c.p('wrist.' + l); d = c.p('lowerarm01.' + l) - w; d /= np.linalg.norm(d); v = c.b; ok = _de(c, l, 'wrist', 'finger', 'metacarpal', 'lowerarm'); L = c.p('finger2-1.' + l) - c.p('finger5-1.' + l); pal = np.cross(d, L); pal /= np.linalg.norm(pal); o = c.malla('mano ' + l, lambda f: ok[f].all() and ((v[f] - w) @ d).mean() < hasta); base = copia(o, 'b'); subdivide(o, 1); t = _piel(o, base, n, .75, 'mano ' + l, lambda ce, m: (m @ pal > 0).astype(int), lejos, grado=.5); return t
def pie65(c, l, n=170, hasta=.13, lejos=9):
    v = c.b; ok = _de(c, l, 'foot', 'toe', 'lowerleg'); return trozo(c, 'pie ' + l, lambda f: ok[f].all() and v[f, 2].mean() < hasta, n, .6, None, lejos)
# ---------------------------------------------------------------- ropa: molde sacado del propio cuerpo, hinchado, más tubos donde la tela cuelga
def molde(c, holgura, paso=.012, tubos=(), sin=('head', 'neck', 'jaw', 'special', 'eye', 'oris', 'levator', 'temporalis', 'orbicularis', 'risorius', 'oculi', 'tongue', 'finger', 'metacarpal'), lisa=10, lisa2=5):
    """holgura(p, zona) -> metros que se separa la tela (p: posiciones de Blender en la pose actual)"""
    z = c.zona(*sin); o = c.malla('molde', lambda f: z[f].mean() < .5); og = o_orig(o); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=0); bm.to_mesh(o.data); bm.free(); activa(o); m = o.modifiers.new('s', 'SMOOTH'); m.iterations = lisa; m.factor = .5; bpy.ops.object.modifier_apply(modifier='s'); p = P(o); n = np.empty(len(p) * 3, np.float32); o.data.vertices.foreach_get('normal', n); n = n.reshape(-1, 3); ponP(o, p + n * holgura(p, lambda *h: c.zona(*h)[og])[:, None]); return volumen([o, *tubos], paso, lisa2)
def tubos_torso(c, bajo, boca, hasta, ancho=0):
    """los tubos que sólo sirven para medir la tela (rayas, botones, costuras)"""
    e = c.p('neck01')[2] / 1.465; zz = np.array([1.36, 1.26, 1.12, 1.0, .92]) * e; zz = np.r_[zz[zz > bajo + .03], bajo - .05]; t = [ajusta(c, max(z, .84 * e), .02 + ancho) for z in zz]; T = Tubo([[0, .006, 1.50 * e], [0, .008, 1.450 * e], [0, .008, 1.405 * e]] + [[0, m[1], z] for (m, _), z in zip(t, zz)], [.085, .105, .172] + [min(s[0], .26) for _, s in t], [.088, .098, .115] + [s[1] for _, s in t], k=56); mi, ci = manga(c, 'L', boca, hasta); md, cd = manga(c, 'R', boca, hasta); return [T, mi, md], ci, cd
def camisa65(c, fin, cu=None, bajo=.80, hasta=.035, torso_=(.010, .024), mangas=(.012, .022), cuello=(.063, .069), pico=0, paso=.0115, cuadros=52, dobla=.5, rigidez=18, encoge=-.015, giro1={}, mas=(), abre=ABRE, sube=(0, 0, 0), faldon=None, desde_z=1.36, fija=None, planchado=3):
    """camisa, chaqueta, blusa, cuerpo de vestido. torso_: holgura en el hombro y en la cintura; mangas: en el hombro y en el puño; faldon: (ancho x, fondo y) del bajo, para que cuelgue"""
    cu = cu or mueve(c, abre, fin, giro1=giro1, sube=sube); c.mv = np.zeros(3); c.posa(abre); e = c.p('neck01')[2] / 1.465; zc = c.p('spine03')[2]
    def hol(p, zona):
        b = zona('upperarm02', 'lowerarm', 'wrist') + .5 * zona('upperarm01'); d = np.minimum(np.linalg.norm(p - c.p('upperarm01.L'), axis=1), np.linalg.norm(p - c.p('upperarm01.R'), axis=1)); La = np.linalg.norm(c.p('wrist.L') - c.p('upperarm01.L')); m = mangas[0] + (mangas[1] - mangas[0]) * suave(.15 * La, .75 * La, d) + .004 * suave(.55 * La, La, d); t = torso_[0] + (torso_[1] - torso_[0]) * suave(1.36 * e, 1.10 * e, p[:, 2]); return np.where(b > .3, m, t)
    ex = []
    if faldon:
        m0, s0 = ajusta(c, 1.16 * e, torso_[1]); m1, s1 = ajusta(c, max(bajo, .86 * e), torso_[1]); ex.append(Tubo([[0, m0[1], 1.20 * e], [0, m0[1], 1.12 * e], [0, m1[1], bajo - .05]], [s0[0] * .92, s0[0], max(s1[0], faldon[0])], [s0[1] * .92, s0[1], max(s1[1], faldon[1])], k=56))
    o = molde(c, hol, paso, ex); tb, ci, cd = tubos_torso(c, bajo, (.08, .08, .08, .08), hasta); corta(o, (*ci[:2], .092), (*cd[:2], .092), ((0, 0, bajo), (0, 0, -1), 2)); nk = c.p('neck01'); agujero(o, (0, nk[1] + .006, 0), *[a * e for a in cuello], desde_z * e, pico=pico); tapona(o); isla(o); r = P(o); simula(o, [cu, *mas], cuadros, dobla=dobla, rigidez=rigidez, encoge=encoge, dist=.005, marca='65', fija=fija); congela(cu); c.posa(fin, giro=giro1); c.mv = np.array(sube, float); plancha(o, planchado, .4); dobladillo(o, salvo=lambda q: q[2] > 1.38 * e); return o, r, tb, cu
def pantalon65(c, cu, fin, bajo=.045, hol=(.010, .020), pernera=(.094, .078, .066), cintura=1.03, cuadros=44, dobla=.6, encoge=-.02, desde=ABRE, giro1={}, mas=(), corto=False, sube=(0, 0, 0)):
    """pantalón con caída: cadera pegada al cuerpo y perneras rectas. pernera: radio en muslo, rodilla y bajo"""
    c.mv = np.zeros(3); c.posa(desde); k = c.p('upperleg01.L')[2] / .912; zc = cintura * k
    def h(p, zona): return hol[0] + (hol[1] - hol[0]) * suave(.95 * k, .70 * k, p[:, 2])
    L = []; cor = [((0, 0, zc), (0, 0, 1), 2)]
    for l in 'LR':
        a, b, f = c.p('upperleg01.' + l), c.p('lowerleg01.' + l), c.p('foot.' + l); s = LADO[l]; d = (f - b) / np.linalg.norm(f - b)
        if corto: fin_ = a + (b - a) * ((a[2] - bajo) / (a[2] - b[2])); d = (b - a) / np.linalg.norm(b - a); L.append(Tubo([a * .75 + b * .25 + [.004 * s, 0, 0], fin_ + d * .04], pernera[:2], np.array(pernera[:2]) * 1.06, k=36))
        else: fin_ = f + d * (f[2] - bajo) / max(-d[2], .2); L.append(Tubo([a * .7 + b * .3 + [.002 * s, 0, 0], b, fin_ + d * .04], pernera, np.array(pernera) * 1.06, k=36))
        cor.append((fin_, d, .17))
    o = molde(c, h, .0115, L); corta(o, *cor); tapona(o); isla(o); r = P(o); simula(o, [cu, *mas], cuadros, dobla=dobla, rigidez=18, encoge=encoge, marca='65', dist=.004, fija=lambda p: (p[:, 2] > zc - .03).astype(float)); m, s = ajusta(c, .98 * k, .02); T = [Tubo([[0, m[1], zc + .05], [0, m[1], .82 * k]], s[0], s[1], k=48)] + [Tubo([c.p('upperleg01.' + l) + [0, 0, .02], c.p('lowerleg01.' + l), c.p('foot.' + l) + [0, 0, -.06]], .09, .09, k=32) for l in 'LR']; congela(cu) if cu.data.shape_keys else None; c.posa(fin, giro=giro1); c.mv = np.array(sube, float); plancha(o, 2, .4); dobladillo(o); (corto or bajo_pantalon(o, c, bajo)); return o, r, T
def bajo_pantalon(o, c, bajo, alto=.17, radio=.078):
    """el bajo que cae más allá del empeine o se hunde en el suelo se recoge a su altura: delante, sobre el zapato; detrás, en el talón"""
    p = P(o); L = [l for l in bordes(o) if len(l) > 8 and p[l][:, 2].mean() < .10 and np.ptp(p[l][:, 2]) < .4]
    for l in 'LR':
        k = [q for q in L if (p[q][:, 0].mean() > 0) == (l == 'L')]
        if not k: continue
        q = p[max(k, key=len)]; pie = c.p('foot.' + l); s = p[:, 0] * LADO[l] > 0; m = s & (p[:, 2] < pie[2] + alto); ce = pie[:2] + [0, -.012]; d = p[m][:, :2] - ce; f = np.arctan2(d[:, 0], -d[:, 1]); fq = np.arctan2(q[:, 0] - ce[0], ce[1] - q[:, 1]); i = np.argsort(fq); h = np.interp(f, np.r_[fq[i] - 2 * np.pi, fq[i], fq[i] + 2 * np.pi], np.tile(q[i, 2], 3)); arr = pie[2] + alto; meta = bajo * .55 + .026 * (.5 + .5 * np.cos(f)); t = np.clip((p[m][:, 2] - h) / np.maximum(arr - h, .02), 0, 1)
        z = meta + t * (arr - meta); g = suave(1, .3, t); r = np.linalg.norm(d, axis=1); r2 = np.minimum(r, radio + .012 * (np.cos(f) + .3) + .10 * t); r = r + (r2 - r) * g; cf, sf = np.cos(f), np.sin(f); pr = np.interp(z, [.03, .06, .09, .12, .17], [.128, .108, .088, .070, .052]); mi = np.where(cf > 0, 1 / np.sqrt((cf / pr) ** 2 + (sf / .054) ** 2), .052); r = np.maximum(r, mi * suave(1, .7, t)); p[m] = np.c_[ce + d / np.maximum(np.linalg.norm(d, axis=1), 1e-6)[:, None] * r[:, None], z]
    ponP(o, p); plancha(o, 1, .3)
def quien65(p, D): return np.where((D[:, 0] < 1.25) & (p[:, 2] > .84), 0, np.where(p[:, 0] > 0, 1, 2))
def prenda65(o, r, T, n, pinta, luz=.8, lejos=50, plano=.6, **k): ori = (cKDTree(P(o)), np.array(r)); z = ropa(o, r, T, n, pinta, luz, None, lejos, **{'contraste': 6, 'sub': 2, **k}); dobladillo(z.bajo, plano=max(plano, .85), vueltas=2, salvo=lambda q: q[2] > 1.38); z.ori = ori; return z
def sin_brazos(cu):
    """el cuerpo que choca con el pantalón, sin brazos: así las manos no abollan la tela"""
    o = cu.copy(); o.data = cu.data.copy(); bpy.context.collection.objects.link(o); return o
def ribete(z, cerca, eje_=(0, 0, 1), miembro='mangas', w=None, col=CLARO, cod='tela', parte='ropa', n=16, alto=.0055, gordo=.0032):
    """vivo que remata un escote o una sisa siguiendo la malla ligera de la prenda"""
    p = borde(z.bajo, np.asarray(cerca, float)); p = p[:-1] if np.linalg.norm(p[0] - p[-1]) < 1e-6 else p; p0 = p.copy(); L_ = np.linalg.norm(p - np.roll(p, 1, 0), axis=1); x = np.cumsum(L_) - L_[0]; per = L_.sum(); xx = np.linspace(0, per, 97)[:-1]; fi = np.stack([np.interp(xx, np.r_[x, per], np.r_[p[:, i], p[0, i]]) for i in range(3)], 1); from scipy.ndimage import gaussian_filter1d as g1; fi = g1(fi, 5, axis=0, mode='wrap'); fi = fi.mean(0) + (fi - fi.mean(0)) * 1.05; V = P(z.bajo); d, i = cKDTree(V).query(p0); V[i] = fi[cKDTree(fi).query(p0)[1]]; ponP(z.bajo, V); p = fi  # la malla se pega al contorno ya limpio
    t = np.linspace(0, len(p), n + 1)[:-1]; q = np.stack([np.interp(t, np.arange(len(p) + 1), np.r_[p[:, i], p[0, i]]) for i in range(3)], 1); q = (np.roll(q, 1, 0) + 4 * q + np.roll(q, -1, 0)) / 6; q = np.vstack([q, q[:1]]); m = q.mean(0); g = Tubo(q, alto, gordo, lado=eje_, k=3, n=n + 1).objeto('ribete'); lat = np.cross(np.asarray(eje_, float), [0, 1, 0] if abs(eje_[1]) < .7 else [1, 0, 0]); v = suelta(g, col, cod, 999, .6, nada, 0, lambda ce, nn: ((ce - m) @ lat > 0).astype(int), sub=0, contraste=0); v.nombre = 'ribete'; v = marca(v, parte, miembro, 0, w); hasattr(z, 'ori') and setattr(v, 'ori', z.ori); return v
def tapa_ropa(o, r, encima, margen=.05):
    """quita la tela que no se ve bajo otra prenda. encima: altura del borde de la de fuera"""
    return esconde(o, r, lambda p: p[:, 2] > encima + margen)
def cuello_vuelto(c, prenda, col=CLARO, cod='tela', pie=.030, cae=.050, punta=.012, abre=22, fuera=.019, choca=None, piel=None, sube=.0, radio=1.0, parte='ropa', cierra=False, luz=.8):
    """cuello de camisa: tira de pie, doblez y pala con picos, por encima de la tela y por fuera del cuello"""
    from scipy.ndimage import gaussian_filter1d as g1; n = c.p('neck01'); k = c.alto / 1.72 if c.alto > 1.45 else .8; A = _arboles(prenda, choca); Pi = _arboles(piel) if piel is not None else []; bo = borde(prenda, n + [0, 0, .01]); m = bo.mean(0); f = np.degrees(np.arctan2(bo[:, 0] - m[0], -(bo[:, 1] - m[1]))); i = np.argsort(f); f = f[i]; bo = bo[i]; T = np.linspace(abre, 360 - abre, 55); T_ = (T + 180) % 360 - 180; ru = np.stack([np.interp(T_, np.r_[f - 360, f, f + 360], np.tile(bo[:, j], 3)) for j in range(3)], 1); ru = g1(ru, 2.5, axis=0, mode='nearest'); cen = m; rad = ru - cen; rad[:, 2] = 0; rad /= np.linalg.norm(rad, axis=1)[:, None]; q = np.minimum(T - abre, 360 - abre - T) / 180; d_ = np.exp(-(q / .075) ** 2)
    perfil = [(-.010, -.006), (-.002, pie * .55), (.000, pie), (.006, pie + .004), (.012, pie - .002), (.016, pie - cae * .5), (fuera, pie - cae)]; F = []
    for j, (a, h) in enumerate(perfil): pu = punta * d_ * max(0, (j - 4) / 2); F.append(ru + rad * (a * k * radio) + np.array([0, 0, 1]) * (h + sube) * k + np.stack([0 * pu, -.35 * pu, -pu], 1) + np.array([0, 0, -.012 * k]) * (d_ * (j > 1))[:, None])
    G = np.array(F); zt = P(piel)[:, 2].max() - .006 if piel is not None else 9
    for j, ab in enumerate((0, .55, .92, 1, .86, .40, .0)):  # hacia el cuello
        for a in range(G.shape[1]):
            p = G[j, a]; e = cen * [1, 1, 0] + [0, 0, min(p[2], zt)]; r = (p - e) * [1, 1, 0]; lr = np.linalg.norm(r); u = r / max(lr, 1e-6); x = [t.ray_cast(Vector(e), Vector(u)) for t in Pi]; x = [q_[3] for q_ in x if q_[0] is not None]
            if x: me = max(x) + (.0055 + .0014 * j + .010 * d_[a]) * k; G[j, a] = p - u * max(0, lr - me) * ab * (1 - .25 * d_[a])
    fr_ = np.clip(np.cos(np.radians(T)), 0, 1)[:, None]; D = rad * (.22 + .60 * fr_) + np.array([0, 0, 1]) * (.95 - .45 * fr_)
    for it in range(3):
        for a in range(G.shape[1]):
            hueco = 0
            for j in range(7):
                p = G[j, a]; e = cen * [1, 1, 0] + [0, 0, p[2]]; r = p - e; lr = np.linalg.norm(r); u = r / max(lr, 1e-6)
                for t in Pi:  # por fuera de la piel
                    x = t.ray_cast(Vector(e), Vector(u))
                    if x[0] is not None: hueco = max(hueco, x[3] + .006 + .0012 * j - lr)
                if hueco > 0: G[j, a] = p + u * hueco
                if j > 3:
                    for t in A:  # y por encima de la tela
                        x = t.ray_cast(Vector(G[j, a] + D[a] * .12), Vector(-D[a]), .12)
                        if x[0] is not None: b_ = np.array(x[0]) + D[a] * .005 - G[j, a]; b_n = np.linalg.norm(b_); G[j, a] += b_ * min(1, .022 / max(b_n, 1e-6))
        G = g1(G, 1.2, axis=1, mode='nearest') if it < 2 else np.concatenate([G[:5], g1(G[5:], 1.6, axis=1, mode='nearest') + D * .003])
    def tira(G):
        M_, N_ = G.shape[:2]; Fc = [[a * N_ + b, a * N_ + b + 1, (a + 1) * N_ + b + 1, (a + 1) * N_ + b] for a in range(M_ - 1) for b in range(N_ - 1)]; me = bpy.data.meshes.new('cuello'); me.from_pydata(G.reshape(-1, 3).tolist(), [], Fc); me.update(); o = bpy.data.objects.new('cuello', me); bpy.context.collection.objects.link(o); q = o.data.polygons[len(Fc) - N_ // 2]; o.data.flip_normals() if np.array(q.normal) @ (np.array(q.center) - cen) < 0 else None; return o
    base = tira(G[[0, 2, 3, 5, 6]][:, ::3]); o = tira(G); subdivide(o, 1); p = P(o); C = np.broadcast_to(hexa(col), (len(p), 3)) if isinstance(col, str) else col(p); color(o, C); pliegues(o, 2, (2, 5), (.7, 1.1)); viste(o, liso('cuello_' + str(cod), cod)); b = reduce_a(base, 999); borra(base); alisa(b, 70); return marca(Pieza(o, b, luz, lambda ce, nn: ((ce - cen) * nn).sum(1) > 0, None, 0, .008, 'cuello camisa'), parte)
def choque(c, fin, giro1={}, sube=(0, 0, 0), cuadros=(3, 26), sin=('upperarm', 'lowerarm', 'wrist', 'finger', 'metacarpal')):
    """el cuerpo que se mueve de la pose de probarse a la final, sin los brazos (o lo que diga sin): así no abollan la falda ni el pantalón"""
    z = c.zona(*sin); de = c.malla; c.malla = lambda n, elige=None, *a, **k: de(n, lambda f: z[f].mean() < .5 and (elige is None or elige(f)), *a, **k)
    try: return mueve(c, ABRE, fin, giro1=giro1, sube=sube, cuadros=cuadros)
    finally: del c.malla
def falda65(c, fin, z0, z1, bajo=(.22, .19), n=9, amp=.03, hol=(.006, .02), mas=(), cuadros=54, dobla=.9, encoge=-.01, giro1={}, sube=(0, 0, 0), cu_=(3, 26), cu=None, paso=.012, medio=None):
    """falda: pegada en la cintura (z0) y suelta hasta z1. bajo: semiejes abajo; medio: (z, ax, ay) a mitad de camino"""
    cu = cu or choque(c, fin, giro1, sube, cu_); c.mv = np.zeros(3); c.posa(ABRE); hp = c.p('upperleg01.L')[2]; zz = [z0 + .05, z0, *np.linspace(z0, hp - .04, 5)[1:]]; q = [ajusta(c, max(z, hp - .04), hol[0] + (hol[1] - hol[0]) * min(1, max(0, (z0 - z) / .12)), TRONCO + ('upperleg',)) for z in zz]
    C = [[0, a[0][1], z] for a, z in zip(q, zz)]; A = [a[1][0] for a in q]; B = [a[1][1] for a in q]; m = [medio] if medio else []
    for z, a, b in [*m, (z1 - .05, *bajo)]: C.append([0, .0, z]); A.append(max(a, A[-1] * .96)); B.append(max(b, B[-1] * .92))
    T = Tubo(C, A, B, k=80, ondas=lambda t, f: 1 + amp * suave(.10, .8, t) * np.cos(n * f + 1 + .8 * np.sin(2 * f)) + amp * .5 * suave(.3, 1, t) * np.cos((n // 2 + 1) * f)); o = volumen([T], paso, 2); corta(o, ((0, 0, z1), (0, 0, -1), 2), ((0, 0, z0), (0, 0, 1), 2)); r = P(o); simula(o, [cu, *mas], cuadros, dobla=dobla, rigidez=15, encoge=encoge, dist=.005, marca='65', fija=lambda p: (p[:, 2] > z0 - .03).astype(float)); congela(cu) if cu.data.shape_keys else None; c.posa(fin, giro=giro1); c.mv = np.array(sube, float); plancha(o, 2, .4); piso = getattr(c, 'piso', None); p = P(o); piso and ponP(o, np.c_[p[:, :2], np.where(p[:, 2] < piso, piso - .035 * (1 - np.exp(-(piso - p[:, 2]) / .035)), p[:, 2])]); dobladillo(o); return o, r, [T], cu  # piso: sentada, la falda no cuelga en pico más abajo de ahí
def cuerpo65(c, n=1500, quita=None, lejos=70):
    """el cuerpo al aire (playa), del cuello a los pies y sin manos. quita(centros) -> True donde lo tapa el bañador"""
    v = c.b; no = c.zona('head', 'jaw', 'tongue', 'oris', 'levator', 'special', 'risorius', 'eye', 'temporalis', 'orbicularis', 'oculi'); ma = c.zona('finger', 'metacarpal', 'wrist'); br = c.zona('upperarm', 'lowerarm', 'wrist', 'finger', 'metacarpal'); w = {l: c.p('wrist.' + l) for l in 'LR'}; d = {l: (w[l] - c.p('lowerarm01.' + l)) / np.linalg.norm(w[l] - c.p('lowerarm01.' + l)) for l in 'LR'}
    def el(f):
        ce = v[f].mean(0)
        if no[f].max() > .22 and ce[2] > c.p('neck01')[2] + .029 * c.alto / 1.72: return False
        if ma[f].mean() > .2 and any((ce - w[l]) @ d[l] > .010 and np.linalg.norm(ce - w[l]) < .3 for l in 'LR'): return False
        return not (quita is not None and br[f].max() < .4 and quita(ce))
    return trozo(c, 'piel', el, n, .55, lambda ce, m: (m[:, 1] > 0).astype(int), lejos)
def ceñida(c, elige, holgura, n, pinta, corta_=(), lisa=8, lejos=24, nombre='banador', luz=.8, T=None, sub=1):
    """prenda de punto pegada al cuerpo: elige(centro, i de vértices) -> bool, holgura(p) -> m"""
    o = c.malla(nombre, elige); og = P(o).copy(); subdivide(o, 1); activa(o); bpy.ops.object.shade_smooth(); m = o.modifiers.new('s', 'SMOOTH'); m.iterations = lisa; m.factor = .5; bpy.ops.object.modifier_apply(modifier='s'); p = P(o); nn = np.empty(len(p) * 3, np.float32); o.data.vertices.foreach_get('normal', nn); ponP(o, p + nn.reshape(-1, 3) * holgura(p)[:, None]); [corta(o, q) for q in corta_]; dobladillo(o, vueltas=8, plano=.5); return prenda65(o, P(o).copy(), T or [Tubo([[0, 0, 1.6], [0, 0, 0]], .2, .15)], n, pinta, luz, lejos, plano=.3)
def mete_bajo(z, prendas, d=.011, busca=.03):
    """la malla ligera de la piel se hunde un centímetro donde la tapa una prenda: así no asoma entre los triángulos"""
    A = _arboles(*prendas); o = z.bajo; p = P(o); n = np.empty(len(p) * 3, np.float32); o.data.vertices.foreach_get('normal', n); n = n.reshape(-1, 3); q = p.copy()
    for i in range(len(p)):
        if any((lambda x: x[0] is not None)(t.ray_cast(Vector(p[i] - n[i] * busca), Vector(n[i]), 2 * busca)) for t in A): q[i] -= n[i] * d
    ponP(o, q); return z
def cinta(c, x, z0, ancho=.022, n=9, alza=.012, detras=.06):
    """tirante: tira que sube por el pecho, pasa el hombro y baja por la espalda pegada al cuerpo"""
    ca = c.zona('head', 'jaw', 'tongue', 'oris', 'levator', 'special', 'risorius', 'eye', 'temporalis', 'orbicularis', 'oculi', 'upperarm', 'lowerarm', 'wrist', 'finger', 'metacarpal'); A = _arboles(c.malla('t', lambda f: ca[f].max() < .5)); s = c.p('upperarm01.L'); O = np.array([x, s[1], z0 - .01]); V = []
    for t in np.linspace(-.12, np.pi + detras * 2, n):
        d = np.array([0, -math.cos(t), max(math.sin(t), -.3)]); d /= np.linalg.norm(d); h = [a.ray_cast(Vector(O + d * .30), Vector(-d)) for a in A]; h = [q for q in h if q[0] is not None]; r_ = .30 - h[0][3] if h else .1
        for w in (-1, 1): V.append(O + d * (r_ + alza) + [w * ancho / 2, 0, 0])
    F = [[2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2] for i in range(n - 1)]; me = bpy.data.meshes.new('tirante'); me.from_pydata([list(q) for q in V], [], F); me.update(); o = bpy.data.objects.new('tirante', me); bpy.context.collection.objects.link(o); me.flip_normals() if sum(np.array(q.normal) @ (np.array(q.center) - O) for q in me.polygons) < 0 else None; return o
def cajas(L):
    """cajas (x0,y0,z0,x1,y1,z1[,giro x]) en una sola malla"""
    V = []; F = []
    for q in L: a = np.array(q[:3]); b = np.array(q[3:6]); k = len(V); V += [[(a if i == 0 else b)[0], (a if j == 0 else b)[1], (a if l == 0 else b)[2]] for l in (0, 1) for j in (0, 1) for i in (0, 1)]; F += [[k + t for t in f] for f in ((0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (1, 3, 7, 5), (3, 2, 6, 7), (2, 0, 4, 6))]
    me = bpy.data.meshes.new('cajas'); me.from_pydata(V, [], F); me.update(); o = bpy.data.objects.new('cajas', me); bpy.context.collection.objects.link(o); return o
def silla65(c, z=None, color_='#5a3a20', asiento='#b9975c', atras=.0):
    """silla de enea bajo el que está sentado"""
    h = (c.p('upperleg01.L') + c.p('upperleg01.R')) / 2; v = c.b[c.cuerpo]; k = (abs(v[:, 0]) < .16) & (abs(v[:, 1] - h[1]) < .10) & (v[:, 2] < h[2]); s = z if z is not None else v[k][:, 2].min() + .008; suelo_ = v[:, 2].min(); y1 = h[1] + .15 + atras; y0 = y1 - .40; L = [(-.21, y0, s - .035, .21, y1, s)] + [(x, y, suelo_, x + .034, y + .034, s) for x in (-.21, .176) for y in (y0, y1 - .034)] + [(x, y1 - .034, s, x + .034, y1, s + .47) for x in (-.21, .176)] + [(-.18, y1 - .026, s + a, .18, y1 - .010, s + a + .055) for a in (.18, .38)] + [(-.19, y0 + .008, suelo_ + .16, .19, y0 + .026, suelo_ + .185), (-.19, y1 - .024, suelo_ + .2, .19, y1 - .008, suelo_ + .225)] + [(x, y0 + .02, suelo_ + .22, x + .018, y1 - .02, suelo_ + .24) for x in (-.202, .184)]
    o = cajas(L); se = lambda p: (hexa(color_) * (1 + .12 * np.sin(p[:, 2] * 90 + p[:, 0] * 300))[:, None]) * np.where((abs(p[:, 2] - s) < .001) & (abs(p[:, 0]) < .2099) , 1, 1)[:, None]
    z_ = suelta(o, se, 'mate', 999, .6, sub=0, contraste=0, lejos=34, etiq=lambda ce, n: np.where(abs(n[:, 0]) > .7, 0, np.where(abs(n[:, 1]) > .7, 1, 2))); z_.nombre = 'silla'; me = z_.alto.data
    q = cajas([(-.185, y0 + .025, s, .185, y1 - .035, s + .006)]); R = lambda p: hexa(asiento) * (1 - .25 * (np.sin(np.maximum(abs(p[:, 0]) * 1.05, abs(p[:, 1] - (y0 + y1) / 2)) * 2 * np.pi / .012) > .3))[:, None]; subdivide_(q, 5); a = suelta(q, R, 'mate', 12, .6, sub=0, contraste=0, lejos=0, etiq=lambda ce, n: np.zeros(len(ce), int)); return [marca(z_, 'nada', 'tronco'), marca(a, 'nada', 'tronco')]
def subdivide_(o, n): bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=2 ** n - 1, use_grid_fill=True); bm.to_mesh(o.data); bm.free()
# ---------------------------------------------------------------- huesos
GR = {'pierna': ('upperleg', 'lowerleg', 'foot', 'toe'), 'pantorrilla': ('lowerleg', 'foot', 'toe'), 'pie': ('foot', 'toe'), 'brazo': ('upperarm', 'lowerarm', 'wrist', 'metacarpal', 'finger'), 'antebrazo': ('lowerarm', 'wrist', 'metacarpal', 'finger'), 'mano': ('wrist', 'metacarpal', 'finger')}
def huesos(c, abre=ABRE):
    """pesos de cada hueso sobre el cuerpo y tres árboles para buscarlos: la postura final, la misma sin brazos y la de probarse la ropa. Deja a c en esta última"""
    q = c.cuerpo; W = {}; tot = np.maximum(c.W.sum(1)[q], 1e-6); w = lambda ok: c.W[:, [i for i, h in enumerate(c.hue) if ok(h)]].sum(1)[q] / tot
    for l in 'LR':
        for g, hs in GR.items(): W[g + l] = w(lambda h: h.startswith(hs) and h.endswith('.' + l))
    v = c.v[q] + g2inv(c.mv); sb = np.nonzero(W['brazoL'] + W['brazoR'] < .1)[0]; mv = c.mv; T = [cKDTree(v), cKDTree(v[sb])]; c.mv = np.zeros(3); c.posa(abre); T.append(cKDTree(c.v[q])); c.mv = mv; return T, W, sb
g2inv = lambda v: np.array([v[0], v[2], -v[1]])
def rig_de(z, p, H, z_hk, z_nk):
    """octetos (n,3) y tercer peso (n,) de unos puntos en ejes web"""
    T, W, sb = H; m = z.miembro; n = len(p); modo = 2 if m in ('mangas', 'falda') and hasattr(z, 'ori') else 1 if m in ('piernas', 'pierna_L', 'pierna_R') else 0
    if modo == 2: b_ = z.ori[0].query(np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1))[1]; r0 = z.ori[1][b_]; pq = np.stack([r0[:, 0], r0[:, 2], -r0[:, 1]], 1)
    else: pq = p
    d, i = T[modo].query(pq, 10); i = sb[i] if modo == 1 else i; w = 1 / (d + .008) ** 2; w /= w.sum(1)[:, None]; g = lambda k: (W[k][i] * w).sum(1); mi = np.zeros(n, int); a = np.zeros((n, 3))
    if z.w is not None: mi[:] = MIEMBRO[m or 'tronco']; a = np.broadcast_to(np.asarray(z.w(p) if callable(z.w) else z.w, float), (n, 3)).copy()
    elif m == 'cabeza': mi[:] = 6; a[:, 0] = 1
    elif m == 'cuello': mi[:] = 6; hy, ny = z_nk; a[:, 0] = suave(ny - .01, hy, p[:, 1])
    elif m == 'tronco': pass
    else:
        B = np.stack([g('piernaL'), g('piernaR'), g('brazoL'), g('brazoR')], 1); hy, ky = z_hk
        if m in ('pierna_L', 'pierna_R', 'brazo_L', 'brazo_R'): k = np.full(n, MIEMBRO[m] - 1)
        elif m == 'mangas': B[:, :2] = 0; k = B.argmax(1)
        elif m == 'piernas': k = np.where(p[:, 0] > 0, 0, 1)  # perneras
        elif m == 'falda': B[:, :2] = 0; k = B.argmax(1)
        else: k = B.argmax(1)
        l = np.where(k % 2 == 0, 'L', 'R'); pi = k < 2; v = B[np.arange(n), k]; s1 = np.where(k == 0, g('pantorrillaL'), np.where(k == 1, g('pantorrillaR'), np.where(k == 2, g('antebrazoL'), g('antebrazoR')))); s2 = np.where(k == 0, g('pieL'), np.where(k == 1, g('pieR'), np.where(k == 2, g('manoL'), g('manoR')))); a = np.stack([v, s1, s2], 1); mi = k + 1; a[:, 2] *= m != 'piernas'; cr = pi & (p[:, 1] > ky + .1); a[:, 0] = np.where(cr, a[:, 0] * suave(-.005, .055, np.abs(p[:, 0]) + .06 * suave(hy - .10, hy - .30, p[:, 1])), a[:, 0])
        if m == 'falda': f = (v < .30); mi = np.where(f, 5, mi); a[f] = 0; a[f, 0] = suave(hy + .03, ky + .10, p[f, 1])
        else: f = v < .02; mi = np.where(f, 0, mi); a[f] = 0
        no = np.isin(mi, z.quietos if hasattr(z, 'quietos') else []); a[no] = 0; mi[no] = 0
    z_ = PARTE[z.parte]; return np.stack([z_ * 8 + mi + 64 * z.tocado, np.round(np.clip(a[:, 0], 0, 1) * 255), np.round(np.clip(a[:, 1], 0, 1) * 255)], 1).astype(int), np.clip(a[:, 2], 0, 1)
def rig_tipo(c, caras, ropa2=('#4a4742',), toca=('#c9b27a',), zancada=None, brazos=(1, 1), cabeza=1.0, tocados=0, sin_tocado=.5, panza=.5, sentado=False, vara=1.0):
    j = lambda h: (c.j(h + '.L') + c.j(h + '.R')) / 2 + g2inv(c.mv); H, K, A, S, E = (j(h) for h in ('upperleg01', 'lowerleg01', 'foot', 'upperarm01', 'lowerarm01')); N = c.j('head') + g2inv(c.mv); L = 0 if sentado else (zancada or 1.337 * (H[1] / .90)); r = lambda v: [round(float(x), 4) for x in v]; h3 = lambda h: [round(int(h[i:i + 2], 16) / 255, 3) for i in (1, 3, 5)]
    return dict(j=r([H[1], H[2], K[1], K[2], A[1], A[2], S[1], S[2], E[1], E[2], N[1], N[2]]), zancada=round(L, 3), brazos=list(brazos), cabeza=cabeza, tocados=tocados, sin=sin_tocado, panza=panza, vara=vara, caras=list(caras), ropa2=[h3(h) for h in ropa2], toca=[h3(h) for h in toca])
# ---------------------------------------------------------------- final
def saca65(o): p, n, uv, t = saca(o); return p, n, uv, t
def junta_mano(piezas):  # las dos manos (o los dos pies, zapatos...) comparten trozo de foto: la derecha es la izquierda en espejo
    pass
def entrega65(id, c, piezas, rig, cabezas=None, lado=512, sombra=.58, lejos=215, pelo='hombre', grosor=.010, n_cara=1500, hunde=None, lleva=(0, 0, 0)):
    arr = [z.alto for z in piezas if getattr(z, 'miembro', None) == 'mangas' and z.nombre.startswith('prenda')]; [mete_bajo(z, arr, .012, .028) for z in piezas if arr and getattr(z, 'miembro', None) == 'piernas']  # el pantalón no asoma por la camisa o la chaqueta
    from PIL import Image
    for z in piezas:
        if 'sombra' not in z.alto.data.attributes: z.alto.data.attributes.new('sombra', 'FLOAT', 'POINT').data.foreach_set('value', np.ones(len(z.alto.data.vertices), np.float32))
        z.parte = getattr(z, 'parte', 'nada'); z.miembro = getattr(z, 'miembro', None); z.tocado = getattr(z, 'tocado', 0); z.w = getattr(z, 'w', None)
    desdobla2(piezas, lado); di('desdoblado'); f = hornea2(piezas, lado, sombra, 40); di('horneado'); lej = lejano(piezas, lejos); ca = [(q[0] + g2inv(c.mv), *q[1:]) for q in cabeza65(c, pelo, grosor, n_cara, hunde=hunde, cuello=next((z.alto for z in piezas if z.nombre == 'cuello'), None))] if cabezas is None else cabezas; hk = [(c.j(h + '.L')[1] + c.j(h + '.R')[1]) / 2 + c.mv[2] for h in ('upperleg01', 'lowerleg01')]; nk = [c.j(h)[1] + c.mv[2] for h in ('head', 'neck01')]; H = huesos(c, getattr(c, 'abre', ABRE)); niv = []; zc = marca(Pieza.__new__(Pieza), 'cara', 'cuello')
    for k, L in enumerate(([(z, z.bajo) for z in piezas], lej)):
        q = dict(p=[], n=[], uv=[], i=[], r=[], cara=0); W = []; b = 0; cuenta = {}
        def mete(p, n, uv, t, z):
            nonlocal b
            mal = ~np.isfinite(n).all(1) | (np.linalg.norm(np.nan_to_num(n), axis=1) < .1); n = np.where(mal[:, None], [0, 1, 0], np.nan_to_num(n)); uv = np.nan_to_num(uv); r, w = rig_de(z, p, H, hk, nk); p = p + g2inv(lleva); q['p'] += np.round(p, 4).ravel().tolist(); q['n'] += np.round(n, 3).ravel().tolist(); q['uv'] += np.round(uv, 5).ravel().tolist(); q['i'] += (np.asarray(t) + b).ravel().tolist(); q['r'] += r.ravel().tolist(); W.extend(np.round(w, 3).tolist()); b += len(p)
        if ca: p, n, uv, t = ca[k]; mete(p, n, uv, t, zc); cuenta['cara'] = len(t)
        for z, o in L: p, n, uv, t = saca(o); mete(p, n, uv, t, z); cuenta[z.nombre] = cuenta.get(z.nombre, 0) + len(t)
        q['w'] = W; niv.append(q); print(id, 'lejos' if k else 'cerca', len(q['i']) // 3, 'tri', b, 'vert', cuenta, flush=True)
    dy, dz = g2inv(lleva)[1:]; rig['j'] = [round(v + (dy, dz)[i % 2], 4) for i, v in enumerate(rig['j'])]
    d = f'{RAIZ}/gen/modelos/{id}'; os.makedirs(d, exist_ok=True); f = np.clip(f * 255 + .5, 0, 255).astype(np.uint8); Image.fromarray(f[..., :3]).save(d + '/foto.webp', quality=92, method=4); Image.fromarray(f[..., 3]).save(d + '/codigo.webp', quality=90); a = np.array(niv[0]['p']).reshape(-1, 3); json.dump(dict(id=id, lado=lado, tri=[len(q['i']) // 3 for q in niv], caja=[a.min(0).round(3).tolist(), a.max(0).round(3).tolist()], rig=rig, niveles=niv), open(d + '/malla.json', 'w')); di('guardado', id)
