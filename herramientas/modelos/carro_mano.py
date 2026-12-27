import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _lote import *
limpia(); o = carga(C + 'carros/carro-mano.glb'); encaja(o, largo=2.2, giro=-90); aclara(o, 1.55, 0.88, (1.05, 1.0, 0.92), 0.15)
EJE = (-0.695, 0.338); X = 0.42
def clase(a, b, n):
    if a[0] > 0.34 and a[1] < -0.3 and b[1] < -0.3: return 'rueda'
    if b[0] < -0.34 and a[1] < -0.3 and b[1] < -0.3: return None
    if n == 204: return 'eje'
    if n == 188: return 'varas'
    if n == 16 or n == 162 or n == 136 or n in (92, 100): return None
    if n == 44 and b[0] - a[0] < 0.05 and b[2] - a[2] < 0.05: return None # clavos
    return 'caja'
G = grupos(o, clase); print({k: len(q.data.polygons) for k, q in G.items()})
L = Lote('carro_mano', 512)
L.pon('caja', G['caja'], ligero(G['caja'], 760), uv=0.9, saca=0.006)
L.pon('varas', G['varas'], ligero(G['varas'], 230), uv=1.0, saca=0.006)
L.pon('eje', G['eje'], ligero(G['eje'], 24), uv=0.5, saca=0.01)
r = mueve(G['rueda'], tr(-X, -EJE[0], -EJE[1])); L.pon('rueda', r, rueda_carro(r, 24), uv=1.0, copias=[tr(X, *EJE), tr(-X, *EJE) @ rot(180)], saca=0.012, grados=30)
# carga: dos cajas de fruta apiladas y una espuerta de esparto con patatas
tabla = mat('tabla', '#a58a63', 'mate', ruido=0.3, escala=4, estira=(1, 6, 6), ruido2=0.2); espa = mat('esparto', '#9c8455', 'mate', ruido=0.35, escala=30, estira=(1, 1, 4), ruido2=0.3); pat = mat('patata', '#9a7a4e', 'mate', ruido=0.4, escala=25); hueco_ = mat('hueco', '#2a1e14', 'mate')
def cajita(w=0.5, d=0.3, h=0.2): # listones con rendijas
    P = [cajon((-w / 2 + 0.01, -d / 2 + 0.01, 0.01), (w / 2 - 0.01, d / 2 - 0.01, h - 0.03), hueco_)]
    for i in range(3):
        z = i * h / 3 + 0.006; P += [cajon((-w / 2, -d / 2, z), (w / 2, -d / 2 + 0.008, z + h / 3 - 0.014), tabla), cajon((-w / 2, d / 2 - 0.008, z), (w / 2, d / 2, z + h / 3 - 0.014), tabla), cajon((-w / 2, -d / 2, z), (-w / 2 + 0.008, d / 2, z + h / 3 - 0.014), tabla), cajon((w / 2 - 0.008, -d / 2, z), (w / 2, d / 2, z + h / 3 - 0.014), tabla)]
    return junta(*P)
rng = np.random.default_rng(5); caja_a = junta(cajita(), *[bola((x + rng.uniform(-.01, .01), y + rng.uniform(-.01, .01), 0.165 + rng.uniform(0, .02)), 0.040, 11, 7, mat(*(('tomate', '#94230f') if rng.random() < 0.6 else ('tomate2', '#a5401a')), 'mate', ruido=0.3, escala=9)) for q in (0, 1) for x in np.arange(-0.2 + q * 0.037, 0.21, 0.074) for y in np.arange(-0.1 + q * 0.037, 0.11, 0.074)])
def lomo(w, d, z, nx, ny, alto, k): # superficie con bultos
    v = []; f = []
    ray = rayo(alto)
    for j in range(ny + 1):
        for i in range(nx + 1): x = -w / 2 + w * i / nx; y = -d / 2 + d * j / ny; b = i in (0, nx) or j in (0, ny); p = ray((x, y, 2), (0, 0, -1)); v.append((x, y, z if b or p is None else max(z, p[2] * k + z * (1 - k))))
    for j in range(ny):
        for i in range(nx): a = j * (nx + 1) + i; f.append((a, a + 1, a + nx + 2, a + nx + 1))
    return malla('lomo', v, f)
ta = lomo(0.476, 0.276, 0.168, 8, 5, caja_a, 0.45); b1 = junta(cajon((-0.25, -0.15, 0), (0.25, 0.15, 0.2), sin='zZ'), ta, malla('b', [(-0.25, -0.15, 0.2), (0.25, -0.15, 0.2), (0.25, 0.15, 0.2), (-0.25, 0.15, 0.2), (-0.238, -0.138, 0.168), (0.238, -0.138, 0.168), (0.238, 0.138, 0.168), (-0.238, 0.138, 0.168)], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]))
L.pon('cajas', caja_a, b1, uv=1.7, copias=[tr(0.0, -0.86, 0.455) @ rot(2), tr(0.01, -0.53, 0.455) @ rot(-3)], saca=0.05)
esp = torno([(0, 0.0), (0, 0.13), (0.10, 0.165), (0.20, 0.19), (0.205, 0.175), (0.15, 0.16)], 14, espa, 'z'); hacia = junta(esp, *[bola((math.cos(t) * q + rng.uniform(-.01, .01), math.sin(t) * q + rng.uniform(-.01, .01), 0.165 + 0.05 * (1 - q / 0.15) + rng.uniform(-.01, .02)), (0.045, 0.034, 0.032), 9, 6, pat) for q, m in ((0, 1), (0.065, 6), (0.125, 11)) for t in np.linspace(0, 2 * math.pi, m, endpoint=False)]); esb = torno([(0, 0.13), (0.20, 0.19), (0.205, 0.175), (0.175, 0.14), (0.215, 0.07), (0.225, 0)], 12, None, 'z'); hacia_fuera(esp)
L.pon('espuerta', hacia, esb, uv=1.3, copias=[tr(0.03, -0.24, 0.455)], saca=0.03)
W = lambda s, n=9: mueve(torno([(0.018, 0), (0.018, 0.336), (-0.018, 0.336), (-0.018, 0)], n), tr(X * s, *EJE)); tubo_ = lambda x: tubo([(x, 0.1, 0.42), (x * 0.95, 0.6, 0.45), (x * 0.95, 1.1, 0.5)], 0.02, 3)
lej = junta(cajon((-0.33, -1.03, 0.40), (0.33, 0.02, 0.68)), tubo_(0.28), tubo_(-0.28), cajon((-0.28, -0.05, 0), (-0.25, 0, 0.42), sin='zZ'), cajon((0.25, -0.05, 0), (0.28, 0, 0.42), sin='zZ'))
L.cocina([(lej, 0.15), (junta(W(1), W(-1)), 0.015)], uv_lejos=0.35, margen=0.004, sombra=0.6)
creditos('carro_mano', 'carros/carro-mano.glb', 'Madera aclarada, ruedas torneadas de nuevo, carga de cajas de tomates y espuerta de patatas, menos triángulos y una sola foto de 512 px')
