# Peugeot 404 berlina (escaneado de alban): del original salen la forma y la foto del lado bueno (+X), que se refleja; cristales, ruedas, faros, calandra, pilotos, parachoques y matrículas son nuevos.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from taller import *
limpia(); o = carga(COCHES + 'peugeot-404.glb'); encaja(o, largo=4.44, giro=-90); DZ = 0.07
o.data.transform(Matrix.Translation((-0.017, 0, DZ)) @ Matrix.Rotation(math.radians(0.57), 4, 'Z') @ Matrix.Rotation(math.radians(1.9), 4, 'Y')); fu = Fuente(o); z = lambda pts: [(a, b + DZ) for a, b in pts]; H = 0.01
# huecos, leídos en las vistas ortográficas del original
VDEL = z([(-.605, .965), (-.505, 1.215), (-.455, 1.285), (-.38, 1.312), (.085, 1.325), (.095, .965)]); VTRA = z([(.165, .965), (.165, 1.325), (.60, 1.318), (.70, 1.295), (.76, 1.235), (.925, .995), (.905, .965)])
PILAR = z([(-.95, .985), (-.70, .965), (-.60, .972), (-.50, 1.22), (-.46, 1.28), (-.50, 1.315), (-.56, 1.30), (-.70, 1.15)])
LUNA = z([(-.7, .944), (.66, .936), (.692, .955), (.683, 1.03), (.625, 1.265), (.58, 1.325), (.50, 1.352), (.30, 1.366), (-.7, 1.374)]); ZAGA = z([(-.7, .968), (.595, .960), (.632, .985), (.612, 1.13), (.585, 1.245), (.535, 1.297), (.42, 1.318), (-.7, 1.335)])
LUNAP = z([(-.7, .944), (.66, .936), (.692, .955), (.683, 1.03), (.612, 1.235), (.565, 1.285), (.50, 1.312), (.30, 1.335), (-.7, 1.345)])  # la luna pintada, algo menor arriba: deja ver el marco del techo
PASO_D = z([(-1.84, .0), (-1.835, .28), (-1.80, .43), (-1.73, .55), (-1.62, .642), (-1.50, .688), (-1.37, .688), (-1.26, .642), (-1.17, .55), (-1.11, .42), (-1.06, .30), (-1.0, .19), (-1.0, .0)]); PASO_T = z([(.79, .0), (.80, .24), (.85, .39), (.90, .47), (.99, .525), (1.10, .552), (1.25, .552), (1.36, .518), (1.46, .455), (1.54, .37), (1.58, .28), (1.58, .0)])
CALANDRA = z([(-.6, .438), (.47, .438), (.497, .50), (.508, .60), (.497, .70), (.43, .708), (-.6, .722)]); FARO = (.655, .745 + DZ)
fu.quita(lambda c: (c[:, 0] < -0.12) | ((dpol(c[:, 1], c[:, 2], PILAR) > 0) & (c[:, 0] > .52)) | ((c[:, 2] < .408 + DZ) & (c[:, 1] < -1.86)) | ((c[:, 2] < .482 + DZ) & (c[:, 1] > 1.60)) | (c[:, 1] > 2.09) | ((c[:, 1] < -1.99) & (c[:, 0] < .56) & (c[:, 2] < .70 + DZ) & (c[:, 1] < -2.10)) | (np.hypot(c[:, 1] + 1.485, c[:, 2] - .335) < .345) | (np.hypot(c[:, 1] - 1.19, c[:, 2] - .335) < .345) | ((c[:, 0] < .40) & (c[:, 2] < .95 + DZ) & (c[:, 1] > -.75) & (c[:, 1] < 1.15)))
sup = Fuente.__new__(Fuente); sup.__dict__.update(fu.__dict__)
def tapa(lado, caja2, mal):  # cristal: membrana entre los marcos, añadida a los rayos
    a, b, D, _ = mapa(fu.bvh, lado, *caja2, H); aa, bb = np.meshgrid(a, b); m = mal(aa, bb); D = np.where(m, np.nan, D); D = rellena(D, m); return lamina(lado, a, b, D, nd.binary_dilation(m, iterations=2)), (a, b, D)
