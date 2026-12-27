# Furgoneta Renault Juvaquatre (escaneado de alban): forma y foto del lado -X, el más limpio, reflejado; se borran los rótulos de la empresa y la baca, y son nuevos cristales, ruedas, faros, calandra, parachoques, pilotos y matrículas.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from taller import *
limpia(); o = carga(COCHES + 'renault-juvaquatre-furgoneta.glb'); encaja(o, largo=3.7, giro=90); o.data.transform(Matrix.Diagonal((-1, 1, 1, 1)) @ Matrix.Translation((-.0058, 0, 0)) @ Matrix.Rotation(math.radians(-.8), 4, 'Z')); o.data.flip_normals(); fu = Fuente(o); H = .01; Y1 = 1.95
VDEL = [(-.445, 1.022), (-.405, 1.17), (-.335, 1.275), (-.25, 1.335), (-.14, 1.362), (.345, 1.380), (.350, 1.028)]; LUNA = [(-.6, 1.072), (.46, 1.066), (.512, 1.10), (.532, 1.20), (.516, 1.305), (.468, 1.36), (.35, 1.378), (-.6, 1.383)]; ZAGA = [(-.6, 1.13), (.33, 1.13), (.33, 1.38), (-.6, 1.38)]
CAL = [(-.3, .365), (.163, .365), (.203, .855), (.12, .866), (-.3, .872)]; PILAR = [(-.70, 1.045), (-.50, 1.03), (-.445, 1.03), (-.405, 1.17), (-.345, 1.275), (-.40, 1.30), (-.55, 1.15)]
PASO_D = [(-1.735, .0), (-1.725, .33), (-1.685, .46), (-1.60, .555), (-1.48, .625), (-1.35, .65), (-1.21, .628), (-1.11, .555), (-1.04, .43), (-.995, .30), (-.97, .0)]; PASO_T = [(.615, .0), (.625, .34), (.655, .45), (.72, .55), (.82, .628), (.95, .662), (1.08, .652), (1.18, .60), (1.26, .50), (1.31, .38), (1.335, .28), (1.34, .0)]; paso = lambda y, w: np.maximum(dpol(y, w, PASO_D), dpol(y, w, PASO_T))
# fuera: mitad mala, interior, baca, espejo, parachoques, ruedas
fu.quita(lambda c: (c[:, 0] < -.12) | ((c[:, 2] > 1.47) & (c[:, 0] < .485) & (c[:, 1] > -.20) & (c[:, 1] < 1.54)) | (c[:, 2] > 1.605) | ((c[:, 0] > .672) & (c[:, 2] > .985) & (c[:, 1] < -.2)) | ((c[:, 1] < -1.735) & (c[:, 2] < .47)) | ((c[:, 2] < .37) & (c[:, 1] < -1.5) & (c[:, 0] < .56)) | (np.hypot(c[:, 1] + 1.35, c[:, 2] - .31) < .335) | (np.hypot(c[:, 1] - .99, c[:, 2] - .31) < .335) | ((c[:, 0] < .45) & (c[:, 1] > -.22) & (c[:, 1] < 1.62) & (c[:, 2] < 1.36)) | ((c[:, 0] < .45) & (c[:, 1] > -.40) & (c[:, 1] < -.2) & (c[:, 2] < 1.25)) | ((c[:, 1] > 1.70) & (c[:, 2] < .40)))
def tapa(lado, caja2, mal, da=None):
    a, b, D, _ = mapa(fu.bvh, lado, *caja2, H); aa, bb = np.meshgrid(a, b); m = mal(aa, bb); D = np.where(m, np.nan, D); D = rellena(D, m)
    if da is not None: D = D + da(aa, bb) * m
    return lamina(lado, a, b, D, nd.binary_dilation(m, iterations=2))
