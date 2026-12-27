# Renault 4 L de 1962-66. El modelo de nicovandijk es una caja sencilla: de él salen el perfil lateral, los pasos de rueda y las ventanillas; el ancho, las curvas de la chapa, el frente de época
# (calandra pequeña y faros redondos), ruedas, parachoques, cristales y toda la foto son nuevos. Chapa casi blanca para tomar el color de cada copia.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from taller import *
limpia(); o = carga(COCHES + 'renault-4.glb'); encaja(o, largo=3.66, giro=-90); fu = Fuente(o); L, lo, hi = fu.islas(); H = .01; Y1 = 1.9
k = (hi[L][:, 2] > 1.03) & (lo[L][:, 0] < .60) & (hi[L][:, 0] < .655); fu.F, fu.mat, fu.uv = fu.F[k], fu.mat[k], None; fu.haz()  # sólo carrocería y cristales
W1 = [(-.535, 1.012), (-.345, 1.335), (-.21, 1.382), (.10, 1.397), (.13, 1.37), (.13, 1.012)]; W2 = [(.232, 1.02), (.232, 1.40), (.70, 1.398), (.80, 1.36), (.806, 1.30), (.752, 1.02)]; W3 = [(.862, 1.03), (.918, 1.352), (1.08, 1.352), (1.17, 1.31), (1.262, 1.09), (1.235, 1.03)]
LUNA = [(-.7, 1.035), (.60, 1.035), (.565, 1.385), (-.7, 1.385)]; ZAGA = [(-.7, 1.075), (.545, 1.075), (.515, 1.35), (-.7, 1.35)]; CAL = [(-.6, .535), (.335, .535), (.335, .735), (-.6, .735)]
PASO_D = [(-1.605, 0), (-1.605, .33), (-1.545, .49), (-1.45, .592), (-1.30, .628), (-1.19, .60), (-1.08, .52), (-1.0, .41), (-.935, .30), (-.93, 0)]; PASO_T = [(.69, 0), (.69, .37), (.73, .49), (.79, .592), (.87, .626), (1.06, .626), (1.18, .60), (1.27, .51), (1.355, .40), (1.36, 0)]; paso = lambda y, w: np.maximum(dpol(y, w, PASO_D), dpol(y, w, PASO_T))
# perfil lateral del modelo -> superficies curvas
a, b, S, _ = mapa(fu.bvh, 'x+', -Y1, Y1, 0, 1.66, H); k = nd.binary_fill_holes(np.isfinite(S)); aa, bb = np.meshgrid(a, b); k |= (paso(aa, bb) > -.02) & (bb > .32); k[:int(.33 / H)] = k[int(.60 / H)] & (np.abs(a) < 2)
alto = np.array([b[c].max() if c.any() else np.nan for c in k.T]); yd = np.array([a[c].min() if c.any() else np.nan for c in k]); yt = np.array([a[c].max() if c.any() else np.nan for c in k]); s_ = lambda v, g: np.where(np.isfinite(v), nd.gaussian_filter1d(np.where(np.isfinite(v), v, np.interp(np.arange(len(v)), np.flatnonzero(np.isfinite(v)), v[np.isfinite(v)])), g), np.nan)
alto, yd, yt = s_(alto, 1.5), s_(yd, 1.5), s_(yt, 1.5); X = np.arange(-.1, .9, H) + H / 2; ax = np.abs(X)
an = np.interp(b, [.3, .50, .80, .955, .985, 1.10, 1.40, 1.50, 1.58], [.695, .722, .738, .735, .722, .700, .615, .575, .53]); pl = np.interp(a, [-1.8, -1.5, -.9, .6, 1.2, 1.7], [.925, .965, 1., 1., .985, .93]); Dx = np.where(k, an[:, None] * nd.gaussian_filter1d(pl, 8)[None], np.nan)
Dz = np.where(np.isfinite(alto)[:, None], alto[:, None] - np.where(a < -.62, .055, .035)[:, None] * (ax[None] / .62) ** 2.4, np.nan); Dz[:, ax > .85] = np.nan
cur = lambda f, p: f * (ax[None] / .70) ** p; Dd = np.where(np.isfinite(yd)[:, None], yd[:, None] + np.where(b > 1.0, .065, .075)[:, None] * (ax[None] / .70) ** 2.6, np.nan); Dt = np.where(np.isfinite(yt)[:, None], yt[:, None] - .055 * (ax[None] / .70) ** 2.8, np.nan)
xx, zz = np.meshgrid(X, b); Dd += .010 * suave(dpol(xx, zz, LUNA, .03), 0, .015) + .016 * suave(dpol(xx, zz, CAL, .05), 0, .012); Dt -= .010 * suave(dpol(xx, zz, ZAGA, .03), 0, .015); Dx -= .008 * suave(np.maximum(np.maximum(dpol(aa, bb, W1, .03), dpol(aa, bb, W2, .03)), dpol(aa, bb, W3, .03)), 0, .012)
M = {'x+': (a, b, Dx), 'y-': (X, b, Dd), 'y+': (X, b, Dt), 'z+': (X, a, Dz)}; suelo = lambda Y: np.interp(Y, [-1.7, -.93, .69, 1.36, 1.7], [.335, .32, .372, .40, .415])
campo = talla(M, (.85, -Y1, Y1, 0, 1.66), H, 1.7, lambda X, Y, Z: np.minimum(np.maximum(-paso(Y, Z), .46 - X), Z - suelo(Y)))
sb = lambda x, y, w: w < float(suelo(y)) + .012 and x < .5
(V, F), _ = piel(campo, 1850, quita=sb); lejosC = lejana(campo, suelo); os_ = parte_bajos(V, F, paso, morro=-1.5)
P1 = [(-.60, 1.0), (-.635, .88), (-.625, .60), (-.60, .345)]; P2 = [(.180, 1.42), (.180, .385)]; P3 = [(.832, 1.36), (.795, 1.05), (.80, .80), (.775, .63), (.72, .52), (.705, .40)]; P4 = [(-.60, 1.0), (-.395, 1.36), (-.24, 1.425), (.10, 1.437), (.72, 1.437), (.832, 1.36)]; CAPO = [(-.66, .965), (-1.0, .945), (-1.40, .895), (-1.62, .835), (-1.72, .77)]
def chapa(P, N):
    X, Y, Z = P.T; c = chapa_blanca(P, N, .55); k = np.full(len(P), .5); lat = N[:, 0] > .45; de = (N[:, 1] < -.5) & (Y < -1.5) & ~lat; at = (N[:, 1] > .3) & (Y > 1.1) & ~lat; ar = N[:, 2] > .5; cr, _ = cromo(P, N, .5)
    for j in (P1, P2, P3, P4, CAPO): raya(c, np.where(lat | (N[:, 0] > .3), dlin(Y, Z, j), 9), .0038, .72)
    raya(c, np.where(lat & (Y > -.6) & (Y < .70), np.abs(Z - .405 - .03 * Y), 9), .004, .65); raya(c, np.where(lat & (Y > -.62) & (Y < 1.5), np.abs(Z - .968), 9), .006, .22); q = lat & (Y > -.62) & (Y < 1.5) & (np.abs(Z - .978) < .004); c[q] *= 1.06
    raya(c, np.where(ar & (np.abs(Y + .655 - .10 * X ** 2) < .02) & (X < .66), np.abs(Y + .655 - .10 * X ** 2), 9), .004, .7); raya(c, np.where(ar & (Y < -.66), np.abs(X - .30 + .03 * (Y + .66)), 9), .010, .16); t = ar & (Y > -.56) & (Y < -.50 + .2) & (Z < 1.03) & (X < .55); raya(c, np.where(ar & (Z > 1.4), np.abs(X - .30), 9), .010, .16)
    raya(c, np.where((N[:, 1] < -.2) & (Z > 1.38) & (Z < 1.5) & (Y < -.2), np.abs(Z - 1.425), 9), .004, .5); g = 2.0 - Z * .0; pt = dpol(X, Z, [(-.6, .60), (.60, .60), (.60, .95), (.565, 1.40), (-.6, 1.40)], .03); raya(c, np.where(at, np.abs(pt), 9), .004, .75)
    # rejilla de aire al pie de la luna
    t = ar & (Y > -.80) & (Y < -.70) & (X < .30) & (np.sin((Y + .80) * 2 * np.pi / .02) > .2); c[t] *= .35
    # cristales con junta de goma; los laterales son correderos
    for pol, fr, u, v, ex in ((W1, lat, Y, Z, [(.02, 1.06, .05, .30, (.19, .15, .12)), (-.33, 1.05, .035, .20, (.10, .10, .10))]), (W2, lat, Y, Z, [(.70, 1.06, .05, .28, (.19, .15, .12))]), (W3, lat, Y, Z, []), (LUNA, (N[:, 1] < -.2) & (Y < 0) & (Z > 1.0) & ~lat, X, Z, [(.32, 1.10, .42, .20, (.19, .15, .12))]), (ZAGA, at & (Z > 1.04), X, Z, [(.32, 1.10, .42, .10, (.19, .15, .12))])):
        d = np.where(fr, dpol(u, v, pol, .03), -9); j = (d > -.013) & (d < .005); c[j] = .055; k[j] = .25; g = d >= .005; c[g], k[g] = cristal(P[g], u[g], v[g], d[g], 5, ex); raya(c, np.where(fr, np.abs(d + .017), 9), .004, .35)
    for y0, pol in ((-.12, W1), (.50, W2)): t = lat & (dpol(Y, Z, pol, .03) > .004) & (np.abs(Y - y0) < .009); c[t] = (.50 + 14 * (Y[t] - y0))[:, None]; k[t] = 1.
    # calandra pequeña de barras y marco cromado
    d = dpol(X, Z, CAL, .05); t = de & (d > -.016); c[t] = cr[t] * .5 + .38; k[t] = 1.; raya(c, np.where(de, np.abs(d + .017), 9), .004, .6); t = de & (d > .004); p = (Z - .537) / .0245; b_ = np.abs(p - np.floor(p) - .5) * 2; c[t] = np.where(b_[:, None] < .46, A(.76, .77, .77), A(.045, .045, .045))[t] * (.7 + .3 * suave(d[t], 0, .025))[:, None]; k[t] = 1.; e = np.abs(X) / .036 + np.abs(Z - .635) / .055; t = de & (e < 1); c[t] = np.where(e[t, None] > .70, .86, A(.10, .10, .11)); k[t] = 1.
    r = np.hypot(X - .515, Z - .50); t = de & (r < .032); c[t] = np.where(r[t, None] > .025, A(.74, .75, .75), A(.80, .45, .16) * (1.1 - 9 * r[t, None])); k[t] = 1.
    t = at & (np.abs(X) < .055) & (np.abs(Z - .905) < .014); c[t] = cr[t] * .5 + .35; k[t] = 1.
    s = (paso(Y, Z) > .012) & (Z < .8) & (N[:, 0] < .75) & ~((Y < -1.5) & (N[:, 1] < -.3)) | (N[:, 2] < -.75) & (Z < .5); c[s] = A(.085, .08, .075); k[s] = 0; return c, k
