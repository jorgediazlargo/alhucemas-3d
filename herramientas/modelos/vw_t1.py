# Volkswagen T1 Samba de 1963: media caja del modelo espejada, con el costado derecho aparte (puertas de carga); ruedas, faros y parachoques torneados; todo pintado en herramientas/turismos.py
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from turismos import *
RUEDA = [(-1.13, .318), (1.257, .318)]; VERDE = (.40, .555, .49); CREMA = (.86, .85, .80); LETRA = 'MA-08-93'
PASO = [curva([(-1.50, .30), (-1.48, .45), (-1.40, .60), (-1.27, .69), (-1.13, .72), (-.98, .69), (-.86, .60), (-.785, .43), (-.77, .30)], 4), np.array([(.78, .30), (.82, .366), (.945, .578), (1.61, .578), (1.725, .36), (1.76, .30)])]
def cuadro(a, b, c, d, r=.045, i=0, k=0):  # hueco de y a..b, z c..d con esquinas redondas; i, k: cuánto se mete la esquina alta delantera / trasera
    e = [(a, c), (b, c), (b - k, d), (a + i, d)]; p = []
    for j in range(4): q, v, w = [np.array(e[(j + t) % 4], float) for t in (-1, 0, 1)]; u1 = (q - v) / np.linalg.norm(q - v); u2 = (w - v) / np.linalg.norm(w - v); p += arquea(v + u1 * r, v, v + u2 * r, n=5)
    return np.array(p)
LADO = [cuadro(-1.65, -.79, 1.333, 1.645, .035, .125), cuadro(-.65, -.166, 1.30, 1.66), cuadro(-.046, .43, 1.30, 1.66), cuadro(.554, 1.03, 1.30, 1.66), cuadro(1.133, 1.62, 1.293, 1.65, .045, .01, .01)]
CIELO = [cuadro(a, a + .478, 1.722, 1.797, .022) for a in (-1.24, -.645, -.048, .545)]
LUNA = cuadro(.026, .625, 1.313, 1.672, .035); ANGULO = np.array([(.645, 1.33), (.79, 1.336), (.705, 1.64), (.637, 1.642)]); LUNETA = cuadro(-.43, .43, 1.31, 1.643, .04); ESQUINA = cuadro(.54, .80, 1.28, 1.634, .035, 0, .07)
BANDA = [(0, .487), (.07, .60), (.14, .70), (.24, .81), (.34, .90), (.44, .98), (.54, 1.06), (.64, 1.12), (.73, 1.178), (.78, 1.21)]

def carroceria():
    limpia(); o = carga(os.path.expanduser('~/alh/im/coches/coches/coches/vw-t1-samba.glb')); encaja(o, largo=4.28); suelda(o, .0003); mayor(o, 2); a, b = caja(o); print('caja', a.round(2), b.round(2), len(o.data.polygons)); media(o)
    c = np.array([p.center[:] for p in o.data.polygons]); N = np.array([p.normal[:] for p in o.data.polygons]); dentro = np.zeros(len(c), bool)
    for (y, z), p in zip(RUEDA, PASO): v = np.array([y, z + .05]) - c[:, 1:]; v /= np.linalg.norm(v, axis=1, keepdims=True); dentro |= (poli(c[:, 1], c[:, 2], p) < .025) & (c[:, 2] < .75) & (((N[:, 1:] * v).sum(1) > .25) | (c[:, 0] < .60))
    h = separa(o, 'pasos', lambda c: dentro); o.name = 'base'; print(len(o.data.polygons), len(h.data.polygons))