T = [tapa('x+', (-.75, .50, .95, 1.42), lambda a, b: np.maximum(dpol(a, b, VDEL) + .012, dpol(a, b, PILAR)) > 0), tapa('y-', (-.1, .66, 1.0, 1.44), lambda a, b: dpol(a, b, LUNA) > -.012), tapa('y+', (-.1, .5, 1.05, 1.44), lambda a, b: dpol(a, b, ZAGA) > -.012), tapa('z+', (-.1, .60, -.32, 1.66), lambda a, b: (a < .50) & (b > -.22) & (b < 1.56), lambda a, b: .022 * np.clip(1 - (a / .5) ** 2, 0, 1) * suave(b, -.22, .15) * suave(-b, -1.56, -1.3))]
V, F = junta((fu.V, fu.F), *T); bv = BVHTree.FromPolygons(V.tolist(), F.tolist()); M = {l: mapa(bv, l, *c, H)[:3] for l, c in {'x+': (-Y1, Y1, 0, 1.7), 'y-': (-.1, .85, 0, 1.7), 'y+': (-.1, .85, 0, 1.7), 'z+': (-.1, .85, -Y1, Y1)}.items()}; fil = lambda h: int(h / H)
a, b, D = M['x+']; aa, bb = np.meshgrid(a, b); m = (paso(aa, bb) > -.012) & (bb < .8); D[m] = np.nan; D[:] = rellena(D, m)
m = (aa > -.75) & (aa < -.40) & (bb < .56) & (bb > .30); D[m] = np.nan; D[:] = rellena(D, m)
for c0, c1, h in ((-1.8, -1.70, .47), (-1.0, .62, .345), (1.33, 1.88, .43)):
    col = (a > c0) & (a < c1); D[:fil(h), col] = D[fil(h), col]
