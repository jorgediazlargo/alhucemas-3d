# Citroën DS (modelo de mauro.zampaoli, un DS de 1968 oxidado): se queda la forma; la foto es nueva, sin óxido, con morro de 1962-67 (un faro redondo por lado), techo claro y chapa casi blanca para tomar el color de cada copia.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from taller import *
limpia(); o = carga(COCHES + 'citroen-ds.glb'); encaja(o, largo=4.84); fu = Fuente(o); L, lo, hi = fu.islas(); H = .01; tr = lambda i: limpiaM(fu.V, fu.F[L == i])
def media(m, n): V, F = m; import bmesh; o = obj(V, F, 'x'); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=.002); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(1, 0, 0), clear_inner=True); bm.to_mesh(o.data); bm.free(); reduce(o, n, .001); r = arr(o); bpy.data.objects.remove(o); return limpiaM(*r)
busca = lambda *c: int(np.argmin(np.abs(np.hstack([lo, hi]) - np.array(c)).sum(1))); PD, PT, TD, TT, TROMPA = busca(-.87, -2.39, .37, .87, -1.83, .57), busca(-.79, 2.03, .32, .79, 2.34, .44), busca(.36, -2.42, .30, .42, -2.06, .45), busca(.36, 2.06, .25, .42, 2.42, .40), busca(.53, .76, 1.13, .62, 1.31, 1.31)
pd_, pt_ = media(tr(PD), 170), media(tr(PT), 90); tope = junta(media(tr(TD), 34), media(tr(TT), 34)); k = L == np.argmax(np.bincount(L)); fu.F, fu.mat, fu.uv = fu.F[k], fu.mat[k], fu.uv[k]; fu.haz()
VDEL = [(-.572, .985), (-.312, 1.372), (.0, 1.376), (.30, 1.362), (.462, 1.340), (.402, .962)]; VTRA = [(.458, .955), (.518, 1.332), (.80, 1.282), (.918, 1.238), (1.036, .945)]; PANEL = [(.950, 1.245), (1.068, .952), (1.285, .945), (1.20, 1.13), (1.12, 1.20)]
LUNA = [(-.5, -.848), (0, -.848), (.2, -.825), (.3, -.80), (.4, -.765), (.5, -.71), (.60, -.625), (.625, -.59), (.548, -.335), (.5, -.36), (.4, -.45), (.3, -.49), (-.5, -.52)]; ZAGA = [(-.5, 1.672), (0, 1.672), (.2, 1.652), (.3, 1.617), (.4, 1.557), (.5, 1.457), (.585, 1.335), (.54, 1.27), (.47, 1.22), (.4, 1.24), (.2, 1.28), (-.5, 1.30)]
PASO = [(-1.88, .0), (-1.875, .42), (-1.80, .56), (-1.70, .645), (-1.55, .685), (-1.45, .685), (-1.33, .655), (-1.25, .58), (-1.17, .44), (-1.10, .28), (-1.08, 0)]
Y1 = 2.5; M = {l: mapa(fu.bvh, l, *c, H)[:3] for l, c in {'x+': (-Y1, Y1, 0, 1.56), 'y-': (-.1, 1.0, 0, 1.56), 'y+': (-.1, 1.0, 0, 1.56), 'z+': (-.1, 1.0, -Y1, Y1)}.items()}
a, b, D = M['x+']; aa, bb = np.meshgrid(a, b); m = (dpol(aa, bb, PASO) > -.015) & (bb < .8); D[m] = np.nan; D[:] = rellena(D, m); v = np.maximum(np.maximum(dpol(aa, bb, VDEL), dpol(aa, bb, VTRA)), dpol(aa, bb, PANEL)); D -= .008 * suave(v, 0, .012)
a, b, D = M['y+']; aa, bb = np.meshgrid(a, b); m = (aa < .74) & (bb > .40) & (bb < .62); D[m] = np.nan; D[:] = rellena(D, m)
for l in M: M[l] = (*M[l][:2], sin_huecos(M[l][2])); D = M[l][2]; D[:] = np.where(np.isfinite(D), nd.median_filter(np.nan_to_num(D), 3), np.nan)
for l, y0 in (('y-', -9), ('y+', 9)): D = M[l][2]; q = np.zeros_like(D, bool); q[:int(.45 / H)] = True; D[q & ~np.isfinite(D)] = y0
suelo = lambda Y: np.interp(Y, [-2.2, -1.9, -1.1, .5, 1.4, 2.1], [.30, .245, .272, .295, .325, .36])
campo = talla(M, (1.0, -Y1, Y1, 0, 1.56), H, 1.3, lambda X, Y, Z: np.minimum(np.maximum(-dpol(Y, Z, PASO), .56 - X), Z - suelo(Y)))
sb = lambda x, y, w: w < float(suelo(y)) + .012 and x < .6
(V, F), _ = piel(campo, 1750, quita=sb); lejosC = lejana(campo, suelo, alto=.05); os_ = parte_bajos(V, F, lambda y, w: dpol(y, w, PASO))
P1 = [(-.60, .955), (-.70, .905), (-.86, .895), (-.892, .80), (-.885, .60), (-.845, .43), (-.812, .28)]; P2 = [(.408, .955), (.393, .75), (.40, .55), (.42, .42), (.458, .29)]; P3 = [(1.112, .94), (1.105, .75), (1.12, .52), (1.158, .32)]; techo = lambda X, Y: np.interp(Y, [-.6, -.3, .3, .5, .8, .92, 1.2, 1.4], [1.383, 1.383, 1.373, 1.347, 1.293, 1.252, 1.14, 1.19])
def chapa(P, N):
    X, Y, Z = P.T; c = chapa_blanca(P, N, .45); k = np.full(len(P), .5); lat = N[:, 0] > .35; ar = N[:, 2] > .45; de = (N[:, 1] < -.35) & (Y < -1.7); at = (N[:, 1] > .3) & (Y > 1.7)
    for j in (P1, P2, P3): raya(c, np.where(lat & (Z < .96), dlin(Y, Z, j), 9), .0038)
    raya(c, np.where(~lat & (Y > 1.40), dlin(Y, X, [(1.42, .49), (1.75, .475), (2.05, .485), (2.22, .50), (2.4, .50)]), 9), .0038); raya(c, np.where(ar & (Y < -.80), dlin(Y, X, [(-.80, .665), (-1.0, .655), (-1.4, .60), (-1.8, .50), (-2.12, .38), (-2.24, .30)]), 9), .0038); raya(c, np.where(ar & (X < .60), np.abs(Y + .905 - .25 * X ** 2), 9), .0038)
    d = dpol(X, Y, LUNA); luna = (Y < -.25) & (Z > .95) & ~(lat & (dpol(Y, Z, VDEL) > -.03)); e = np.where(luna, np.minimum(d, 1.379 - Z), -9); d2 = dpol(X, Y, ZAGA); zaga = (Y > 1.1) & (Z > .90); e2 = np.where(zaga, np.minimum(d2, 1.186 - Z), -9)
    # techo claro de fibra
    t = ((Z > techo(X, Y)) | (luna & (Z >= 1.379)) | (zaga & (Z >= 1.186) & (X < .60))) & (Y > -.62) & (Y < 1.42) & (e < -.004) & (e2 < -.004); g = .74 + .06 * ruido(P, .2, 4); g = g * (1 - .10 * np.exp(-((X - .105) / .012) ** 2)); c[t] = (g[:, None] * A(1, .995, .965))[t]; k[t] = .7; raya(c, np.where((Y > -.6) & (Y < 1.35), np.abs(Z - techo(X, Y)), 9), .006, .6)
    cr, _ = cromo(P, N)
    # cristales con junta fina y montantes de acero
    for e_, u, v, ex, se in ((e, X, Z, [(.36, 1.09, .42, .16, (.24, .13, .10))], 3), (e2, X, Z, [(.32, .99, .62, .12, (.24, .13, .10))], 6)):
        j = (e_ > -.012) & (e_ <= 0); c[j] = cr[j] * .8 + .1; k[j] = 1.; j = (e_ > 0) & (e_ < .006); c[j] = .05; k[j] = 1.; g = e_ >= .006; c[g], k[g] = cristal(P[g], u[g], v[g], e_[g], se, ex)
    cint = lat & (Y > -.60) & (Y < 1.30) & (np.abs(Z - np.interp(Y, [-.6, .3, .6, 1.1, 1.3], [.968, .940, .932, .928, .935])) < .014); c[cint] = cr[cint] * .6 + .32; k[cint] = 1.
    q = lat & (Z > .95) & (Z < techo(X, Y)) & (Y > -.62) & (Y < 1.30) & (e < -.012) & (e2 < -.012); c[q] = (cr * .5 + .20)[q]; k[q] = 1.; s = q & (dpol(Y, Z, PANEL) > 0); c[s] = (.60 + .17 * np.sin((Y[s] + .35 * Z[s]) * 2 * np.pi / .026))[:, None]; k[s] = 1.
    for pol, ex in ((VDEL, [(.20, 1.06, .20, .32, (.24, .13, .10)), (-.24, 1.07, .035, .20, (.10, .10, .10))]), (VTRA, [(.86, 1.02, .24, .24, (.24, .13, .10))])): d = np.where(lat, dpol(Y, Z, pol, .012), -9); j = (d > 0) & (d < .006); c[j] = .05; k[j] = 1.; g = d >= .006; c[g], k[g] = cristal(P[g], Y[g], Z[g], d[g], 5, ex)
    # rejilla bajo el morro, piloto redondo y escudo
    t = de & (X < .42) & (np.abs(Z - .335) < .028) & (Y < -2.0); c[t] = .06; k[t] = 0; r = np.hypot(X - .625, Z - .525); t = at & (r < .050); c[t] = np.where(r[t, None] > .040, A(.78, .79, .79), A(.60, .045, .045) * (1.15 - 9 * r[t, None]) * (.85 + .15 * np.sin(X[t, None] * 330))); k[t] = 1.; t = at & (r >= .05) & (r < .056); c[t] *= .55
    t = at & (np.abs(X) < .05) & (np.abs(Z - .70 + np.abs(X) * .9 - .012) < .007) | at & (np.abs(X) < .05) & (np.abs(Z - .675 + np.abs(X) * .9 - .012) < .007); c[t] = A(.80, .66, .28); k[t] = 1.
    s = (dpol(Y, Z, PASO) > .012) & (Z < .8) & (N[:, 0] < .75) | (N[:, 2] < -.75) & (Z < .5); c[s] = A(.085, .08, .075); k[s] = 0; return c, k