c1, _ = tapa('x+', (-.95, 1.05, .9, 1.45), lambda a, b: np.maximum(np.maximum(dpol(a, b, VDEL), dpol(a, b, VTRA)) + .012, dpol(a, b, PILAR)) > 0); c2, _ = tapa('y-', (-.1, .75, .95, 1.47), lambda a, b: dpol(a, b, LUNA) > -0.008); c3, _ = tapa('y+', (-.1, .75, .98, 1.45), lambda a, b: dpol(a, b, ZAGA) > -0.008)
V, F = junta((fu.V, fu.F), c1, c2, c3); bv = BVHTree.FromPolygons(V.tolist(), F.tolist()); Y1 = 2.25
M = {l: mapa(bv, l, *c, H)[:3] for l, c in {'x+': (-Y1, Y1, 0, 1.52), 'y-': (-.1, .9, 0, 1.52), 'y+': (-.1, .9, 0, 1.52), 'z+': (-.1, .9, -Y1, Y1)}.items()}
# lado: bajos rectos y huecos tapados
a, b, D = M['x+']; aa, bb = np.meshgrid(a, b); baja = lambda D, k0, col: D.__setitem__((slice(0, k0), col), D[k0 + 1][col])
fil = lambda h: int(h / H)
for c0, c1_, h in ((-2.2, -1.80, .425 + DZ), (1.50, 2.2, .495 + DZ)): col = (a > c0) & (a < c1_); D[:fil(h), col] = D[fil(h), col]
col = (a > -1.1) & (a < .9); q = np.zeros_like(D, bool); q[:fil(.27 + DZ), col] = True; D[q] = np.tile(D[fil(.27 + DZ)], (D.shape[0], 1))[q] - .0
paso = np.maximum(dpol(aa, bb, PASO_D), dpol(aa, bb, PASO_T)); m = (paso > -0.02) & (bb < .8); D[m] = np.nan; D[:] = rellena(D, m)
ba = bb < .62; D2 = nd.gaussian_filter(np.where(np.isfinite(D), D, .8), 2.0); D[ba & np.isfinite(D)] = D2[ba & np.isfinite(D)]; hue = ~np.isfinite(D) & (bb > .3) & (bb < .95) & (aa > -2.05) & (aa < 2.0); D[:] = rellena(D, hue); D[:] = np.where(np.isfinite(D), nd.median_filter(np.nan_to_num(D, nan=0.0), 5), np.nan)
# frente
a, b, D = M['y-']; aa, bb = np.meshgrid(a, b); m = (dpol(aa, bb, CALANDRA) > -0.015) | (np.hypot((aa - FARO[0]) / .115, (bb - FARO[1] - .005) / .14) < 1) | ((aa > .38) & (aa < .56) & (bb < .57 + DZ)) | ((aa < .78) & (bb < .43 + DZ)); m &= aa < .79; D[m] = np.nan; D[:] = rellena(D, m)
k = np.isfinite(D[fil(.42 + DZ)]) & (D[fil(.42 + DZ)] < -1.8); D[:fil(.42 + DZ), k] = D[fil(.42 + DZ), k]; k = ~k & (a > 0); D[:fil(.60), k] = -9; dc = dpol(aa, bb, CALANDRA); D += 0.030 * suave(dc, -0.002, 0.012); 
# detrás
a, b, D = M['y+']; aa, bb = np.meshgrid(a, b); k = np.isfinite(D[fil(.50 + DZ)]) & (D[fil(.50 + DZ)] > 1.5); D[:fil(.50 + DZ), k] = D[fil(.50 + DZ), k]; k = ~k & (a > 0); D[:fil(.60), k] = 9; m = (aa < .74) & (bb < .95 + DZ) & (bb > .3) & ~((D > 1.9)); D[m] = np.nan; D[:] = rellena(D, m)
for l in ('y-', 'y+', 'z+'): D = M[l][2]; k = np.isfinite(D); D[:] = np.where(k, nd.median_filter(np.where(k, D, 0), 3), np.nan)
for l in M: M[l] = (*M[l][:2], sin_huecos(M[l][2]))
suelo = lambda Y: np.interp(Y, [-2.2, -1.85, -1.0, .8, 1.5, 2.1], np.array([.30, .27, .215, .235, .30, .33]) + DZ)
campo = talla(M, (.9, -Y1, Y1, 0, 1.52), H, 0.9, lambda X, Y, Z: np.minimum(np.maximum(-np.maximum(dpol(Y, Z, PASO_D), dpol(Y, Z, PASO_T)), .50 - X), Z - suelo(Y)))
(V, F), alto = piel(campo, 1950, quita=lambda x, y, w: w < suelo(y) + .012 and x < .55); lejosC = lejana(campo, suelo)
hn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); hn /= np.linalg.norm(hn, axis=1)[:, None]; ce = V[F].mean(1); os_ = ((np.maximum(dpol(ce[:, 1], ce[:, 2], PASO_D), dpol(ce[:, 1], ce[:, 2], PASO_T)) > -.004) | (hn[:, 2] < -.7)) & (hn[:, 0] < .75) & (ce[:, 2] < .82)
# ---- pinturas
verde = hexa('#b7cbc0'); PLACA_T = (.232, .47 + DZ + .035, .61 + DZ)
trasera = cura(fu, 'y+', (0, .8, .45, 1.1), lambda a, b: (a < .33) & (b > .49 + DZ) & (b < .665 + DZ) | (a < .16) & (b > .70 + DZ) & (b < .85 + DZ) | (np.abs(a - .14) < .05) & (np.abs(b - .91 - DZ) < .025) | (a > .47) & (a < .60) & (b < .56 + DZ) | (b < .50 + DZ))
frontal = cura(fu, 'y-', (0, .85, .45, 1.1), lambda a, b: (dpol(a, b, CALANDRA) > -.03) | (np.hypot((a - .655) / .13, (b - FARO[1]) / .16) < 1) | (a > .5) & (a < .76) & (b > .46 + DZ) & (b < .62 + DZ) | (b < .45 + DZ) | (a > .36) & (a < .56) & (b < .58 + DZ))
MOLD = lambda y: np.interp(y, [-2.05, -1.2, -.6, 0, .5, 2.05], np.array([.757, .762, .774, .785, .793, .793]) + DZ)
JUNTAS = [z([(-.79, .93), (-.812, .88), (-.822, .75), (-.823, .60), (-.812, .42), (-.80, .315)]), z([(.128, .965), (.112, .80), (.105, .60), (.112, .44), (.135, .345)]), z([(.945, 1.0), (.98, .93), (.992, .80), (.995, .60), (.985, .53)]), z([(-.80, .315), (-.3, .318), (.13, .335), (.5, .34), (.83, .335)])]
def chapa(P, N):
    X, Y, Z = P.T; c = muestrea(fu, P, N); k = np.full(len(P), .7); at = (N[:, 1] > .5) & (Y > 1.85) & (Z < 1.03); de = (N[:, 1] < -.45) & (Y < -1.9) & (X < .80)
    c[at] = trasera(P[at]) * .6 + verde * .92 * .4; parche(P, c, (.14, 1.77, .985), .05); parche(P, c, (-.14, 1.77, .985), .05); c[de] = frontal(P[de]); lat = (N[:, 0] > .35)
    bajo = Z < .30 + DZ; malo = (np.abs(c.mean(1) - .75) > .22) & (Z < 1.0) & lat & (Y < 2.02); c[malo] = mezcla(c[malo], np.tile(verde * .95, (malo.sum(), 1)), np.full(malo.sum(), .75)); g = c.mean(1); os_ = (g < .5) & ~bajo & (Z < 1.03) & ~at & ~de; c[os_] = verde * .93
    bj = ((Y < -1.80) & (Z < .44 + DZ)) | ((Y > 1.52) & (Z < .50 + DZ)); c[bj] = verde * .8; ho = (Z < .325 + DZ) & lat & (np.abs(Y) < 1.2); c[ho] = verde * .86; c = mezcla(c, (.50, .45, .36), .45 * suave(-Z, -(.42 + DZ), -(.24 + DZ)) * (.4 + .6 * ruido(P, .06, 3))); dentro = (np.maximum(dpol(Y, Z, PASO_D), dpol(Y, Z, PASO_T)) > .012) & (Z < .8) | (N[:, 2] < -.75) & (Z < .5)
    # moldura, juntas de puertas y manillas
    m = MOLD(Y); q = lat & (Y > -2.04) & (Y < 2.03); s = (Z - m) / .009; t = q & (np.abs(s) < 1); c[t] = np.stack([.80 + .15 * s[t] - .35 * (s[t] < -.45)] * 3, 1); k[t] = 1.; t = q & (Z < m - .009) & (Z > m - .015); c[t] *= .55
    for j in JUNTAS: d = dlin(Y, Z, j); t = lat & (d < .012); c[t] *= (1 - .72 * np.exp(-(d[t] / .0035) ** 2))[:, None]
    t = np.maximum(np.abs(X), 0) < .0025; t &= (N[:, 2] > .5) & (Y < -1.0); c[t] *= .6
    ca = (N[:, 2] > .6) & (Y < -.98) & (Y > -2.0); d = np.abs(X - np.interp(Y, [-2.0, -1.0], [.50, .60])); t = ca & (d < .01); c[t] *= (1 - .6 * np.exp(-(d[t] / .003) ** 2))[:, None]; re = (N[:, 2] > .6) & (Y > -1.03) & (Y < -.93) & (X < .42) & (np.sin((Y + 1.03) * 2 * np.pi / .022) > .1); c[re] *= .35
    ma = (N[:, 2] > .6) & (Y > 1.30) & (Y < 2.06); d = np.abs(X - np.interp(Y, [1.3, 2.06], [.625, .60])); t = ma & (d < .01); c[t] *= (1 - .6 * np.exp(-(d[t] / .003) ** 2))[:, None]; t = ma & (np.abs(Y - 1.315) < .004) & (X < .63); c[t] *= .45
    pi_ = (N[:, 0] > .3) & (Z > 1.03) & (Y < -.42) & (Z < 1.35); lp = Y - np.interp(Z, [1.03, 1.10, 1.19, 1.34, 1.385], [-.665, -.632, -.598, -.548, -.535]); c[pi_] = verde * 1.02; k[pi_] = .7; marco(c, k, np.where(pi_, -lp, -9), N[:, 2]); t = pi_ & (lp < -.009); c[t] = .075; k[t] = 1.
    t = (N[:, 1] < -.15) & (Y < -.3) & (Z > 1.25) & (dpol(X, Z, LUNAP) < .01) & ~pi_; c[t] = verde * 1.02; k[t] = .7; t = (Z > 1.35) & (X > .5) & (Y < -.40) & (Y > -.62) & (c.mean(1) < .55); c[t] = verde * 1.02; k[t] = .7
    # cristales
    for pol, fr, u, v, extra in ((VDEL, lat & (Z > 1.0), Y, Z, [(-.02, 1.07 + 0, .16, .34, (.20, .12, .11)), (-.40, 1.05, .03, .16, (.10, .10, .10))]), (VTRA, lat & (Z > 1.0), Y, Z, [(.80, 1.05, .30, .26, (.20, .12, .11)), (.22, 1.07, .16, .34, (.17, .11, .10))]), (LUNAP, (N[:, 1] < -.2) & (Z > .97) & (Y < -.3) & ~pi_, X, Z, [(.36, 1.05, .40, .22, (.19, .12, .11))]), (ZAGA, (N[:, 1] > .15) & (Z > 1.0) & (Y > .8), X, Z, [(.33, 1.03, .62, .16, (.20, .12, .11))])):
        d = dpol(u, v, pol, .02); marco(c, k, np.where(fr, d, -9), N[:, 2]); g = fr & (d > 0.009); cc, kk = cristal(P[g], u[g], v[g], d[g] - .009, 4, extra); c[g] = cc; k[g] = kk
    # calandra: barras finas y león
    d = dpol(X, Z, CALANDRA, .03); r = de & (d > -.012); p = (Z - .44 - DZ) / .0235; b = np.abs(p - np.floor(p) - .5) * 2; cr = np.clip(.30 + .62 * (1 - b) ** .7 - .35 * (p - np.floor(p) < .35), .05, 1); cr = np.where(b > .72, .05, cr) * (.75 + .25 * suave(d, 0, .06)); c[r] = np.stack([cr] * 3, 1)[r]; k[r] = np.where(b > .72, 0, 1.)[r]; a_ = de & (d > -.012) & (d < .006); c[a_] = np.stack([.86 - .3 * (Z < .6) * 1.] * 3, 1)[a_]; k[a_] = 1.
    e = np.maximum(np.abs(X) / (.062 - .5 * np.clip(.60 + DZ - Z, 0, .1)), np.abs(Z - .60 - DZ) / .062); t = de & (e < 1); c[t] = np.where(e[t, None] > .82, .88, A(.10, .11, .14)); k[t] = 1.; t = de & (np.hypot(X / .55, Z - .605 - DZ) < .03); c[t] = A(.80, .72, .45); k[t] = 1.
    # intermitente delantero
    u = X - .645; v = Z - .54 - DZ; e = ((np.abs(u) / .078) ** 4 + (np.abs(v) / .042) ** 4) ** .25; t = de & (e < 1); c[t] = np.where(e[t, None] > .80, A(.82, .84, .84), np.where(v[t, None] > .004, A(.86, .84, .80), A(.80, .38, .08)) * (.8 + .2 * np.sin(u[t, None] * 260))); k[t] = 1.; t = de & (e >= 1) & (e < 1.1); c[t] *= .6
    # piloto trasero en la aleta
    PIL = z([(.612, .475), (.605, .80), (.625, .885), (.648, .905), (.672, .88), (.685, .80), (.683, .475)]); d = dpol(X, Z, PIL, .012); t = (N[:, 1] > .3) & (Y > 1.95) & (d > -.007); v = Z - DZ; col = np.where(v[:, None] > .775, A(.82, .36, .07), np.where(v[:, None] > .565, A(.58, .045, .05), A(.80, .79, .76))) * (.80 + .22 * np.sin(v * 300) * (np.abs(X - .647) < .03) + .18 * (X < .642))[:, None]; col = np.where((d < .005)[:, None], A(.78, .80, .80), col); col = np.where(((np.abs(v - .775) < .004) | (np.abs(v - .565) < .004))[:, None], A(.7, .7, .7), col); c[t] = col[t]; k[t] = 1.
    k[dentro] = 0; c[dentro] = A(.085, .08, .075); return c, k