D[:] = np.where(np.isfinite(D), nd.median_filter(np.nan_to_num(D), 5), np.nan); lu = dpol(aa, bb, VDEL) > -.01; D[lu] = nd.gaussian_filter(np.where(np.isfinite(D), D, .6), 2.5)[lu]
a, b, D = M['y-']; aa, bb = np.meshgrid(a, b); m = (np.hypot(aa - .31, bb - .745) < .10) | (bb < .48) & (aa < .60) | (dpol(aa, bb, CAL) > -.004) & (bb < .45); D[m] = np.nan; D[:] = rellena(D, m); D += .010 * suave(dpol(aa, bb, CAL), -.002, .010); lu = dpol(aa, bb, LUNA) > -.02; D[lu] = nd.gaussian_filter(np.where(np.isfinite(D), D, np.nanmedian(D[lu])), 3.)[lu]; k = (a > .55); D[:fil(.47), k] = -9
a, b, D = M['y+']; aa, bb = np.meshgrid(a, b); m = (aa < .56) & (bb < .67); D[m] = np.tile(D[fil(.68)] - .004, (len(b), 1))[m]; lu = dpol(aa, bb, ZAGA) > -.03; D[lu] = nd.gaussian_filter(np.where(np.isfinite(D), D, 1.7), 4.)[lu]; k = (a > .58); D[:fil(.60), k] = 9
for l in M: M[l] = (*M[l][:2], sin_huecos(M[l][2])); D = M[l][2]; D[:] = np.where(np.isfinite(D), nd.median_filter(np.nan_to_num(D), 3), np.nan)
suelo = lambda Y: np.interp(Y, [-1.75, -1.65, -1.0, -.6, .55, 1.35, 1.8], [.36, .30, .275, .295, .315, .33, .385])
campo = talla(M, (.85, -Y1, Y1, 0, 1.7), H, 1.0, lambda X, Y, Z: np.minimum(np.maximum(-paso(Y, Z), .44 - X), Z - suelo(Y)))
sb = lambda x, y, w: w < float(suelo(y)) + .012 and x < .5
(V, F), _ = piel(campo, 1950, quita=sb); lejosC = lejana(campo, suelo); os_ = parte_bajos(V, F, paso, morro=-1.5)
# ---- pinturas
verde = hexa('#3f6b57'); ama = lambda R: (np.minimum(R[..., 0], R[..., 1]) - R[..., 2] > .025) & (R[..., 0] > R[..., 1] * .72)
rec = lambda a, b, y0, y1, z0, z1: (a > y0) & (a < y1) & (b > z0) & (b < z1)
lateral = cura(fu, 'x+', (-1.9, 1.9, .25, 1.6), lambda a, b, R: (ama(R) | (R.mean(-1) > .52)) & (rec(a, b, .40, 1.66, 1.07, 1.42) | rec(a, b, .76, 1.32, .97, 1.07) | rec(a, b, -.62, .36, .52, .88)) | rec(a, b, .43, .60, .93, 1.06) | rec(a, b, -.76, -.36, .43, .72), dilata=4)
trasera = cura(fu, 'y+', (0, .72, .40, 1.55), lambda a, b, R: ama(R) & (b > .66) & (b < 1.02) | (b < .598) & (a < .60) | (dpol(a, b, ZAGA) > -.02), dilata=3)
frontal = cura(fu, 'y-', (0, .75, .38, 1.55), lambda a, b, R: (dpol(a, b, CAL) > -.012) | (np.hypot(a - .31, b - .745) < .115) | (b < .47) & (a > .44) & (a < .58) | (dpol(a, b, LUNA) > -.02), dilata=1)
P1 = [(-.535, 1.0), (-.55, .85), (-.555, .33)]; P2 = [(.372, 1.395), (.385, 1.05), (.42, .94), (.428, .33)]; P3 = [(-.555, .335), (.428, .335)]
def chapa(P, N):
    X, Y, Z = P.T; c = muestrea(fu, P, N); k = np.full(len(P), .7); lat = N[:, 0] > .45; de = (N[:, 1] < -.6) & (Y < -1.2); at = (N[:, 1] > .55) & (Y > 1.5); l2 = (N[:, 0] > .75) & (Y > -.80) & (Y < 1.70) & (Z < 1.45) & (Z > .33); c[l2] = lateral(P[l2]); c[at] = trasera(P[at]); c[de & (Z < 1.02)] = frontal(P[de & (Z < 1.02)])
    lu = c.mean(1, keepdims=True); vv = (c[:, 1] > c[:, 0] * 1.04) & (lu[:, 0] < .62); c[vv] = (c * .45 + .55 * lu * verde / verde.mean())[vv]
    mar = (Z > .97) & (Z < 1.42) & (Y < .42) & (Y > -.7); g = mar & ~(np.abs(c - verde).sum(1) < .45); c[g] = verde * 1.05
    # techo rehecho, con nervios
    t = (N[:, 2] > .4) & (Z > 1.44) & (Y > -.30) & (Y < 1.62) & (X < .56); w = suave(-X, -.56, -.49); base = A(.42, .60, .52) * (.92 + .12 * ruido(P, .15, 3))[:, None]; q = (Y + .10) / .145; q = np.abs(q - np.round(q)) * .145; ner = (Y > -.12) & (Y < 1.48) & (X < .46); base = base * (1 - .30 * ner * np.exp(-(q / .008) ** 2) + .12 * ner * np.exp(-((q - .016) / .008) ** 2))[:, None]; c[t] = (c * (1 - w[:, None]) + base * w[:, None])[t]
    for j in (P1, P2, P3): raya(c, np.where(lat, dlin(Y, Z, j), 9), .004, .7)
    raya(c, np.where(at & (Z > .60), np.abs(X - .495), 9), .004, .7); raya(c, np.where(at & (X < .495), np.abs(Z - 1.455), 9), .004, .6); t = at & (np.abs(Z - .612) < .009) & (X < .495); cr, _ = cromo(P, N, .6); c[t] = cr[t] * .4 + .35; k[t] = 1.
    baj = (Z < .345) & lat; c[baj] = verde * .8; c = mezcla(c, (.50, .45, .36), .5 * suave(-Z, -.58, -.28) * (.35 + .65 * ruido(P, .06, 3)))
    # guardabarros de chapa clara (los traía el coche)
    for pol in ([(-.80, .33), (-.745, .425), (-.69, .415), (-.60, .345), (-.50, .325), (-.50, .29), (-.80, .28)], [(.565, .33), (.575, .50), (.615, .625), (.655, .575), (.70, .545), (.655, .45), (.63, .33)]): t = lat & (dpol(Y, Z, pol, .008) > 0); c[t] = (cr * .35 + .36)[t]; k[t] = 1.; raya(c, np.where(lat, np.abs(dpol(Y, Z, pol, .008)), 9), .004, .5)
    # cristales
    for pol, fr, u, v, ex, rr in ((VDEL, lat & (Z > .98), Y, Z, [(.20, 1.09, .22, .34, (.22, .16, .11)), (-.30, 1.08, .04, .20, (.10, .10, .10))], .035), (LUNA, (N[:, 1] < -.2) & (Z > 1.03) & (Y < -.2) & (N[:, 0] < .8), X, Z, [(.27, 1.12, .40, .16, (.20, .15, .11))], .02), (ZAGA, (N[:, 1] > .1) & (N[:, 0] < .8) & (Y > 1.5) & (Z > 1.09), X, Z, [], .05)):
        d = np.where(fr, dpol(u, v, pol, rr), -9); j = (d > -.014) & (d < .006); c[j] = .055; k[j] = 1.; g = d >= .006; c[g], k[g] = cristal(P[g], u[g], v[g], d[g], 5, ex)
    t = lat & (dpol(Y, Z, VDEL) > 0) & (np.abs(Y + .178) < .012); c[t] = (.55 + 14 * (Y[t] + .178))[:, None]; k[t] = 1.
    # calandra: lamas finas de aluminio, nervio central y rombo
    d = dpol(X, Z, CAL, .006); t = (N[:, 1] < -.2) & (Y < -1.3) & (d > 0); p = (Z - .366 + .12 * X) / .0205; b_ = np.abs(p - np.floor(p) - .5) * 2; g = np.where(b_ < .55, .70 - .25 * b_, .12) * (.65 + .35 * suave(d, 0, .025)); c[t] = (g[:, None] * A(1, .99, .96))[t]; k[t] = 1.; raya(c, np.where((N[:, 1] < -.2) & (Y < -1.3), np.abs(d), 9), .005, .7); t = (N[:, 1] < -.0) & (Y < -1.3) & (d > 0) & (X < .013); c[t] = .82; k[t] = 1.; t = (Y < -1.3) & (N[:, 1] < -.2) & (np.abs(X) / .034 + np.abs(Z - .715) / .055 < 1); c[t] = np.where((np.abs(X) / .034 + np.abs(Z - .715) / .055 > .72)[t, None], .85, A(.75, .62, .25)); k[t] = 1.
    s = (paso(Y, Z) > .012) & (Z < .8) & (N[:, 0] < .75) & ~((Y < -1.5) & (N[:, 1] < -.3)) | (N[:, 2] < -.75) & (Z < .5); c[s] = A(.085, .08, .075); k[s] = 0; return c, k