# ---- piezas nuevas
R = .305; LL = .205; rf = .105; zf, xf = .655, .635; inc = math.radians(16); yf = borde(campo, 1, -1, xf, zf - .015) + .004; fd = A(0, -math.cos(inc), math.sin(inc)); fc = A(xf, yf, zf) + fd * .012; fa = mueve((lambda m: gira(m, x=-16))(gira(suelda(orienta(torno([(-.16, rf * .98), (0, rf + .008), (.014, rf - .004), (.008, rf - .018), (.030, .055), (.035, 0)], 16), lambda c: np.where(c[:, :1] < .001, c * A(.2, 1, 1), A(1, 0, 0)))), z=-90) ), xf, yf, zf)
def pfaro(P, N): c, k = pinta_faro(rf + .003, fc, fd, .017)(P, N); t = (P - A(xf, yf, zf)) @ fd < -.004; c[t] = chapa_blanca(P, N)[t]; k[t] = .5; return c, k
def goma_(P, N): return np.tile(A(.09, .088, .085), (len(P), 1)) * (.8 + .4 * suave(N[:, 2], -.5, 1))[:, None], 0.
E_ = np.diag([-1., 1, 1]); rued = [(np.eye(3), A(.765, -1.51, R)), (np.eye(3), A(.63, 1.515, R)), (E_, A(-.765, -1.51, R)), (E_, A(-.63, 1.515, R))]
im = matricula(); y1 = -2.412; yt = borde(campo, 1, 1, 0, .54) + .012; pz1 = losa(-.22, .22, y1, .392, .497); pz2 = losa(-.22, .22, yt, .478, .583, 1, .012); man = junta(tirador(borde(campo, 0, 1, .23, .868), .16, .32, .868), tirador(borde(campo, 0, 1, .92, .858), .85, 1.01, .858))
ta, tb = A(.548, .80, 1.272), A(.574, 1.315, 1.178); dt = (tb - ta) / np.linalg.norm(tb - ta); lt = np.linalg.norm(tb - ta)  # intermitentes traseros en trompeta, al final del techo
def trompa_():
    V, F = torno([(0, .012), (.10, .028), (lt * .8, .040), (lt - .01, .052), (lt, .048), (lt - .006, .036), (lt + .006, 0)], 9); u = np.cross(A(0, 0, 1), dt); u /= np.linalg.norm(u); w = np.cross(dt, u); q = V[:, :1] * dt + V[:, 1:2] * u + V[:, 2:] * w; return suelda(orienta((ta + q, F), lambda c: np.where(((c - ta) @ dt)[:, None] > lt - .009, dt, (c - ta) - ((c - ta) @ dt)[:, None] * dt)))