def hechuras():
    o = bpy.data.objects['base']; h = bpy.data.objects['pasos']; Z = [(lambda p: lambda c: np.where((c[:, 0] > .5) & (c[:, 1] < 1.68), poli(c[:, 1], c[:, 2], p), 9))(p) for p in LADO] + [lambda c: np.where(c[:, 1] < -1.4, poli(c[:, 0], c[:, 2], LUNA), 9), lambda c: np.where((c[:, 1] < -1.4) & (c[:, 0] > .62), poli(c[:, 0], c[:, 2], ANGULO), 9), lambda c: np.where(c[:, 1] > 1.6, poli(c[:, 0], c[:, 2], LUNETA), 9), lambda c: np.where(c[:, 1] > 1.6, poli(c[:, 0], c[:, 2], ESQUINA), 9)]
    n = cristal_liso(o, Z, fino(o)); b = copia(o, 'cerca'); reduce(b, 1250, 0); pega_eje(b); reduce(h, 90, 0) if len(h.data.polygons) > 90 else 0; l = tocho(o, [-2.0, -1.9, -1.55, -.8, .5, 1.6, 1.9, 1.985], .40)
    C = cartas(b, 'carro', nor=n) + cartas(l, 'carro', nivel=1, dens=.3, nor=n); P = list(C)
    for p in C:
        if p.plano[0] == 1:
            p.espejo = False; e = np.array([-1, 1, 1]); P.append(Pieza('carro', p.v * e, [f[::-1] for f in p.f], espejo=False, plano=(-1, 0, 0), dens=p.dens, nivel=p.nivel, nor=lambda q, f, c=None: (lambda r: None if r is None else r * [-1, 1, 1])(n(np.array(q) * [-1, 1, 1], f * [-1, 1, 1], None if c is None else c * [-1, 1, 1]))))
    P.append(pieza_de(h, 'hueco', dens=.2)); q = (0, RUEDA[1][0] - RUEDA[0][0], 0); a = (.675, *RUEDA[0])
    R = [(.22, -.072), (.304, -.064), (.318, -.03), (.318, .04), (.300, .068), (.196, .060), (.174, .022), (.138, .030), (.125, .052), (.075, .078), (0, .088)]
    P += [p.mueve(a) for p in disco('rueda', R, 3, 24, 'x', copias=[q], suave=45, dens=1.15) + disco('rueda', [(.318, -.06), (.318, .06), (0, .075)], 1, 8, 'x', nivel=1, copias=[q], dens=.4, suave=20)]
    S = [(-.004, -.070), (.022, -.052), (.030, 0), (.022, .052), (-.004, .070), (-.014, 0)]; T = [(0, -.07), (.03, 0), (0, .07)]; z = .405
    d = [(0, -2.095, z), (.38, -2.082, z), (.62, -2.03, z), (.77, -1.93, z), (.845, -1.78, z), (.862, -1.57, z)]; z = .38; t = [(.862, 1.76, z), (.852, 1.93, z), (.79, 2.03, z), (.66, 2.075, z), (.38, 2.095, z), (0, 2.10, z)]
    P += [barrido('defensa', d, S, tapas=(False, True), suave=50), barrido('defensa', t, S, tapas=(True, False), suave=50), barrido('defensa', [d[0], d[2], d[4]], T, tapas=(False, False), nivel=1, dens=.4), barrido('defensa', [t[1], t[3], t[5]], T, tapas=(False, False), nivel=1, dens=.4)]
    f = lambda x, z, s: (lambda r: r[0][1])(tiende(o, [(x, z)] * 3, '-y' if s > 0 else 'y')); y = -1.965
    P += [p.mueve((.508, y - .008, .79)) for p in disco('faro', [(.106, -.09), (.106, .010), (.096, .024), (.086, .020), (.055, .036), (0, .046)], 1, 18, '-y', dens=1.7, suave=50)]
    y = -1.872; P += [p.mueve((.605, y - .004, .99)) for p in disco('ambar', [(.050, -.08), (.050, .012), (.040, .022), (.022, .034), (0, .038)], 1, 12, '-y', dens=1.7, suave=60)]
    y = f(.595, .70, -1); p = torno('piloto', [(.045, -.03), (.045, .010), (.030, .026), (0, .032)], 12, 'y', dens=1.8, suave=60); p.v[:, 2] *= 1.75; P.append(p.mueve((.595, y, .70)))
    x = tiende(o, [(-.88, 1.045)] * 3, 'x')[0][0]; P.append(barrido('tirador', [(x - .004, -.965, 1.043), (x + .022, -.95, 1.045), (x + .024, -.82, 1.047), (x - .004, -.785, 1.045)], redondo(.011, 5), dens=1.6))
    P += [orienta(torno('espejo', [(0, -.024), (.05, -.016), (.066, 0), (.062, .006), (0, .006)], 12, 'y', dens=1.3, suave=50).mueve((.895, -1.70, 1.42))), barrido('espejo', [(.775, -1.715, 1.20), (.845, -1.72, 1.235), (.89, -1.715, 1.38)], redondo(.008, 4))]
    y = -2.132; P.append(tablero('placa', (-.18, y, .355), (.18, y, .355), (.18, y, .445), (-.18, y, .445), espejo=False, dens=1.8)); P.append(tablero('placa', (-.18, y + .008, .355), (-.18, y + .008, .445), (.18, y + .008, .445), (.18, y + .008, .355), espejo=False, dens=.2))
    y0, y1 = f(.01, .62, -1) + .014, f(.01, .75, -1) + .014; P.append(tablero('placa2', (.14, y0, .61), (-.14, y0, .61), (-.14, y1, .75), (.14, y1, .75), espejo=False, dens=1.8)); P.append(barrido('defensa', [(.15, y1 + .0, .785), (.08, y1 + .018, .80), (0, y1 + .022, .805)], [(0, -.016), (.022, -.006), (.012, .016), (-.03, .012)], tapas=(True, False), dens=1.5, suave=60))
    P.append(barrido('tirador', [(.055, f(.05, .99, -1) - .004, .99), (.05, f(.05, .99, -1) + .02, .99), (0, f(.01, .99, -1) + .022, .99)], redondo(.011, 5), dens=1.5, tapas=(True, False)))
    v = np.vstack([tiende(o, [(max(x, .003), z) for x, z in BANDA], '-y'), tiende(o, [(-1.62, 1.225), (-1.4, 1.241), (-.75, 1.243), (.3, 1.243), (1.3, 1.243), (1.88, 1.243)], 'x'), tiende(o, [(.74, 1.243), (.4, 1.243), (.003, 1.243)], 'y')])
    return P, dict(banda=v, vano=(1.31, 1.655), ancho=.62, volante=-1.42, asientos=[(-1.02, -.88, .10), (-.12, .02, .09), (.52, .66, .09), (1.28, 1.42, .09)], opuestas=[p + [.03, -.01] for p in LADO])