def negro(P, N): return np.tile(A(.07, .068, .065), (len(P), 1)), 0.
# ---- piezas nuevas
R = .33; LL = .205; PD = [(-1.485, 1)]; tap = [(.044, .184), (.036, .150), (.056, .125), (.080, .085), (.090, 0)]
rl = suelda(orienta(torno([(-.05, R), (.075, R), (.075, LL), (.07, 0)], 7), lambda c: np.where(c[:, :1] > .06, A(1, 0, 0), c * A(0, 1, 1))))
zp = .362 + DZ; cam = lambda pts: np.array([[x, y, zp] for x, y in pts]); per = [(-.012, -.052), (.018, -.056), (.030, -.030), (.030, .022), (.016, .050), (-.012, .052)]
pdel = barre(cam([(0, -2.185), (.25, -2.180), (.50, -2.160), (.66, -2.125), (.75, -2.070), (.79, -1.99), (.808, -1.87)])[::1], per, (False, True)); pdel = orienta(pdel, lambda c: np.stack([np.where(c[:, 1] > -2.05, 1., c[:, 0] * .5), np.where(c[:, 1] > -2.05, -.3, -1.), (c[:, 2] - zp) * 30], 1))
zt = .435 + DZ; per2 = [(a, b * .95) for a, b in per]; ptra = barre(np.array([[x, y, zt] for x, y in [(.800, 1.56), (.795, 1.85), (.775, 2.02), (.725, 2.10), (.60, 2.145), (.35, 2.165), (0, 2.17)]]), per2, (True, False)); ptra = orienta(ptra, lambda c: np.stack([np.where(c[:, 1] < 2.05, 1., c[:, 0] * .5), np.where(c[:, 1] < 2.05, .2, 1.), (c[:, 2] - zt) * 30], 1))
def tope(x, y, z0, z1, s, w=.034, g=.05):  # uña del parachoques
    n = 5; V = []; zz = np.linspace(z0, z1, n)
    for i, h in enumerate(zz): t = 2 * i / (n - 1) - 1; k = math.sqrt(max(0, 1 - t ** 4)) * .75 + .25; V += [(x - w * k, y, h), (x - w * k * .75, y + s * g * k, h), (x + w * k * .75, y + s * g * k, h), (x + w * k, y, h)]
    F = [q for i in range(n - 1) for j in range(3) for q in ((i * 4 + j, i * 4 + j + 1, i * 4 + j + 5), (i * 4 + j, i * 4 + j + 5, i * 4 + j + 4))] + [(0, 1, 2), (0, 2, 3), (16, 17, 18), (16, 18, 19)]; V = np.array(V); c0 = V.mean(0); return orienta((V, np.array(F)), lambda c: c - c0)
