# Gallina de corral, hecha a mano con los tubos de persona.py. ~/alh/venv-b/bin/python -I herramientas/modelos/gallina.py
# El plumaje va casi blanco y toma el color de cada copia (blanca, rubia, castaña, negra); la cola, algo más oscura.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gente_europea import *
def escamas(P, a, b, p=.016):  # plumas en escama: a a lo largo, b alrededor (metros)
    i = np.floor(a / p); x = (b / p + .5 * (i % 2)) % 1 - .5; y = (a / p) % 1; return np.clip(1 - .30 * np.exp(-((np.hypot(x * 1.5, y - .15) - .72) / .13) ** 2) - .10 * np.exp(-(x / .06) ** 2), 0, 1)
BL = '#eee9dd'; ROJO = '#b5221c'; PATA = '#c99a3e'
def lados_(t, l, f, lej, n, d=1.0): t.lados, t.filas, t.lej, t.nombre, t.dens = l, f, lej, n, d; return t
def cuerpo():
    C, T = eje_curvo([(0, .268, -.165), (0, .215, -.075), (0, .196, .02), (0, .225, .085), (0, .315, .112), (0, .372, .122)], 60, .045); A, B = marcos(T, (1, 0, 0)); v = np.linspace(0, 1, 60)[:, None]; n = 48; th = (np.arange(n) / n - .5) * 2 * np.pi; w = lerp(v, (0, .016), (.12, .046), (.32, .083), (.48, .086), (.62, .064), (.78, .032), (.90, .023), (1, .018)); h = lerp(v, (0, .024), (.12, .062), (.32, .098), (.48, .096), (.62, .072), (.78, .036), (.90, .025), (1, .019)); R = 1 / np.sqrt((np.cos(th) / w) ** 2 + (np.sin(th) / h) ** 2); t = Tubo(C, A, B, R); U, V = t.UV(); t.d = .0025 * np.sin(U * 2 * np.pi * 13 + 3 * np.sin(V * 40)) * esc(.05, .2, V) * esc(1, .7, V)
    def pinta(U, V, P): e = escamas(P, V * .48, U * .42, .021); gola = esc(.58, .68, V); fino = 1 - .22 * (np.sin(U * 2 * np.pi * 22 + 4 * np.sin(V * 30)) > .2); q = tela(P, BL, .10, 90, 3) * (e * (1 - gola) + fino * gola)[..., None]; q = q * (1 - .20 * gola[..., None] * np.array([.2, .6, 1.2])); return q * (1 - .25 * esc(.17, .11, P[..., 1]))[..., None], np.full(U.shape, TELA)
    t.pinta = pinta; t.tapa = [-.01, None]; return lados_(t, 12, [0, .07, .16, .28, .40, .52, .62, .72, .82, .92, 1], (5, [0, .2, .45, .7, 1]), 'cuerpo', 1.2)
def cola():
    t = barra([(0, .235, -.115), (0, .300, -.180), (0, .375, -.215)], .016, lambda U, V, P: (tela(P, '#8d877c', .12, 90, 5) * (1 - .45 * (np.sin((P[..., 2] * .8 + P[..., 1] * .35) * 420) > .5))[..., None], np.full(U.shape, TELA)), 8, [0, .3, .6, .85, 1], 'cola', 1.0, frente=(1, 0, 0), lej=(4, [0, .7, 1])); v = np.linspace(0, 1, t.m)[:, None]; n = t.n; th = (np.arange(n) / n - .5) * 2 * np.pi; w = lerp(v, (0, .040), (.5, .016), (1, .004)); h = lerp(v, (0, .052), (.5, .058), (.85, .060), (1, .026)); t.R = 1 / np.sqrt((np.cos(th) / w) ** 2 + (np.sin(th) / h) ** 2); t.tapa = [None, -.012]; return t
def ala(s):
    t = bola((s * .076, .222, -.022), (.022, .052, .105), lambda U, V, P: (lambda e: (tela(P, '#ddd6c8', .10, 90, 6) * e[..., None], np.full(U.shape, TELA)))(np.where(P[..., 2] > -.03, escamas(P, -P[..., 2], P[..., 1], .018), 1 - .38 * (np.sin((P[..., 1] + P[..., 2] * .22) * 2 * np.pi / .012) > .35))), 8, 6, (0, None), None, 'ala', 1.0, arriba=(s * .10, 1, -.20)); return t
