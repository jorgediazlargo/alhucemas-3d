import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _lote import *
limpia(); o = carga(C + 'carros/puesto-fruta-toldo.glb'); encaja(o, alto=2.0, giro=90)
T = corta(o, lambda x, y, z, m: m == 'Tent', 'toldo'); aclara(o, 1.36, 0.95, (1.03, 1.0, 0.93), 0.25)
rued = corta(o, lambda x, y, z, m: m == 'Weel' and y < 0, 'rueda'); corta(o, lambda x, y, z, m: m == 'Weel', 'fuera'); cajas = corta(o, lambda x, y, z, m: m == 'Boxes', 'cajas')
L = Lote('puesto_fruta', 1024)
L.pon('madera', o, ligero(o, 960), uv=0.75, saca=0.008)
L.pon('toldo', T, ligero(T, 620, grados=60), uv=0.62, saca=0.02)
r = mueve(rued, rot(-90) @ tr(-0.513, 0.743, -0.543)); L.pon('rueda', r, rueda_carro(r, 24), uv=0.8, copias=[tr(0.513, 0.743, 0.543) @ rot(90), tr(0.513, -0.743, 0.543) @ rot(-90)], saca=0.02, grados=30)
# una caja en su propio plano (u a lo largo, n hacia fuera): se saca del original y se repite diez veces
x0 = -0.648; una = corta(cajas, lambda x, y, z, m: y < 0.0 and x < -0.30 and z - y > 1.3, 'una'); una = corta(copia(cajas, 'k'), lambda x, y, z, m: False) if not len(una.data.polygons) else una
PLANO = tr(-0.483, -0.0, 0) @ rot(45, 'X') # local (x, u, n) -> mundo
inv = PLANO.inverted(); mueve(una, inv); a, b = caja(una); print('caja', a.round(3), b.round(3)); cen = Vector(((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2])); mueve(una, tr(*-cen)); w, d, h = b - a
rng = np.random.default_rng(11)
def montón(r, m, estira=(1, 1, 1), capas=2, n=12, giro=True):
    P = []; pw, pd = w - 0.05, d - 0.05; px = 2 * r * estira[0] * 0.93; py = 2 * r * estira[1] * 0.93
    for c in range(capas):
        for i, x in enumerate(np.arange(-pw / 2 + r * estira[0] + (c % 2) * px / 2, pw / 2 - r * estira[0] * 0.8, px)):
            for y in np.arange(-pd / 2 + r * estira[1] + ((c + i) % 2) * py / 2, pd / 2 - r * estira[1] * 0.8, py):
                q = bola((0, 0, 0), tuple(r * e * rng.uniform(0.9, 1.08) for e in estira), n, 7, m[rng.integers(len(m))]); mueve(q, tr(x + rng.uniform(-1, 1) * r * 0.15, y + rng.uniform(-1, 1) * r * 0.15, h - 0.075 + c * r * 0.75 + rng.uniform(0, 0.2) * r) @ Euler(rng.uniform(-0.5, 0.5, 3) * (1 if giro else 0)).to_matrix().to_4x4()); P.append(q)
    return P
f = lambda n, c, k='mate', **q: mat(n, c, k, ruido=q.get('r', 0.22), escala=q.get('e', 14), estira=q.get('s', (1, 1, 1)))
FR = [montón(0.034, [f('tomate', '#b2331a'), f('tomate2', '#bd4a20')]), montón(0.036, [f('naranja', '#d5791f'), f('naranja2', '#cf8a2c')]), montón(0.075, [f('melon', '#c9a83c', s=(1, 5, 5), e=9), f('melon2', '#9d9a45', s=(1, 5, 5), e=9)], (1, 1.45, 1), 1, 16, False), montón(0.03, [f('pimiento', '#3f6a2a'), f('pimiento2', '#56772e')], (0.85, 1.9, 0.8)), montón(0.031, [f('cebolla', '#a9713e'), f('cebolla2', '#8c4f45')])]
dentro = mat('sombra', '#1d140d', 'mate'); cont = casco(una, 60)
# caja ligera: cuatro costados por fuera, el canto y el interior
def cajaligera():
    W, D, g = w / 2, d / 2, 0.012; z1 = h; z0 = h - 0.05; v = [(-W, -D, 0), (W, -D, 0), (W, D, 0), (-W, D, 0), (-W, -D, z1), (W, -D, z1), (W, D, z1), (-W, D, z1), (-W + g, -D + g, z1), (W - g, -D + g, z1), (W - g, D - g, z1), (-W + g, D - g, z1), (-W + g, -D + g, z0), (W - g, -D + g, z0), (W - g, D - g, z0), (-W + g, D - g, z0)]; c = []
    for i in range(4): j = (i + 1) % 4; c += [(i, j, 4 + j, 4 + i), (4 + i, 4 + j, 8 + j, 8 + i), (8 + i, 8 + j, 12 + j, 12 + i)]
    return malla('cl', v, c)
