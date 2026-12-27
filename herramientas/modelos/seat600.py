# SEAT 600 D: media carrocería del escaneado (sin suelo, sin ruedas de aleación ni parachoques), espejada; el resto, torneado y pintado en herramientas/turismos.py
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from turismos import *
RUEDA = [(-1.225, .392), (.745, .392)]; ALETA = [(-1.215, .412, .292), (.735, .372, .295)]
LUNA = curva([(-.45, 1.28), (-.36, 1.34), (-.2, 1.368), (0, 1.375), (.2, 1.368), (.36, 1.34), (.45, 1.28), (.488, 1.19), (.487, 1.09), (.455, 1.04), (.37, 1.025), (.2, 1.035), (0, 1.04), (-.2, 1.035), (-.37, 1.025), (-.455, 1.04), (-.487, 1.09), (-.488, 1.19)])
LUNETA = curva([(-.29, 1.325), (0, 1.333), (.29, 1.325), (.395, 1.29), (.432, 1.23), (.42, 1.165), (.365, 1.122), (.25, 1.11), (0, 1.11), (-.25, 1.11), (-.365, 1.122), (-.42, 1.165), (-.432, 1.23), (-.395, 1.29)])
PUERTA_V = curva([(-.70, 1.005), (-.35, 1.0), (.03, 1.002), (.055, 1.04), (.055, 1.18), (.052, 1.30), (.02, 1.343), (-.2, 1.352), (-.47, 1.345), (-.565, 1.30), (-.66, 1.18), (-.745, 1.05), (-.745, 1.015)])
ATRAS_V = curva([(.135, 1.0), (.4, .998), (.68, 1.0), (.775, 1.03), (.79, 1.10), (.745, 1.18), (.62, 1.26), (.44, 1.312), (.25, 1.335), (.14, 1.335), (.112, 1.29), (.112, 1.15), (.112, 1.03)])
PUERTA = curva([(-.925, .86), (-.92, .65), (-.905, .5), (-.86, .438), (-.6, .435), (0, .435), (.055, .455), (.08, .56), (.085, .8), (.085, 1.33), (.05, 1.378), (-.2, 1.388), (-.5, 1.38), (-.6, 1.33), (-.72, 1.16), (-.83, .99)], 5)
GOTERA = curva([(-.80, 1.07), (-.70, 1.24), (-.60, 1.37), (-.48, 1.415), (-.1, 1.425), (.3, 1.41), (.6, 1.345), (.85, 1.2), (1.05, 1.03), (1.2, .86)], 6, False)

def carroceria():
    limpia(); o = carga(os.path.expanduser('~/alh/im/coches/coches/coches/seat-600.glb')); encaja(o, largo=4.17); activa(o); m = o.modifiers.new('w', 'WELD'); m.merge_threshold = .0005; bpy.ops.object.modifier_apply(modifier='w')
    c, g, r = -.03536745, -.01063187, -.04441672  # plano de simetría, buscado casando cada mitad con la otra
    n = Vector((math.cos(g) * math.cos(r), math.sin(g) * math.cos(r), math.sin(r))); o.data.transform(Matrix.Rotation(math.radians(1.1), 4, 'X') @ Matrix.Translation((-c, 0, 0)) @ n.rotation_difference(Vector((1, 0, 0))).to_matrix().to_4x4())
    o.data.transform(Matrix.Scale(-1, 4, (1, 0, 0))); o.data.flip_normals(); media(o)  # el lado derecho del original es el limpio
    recorta(o, lambda x, y, z: x > .74 or y < -1.80 or y > 1.5 or z < .33)
    reduce(o, 45000, 0); media(o); T = time.time(); visibles(o); print('visibles', time.time() - T)
    me = o.data; P = np.array([v.co[:] for v in me.vertices]); x, y, z = P.T
    P[:, 1] = np.where(z < .56, np.maximum(y, -1.645 + .10 * np.clip(x / .62, 0, 1) ** 4), P[:, 1]); P[:, 1] = np.where(z < .575, np.minimum(P[:, 1], 1.385 - .12 * np.clip(x / .62, 0, 1) ** 4), P[:, 1])  # sin parachoques
    f = np.hypot(x - .475, z - .745) < .10; P[:, 1] = np.where(f & (y < -1.3), np.maximum(P[:, 1], -1.585), P[:, 1]); me.vertices.foreach_set('co', P.ravel()); me.update()
    alisa_zona(o, lambda P: np.ones(len(P), bool), 5); mayor(o); d1 = lambda p, a: lambda c: np.where(c[:, 0] > .3 if a == 'l' else c[:, 1] < -.4 if a == 'd' else c[:, 1] > .4, poli(c[:, 1] if a == 'l' else c[:, 0], c[:, 2], p), 9)
    cristalera(o, d1(PUERTA_V, 'l'), (1, 0, 0)); cristalera(o, d1(ATRAS_V, 'l'), (1, 0, 0)); cristalera(o, d1(LUNA, 'd'), (0, -1, .5)); cristalera(o, d1(LUNETA, 't'), (0, 1, .5))
    alisa_zona(o, lambda P: ((P[:, 0] > .3) & (np.minimum(poli(P[:, 1], P[:, 2], PUERTA_V), poli(P[:, 1], P[:, 2], ATRAS_V)) < .025)) | ((P[:, 1] < -.4) & (poli(P[:, 0], P[:, 2], LUNA) < .02)) | ((P[:, 1] > .4) & (poli(P[:, 0], P[:, 2], LUNETA) < .02)), 500)
    alisa_zona(o, lambda P: (P[:, 2] < .60) & ((P[:, 1] < -1.45) | (P[:, 1] > 1.1)) | (P[:, 2] > 1.36) & (P[:, 1] > .35) & (P[:, 1] < .8) | (np.hypot(P[:, 0] - .475, P[:, 2] - .745) < .12) & (P[:, 1] < -1.4), 50)
    alisa_zona(o, lambda P: (P[:, 0] > .5) & (P[:, 2] < .98), 12)
    recorta(o, lambda x, y, z: z < .402); mayor(o); aletas(o, ALETA, .30)
    bm = bmesh.new(); bm.from_mesh(o.data)
    for v in bm.verts:
        if v.is_boundary and v.co.z < (.425 if -1.4 < v.co.y < 1.05 else .47) and all(math.hypot(v.co.y - a, v.co.z - b) > r * 1.02 for a, b, r in ALETA): v.co.z = .402
    bm.to_mesh(o.data); bm.free(); mayor(o); return o

