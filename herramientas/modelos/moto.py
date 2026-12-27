import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _lote import *
limpia(); o = carga(C + 'motos-y-bicis/moto-antigua-roja.glb'); encaja(o, largo=1.96, giro=-90)
im = foto_de(o); a = pixeles(im); f = a[..., :3]
for x0, x1 in ((70, 180), (196, 304)): # depósito: fuera la estrella y las rayas; queda la rodillera negra
    z = f[742:796, x0:x1]; m = z.mean(2) > 0.2; m &= ~(z[..., 0] > z[..., 1] * 1.9); z[m] = [0.1, 0.1, 0.1]
rojo = np.clip((f[..., 0] - f[..., 1:].max(2) * 1.35) / 0.25, 0, 1)[..., None]; g = f.mean(2, keepdims=True); f[:] = f * (1 - rojo) + rojo * np.clip(np.array([0.34, 0.045, 0.045]) * (0.55 + g * 1.7), 0, 1) # granate de la época
azul = (f[..., 2] > f[..., 0] * 1.08) & (f.mean(2) > 0.35); f[azul] = f[azul].mean(1, keepdims=True) * [0.98, 0.97, 0.93] * 1.05
repinta(im, a)
# el foco: cristal claro y no espejo negro
cromo = mat('cromo', '#b3b1a9', 'brillo', ruido=0.15, escala=20); acero = mat('acero', '#8d8b85', 'brillo', ruido=0.3, escala=25); negro = mat('negro', '#1d1c1b', 'mate', ruido=0.3, escala=20); lente = mat('lente', '#cfcfc4', 'vidrio', ruido=0.2, escala=40); granate = mat('granate', '#5a1211', 'brillo', ruido=0.1); cadena = mat('cadena', '#3b3935', 'mate', ruido=0.6, escala=90)
RD, RT, R = (-0.66, 0.32), (0.58, 0.327), 0.319
def clase(a, b, n):
    c = (a + b) / 2; t = b - a
    if n == 2688: return 'rueda' if c[1] < 0 else None
    if n == 120 or n in (108, 36) and t.max() > 0.12: return None
    if n in (1256, 1928): return None # muelles: nuevos
    if n == 476 or n == 540 or n == 202: return 'bujed' if c[1] < 0 else 'bujet'
    if n == 380 or n == 350: return 'guardat'
    if n == 332 and t[1] > 0.3: return 'guardad'
    if n == 312 and t[2] > 0.15 and t[1] > 0.3 or n == 82 and a[2] > 0.6: return 'deposito'
    if n == 252: return 'sillin'
    if n in (548, 188) and c[1] < -0.3: return 'faro'
    if n in (768, 468): return 'cables'
    if n == 634: return 'escape'
    if n in (1124,) or n in (140, 324) and a[2] > 0.8: return 'manillar'
    if n in (1014, 412, 396, 356, 204): return 'horquilla'
    if n in (418, 528, 274, 300, 284, 176, 428, 312, 80): return 'cuadro'
    if n in (1662, 592, 586, 538, 366, 276, 264, 326, 524, 152, 130, 132) and -0.25 < c[1] < 0.4: return 'motor'
    return None
G = grupos(o, clase); print({k: len(q.data.polygons) for k, q in G.items()})
L = Lote('moto', 512)
for k, n, uv, s, cur in [('motor', 480, 1.0, 0.008, 0), ('deposito', 170, 1.15, 0.01, 1), ('guardad', 120, 0.8, 0.008, 0), ('guardat', 140, 0.8, 0.008, 0), ('cuadro', 370, 0.7, 0.006, 0), ('horquilla', 290, 0.8, 0.006, 0), ('manillar', 150, 0.8, 0.005, 0), ('sillin', 110, 1.0, 0.01, 1), ('cables', 70, 0.5, 0.005, 0), ('escape', 100, 0.7, 0.008, 0), ('bujed', 90, 0.8, 0.008, 0), ('bujet', 90, 0.8, 0.008, 0)]:
    if k in G: L.pon(k, G[k], ligero(G[k], n, curva=bool(cur)), uv=uv, saca=s)
    else: print('FALTA', k)
