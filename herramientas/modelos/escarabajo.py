# Volkswagen Escarabajo de 1961-64: media carrocería del modelo antiguo (sin óxido ni ruedas), espejada; el resto, torneado y pintado en herramientas/turismos.py
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from turismos import *
E = np.array([1, .929]); F = np.array([.9, .929]); esp = lambda p: p + [(-x, z) for x, z in p[::-1]]
RUEDA = [(-1.225, .325), (1.19, .325)]
PASO = [curva([(-1.72, .20), (-1.70, .257), (-1.54, .48), (-1.41, .655), (-1.245, .728), (-1.08, .70), (-.93, .60), (-.78, .42), (-.716, .25), (-.70, .18)], 4), curva([(.64, .16), (.67, .22), (.785, .38), (.90, .58), (1.05, .70), (1.2, .713), (1.36, .68), (1.53, .55), (1.66, .38), (1.74, .28), (1.76, .16)], 4)]
PUERTA_V = curva([(-.475, 1.09), (-.41, 1.24), (-.30, 1.34), (-.1, 1.395), (.1, 1.405), (.19, 1.39), (.225, 1.33), (.235, 1.2), (.222, 1.09), (.17, 1.047), (0, 1.043), (-.3, 1.05), (-.44, 1.062)]) * E
ATRAS_V = curva([(.355, 1.1), (.355, 1.33), (.38, 1.397), (.5, 1.395), (.7, 1.35), (.88, 1.27), (.972, 1.17), (.98, 1.10), (.93, 1.06), (.8, 1.045), (.5, 1.045), (.385, 1.055)]) * E
LUNA = curva(esp([(.12, 1.41), (.3, 1.405), (.41, 1.38), (.465, 1.32), (.50, 1.2), (.522, 1.115), (.49, 1.105), (.3, 1.13), (.12, 1.143)])) * F
LUNETA = curva(esp([(.12, 1.40), (.3, 1.393), (.38, 1.36), (.425, 1.28), (.438, 1.195), (.41, 1.177), (.25, 1.198), (.1, 1.208)])) * F
PUERTA = curva([(-.615, .88), (-.615, .6), (-.61, .37), (-.57, .325), (-.2, .322), (.25, .325), (.295, .36), (.30, .7), (.30, 1.22), (.27, 1.33), (.1, 1.352), (-.15, 1.338), (-.34, 1.275), (-.49, 1.10), (-.585, .96)], 5)
zona = lambda p, a: lambda c: np.where(c[:, 0] > .3 if a == 'l' else c[:, 1] < -.1 if a == 'd' else c[:, 1] > .8, poli(c[:, 1] if a == 'l' else c[:, 0], c[:, 2], p), 9)
LUNAS = [(PUERTA_V, 'l', (1, 0, 0)), (ATRAS_V, 'l', (1, 0, 0)), (LUNA, 'd', (0, -1, .5)), (LUNETA, 't', (0, 1, .7))]
BRUTO = os.path.expanduser('~/alh/im/coches/coches/coches/vw-escarabajo-antiguo.glb')

def carroceria():
    limpia(); o = carga(BRUTO); encaja(o, largo=4.07, giro=90); n = [s.material.name for s in o.material_slots]; q = np.array([n[p.material_index] == 'Carbody' for p in o.data.polygons]); f = separa(o, 'x', lambda c: ~q); bpy.data.objects.remove(f); suelda(o); media(o); o.data.transform(Matrix.Diagonal((.9, 1, .929, 1)))
    L = LUNAS; d = zona
    for p, a, m in L: cristalera(o, d(p, a), m, derrame=.05 if a == 'l' else -1)
    c = np.array([p.center[:] for p in o.data.polygons]); N = np.array([p.normal[:] for p in o.data.polygons]); dentro = np.zeros(len(c), bool)
    for (y, z), p in zip(RUEDA, PASO): v = np.array([y, z]) - c[:, 1:]; v /= np.linalg.norm(v, axis=1, keepdims=True); dentro |= (poli(c[:, 1], c[:, 2], p) < .02) & (c[:, 2] < .76) & (((N[:, 1:] * v).sum(1) > .25) | (c[:, 0] < .52)) & (c[:, 1] > -1.76) & (c[:, 1] < 1.80)
    h = separa(o, 'pasos', lambda c: dentro); o.name = 'base'; print(len(o.data.polygons), len(h.data.polygons))
    activa(o); m = o.modifiers.new('s', 'SUBSURF'); m.levels = 1; m.subdivision_type = 'SIMPLE'; bpy.ops.object.modifier_apply(modifier='s'); alisa_zona(o, lambda P: np.min([d(p, a)(P) for p, a, _ in L], 0) < -.004, 200); alisa_zona(o, lambda P: np.min([d(p, a)(P) for p, a, _ in L], 0) > .012, 4)