def cuerpo_y(o, x, z, s):  # dónde está la chapa mirando desde delante (s=1) o detrás (−1)
    b = BVHTree.FromPolygons([v.co.copy() for v in o.data.vertices], [tuple(p.vertices) for p in o.data.polygons]); h = b.ray_cast(Vector((x, -3 * s, z)), Vector((0, s, 0))); return h[0].y if h[0] else -1.6 * s

def hechuras(o):
    n = fino(o); b = copia(o, 'cerca'); reduce(b, 1260, 0); pega_eje(b); l = tocho(o, [-1.63, -1.5, -1.2, -.9, -.6, .3, .8, 1.1, 1.36], .41); P = [cartas(b, 'carro', nor=n), paso_rueda(b, ALETA, .33), cartas(l, 'carro', nivel=1, dens=.3, nor=n)]
    R = [(.2, -.066), (.262, -.058), (.272, -.03), (.272, .04), (.256, .064), (.172, .058), (.152, .026), (.116, .032), (.104, .054), (.055, .076), (0, .083)]; q = (0, RUEDA[1][0] - RUEDA[0][0], 0); a = (.545, *RUEDA[0])
    P += [p.mueve(a) for p in disco('rueda', R, 3, 24, 'x', copias=[q], suave=45, dens=1.2) + disco('rueda', [(.272, -.06), (.272, .06), (0, .07)], 1, 8, 'x', nivel=1, copias=[q], dens=.4, suave=20)]
    S = [(0, -.046), (.020, -.034), (.030, 0), (.020, .034), (0, .046), (-.012, 0)]; T = [(0, -.046), (.028, 0), (0, .046)]
    d = [(0, -1.725, .485), (.22, -1.72, .485), (.40, -1.70, .485), (.53, -1.655, .485), (.60, -1.58, .485), (.625, -1.49, .485)]; t = [(.625, 1.16, .50), (.605, 1.27, .50), (.545, 1.355, .50), (.42, 1.405, .50), (.22, 1.425, .50), (0, 1.43, .50)]
    P += [barrido('cromo', d, S, tapas=(False, True), dens=1.2, suave=50), barrido('cromo', t, S, tapas=(True, False), dens=1.2, suave=50), barrido('cromo', [d[0], d[2], d[5]], T, tapas=(False, False), nivel=1, dens=.5), barrido('cromo', [t[0], t[3], t[5]], T, tapas=(False, False), nivel=1, dens=.5)]
    y = cuerpo_y(o, .475, .85, 1); print('faro', y); y = -1.60
    P += [p.mueve((.475, y, .748)) for p in disco('faro', [(.098, -.05), (.098, .012), (.090, .024), (.080, .022), (.055, .034), (0, .042)], 1, 18, '-y', dens=1.8, suave=50)]
    y = cuerpo_y(o, .5, .60, 1); print('interm', y); P += [p.mueve((.49, y, .597)) for p in disco('ambar', [(.030, -.03), (.030, .012), (.018, .026), (0, .030)], 1, 10, '-y', dens=1.8, suave=60)]
    y = cuerpo_y(o, .515, .67, -1); print('piloto', y); p = torno('piloto', [(.040, -.05), (.040, .010), (.028, .030), (0, .040)], 12, 'y', dens=2, suave=60); p.v[:, 2] *= 2.35; p.v[:, 0] *= .95; c, s = math.cos(-.5), math.sin(-.5); p.v[:, :2] = p.v[:, :2] @ np.array([[c, s], [-s, c]]); p.v[:, 1] -= p.v[:, 2] * .25; P.append(p.mueve((.512, y - .005, .672)))
    P.append(barrido('tirador', [(.662, -.10, .932), (.682, -.085, .934), (.682, .03, .936), (.664, .045, .936)], redondo(.010, 5), dens=2))
    y = -1.768; P.append(tablero('placa', (-.17, y, .445), (.17, y, .445), (.17, y, .525), (-.17, y, .525), espejo=False, dens=2.2)); P.append(tablero('placa', (-.17, y + .01, .445), (-.17, y + .01, .525), (.17, y + .01, .525), (.17, y + .01, .445), espejo=False, dens=.2))
    y0, y1 = cuerpo_y(o, 0, .66, -1) + .012, cuerpo_y(o, 0, .79, -1) + .012; print('placa', y0, y1); P.append(tablero('placa2', (.125, y0, .66), (-.125, y0, .66), (-.125, y1, .80), (.125, y1, .80), espejo=False, dens=2.2))
    y = cuerpo_y(o, 0, .722, 1) - .012; P.append(tablero('anagrama', (-.055, y, .688), (.055, y, .688), (.055, y, .756), (-.055, y, .756), espejo=False, dens=3))
    p = barrido('cromo', [(.12, y1 + .005, .825), (.08, y1 + .018, .845), (0, y1 + .022, .855)], [(0, -.016), (.022, -.006), (.012, .016), (-.03, .012)], tapas=(True, False), dens=2, suave=60); P.append(p); return P