fa = junta(torno([(0.0, 0), (0.012, 0.045), (0.022, 0.062)], 11, lente, 'y'), torno([(0.022, 0.062), (0.018, 0.075), (0.032, 0.079), (0.045, 0.074)], 11, cromo, 'y'), torno([(0.045, 0.074), (0.09, 0.062), (0.125, 0.03), (0.135, 0)], 11, granate, 'y')); hacia_fuera(fa); mueve(fa, tr(0, -0.60, 0.81) @ rot(-6, 'X')); L.pon('faro', None, fa, uv=1.0, saca=0.004)
r = mueve(G['rueda'], tr(0, -RD[0], -RD[1])); L.pon('rueda', r, rueda_de(r, [0.288, 0.248, 0.228], 20, hueco=True), uv=0.8, copias=[tr(0, *RD), tr(0, *RT) @ rot(33, 'X')], saca=0.012, grados=26)
def radio(lado, cruce, an=0.0019):
    a = Vector((0.046 * lado, math.sin(cruce) * 0.05, math.cos(cruce) * 0.05)); b = Vector((0.008 * lado, 0, 0.233)); t = (b - a).normalized(); w = t.cross(Vector((1, 0, 0))).normalized() * an; p = [a - w, a + w, b + w, b - w]; return malla('radio', p, [(0, 1, 2, 3), (3, 2, 1, 0)], acero)
N = 9; L.pon('radios', None, junta(radio(1, 1.2), mueve(radio(1, -1.2), rot(10, 'X'))), uv=0.5, copias=[tr(0, *e) @ rot(360 / N * i + (20 if s else 0), 'X') @ (ESPEJO if s else Matrix.Identity(4)) for e in (RD, RT) for i in range(N) for s in (0, 1)], saca=0.004)
L.pon('muelle', None, muelle((0.078, 0.31, 0.52), (0.078, 0.31, 0.70), 0.020, 0.0036, 3.6, cromo, 6), uv=0.4, copias=[None, tr(-0.150, 0, 0)], saca=0.003)
L.pon('muelled', None, muelle((0.005, -0.385, 0.69), (0.005, -0.44, 0.85), 0.02, 0.004, 3, negro, 5), uv=0.4, saca=0.003)
L.pon('cadena', None, hacia_fuera(correa((0.14, 0.305), 0.042, (0.575, 0.327), 0.082, -0.063, 0.014, cadena, 6)), uv=0.6, saca=0.003)
pl = placa('matricula', 'MA-2318', 160, 72); L.pon('placa', None, junta(cinta([(0.075, 0.995, 0.41), (-0.075, 0.995, 0.41), (-0.075, 0.985, 0.50), (0.075, 0.985, 0.50)], 0, pl), malla('dorso', [(0.075, 0.992, 0.41), (-0.075, 0.992, 0.41), (-0.075, 0.982, 0.50), (0.075, 0.982, 0.50)], [(3, 2, 1, 0)], negro)), uv=1.5, saca=0.003)
pi = bola((0, 0, 0), (0.028, 0.03, 0.028), 8, 4, mat('piloto', '#7a130e', 'vidrio')); mueve(pi, tr(0, 0.945, 0.535)); L.pon('piloto', None, pi, uv=0.8, saca=0.003)
def retoca(F, m):
    f = F[..., :3]; q = m['motor'] | m['cuadro'] | m['horquilla'] | m['deposito'] | m['guardad'] | m['guardat'] | m['manillar'] | m['escape'] | m['bujed'] | m['bujet'] | m['rueda']
    z = m['motor'] & (f[..., 0] > f[..., 1] * 1.4); f[z] = f[z].mean(1, keepdims=True) * 1.2 # el motor, sin salpicaduras del rojo
    br = (f[..., 0] > f[..., 1] * 1.7) & (f[..., 0] > 0.12) | (f.mean(2) > 0.36); F[..., 3] = np.where(q, np.where(br, 0.7, 0.0), F[..., 3]); return F
W = lambda e, n=9: mueve(torno([(0.045, 0.225), (0.045, R), (-0.045, R), (-0.045, 0.225)][::-1], n), tr(0, *e))
lej = junta(tubo([(0, -0.88, 0.58), (0, -0.62, 0.67), (0, -0.40, 0.55)], [0.03, 0.05, 0.04], 3), tubo([(0, 0.3, 0.6), (0, 0.6, 0.68), (0, 0.93, 0.45)], [0.04, 0.06, 0.05], 3), cajon((-0.12, -0.32, 0.6), (0.12, 0.09, 0.79)), cajon((-0.13, 0.09, 0.67), (0.13, 0.37, 0.72)), cajon((-0.09, -0.17, 0.2), (0.09, 0.16, 0.58), sin='Z'), cajon((-0.3, -0.32, 0.87), (0.3, -0.27, 0.92)), tubo([(0, -0.36, 0.9), (0, -0.66, 0.32)], 0.06, 4), cajon((-0.07, -0.6, 0.73), (0.07, -0.46, 0.88)))
L.cocina([(lej, 0.06), (junta(W(RD), W(RT)), 0.012)], uv_lejos=0.35, retoca=retoca, margen=0.005)
creditos('moto', 'motos-y-bicis/moto-antigua-roja.glb', 'Granate, sin la estrella del depósito, ruedas con radios nuevos, muelles, cadena, faro y matrícula «MA-2318», menos triángulos y una sola foto de 512 px')