top = junta(tope(.455, -2.19, .325 + DZ, .465 + DZ, -1), tope(.44, 2.18, .365 + DZ, .505 + DZ, 1)); fc = A(FARO[0], -2.055, FARO[1]); fa = mueve(gira(faro(.112, .035, 16, .020, .034), z=-90), *fc)
def tirador(x, y0, y1, h): p = [(y0, .000), (y0 + .015, .026), (y1 - .03, .026), (y1, .0)]; return orienta(barre([[x + d, y, h] for y, d in p], [(-.0, -.009), (.006, 0), (0, .009)]), lambda c: np.tile(A(1, 0, 0), (len(c), 1)))
def xlado(y, h): q = fu.bvh.ray_cast(Vector((3, y, h)), Vector((-1, 0, 0))); return q[0][0]
man = junta(tirador(xlado(-.13, .86 + DZ) - .004, -.13, .07, .865 + DZ), tirador(xlado(.78, .86 + DZ) - .004, .77, .95, .865 + DZ)); im = matricula(); pzd = losa(-.23, .23, -2.226, .315 + DZ, .425 + DZ); pzt = losa(-.23, .23, 2.098, .515 + DZ, .625 + DZ, 1, .0)
monta('peugeot404', [Pieza('chapa', (V, F[~os_]), chapa, campo=liso(campo, 1.03, 2.), lejos=lejosC), Pieza('bajos', (V, F[os_]), negro, .22, campo=campo), Pieza('rueda', rueda(R, .165, LL, 18, tap), pinta_rueda(R, LL, (.80, .79, .74), .7, .61, True, 10, 3), 1.1, cuatro(-1.485, 1.19, .672, R), lejos=rl), Pieza('parachoques', junta(pdel, ptra), cromo, .8), Pieza('topes', top, cromo, .7), Pieza('faro', fa, pinta_faro(.112, fc + A(0, -.01, 0), (0, -1, 0), .020), 1.5), Pieza('manillas', man, cromo, .8),
    Pieza('placa_d', pzd, pinta_placa(im, -.23, .23, .315 + DZ, .425 + DZ), 1.5, None), Pieza('placa_t', pzt, pinta_placa(im, -.23, .23, .515 + DZ, .625 + DZ, 1), 1.5, None)])