def cabeza_():
    def p(U, V, P): c = tela(P, BL, .08, 120, 7) * np.array([1, .88, .74]); d = np.hypot(P[..., 1] - .388, P[..., 2] - .140); la = abs(P[..., 0]) > .006; cara_ = esc(.017, .012, np.hypot((P[..., 1] - .381) * .9, P[..., 2] - .145)) * la; c = c * (1 - cara_[..., None]) + hexa('#c2473a') * cara_[..., None]; c = np.where(((d < .0058) & la)[..., None], hexa('#d98a2b'), c); return np.where(((d < .0034) & la)[..., None], .03, c), np.where((cara_ > .3) | (d < .006), 0, TELA)
    return bola((0, .384, .130), (.0195, .0215, .027), p, 9, 7, (4, [0, .5, 1]), None, 'cabeza', 2.4)
rojo = lambda U, V, P: (tela(P, ROJO, .10, 160, 2), 0 * U); amar = lambda U, V, P: (tela(P, PATA, .10, 160, 2) * (1 - .25 * (np.sin(P[..., 1] * 900) > .4))[..., None], 0 * U)
def cresta():
    b = np.array([[.158, .399], [.150, .419], [.146, .409], [.139, .426], [.133, .412], [.124, .425], [.119, .411], [.109, .417], [.106, .401], [.130, .397]]); n = len(b); v = np.array([[x, y, z] for x in (-.0028, .0028) for z, y in b]); f = []
    for k in range(1, n - 1): f += [[n, n + k, n + k + 1], [0, k + 1, k]]
    for k in range(n): j = (k + 1) % n; f += [[k, j, n + j], [k, n + j, n + k]]
    f = np.array(f); c = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); m = v.mean(0); mal = (c * (v[f].mean(1) - m)).sum(1) < 0; f[mal] = f[mal][:, ::-1]; uv = np.stack([(v[f][..., 2] - .10) / .062, (.428 - v[f][..., 1]) / .034], -1).clip(0, 1); L = (v, f[:0], uv[:0])
    return Pieza(v, f, uv, lambda w, h: (np.tile(hexa(ROJO), (h, w, 1)) * (.8 + .3 * np.linspace(1, 0, h))[:, None, None], np.zeros((h, w))), .06, .034, 1.0, None, None, liso=False, nombre='cresta')
def pata(s, z0, z1):
    a = np.array([s * .034, .125, z0]); b = np.array([s * .036, .012, z1]); o = [barra([a + [0, .055, -.01], a + [0, .012, 0], a + [0, -.028, 0]], .022, lambda U, V, P: (tela(P, BL, .1, 90, 4) * (1 - .3 * V)[..., None], np.full(U.shape, TELA)), 7, 4, 'muslo', .8, lej=(0, None)), barra([a, (a + b) / 2 + [0, 0, -.006], b], .0055, amar, 5, 3, 'pata', 1.0, lej=(3, [0, 1]))]; o[0].R *= np.linspace(1.25, .5, o[0].m)[:, None]
    for g, l in ((-28, .042), (0, .050), (28, .042), (180, .022)): r = math.radians(g); o.append(barra([b + [0, -.002, 0], b + [math.sin(r) * l * .6, -.004, math.cos(r) * l * .6], b + [math.sin(r) * l, -.0095, math.cos(r) * l]], .0040, amar, 4, 3, 'dedo', .7)); o[-1].R *= np.linspace(1.1, .5, 24)[:, None]
    return o
pico = barra([(0, .384, .150), (0, .381, .163), (0, .375, .172)], .0085, lambda U, V, P: (tela(P, '#c79a4a', .1) * (1 - .35 * raya(P[..., 1] - .379, .0014))[..., None], 0 * U), 5, 3, 'pico', 1.4, lej=(3, [0, 1])); pico.R *= np.linspace(1, .12, 24)[:, None]
barb = [bola((s * .006, .361, .147), (.0045, .0135, .008), rojo, 6, 5, nombre='barba', dens=1) for s in (-1, 1)]
monta('gallina', [cuerpo(), cola(), ala(1), ala(-1), cabeza_(), cresta(), pico] + barb + pata(1, .012, .028) + pata(-1, -.004, -.018), lado=256, sombra=.5)
