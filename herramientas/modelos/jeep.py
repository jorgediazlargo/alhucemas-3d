import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from taller_coches import *
c = Coche('jeep', 'jeep-willys.glb', 3.33)
c.quita((c.nt == 778) | (c.nt == 764))   # ruedas
c.quita(c.en(x=(0, .6), y=(.4, 1.55), z=(.45, .63)) & (c.nt == 538))
todo = ~c.fuera; asi = np.isin(c.nt, (264, 238, 112, 88)); casco = c.nt > 1500
c.parte('casco', casco, 1250, fondo='oliva', suelda=.0008); c.parte('asientos', asi, 620, fondo='lona', suelda=.001)
c.parte('volante', (c.nt == 310), 170, fondo='mate', suelda=.001); c.parte('pala', (c.nt == 406), 130, fondo='oliva', suelda=.002)
c.parte('bidon', np.isin(c.nt, (296, 92)) & (c.fa[:, 1] > 1.3), 170, fondo='oliva', suelda=.001); c.parte('bastidor', (c.nt == 296) & (c.fa[:, 1] < -1), 120, fondo='oliva', suelda=.002)
resto = todo & ~casco & ~asi & ~np.isin(c.nt, (310, 406, 296, 92)); c.parte('detalles', resto, 1100, fondo='oliva', suelda=.001, peso=.8)
F = faro(.082, .03, .01, .02, 16); c.mete(F, 'suyo', [mueve(.417, -1.408, .93), ESP @ mueve(.417, -1.408, .93)], 1.8)
F = faro(.036, .012, .007, .02, 8, 'cristalfaro', 'posicion'); c.mete(F, 'suyo', [mueve(.385, -1.412, .755), ESP @ mueve(.385, -1.412, .755)], 1.5)
R = .38; r = rueda(R, .19, .225, .07, None, 'olivamate', cubo_='olivamate', fondo=.04, bombo=.05)
giro = np.array(Matrix.Translation((-.265, 1.53, 1.03)) @ Matrix.Rotation(math.pi / 2, 4, 'Z'))
c.mete(r, 'suyo', [mueve(.56, y, R) for y in (-1.14, .88)] + [mueve(-.56, y, R, 180) for y in (-1.14, .88)] + [giro], 1.3)
c.mete(cubos('bajos', [((-.36, -1.3, .42), (.36, 1.4, .56), '')]), 'bajos', peso=.2)
c.mete(cubos('placa', [((-.21, -1.685, .44), (.21, -1.668, .54), 't')]), 'placa', peso=1.6)
def pinta(f):
    t = f.rol == K['tex']; g = f.col[..., 1]; L = f.col.max(2); ol = np.array(hexa('#4b4c30')); lona = np.array(hexa('#7c7656'))
    capo = t & (f.z > .85) & (f.y < -.5); blanco = t & (L > .45); claro = t & ~blanco & (g > .1); medio = t & ~blanco & ~claro & (g > .022) & (f.col[..., 0] > f.col[..., 2] * 1.7); gris = t & ~blanco & ~claro & ~medio
    f.col[blanco | medio] = ol; f.cod[blanco | medio] = .7; f.col[claro] = lona; f.cod[claro] = 0; f.col[gris] = np.maximum(f.col[gris], .012) * [1.05, 1, .85]; f.cod[gris] = .7
    m = t & (f.z > .98) & (f.y < -.45) & (f.y > -1.42) & (f.nor[..., 2] > .7) & (abs(f.x) < .52); f.col[m] = ol; f.cod[m] = .7
    luz = blanco & (f.y > 1.4) & (f.z < .75) | t & (f.y > 1.4) & (f.z < .75) & (f.col[..., 0] > .2); f.col[luz] = hexa('#7d0f0c'); f.cod[luz] = .7
    m = f.rol == K['goma']; a = np.arctan2(f.z[m] - R, np.where(abs(f.y[m] + 1.14) < .5, f.y[m] + 1.14, f.y[m] - .88)); q = (np.hypot(f.z[m] - R, f.y[m] + 1.14) > R * .93); s = (np.sin(a * 34 + np.sign(f.x[m] - .56) * 1.2) > .1); f.col[m] *= np.where(q & s, .45, 1.15)[:, None]
    # desconchones y barro
    n = ndimage.gaussian_filter(np.random.default_rng(5).random((S, S)).astype(np.float32), 5); n = (n - n.mean()) / n.std(); d = (blanco | medio) & (n + (1 - f.ao) * 1.2 > 2.5); f.col[d] = f.col[d] * .5 + np.array([.05, .03, .018])
    k = f.rol == K['placa']; estampa(f, k & (f.nor[..., 1] < -.9), texto('MA-18-23', .42, .1), -.21, .21, .44, .54); brilla(f, [(.417, .93)], .082); polvo(f, .75, .55)
c.pinta(pinta)
c.creditos('Aligerado de 11.300 a unos 5.500 triángulos; sin la estrella militar, ruedas y faros nuevos, matrícula propia')
c.acaba(320)