# ---- piezas nuevas
R = .29; LL = .182; per = [(-.008, -.044), (.014, -.046), (.024, -.022), (.024, .022), (.014, .046), (-.008, .044)]; za, zb = .405, .455; cam = lambda p, z: [[x, y, z] for x, y in p]
pd_ = fuera_de(barre(cam([(0, -1.835), (.30, -1.828), (.55, -1.795), (.68, -1.735), (.728, -1.64)], za), per, (False, True)), 1.68, -1, za); pt_ = fuera_de(barre(cam([(.722, 1.60), (.68, 1.715), (.55, 1.775), (.30, 1.803), (0, 1.81)], zb), per, (True, False)), 1.66, 1, zb); top = junta(palo(.36, -1.862, .325, .545, .017), palo(.36, 1.835, .375, .585, .017))
rf = .096; xf, zf = .510, .650; yf = borde(campo, 1, -1, xf, zf) + .012; fc = A(xf, yf - .010, zf); fa = mueve(gira(faro(rf, .05, 16, .016, .032), z=-90), xf, yf - .012, zf)
im = matricula(); pz1 = losa(-.22, .22, -1.872, .352, .457); yp = borde(campo, 1, 1, 0, .71) + .012; pz2 = losa(-.22, .22, yp + .012, .655, .76, 1, .024)
pxz = A(.645, .70); py = borde(campo, 1, 1, *pxz) - .012; pil = mueve(gira(suelda(orienta(torno([(-.02, .040), (.022, .038), (.034, .024), (.038, 0)], 12), lambda c: np.where(c[:, :1] < .02, c * A(0, 1, 1), A(1, 0, 0)))), z=90), 0, 0, 0); pil = (pil[0] * A(1, 1, 1.75) + A(pxz[0], py, pxz[1]), pil[1])
def ppil(P, N): e = np.hypot((P[:, 0] - pxz[0]) / .036, (P[:, 2] - pxz[1]) / .063); v = P[:, 2] - pxz[1]; return np.where(e[:, None] > .90, A(.70, .71, .71), np.where(v[:, None] > .022, A(.80, .38, .08), A(.58, .045, .05))) * (.85 + .2 * np.sin(P[:, 2] * 320))[:, None], 1.
man = junta(tirador(borde(campo, 0, 1, .07, .90), .0, .13, .90), tirador(borde(campo, 0, 1, .66, .905), .60, .73, .905))
monta('renault4', [Pieza('chapa', (V, F[~os_]), chapa, campo=campo, lejos=lejosC), Pieza('bajos', (V, F[os_]), negro, .22, campo=campo), Pieza('rueda', rueda(R, .145, LL, 18, [(.044, .168), (.030, .130), (.044, .088), (.060, .070), (.066, 0)]), pinta_rueda(R, LL, (.66, .66, .63), .7, .44, True, 0, 3), 1.1, cuatro(-1.295, 1.02, .635, R), lejos=rueda_lejos(R, LL, .068)),
    Pieza('parachoques', junta(pd_, pt_), cromo, .8), Pieza('topes', top, cromo, .7), Pieza('faro', fa, pinta_faro(rf, fc, (0, -1, 0), .016), 1.5), Pieza('piloto', pil, ppil, 1.6), Pieza('manillas', man, cromo, .8), Pieza('placa_d', pz1, pinta_placa(im, -.22, .22, .352, .457), 1.5, None), Pieza('placa_t', pz2, pinta_placa(im, -.22, .22, .655, .76, 1), 1.5, None)])