def cuerpo(o, x, z, s):
    b = BVHTree.FromPolygons([v.co.copy() for v in o.data.vertices], [tuple(p.vertices) for p in o.data.polygons]); h = b.ray_cast(Vector((x, -3 * s, z)), Vector((0, s, 0))); return h[0].y

def hechuras():
    o = bpy.data.objects['base']; h = bpy.data.objects['pasos']; n = cristal_liso(o, [zona(p, a) for p, a, _ in LUNAS], fino(o)); b = copia(o, 'cerca'); reduce(b, 1180, 0); pega_eje(b); reduce(h, 90, 0); l = tocho(o, [-1.80, -1.62, -1.2, -.72, -.42, .3, .95, 1.4, 1.75, 1.95], .27, (.93, .66, .56, 0))
    P = [cartas(b, 'carro', nor=n), pieza_de(h, 'hueco', dens=.25), cartas(l, 'carro', nivel=1, dens=.3, nor=n)]; q = (0, RUEDA[1][0] - RUEDA[0][0], 0); a = (.625, *RUEDA[0])
    R = [(.23, -.070), (.312, -.062), (.325, -.03), (.325, .04), (.306, .066), (.200, .060), (.178, .022), (.140, .030), (.127, .052), (.075, .080), (0, .090)]
    P += [p.mueve(a) for p in disco('rueda', R, 3, 24, 'x', copias=[q], suave=45, dens=1.1) + disco('rueda', [(.325, -.06), (.325, .06), (0, .075)], 1, 8, 'x', nivel=1, copias=[q], dens=.4, suave=20)]
    S = [(0, -.050), (.022, -.036), (.032, 0), (.022, .036), (0, .050), (-.012, 0)]; T = [(0, -.05), (.03, 0), (0, .05)]; z = .365
    d = [(0, -1.985, z), (.34, -1.962, z), (.50, -1.91, z), (.60, -1.855, z), (.672, -1.78, z)]; t = [(.665, 1.835, z), (.60, 1.90, z), (.50, 1.95, z), (.34, 1.995, z), (0, 2.018, z)]
    P += [barrido('cromo', d, S, tapas=(False, True), suave=50), barrido('cromo', t, S, tapas=(True, False), suave=50), barrido('cromo', [d[0], d[2], d[4]], T, tapas=(False, False), nivel=1, dens=.5), barrido('cromo', [t[0], t[2], t[4]], T, tapas=(False, False), nivel=1, dens=.5)]
    z = .475; c = redondo(.0135, 5); P += [barrido('cromo', [(0, -1.995, z), (.34, -1.972, z), (.50, -1.918, z), (.585, -1.872, z - .012), (.612, -1.852, .41)], c, tapas=(False, False), suave=70, dens=.8), barrido('cromo', [(.605, 1.90, .41), (.578, 1.915, z - .012), (.50, 1.958, z), (.34, 2.003, z), (0, 2.026, z)], c, tapas=(False, False), suave=70, dens=.8)]
    for y, e in ((-1.975, -1), (2.008, 1)): P.append(orienta(barrido('cromo', [(.335, y + e * .005, .285), (.335, y + e * .034, .315), (.335, y + e * .036, .45), (.335, y + e * .018, .515), (.335, y - e * .004, .53)], redondo(.026, 6, 1, .9), arriba=(0, e, 0), suave=60)))
    P += [p.mueve((.464, -1.778, .568)) for p in disco('faro', [(.100, -.05), (.100, .006), (.092, .020), (.082, .018), (.055, .032), (0, .042)], 1, 18, '-y', dens=1.6, suave=50)]
    p = torno('piloto', [(.056, -.05), (.056, .008), (.038, .030), (0, .040)], 12, 'y', dens=1.8, suave=60); p.v[:, 2] *= 1.45; P.append(p.mueve((.532, 1.715, .588)))
    zz = tiende(o, [(.545, -1.47)] * 3, 'z')[0][2]; P.append(torno('ambar', [(0, -.13), (.018, -.10), (.028, -.03), (.029, 0), (.018, .012), (0, .015)], 8, '-y', dens=1.6, suave=60).mueve((.545, -1.50, zz + .012)))
    x = tiende(o, [(.15, .86)] * 3, 'x')[0][0]; P.append(barrido('tirador', [(x - .004, .07, .858), (x + .020, .09, .86), (x + .022, .20, .86), (x - .004, .235, .858)], redondo(.010, 5), dens=1.6))
    P += [orienta(torno('espejo', [(0, -.026), (.042, -.018), (.054, 0), (.050, .006), (0, .006)], 12, 'y', espejo=False, dens=1.5, suave=50).mueve((.745, -.53, 1.0))), barrido('espejo', [(.64, -.56, .925), (.70, -.54, .94), (.742, -.545, .985)], redondo(.007, 4), espejo=False)]
    y = -2.026; P.append(tablero('placa', (-.17, y, .325), (.17, y, .325), (.17, y, .405), (-.17, y, .405), espejo=False, dens=2)); P.append(tablero('placa', (-.17, y + .008, .325), (-.17, y + .008, .405), (.17, y + .008, .405), (.17, y + .008, .325), espejo=False, dens=.2))
    y0, y1 = cuerpo(o, 0, .565, -1) + .014, cuerpo(o, 0, .70, -1) + .014; print('placa', y0, y1); P.append(tablero('placa2', (.13, y0, .565), (-.13, y0, .565), (-.13, y1, .70), (.13, y1, .70), espejo=False, dens=2))
    P.append(barrido('cromo', [(.27, 1.80, .238), (.27, 2.02, .228)], redondo(.018, 6), tapas=(False, True), suave=60))
    capo = tiende(o, curva([(.475, -.615), (.44, -.80), (.385, -1.05), (.31, -1.32), (.22, -1.56), (.13, -1.715)], 5, False), 'z'); mold = np.vstack([tiende(o, curva([(-1.28, .845), (-.9, .862), (-.62, .885), (-.3, .905), (0, .912), (.285, .912)], 4, False), 'x')]); mold2 = tiende(o, curva([(.33, .912), (.7, .910), (.95, .902), (1.19, .875)], 4, False), 'x')
    e = tiende(o, [(0.004, -1.50), (.004, -1.515), (.004, -1.53)], 'z'); tapa = tiende(o, curva([(.0, .93), (.22, .925), (.32, .88), (.335, .75), (.315, .52), (.27, .43), (.002, .42)], 5, False), 'y'); fil = tiende(o, [(y, .268) for y in np.linspace(-.66, .70, 7)], 'x'); P.append(barrido('cromo', fil, [(-.004, -.008), (.007, 0), (-.004, .008)], suave=70)); print('estribo', fil[:, 0].round(3)); return P, dict(tapa=tapa, capo=capo, mold=mold, mold2=mold2, escudo=e, vano=(.975, 1.30), ancho=.47, volante=-.40, asientos=[(-.05, .12, .13), (.62, .80, .07)], opuestas=[PUERTA_V + [.03, -.01], ATRAS_V + [0, -.01]])