def ptrompa(P, N): c, k = cromo(P, N); t = (P - ta) @ dt; r = np.linalg.norm((P - ta) - t[:, None] * dt, axis=1); m = (t > lt - .015) & (r < .038); c[m] = A(.80, .37, .07) * (1.1 - 8 * r[m, None]); return c, 1.
monta('citroen_ds', [Pieza('chapa', (V, F[~os_]), chapa, campo=campo, lejos=lejosC), Pieza('bajos', (V, F[os_]), negro, .22, campo=campo), Pieza('rueda', rueda(R, .16, LL, 18, [(.054, .190), (.050, .150), (.066, .105), (.074, .05), (.076, 0)]), pinta_rueda(R, LL, (.62, .62, .60), .7, .86, True, 0, 0), 1.1, rued, lejos=rueda_lejos(R, LL, .075)),
    Pieza('parachoques', junta(pd_, pt_), cromo, .8), Pieza('topes', tope, goma_, .6), Pieza('faro', fa, pfaro, 1.4), Pieza('trompetas', trompa_(), ptrompa, 1.2), Pieza('manillas', man, cromo, .8), Pieza('placa_d', pz1, pinta_placa(im, -.22, .22, .392, .497), 1.5, None), Pieza('placa_t', pz2, pinta_placa(im, -.22, .22, .478, .583, 1), 1.5, None)])
