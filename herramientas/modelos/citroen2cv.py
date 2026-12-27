# Citroën 2 CV de principios de los 60 (modelo de helijah, que es un Charleston de 1980): se rehace la carrocería cerrada con su forma, sin tercera ventanilla ni intermitentes modernos, y se pinta casi blanca para tomar el color de cada copia.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from taller import *
limpia(); o = carga(COCHES + 'citroen-2cv.glb'); encaja(o, largo=3.83, giro=90); fu = Fuente(o); L, lo, hi = fu.islas(); H = .01
def cual(x, y, z): return int(np.argmin(np.abs(np.hstack([lo, hi]) - np.array([x[0], y[0], z[0], x[1], y[1], z[1]])).sum(1)))
CUERPO = cual((-.77, .77), (-1.74, 1.85), (.36, 1.58)); CAPO = cual((-.58, .58), (-1.83, -.65), (.37, 1.09)); LONA = cual((-.48, .48), (-.29, 1.49), (1.09, 1.59)); ALETA = cual((.18, .73), (-1.74, -.54), (.14, .85)); PORTON = cual((-.48, .48), (1.47, 1.76), (.69, 1.10)); LUNA_T = cual((-.40, .40), (1.23, 1.48), (1.14, 1.41)); LUNA_D = cual((-.49, .49), (-.54, -.30), (1.13, 1.42)); JV = cual((.54, .61), (-.2, .92), (1.02, 1.48)); JA = cual((.51, .61), (.91, 1.80), (.54, 1.01)); TAP = cual((-.56, .56), (-.66, -.51), (.84, 1.10))
queda = [CUERPO, CAPO, LONA, ALETA, PORTON, LUNA_T, LUNA_D, JV, TAP]; k = np.isin(L, queda); fu.F, fu.mat, fu.uv, L = fu.F[k], fu.mat[k], fu.uv[k], L[k]; fu.haz()
VDEL = [(-.415, 1.10), (-.37, 1.062), (.15, 1.055), (.155, 1.445), (.0, 1.452), (-.10, 1.425), (-.22, 1.355), (-.335, 1.245)]; VTRA = [(.23, 1.055), (.23, 1.452), (.36, 1.452), (.50, 1.432), (.62, 1.385), (.74, 1.295), (.82, 1.185), (.852, 1.09), (.835, 1.055)]
LUNA = [(-.6, 1.135), (.478, 1.135), (.482, 1.42), (-.6, 1.42)]; ZAGA = [(-.6, 1.155), (.395, 1.155), (.395, 1.412), (-.6, 1.412)]
CAL = [(-.3, .487), (.19, .487), (.206, .51), (.214, .62), (.19, .663), (.10, .697), (-.3, .703)]; CALI = [(-.3, .512), (.182, .512), (.187, .60), (.168, .635), (.09, .664), (-.3, .668)]
Y1 = 1.98; M = {l: mapa(fu.bvh, l, *c, H)[:3] for l, c in {'x+': (-Y1, Y1, 0, 1.68), 'y-': (-.1, .9, 0, 1.68), 'y+': (-.1, .9, 0, 1.68), 'z+': (-.1, .9, -Y1, Y1)}.items()}
a, b, D = M['y-']; aa, bb = np.meshgrid(a, b); m = (dpol(aa, bb, CAL) > -.012) | ((aa < .20) & (bb < .50)) | ((aa > .26) & (aa < .70) & (bb > .39) & (bb < .72) & ((D > -1.50) | (np.hypot(aa - .60, bb - .535) < .07))); D[m] = np.nan; D[:] = rellena(D, m); D += .012 * suave(dpol(aa, bb, CALI), -.002, .010)
a, b, D = M['y+']; aa, bb = np.meshgrid(a, b); m = (aa < .515) & (bb < .70); D[m] = np.minimum(1.745 + (.70 - bb) * .4, 1.79)[m]
for l, hondo in (('y-', LUNA), ('y+', ZAGA)):
    a, b, D = M[l]; aa, bb = np.meshgrid(a, b); m = dpol(aa, bb, hondo) > -.02; D[m] = np.nan; D[:] = rellena(D, m); D += (.010 if l == 'y-' else -.010) * suave(dpol(aa, bb, hondo), 0, .012)