def pinta(s):
    x, y, z, nx, ny, nz = s.x, s.y, s.z, s.nx, s.ny, s.nz; polvo = np.clip(.5 + .22 * s.ruido, 0, 1); c = s.es('carro'); lado = c & (nx > .35) & (x > .3); de = c & (y < -.1); at = c & (ny > .05) & (y > .8)
    s.pinta(c, (.95, .945, .93), 'chapa'); s.pinta(c * (.03 + .05 * polvo), (.62, .56, .47)); s.pinta(c * suave(z, .62, .28) * (.10 + .30 * polvo), (.60, .52, .42)); s.pinta(c & (np.minimum(poli(y, z, PASO[0]), poli(y, z, PASO[1])) < -.004) & (z < .50) & s.lejos, (.05, .045, .04), 'mate')
    raya(s, lado & (z > .33), np.abs(poli(y, z, PUERTA))); raya(s, c & (z > .45), linea3(s.P, s.capo)); raya(s, lado & (y > -.75) & (y < .80), np.abs(z - .322))
    raya(s, at & (y > 1.2), linea3(s.P, s.tapa))
    for l in (s.mold, s.mold2): d = linea3(s.P, l); s.pinta(c * np.exp(-(np.maximum(d - .006, 0) / .008) ** 2) * .30, (.2, .18, .17)); s.pinta(c * s.borde(d, .0075), cromo(np.stack([nx, ny, np.full(len(x), .5)], 1)), 'vidrio')
    # estribo de goma con filete
    m = c & (y > -.70) & (y < .74) & (z < .305) & (x > .55); s.pinta(m, (.085, .08, .075), 'mate'); s.pinta(m * (np.abs(np.sin(x * math.pi / .018)) < .4) * (nz > .5) * .6, (.03, .03, .03)); s.pinta(m * (.15 + .3 * polvo), (.36, .31, .25))
    # capó: filete, escudo y tirador
    e0 = s.escudo[0]; t = s.escudo[2] - s.escudo[0]; t = t / np.linalg.norm(t); v = -((s.P - e0) @ t); u = x; ce = c & (y < -1.3) & (np.abs(y + 1.5) < .1) & (nz > .2)
    s.pinta(c * s.borde(x + 9 * ((y > -.70) | (y < -1.44) | (nz < .2)), .0065), cromo(np.stack([nx, ny, np.full(len(x), .6)], 1)), 'vidrio'); s.pinta(ce * s.borde(np.hypot(u, v), .036), (.10, .13, .22), 'brillo'); s.pinta(ce * s.borde(emblema(u / .036, v / .036, .80, .045) * .036), (.85, .87, .9), 'vidrio')
    m = c & (y < -1.6) & (x < .05); d = np.hypot(x, np.maximum(np.abs(z - .50) - .035, 0)); s.pinta(m * np.exp(-(np.maximum(d - .013, 0) / .010) ** 2) * .5, (.2, .18, .16)); s.pinta(m * s.borde(d, .013), cromo(np.stack([nx, ny, np.clip(.4 - x * 60, -1, 1)], 1)), 'vidrio')
    # rejillas bajo la luneta y piloto de matrícula
    m = at & (y > 1.1); d = np.maximum(np.abs(x - .20) - .175, np.abs(z - (1.045 - .10 * x * x)) - .030); s.pinta(m * s.borde(d, 0) * suave(np.cos(2 * math.pi * x / .0235), .1, .6) * .92, (.06, .055, .05)); s.pinta(m * s.borde(d, 0) * suave(np.cos(2 * math.pi * (x - .0075) / .0235), .6, .95) * .4, (1, 1, 1))
    s.pinta(m * s.borde(np.maximum(np.abs(x) - .05, np.abs(z - .725) - .010)), (.7, .7, .66), 'vidrio'); d = np.hypot(x, np.maximum(np.abs(z - .475) - .012, 0)); s.pinta(m * s.borde(d, .014), cromo(np.stack([nx, ny, np.clip(.4 - x * 60, -1, 1)], 1)), 'vidrio')
    for m, p, k in ((lado, PUERTA_V, 'l'), (lado, ATRAS_V, 'l'), (de & (ny < 0), LUNA, 'd'), (at & (y < 1.6), LUNETA, 't')):
        q, w = (y, z) if k == 'l' else (x, z); d = poli(q, w, p); s.pinta(m * np.exp(-(np.maximum(d, 0) / .016) ** 2) * .35, (.25, .22, .20)); s.pinta(m * s.borde(d, .012), (.075, .072, .07), 'mate'); s.pinta(m * s.borde(np.abs(d - .003), .0035), cromo(np.stack([nx, ny, np.clip(nz + .5, -1, 1)], 1)), 'vidrio'); s.pinta(m * s.borde(d, -.006), vidriera(s, k), 'vidrio')
    m = lado & (poli(y, z, PUERTA_V) < -.004); d = np.abs(y + .245 - .10 * (z - 1.13)); s.pinta(m * s.borde(d, .012), (.1, .1, .1), 'mate'); s.pinta(m * s.borde(d, .007), (.74, .77, .80), 'vidrio')
    d = linea(x, z, [(.13, 1.068), (.20, 1.082), (.40, 1.12)]); m = de & (y < -.3) & (poli(x, z, LUNA) < .01); s.pinta(m * s.borde(d, .006), (.06, .06, .06)); s.pinta(m * s.borde(d, .003), (.62, .64, .66))
    comunes(s, .325, .192, .128, RUEDA[0], 'VW', (.82, .80, .74)); m = s.es('espejo'); s.pinta(m & (ny > .9), (.36, .42, .48), 'vidrio')
    m = s.es('piloto'); t = (z - .588) / .081; s.pinta(m, (.55, .025, .02), 'vidrio'); s.pinta(m & (t > .30), (.82, .32, .04)); s.pinta(m * (.5 + .5 * np.cos(z * 2 * math.pi / .010)) * .22, (.1, 0, 0)); r = np.hypot((x - .532) / .056, t); s.pinta(m & (r > .88), cromo(s.N), 'vidrio')
    placa(s, s.es('placa2'), (.13 - x) / .26, (z - .565) / .135, [('MA', .73), ('21-07', .28)], .44); m = s.es('placa'); placa(s, m & (ny < 0), (x + .17) / .34, (z - .325) / .08, [('MA-21-07', .5)], .70)

if __name__ == '__main__': principal('escarabajo', carroceria, hechuras, pinta)