def pinta(s):
    x, y, z, nx, ny, nz = s.x, s.y, s.z, s.nx, s.ny, s.nz; polvo = np.clip(.5 + .22 * s.ruido, 0, 1); c = s.es('carro'); lado = c & (nx > .35) & (x > .3); de = c & (ny < -.1) & (y < -.4); at = c & (ny > .1) & (y > .4)
    s.pinta(c, (.95, .945, .93), 'chapa'); s.pinta(c * (.03 + .05 * polvo), (.62, .56, .47)); s.pinta(c * suave(z, .70, .40) * (.10 + .30 * polvo), (.60, .52, .42))
    raya = lambda m, d, a=.0035, f=.8: s.pinta(m * np.clip(.5 - (d - a) / (2 * s.px), 0, 1) * f, (.10, .09, .08)); sombra = lambda m, d, a, f: s.pinta(m * np.exp(-(d / a) ** 2) * f, (.25, .22, .20))
    for m, l in ((lado & (y > -1), np.abs(poli(y, z, PUERTA))), (c, linea3(s.P, s.capo)), (c & (nz > .3) & (y < -.8), np.abs(y + .925 + .02 * (x / .5) ** 2) + 9 * (x > .56)), (at, linea(x, z, [(.468, .58), (.472, .8), (.462, 1.0), (.44, 1.075), (.35, 1.085), (0, 1.088)])), (at & (x < .47), np.abs(z - .575))): raya(m, l); sombra(m, l, .012, .25)
    l = linea3(s.P, s.gotera); m = c; s.pinta(m * np.exp(-(l / .011) ** 2) * .35, (.2, .18, .17)); s.pinta(m * s.borde(l, .003), (.34, .32, .30))
    # junta de la aleta con el umbral, y umbral de goma
    s.pinta((lado & (z < .432) & (y > -.95) & (y < .47)) * 1.0, (.12, .115, .11), 'mate')
    s.pinta(c * sum(np.exp(-((np.hypot(y - a, z - b) - r) / .010) ** 2) for a, b, r in ALETA) * (x > .4) * .45, (.2, .18, .16))
    # molduras y anagrama del morro
    d = np.abs(z - .715 - .01 * (1 - (x / .34) ** 2)) + 9 * (x > .345); m = de & (y < -1.4); sombra(m, np.abs(d - .012), .010, .4); w = s.borde(d, .0095) * m; s.pinta(w, cromo(np.stack([nx, ny, np.clip((z - .722) * 90, -1, 1)], 1)), 'vidrio')
    e = s.es('anagrama'); s.pinta(e, (.80, .82, .84), 'vidrio'); u = (x + .055) / .11; v = (z - .688) / .068; d = np.maximum(np.abs(u - .5) * .11, np.abs(v - .5) * .068 + .021); s.pinta(e * s.borde(d, .049), (.36, .05, .05), 'brillo'); s.texto(e * 1.0, u, v, 'SEAT', (.88, .87, .82), ancho=.74, alto=.46)
    s.pinta(c * s.borde(x + 9 * ((y > -.98) | (nz < .35)), .0045), cromo(np.stack([nx, ny, np.full(len(x), .6)], 1)), 'vidrio')
    # rejillas del motor
    d = np.minimum(poli(x, z, [(.06, .925), (.35, .915), (.355, .985), (.06, 1.0)]), poli(x, z, [(.17, .70), (.345, .69), (.35, .93), (.17, .94)])); m = at & (d < .004); on = .5 + .5 * np.cos(2 * math.pi * (z + .02 * x) / .0175); s.pinta(m * s.borde(d, -.003) * suave(on, .35, .75) * .92, (.07, .065, .06)); s.pinta(m * s.borde(d, -.003) * suave(on, .30, .05) * .5, (1, 1, 1))
    # cristales
    for m, p, k in ((lado, PUERTA_V, 'l'), (lado, ATRAS_V, 'l'), (de & (y < -.35), LUNA, 'd'), (at & (y < 1.2), LUNETA, 't')):
        u, v = (y, z) if k == 'l' else (x, z); d = poli(u, v, p); sombra(m, np.maximum(d, 0), .016, .35); s.pinta(m * s.borde(d, .010), (.075, .072, .07), 'mate'); w = m * s.borde(d, -.006); s.pinta(w, vidriera(s, k), 'vidrio'); s.pinta(m * np.exp(-((d + .001) / .0025) ** 2) * .30, (.5, .5, .5))
    m = lado & (poli(y, z, PUERTA_V) < -.004); d = np.abs(y + .515 - .05 * (z - 1.17)); s.pinta(m * s.borde(d, .013), (.1, .1, .1), 'mate'); s.pinta(m * s.borde(d, .008), (.74, .77, .80), 'vidrio')
    for a in ([(.10, 1.045), (.16, 1.055), (.42, 1.115)], ): d = linea(x, z, a); m = de & (y < -.5) & (poli(x, z, LUNA) < .02); s.pinta(m * s.borde(d, .006), (.06, .06, .06)); s.pinta(m * s.borde(d, .003), (.62, .64, .66))
    comunes(s, .272, .165, .106, RUEDA[0], '', (.80, .78, .72))
    m = s.es('piloto'); t = (z - .672) / .094; s.pinta(m, (.55, .025, .02), 'vidrio'); s.pinta(m * suave(t, .15, .22), (.85, .33, .04)); w = m & ((t > .66) | (ny < .25)); s.pinta(w, cromo(s.N), 'vidrio'); s.pinta(m * (.5 + .5 * np.cos(z * 2 * math.pi / .011)) * (t < .6) * .22, (.1, 0, 0))
    m = s.es('placa2'); u = (.125 - x) / .25; v = (z - .66) / .14; placa(s, m, u, v, [('MA', .73), ('12-34', .28)], .44)
    m = s.es('placa'); placa(s, m & (ny < 0), (x + .17) / .34, (z - .445) / .08, [('MA-12-34', .5)], .70)

if __name__ == '__main__':
    B = os.environ.get('GUARDADO'); hecho = B and os.path.exists(B)
    if hecho: bpy.ops.wm.open_mainfile(filepath=B); o = bpy.data.objects['base']
    else: o = carroceria(); o.name = 'base'; B and bpy.ops.wm.save_as_mainfile(filepath=B)
    cocina('seat600', hechuras(o), pinta, fin=((1.04, 1, 1), (0, .16, -.12)), cab=dict(capo=tiende(o, curva([(.385, -1.57), (.43, -1.40), (.50, -1.15), (.565, -.93)], 5, False), 'z'), gotera=tiende(o, GOTERA, 'x'), vano=(1.0, 1.35), ancho=.49, volante=-.52, asientos=[(-.16, .06, .12), (.52, .72, .06)], opuestas=[PUERTA_V + [.03, -.01], ATRAS_V + [.0, -.01]]))