a, b, D = M['x+']; aa, bb = np.meshgrid(a, b); v = np.maximum(dpol(aa, bb, VDEL), dpol(aa, bb, VTRA)); m = v > -.015; D[m] = np.nan; D[:] = rellena(D, m); D -= .008 * suave(v, 0, .012)
for l in M: M[l] = (*M[l][:2], sin_huecos(M[l][2])); D = M[l][2]; D[:] = np.where(np.isfinite(D), nd.median_filter(np.nan_to_num(D), 3), np.nan)
PASO = [(-1.66, .0), (-1.655, .40), (-1.60, .47), (-1.52, .62), (-1.43, .705), (-1.33, .752), (-1.22, .765), (-1.11, .745), (-1.01, .69), (-.93, .58), (-.86, .43), (-.80, .30), (-.755, .20), (-.74, 0)]
for l, y0 in (('y-', -9), ('y+', 9)): D = M[l][2]; q = np.zeros_like(D, bool); q[:int(.62 / H)] = True; D[q & ~np.isfinite(D)] = y0  # los bajos los corta el suelo, no la silueta
suelo = lambda X, Y: np.where((X > .56) & (Y > -.95) & (Y < -.50), .17, np.interp(Y, [-1.8, -1.6, -.9, .9, 1.4, 1.85], [.385, .385, .365, .42, .455, .49]))
campo = talla(M, (.9, -Y1, Y1, 0, 1.68), H, .7, lambda X, Y, Z: np.minimum(np.maximum(-dpol(Y, Z, PASO), .47 - X), Z - suelo(X, Y)))
sb = lambda x, y, w: w < float(suelo(np.array(x), np.array(y))) + .012 and x < .5
(V, F), _ = piel(campo, 1880, quita=sb); lejosC = lejana(campo, lambda y: suelo(np.array(0.), np.array(y))); hn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); hn /= np.linalg.norm(hn, axis=1)[:, None]; ce = V[F].mean(1); os_ = ((dpol(ce[:, 1], ce[:, 2], PASO) > -.004) | (hn[:, 2] < -.7)) & (hn[:, 0] < .75) & (ce[:, 2] < .85)
cl, cf, ct, ca = (costuras(fu, L, l, c) for l, c in (('x+', (-Y1, Y1, .1, 1.68)), ('y-', (0, .9, .1, 1.68)), ('y+', (0, .9, .1, 1.68)), ('z+', (0, .9, -Y1, Y1))))
P1 = [(-.40, 1.03), (-.47, .97), (-.525, .85), (-.545, .65), (-.54, .40)]; P2 = [(.192, 1.47), (.19, .75), (.19, .43)]; P3 = [(.80, .45), (.795, .70), (.81, .88), (.862, .99), (.875, 1.09), (.84, 1.20), (.75, 1.32), (.62, 1.412), (.50, 1.462), (.36, 1.482), (.0, 1.482), (-.11, 1.455), (-.24, 1.38), (-.36, 1.26), (-.43, 1.14), (-.40, 1.03)]
def chapa(P, N):
    X, Y, Z = P.T; q = pieza_de(fu, P, N, L); c = chapa_blanca(P, N); k = np.full(len(P), .5); lat = N[:, 0] > .4; de = (N[:, 1] < -.35) & (Y < -1.2); at = (N[:, 1] > .35) & (Y > 1.0); ar = N[:, 2] > .55
    for f, m in ((cl, lat & (Z < 1.52)), (ct, at & ~lat), (cf, (N[:, 1] < -.5) & ~lat), (ca, ar & ~lat)): d = np.where(m, f(P), 9); raya(c, d, .004, .6)
    for j in (P1, P2, P3): raya(c, np.where(lat, dlin(Y, Z, j), 9))
    raya(c, np.where(lat & (np.abs(Y - .16) < .72), np.abs(Z - .435 - .03 * Y), 9), .004, .6)
    # lona del techo, con sus costillas
    lo_ = ((q == LONA) | (q == LUNA_T)) | ((np.abs(X) < .478) & (Z > 1.105) & (N[:, 1] > .2) & (Y > 1.0)); t = lo_; g = .27 + .05 * ruido(P, .12, 9) + .03 * (ruido(P, .02, 8) - .5); 
    for y in (-.06, .28, .79, 1.05): g = g * (1 - .28 * np.exp(-((Y - y - .012) / .007) ** 2) + .25 * np.exp(-((Y - y) / .008) ** 2))
    c[t] = (g[:, None] * A(1.0, .99, .97))[t]; k[t] = 0
    # nervios del capó: sombra fina
    h = (q == CAPO) & (N[:, 2] > .2); c[h] *= (1 - .045 * suave(np.sin(X[h] * 2 * np.pi / .10 * (1 + .35 * paso01(-Y[h], .6, 1.8))), .2, .9))[:, None]
    t = (q == TAP) & (N[:, 2] > .1) & (np.abs(X) < .49) & (Z > 1.02); re = (N[:, 1] < -.2) & (np.abs(Z - 1.094) < .012) & (X < .48) & (Y > -.7); c[re] = .07; k[re] = 0
    m = (np.abs(Z - 1.0) < .008) & lat & (Y > -.52) & (Y < .87); c[m] = (.62 + .3 * paso01(Z[m], .992, 1.008))[:, None]; k[m] = 1.
    # cristales
    for pol, fr, u, v, ex in ((VDEL, lat, Y, Z, [(.02, 1.06, .05, .22, (.20, .20, .20)), (-.16, 1.05, .30, .03, (.12, .12, .12))]), (VTRA, lat, Y, Z, [(.78, 1.08, .05, .24, (.20, .20, .20))]), (LUNA, (N[:, 1] < -.2) & (Y < 0) & (Z > 1.10), X, Z, [(.24, 1.15, .40, .10, (.19, .19, .19))]), (ZAGA, (N[:, 1] > .1) & (Y > 1.0) & (Z > 1.12), X, Z, [(.24, 1.17, .40, .08, (.18, .18, .18))])):
        d = dpol(u, v, pol, .035 if fr is lat else .03); e = np.where(fr, d, -9); j = (e > -.013) & (e < .005); c[j] = .06; k[j] = .25; g = e > .005; c[g], k[g] = cristal(P[g], u[g], v[g], d[g] - .005, 5, ex)
    t = lat & (dpol(Y, Z, VDEL) > 0) & (np.abs(Z - 1.272) < .010); c[t] = .80; k[t] = .5; raya(c, np.where(lat & (dpol(Y, Z, VDEL) > 0), np.abs(np.abs(Z - 1.272) - .011), 9), .003, .7)
    # calandra de aluminio con barras y doble galón
    d = dpol(X, Z, CAL, .02); e = dpol(X, Z, CALI, .02); fr = (N[:, 1] < -.3) & (Y < -1.6); t = fr & (d > 0); cr, _ = cromo(P, N); c[t] = cr[t] * .35 + .48; k[t] = 1.; raya(c, np.where(fr, np.abs(d), 9), .004, .6); t = fr & (e > 0); p = (Z - .512) / .0312; b = np.abs(p - np.floor(p) - .5) * 2; c[t] = np.where(b[:, None] < .42, A(.74, .75, .75), A(.05, .05, .05))[t] * (.7 + .3 * suave(e[t], 0, .02))[:, None]; k[t] = 1.
    for z0 in (.555, .600): t = fr & (e > .004) & (X < .062) & (np.abs(Z - z0 + X * 1.05 - .02) < .013); c[t] = A(.90, .90, .88); k[t] = 1.
    t = lat & (np.hypot(Y - .985, Z - 1.06) < .030); r = np.hypot(Y - .985, Z - 1.06)[t]; c[t] = np.where(r[:, None] > .023, A(.75, .76, .76), A(.80, .40, .10) * (1.1 - 10 * r[:, None])); k[t] = 1.
    t = at & (q != LONA) & (X < .06) & (np.abs(Z - .745) < .010); c[t] = .8; k[t] = 1.; raya(c, np.where(at, np.abs(np.abs(X - .20) - .075), 9) + np.where((Z > .74) & (Z < 1.05), 0, 9), .006, .18)
    s = (dpol(Y, Z, PASO) > .012) & (Z < .85) & (N[:, 0] < .75) | (N[:, 2] < -.75) & (Z < .55); c[s] = A(.085, .08, .075); k[s] = 0; return c, k