SITIOS = [(i, s) for s in (0, 1) for i in range(5)]; paso = 0.3627
def sitio(i, s): m = tr(i * paso, 0, 0) @ PLANO @ tr(*cen); return m if not s else tr(0, 0.03, 0) @ Matrix.Rotation(math.pi, 4, 'Z') @ tr(-2 * (-0.483) - 4 * paso, 0, 0) @ m
L.pon('caja', una, cajaligera(), uv=0.8, copias=[sitio(i, s) for i, s in SITIOS], saca=0.02)
for k, fr in enumerate(FR):
    A = junta(*fr, cajon((-w / 2 + 0.012, -d / 2 + 0.012, h - 0.12), (w / 2 - 0.012, d / 2 - 0.012, h - 0.085), dentro)); ray = rayo(A); nx, ny = ((4, 5) if k == 2 else (6, 9)); W, D = w / 2 - 0.012, d / 2 - 0.012; v = []; c = []
    for j in range(ny + 1):
        for i in range(nx + 1):
            x, y = -W + 2 * W * i / nx, -D + 2 * D * j / ny; e = i in (0, nx) or j in (0, ny); p = [q[2] for q in (ray((x + dx, y + dy, 2), (0, 0, -1)) for dx in (-.01, 0, .01) for dy in (-.01, 0, .01)) if q is not None]; z = h - 0.045 if e or not p else max(h - 0.05, max(p) - 0.004); v.append((x, y, z))
    for j in range(ny):
        for i in range(nx): q = j * (nx + 1) + i; c.append((q, q + 1, q + nx + 2, q + nx + 1) if (i + j) % 2 else (q + 1, q + nx + 2, q + nx + 1, q))
    L.pon(f'fruta{k}', A, malla('fr', v, c), uv=1.15, copias=[sitio(i, s) for i, s in SITIOS if (i + 2 * s) % 5 == k], saca=0.04, grados=55)
W = lambda s, n=9: mueve(torno([(0.03, 0), (0.03, 0.512), (-0.03, 0.512), (-0.03, 0)], n), tr(0.513, 0.743 * s, 0.543) @ rot(90))
TL = [(-0.9, 1.80), (-0.7, 1.98), (0.26, 1.76), (1.23, 1.98), (1.43, 1.80)]; v = [(x, y, z - (0.13 if abs(y) > 0.6 else 0)) for x, z in TL for y in (-0.64, -0.55, 0.6, 0.70)]; c = [(i * 4 + j, i * 4 + 4 + j, i * 4 + 5 + j, i * 4 + 1 + j) for i in range(4) for j in range(3)]; tol = malla('tol', v, c + [q[::-1] for q in c])
lej = junta(cajon((-0.74, -0.56, 0.86), (1.3, 0.56, 1.09), sin='Z'), malla('mt', [(-0.72, -0.5, 1.09), (1.26, -0.5, 1.09), (1.26, 0.0, 1.55), (-0.72, 0.0, 1.55), (1.26, 0.53, 1.09), (-0.72, 0.53, 1.09)], [(0, 1, 2, 3), (3, 2, 4, 5), (1, 4, 2), (0, 3, 5)]), *[tubo([(x, y, 1.0), (x, y, 1.9)], 0.03, 3) for x in (-0.68, 1.22) for y in (-0.5, 0.5)], *[tubo([(-0.72, y, 0), (-0.72, y, 0.9)], 0.03, 3) for y in (-0.42, 0.42)], cajon((-1.43, -0.5, 0.9), (-0.7, -0.45, 0.94)), cajon((-1.43, 0.45, 0.9), (-0.7, 0.5, 0.94)))
L.cocina([(lej, 0.1), (junta(W(1), W(-1)), 0.02), (tol, 0.12)], uv_lejos=0.3, margen=0.003, sombra=0.55)
creditos('puesto_fruta', 'carros/puesto-fruta-toldo.glb', 'Cajas llenas de fruta y verdura de verano, maderas y toldo aclarados, ruedas torneadas de nuevo, menos triángulos y una sola foto de 1024 px')