def pinta(s):
    der = s.x < -.002; g = np.where(der, -1, 1); X0 = s.x; s.x = np.abs(s.x); x, y, z = s.x, s.y, s.z; nx, ny, nz = s.nx * g, s.ny, s.nz; polvo = np.clip(.5 + .22 * s.ruido, 0, 1); c = s.es('carro'); lado = c & (nx > .45) & (x > .5); de = c & (ny < -.1) & (y < -1.2); at = c & (ny > .1) & (y > 1.4)
    B = np.array(BANDA); zb = np.where(y > -1.55, 1.243, np.interp(x, B[:, 0], B[:, 1])); alto = z > zb; s.pinta(c, CREMA, 'brillo'); s.pinta(c * np.clip(.5 - (z - zb) / .004, 0, 1), VERDE); s.pinta(c * (.03 + .05 * polvo), (.55, .50, .42)); s.pinta(c * suave(z, .85, .38) * (.12 + .34 * polvo), (.52, .45, .36)); s.pinta(c & (nz > .8) & (z > 1.6), (.80, .78, .73)); s.pinta((c & (nz > .5) & (z > 1.6)) * (.08 + .2 * polvo), (.62, .56, .46))
    s.pinta(c & (np.minimum(poli(y, z, PASO[0]), poli(y, z, PASO[1])) < -.004) & s.lejos, (.05, .045, .04), 'mate')
    d = linea3(np.stack([x, y, z], 1), s.banda); s.pinta(c * np.exp(-(np.maximum(d - .016, 0) / .009) ** 2) * .38, (.15, .16, .15)); s.pinta(c * s.borde(d, .015), (.64, .66, .67), 'vidrio'); s.pinta(c * np.exp(-((d - .012) / .003) ** 2) * .35, (.4, .42, .44))
    l = np.abs(z - 1.695); s.pinta(c & (l < .004), (.35, .34, .31)); s.pinta(c * np.exp(-((z - 1.683) / .010) ** 2) * (nz < .6) * .35, (.25, .24, .22))
    # puertas: cabina a los dos lados, carga sólo a la derecha
    ab = lado & (z > .40) & (z < 1.685); raya(s, ab & (z > .43), np.abs(y + .735)); raya(s, ab & (z > .73), linea(y, z, [(-1.50, .74), (-1.53, .95), (-1.70, 1.32)])); raya(s, lado & (y > -1.52) & (y < -.735), linea(y, z, [(-1.50, .735), (-1.36, .735)]))
    for q in (-.105, .495): raya(s, ab & der, np.abs(y - q))
    raya(s, lado & der & (y > -.70) & (y < .495), np.abs(z - .455)); m = lado & der; q = np.maximum(np.abs(y + .15) - .055, np.abs(z - 1.045) - .010); s.pinta(m * np.exp(-(np.maximum(q, 0) / .010) ** 2) * .5, (.12, .13, .12)); s.pinta(m * s.borde(q), cromo(np.stack([nx, ny, np.clip((z - 1.045) * 90, -1, 1)], 1)), 'vidrio')
    for h in (.62, 1.32):
        for q in (-.70, .50): e = np.maximum(np.abs(y - q) - .022, np.abs(z - h) - .030); s.pinta(m * np.exp(-(np.maximum(e, 0) / .008) ** 2) * .5, (.12, .13, .12)); s.pinta(m * s.borde(e), CREMA if h > 1 else VERDE, 'brillo')
    q = np.maximum(np.abs(y - .02) - .77, np.abs(z - .425) - .012); s.pinta(lado * np.exp(-(np.maximum(q, 0) / .012) ** 2) * .4, (.15, .16, .15)); s.pinta(lado * s.borde(q), (.72, .73, .72), 'vidrio')
    q = np.maximum(np.abs(y - 1.775) - .155, np.abs(z - 1.055) - .115); w = np.cos(2 * math.pi * z / .030); s.pinta(lado * s.borde(q) * suave(w, .1, .7) * .85, (.07, .09, .08)); s.pinta(lado * s.borde(q) * suave(np.cos(2 * math.pi * (z + .010) / .030), .5, .95) * .35, (.8, .9, .85))
    # trasera: portón del motor y luneta
    raya(s, at, np.abs(poli(x, z, cuadro(-.44, .44, .50, .865, .06)))); raya(s, at & (z > .90), np.abs(poli(x, z, cuadro(-.525, .525, .925, 1.68, .05)))); q = np.hypot(x, z - .545); s.pinta(at * s.borde(q, .014), (.7, .72, .73), 'vidrio')
    # escudo grande del morro
    q = emblema(x / .15, (z - .985) / .15, .93, .034) * .15; m = de & (y < -1.8); s.pinta(m * np.exp(-(np.maximum(np.hypot(q + 0, 0) * (q > 0) - .002, 0) / .010) ** 2) * .35 * (q > 0), (.25, .24, .22)); s.pinta(m * s.borde(q, .001), (.62, .65, .68), 'vidrio')
    G = [(lado, p, 'l') for p in LADO] + [(c & (x > .4) & (nx > .1), p, 'l') for p in CIELO] + [(de, LUNA, 'd'), (c & (y < -1.4) & (x > .60) & (ny < -.12), ANGULO, 'd'), (at, LUNETA, 't'), (at & (x > .5), ESQUINA, 't')]
    for i, (m, p, k) in enumerate(G):
        u, w = (y, z) if k == 'l' else (x, z); d = poli(u, w, p); s.pinta(m * np.exp(-(np.maximum(d, 0) / .016) ** 2) * .35, (.25, .24, .22)); s.pinta(m * s.borde(d, .010), (.075, .072, .07), 'mate'); L = m * s.borde(d, -.007)
        if 5 <= i < 9: s.pinta(L, (.10, .125, .13), 'vidrio'); s.pinta(L * suave(z, 1.74, 1.79) * .5, (.24, .30, .32))
        else: s.pinta(L, vidriera(s, k), 'vidrio')
    m = lado & (poli(y, z, LADO[0]) < -.004); d = np.abs(y + 1.33 - .02 * (z - 1.45)); s.pinta(m * s.borde(d, .012), (.1, .1, .1), 'mate'); s.pinta(m * s.borde(d, .007), (.74, .77, .80), 'vidrio')
    d = linea(x, z, [(.10, 1.335), (.17, 1.35), (.46, 1.405)]); m = de & (poli(x, z, LUNA) < .02); s.pinta(m * s.borde(d, .007), (.06, .06, .06)); s.pinta(m * s.borde(d, .0035), (.62, .64, .66))
    m = s.es('defensa'); s.pinta(m, (.83, .83, .79), 'brillo'); s.pinta(m * (.08 + .22 * polvo), (.52, .45, .36)); s.pinta(m * suave(s.ruido, 1.1, 2.0) * .5, (.42, .30, .20))
    comunes(s, .318, .188, .126, RUEDA[0], 'VW', CREMA); m = s.es('espejo'); s.pinta(m & (ny > .9), (.36, .42, .48), 'vidrio')
    m = s.es('piloto'); t = (z - .70) / .079; r = np.hypot((x - .595) / .045, t); s.pinta(m, (.55, .025, .02), 'vidrio'); s.pinta(m & (t > .25), (.82, .32, .04)); s.pinta(m * (.5 + .5 * np.cos(z * 2 * math.pi / .010)) * .22, (.1, 0, 0)); s.pinta(m & (r > .87), cromo(s.N), 'vidrio')
    placa(s, s.es('placa2'), (.14 - X0) / .28, (z - .61) / .14, [('MA', .73), ('08-93', .28)], .44); m = s.es('placa'); placa(s, m & (ny < 0), (X0 + .18) / .36, (z - .355) / .09, [(LETRA, .5)], .70)

if __name__ == '__main__': principal('vw_t1', carroceria, hechuras, pinta)