def negro(P, N): return np.tile(A(.07, .068, .065), (len(P), 1)), 0.
# ---- piezas nuevas
R = .31; LL = .222; ori = lambda m, f: orienta(m, f); rl = suelda(orienta(torno([(-.045, R), (.062, R), (.062, LL), (.055, 0)], 7), lambda c: np.where(c[:, :1] > .05, A(1, 0, 0), c * A(0, 1, 1))))
lado_ = lambda y, s, z0: (lambda c: np.stack([np.where(np.abs(c[:, 1]) < y, 1., c[:, 0] * .6), np.where(np.abs(c[:, 1]) < y, 0, s), (c[:, 2] - z0) * 30], 1))
per = [(-.008, -.040), (.012, -.042), (.020, -.020), (.020, .020), (.012, .042), (-.008, .040)]; cam = lambda p, z: np.array([[x, y, z] for x, y in p]); pd_ = orienta(barre(cam([(0, -1.895), (.25, -1.888), (.45, -1.855), (.565, -1.795), (.625, -1.70)], .335), per, (False, True)), lado_(1.74, -1., .335)); pt_ = orienta(barre(cam([(.56, 1.80), (.50, 1.855), (.30, 1.885), (0, 1.895)], .535), per, (True, False)), lado_(1.0, 1., .535))
def palo(x, y, z0, z1, r, n=6): m = torno([(z0, r * .4), (z0 + .012, r), (z1 - .012, r), (z1, r * .4)], n); v = m[0][:, [2, 1, 0]] + A(x, y, 0); return orienta((v, m[1]), lambda c: (c - A(x, y, 0)) * A(1, 1, 0))
top = junta(palo(.335, -1.905, .285, .555, .017), palo(.33, 1.905, .455, .625, .015)); fc = A(.44, -1.655, .878); rf = .086
bala = [(-.135, .012), (-.115, .040), (-.07, .070), (-.01, .085), (0, rf + .003), (.010, rf - .002), (.008, rf - .012), (.022, .045), (.026, 0)]; fa = suelda(orienta(torno(bala, 13), lambda c: np.where(c[:, :1] < .001, c * A(.4, 1, 1) + A(-.05, 0, 0), A(1, 0, 0)))); fa = mueve(gira(fa, z=-90), *fc)
def pfaro(P, N): c, k = pinta_faro(rf, fc, (0, -1, 0), .012)(P, N); t = P[:, 1] > fc[1] + .004; c[t] = chapa_blanca(P, N)[t]; k[t] = .5; return c, k
tubo_ = lambda p, q, r: orienta(junta(*[(lambda V: (V, np.array([(i, (i + 1) % 4, 4 + (i + 1) % 4) for i in range(4)] + [(i, 4 + (i + 1) % 4, 4 + i) for i in range(4)])))(np.vstack([[A(*e) + r * (math.cos(t) * u + math.sin(t) * v) for t in (.8, 2.37, 3.94, 5.5)] for e in (p, q)])) for d in [(A(*q) - A(*p)) / np.linalg.norm(A(*q) - A(*p))] for u in [np.cross(d, A(0, 1, 0))] for v in [np.cross(d, u)]]), lambda c: c - (A(*p) + (c - A(*p)) @ np.outer(A(*q) - A(*p), A(*q) - A(*p)) / np.sum((A(*q) - A(*p)) ** 2)))
sop = junta(tubo_((.44, -1.61, .82), (.44, -1.61, .735), .013), tubo_((.445, -1.61, .738), (.20, -1.61, .738), .013))
def tras(z_, x=.0): h = campo.f; return max(y for y in np.arange(1.2, 1.95, .005) if nd.map_coordinates(h, [[(x - campo.o[0]) / H], [(y - campo.o[1]) / H], [(z_ - campo.o[2]) / H]], order=1)[0] > 0)
def delan(z_, x=.0): h = campo.f; return min(y for y in np.arange(-1.95, -1.2, .005) if nd.map_coordinates(h, [[(x - campo.o[0]) / H], [(y - campo.o[1]) / H], [(z_ - campo.o[2]) / H]], order=1)[0] > 0)
pc = A(.405, tras(.665, .405) - .006, .655); pil = mueve(gira(suelda(orienta(torno([(-.02, .040), (.012, .040), (.022, .026), (.026, 0)], 12), lambda c: np.where(c[:, :1] < .01, c * A(0, 1, 1), A(1, 0, 0)))), z=90), *pc)
def ppil(P, N): r = np.hypot(P[:, 0] - pc[0], P[:, 2] - pc[2]); c = np.where(r[:, None] > .034, A(.70, .71, .71), np.where((P[:, 2] > pc[2] - .008)[:, None], A(.62, .05, .05), A(.80, .42, .10))) * (.85 + .2 * np.sin(P[:, 0] * 420))[:, None]; return c, 1.
xl = lambda y, z_: max(x for x in np.arange(.4, .85, .003) if nd.map_coordinates(campo.f, [[(x - campo.o[0]) / H], [(y - campo.o[1]) / H], [(z_ - campo.o[2]) / H]], order=1)[0] > 0)
def tirador(y0, y1, h): x = xl((y0 + y1) / 2, h) - .004; return orienta(barre([[x + d, y, h] for y, d in ((y0, 0), (y0 + .012, .030), (y1 - .02, .026), (y1, .012))], [(0, -.009), (.007, 0), (0, .009)]), lambda c: np.tile(A(1, 0, 0), (len(c), 1)))
im = matricula(w=.40, h=.088); z1, z2 = .385, .473; yd = min(delan(.40), delan(.46)) - .014; pz1 = losa(-.20, .20, yd, z1, z2); yt = tras(.605) + .014; pz2 = losa(-.20, .20, yt, .592, .68, 1, .010)
monta('citroen2cv', [Pieza('chapa', (V, F[~os_]), chapa, campo=campo, lejos=lejosC), Pieza('bajos', (V, F[os_]), negro, .22, campo=campo), Pieza('rueda', rueda(R, .128, LL, 18, [(.030, .200), (.018, .150), (.038, .105), (.050, .062), (.066, .040), (.070, 0)]), pinta_rueda(R, LL, (.60, .60, .58), .7, .29, True, 0, 3), 1.1, cuatro(-1.22, 1.18, .615, R), lejos=rl),
    Pieza('parachoques', junta(pd_, pt_), lambda P, N: cromo(P, N, .5), .8), Pieza('topes', top, cromo, .7), Pieza('faro', fa, pfaro, 1.4), Pieza('soporte', sop, negro, .5), Pieza('piloto', pil, ppil, 1.6), Pieza('manillas', junta(tirador(.085, .17, .965), tirador(.70, .785, .965)), cromo, .8), Pieza('placa_d', pz1, pinta_placa(im, -.20, .20, z1, z2), 1.5, None), Pieza('placa_t', pz2, pinta_placa(im, -.20, .20, .592, .68, 1), 1.5, None)])