# ---- piezas nuevas
R = .325; LL = .215; zp = .325; per = [(-.008, -.036), (.012, -.038), (.018, -.014), (.018, .014), (.012, .038), (-.008, .036)]; pd_ = fuera_de(barre([[x, y, zp] for x, y in ((0, -1.845), (.30, -1.838), (.50, -1.815), (.585, -1.77))], per, (False, True)), 1.6, -1, zp); fc = A(.31, 0, .745); fc[1] = borde(campo, 1, -1, .31, .745) + .004; rf = .092
fa = mueve(gira(faro(rf, .07, 16, .014, .034), z=-90), *fc); yt = borde(campo, 1, 1, .1, .47) + .014; yd = -1.80; im = matricula(); pz1 = losa(-.21, .21, -1.862, .275, .375); pz2 = losa(-.22, .22, yt, .415, .52, 1); pc = A(.415, borde(campo, 1, 1, .415, .565) - .004, .562)
pil = mueve(gira(suelda(orienta(torno([(-.01, .038), (.014, .038), (.024, .026), (.028, 0)], 12), lambda c: np.where(c[:, :1] < .012, c * A(0, 1, 1), A(1, 0, 0)))), z=90), *pc)
def ppil(P, N): r = np.hypot(P[:, 0] - pc[0], P[:, 2] - pc[2]); return np.where(r[:, None] > .032, A(.68, .69, .69), A(.60, .05, .05)) * (.85 + .2 * np.sin(P[:, 0] * 420))[:, None], 1.
monta('juvaquatre', [Pieza('chapa', (V, F[~os_]), chapa, campo=liso(campo, .98), lejos=lejosC), Pieza('bajos', (V, F[os_]), negro, .22, campo=campo), Pieza('rueda', rueda(R, .15, LL, 18, [(.044, .195), (.026, .150), (.040, .100), (.058, .060), (.066, 0)]), pinta_rueda(R, LL, (.27, .42, .35), .7, .30, True, 0, 5), 1.1, cuatro(-1.35, .99, .60, R), lejos=rueda_lejos(R, LL, .07)),
    Pieza('parachoques', pd_, lambda P, N: cromo(P, N, .6), .8), Pieza('topes', palo(.50, -1.85, .255, .455, .018), lambda P, N: cromo(P, N, .5), .7), Pieza('faro', fa, pinta_faro(rf, fc, (0, -1, 0), .014, (1., .96, .80)), 1.5), Pieza('piloto', pil, ppil, 1.6), Pieza('manillas', tirador(borde(campo, 0, 1, .30, .885), .24, .37, .885), cromo, .8), Pieza('placa_d', pz1, pinta_placa(im, -.21, .21, .275, .375), 1.5, None), Pieza('placa_t', pz2, pinta_placa(im, -.22, .22, .415, .52, 1), 1.5, None)])
