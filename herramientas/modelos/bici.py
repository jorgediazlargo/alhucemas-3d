import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _lote import *
limpia(); o = carga(C + 'motos-y-bicis/bicicleta-vieja-ligera.glb'); encaja(o, largo=1.8, giro=180)
DEL, TRA, R = (-0.5815, 0.3205), (0.5445, 0.3205), 0.3205 # ejes de las ruedas (y, z)
def clase(a, b, n):
    if n in (480, 6): return None # ruedas y radios: nuevos
    if n == 266 and b[2] > 0.9: return 'manillar'
    if n == 112: return 'faro'
    if n == 74: return 'piloto'
    if n in (174,): return 'sillin'
    if n in (97, 80, 548): return 'pedal'
    if n in (90, 228) and a[2] > 0.7: return 'muelles'
    if n == 40: return 'manillar'
    return 'cuadro'
G = grupos(o, clase); print({k: len(q.data.polygons) for k, q in G.items()})
pint = mat('pintura', '#ececea', 'chapa', ruido=0.10, escala=9, ruido2=0.06); acero = mat('acero', '#a9a8a2', 'brillo', ruido=0.35, escala=14); oscuro = mat('oscuro', '#3a3733', 'mate', ruido=0.3, escala=20); goma = mat('goma', '#262524', 'mate', ruido=0.25, escala=12); llanta = mat('llanta', '#b9b7ae', 'brillo', ruido=0.3, escala=10)
CODIGOS['initialShadingGroup'] = 'mate'
L = Lote('bici', 512)
L.pon('cuadro', viste(copia(G['cuadro'], 'a'), pint), ligero(G['cuadro'], 1040), uv=1.0, saca=0.008)
viste(G['pedal'], acero); L.pon('pedal', G['pedal'], ligero(G['pedal'], 470), uv=0.8, saca=0.006)
L.pon('manillar', G['manillar'], ligero(G['manillar'], 240), uv=1.2, saca=0.006)
L.pon('faro', G['faro'], ligero(G['faro'], 104), uv=1.7, saca=0.006)
L.pon('piloto', G['piloto'], ligero(G['piloto'], 40), uv=1.5, saca=0.006)
L.pon('sillin', G['sillin'], ligero(G['sillin'], 160), uv=1.6, saca=0.006)
L.pon('muelles', viste(G['muelles'], oscuro), ligero(G['muelles'], 150), uv=0.6, saca=0.006)
# rueda: cubierta de 38 mm y llanta de acero
N1 = 26; eje = lambda q: tr(0, q[0], q[1]); DOS = [eje(DEL), eje(TRA) @ rot(6, 'X')]
L.pon('cubierta', None, torno([(0.013, R - 0.036), (0.019, R - 0.018), (0.011, R - 0.003), (-0.011, R - 0.003), (-0.019, R - 0.018), (-0.013, R - 0.036)][::-1], N1, goma), uv=0.7, copias=DOS, saca=0.004, grados=60)
L.pon('llanta', None, torno([(-0.013, R - 0.036), (-0.009, R - 0.05), (0.009, R - 0.05), (0.013, R - 0.036)][::-1], N1, llanta), uv=0.6, copias=DOS, saca=0.004, grados=60)
# radios: una cinta fina por las dos caras, cruzados como los de verdad
def radio(lado, cruce, an=0.0013):
    a = Vector((0.026 * lado, math.sin(cruce) * 0.021, math.cos(cruce) * 0.021)); b = Vector((0.004 * lado, 0, R - 0.048)); t = (b - a).normalized(); w = t.cross(Vector((1, 0, 0))).normalized() * an; p = [a - w, a + w, b + w, b - w]; return malla('radio', p, [(0, 1, 2, 3), (3, 2, 1, 0)], acero)
Q = junta(radio(1, 1.3), mueve(radio(1, -1.3), rot(10, 'X'))); N = 9
L.pon('radios', None, Q, uv=0.5, copias=[eje(e) @ rot(360 / N * i + (20 if s else 0) + 5, 'X') @ (ESPEJO if s else Matrix.Identity(4)) for e in (DEL, TRA) for i in range(N) for s in (0, 1)], saca=0.004)
buje = junta(torno([(-0.05, 0), (-0.05, 0.007), (-0.028, 0.007), (-0.027, 0.023), (-0.022, 0.012), (0.022, 0.012), (0.027, 0.023), (0.028, 0.007), (0.05, 0.007), (0.05, 0)], 6, acero))
L.pon('buje', None, buje, uv=0.7, copias=[eje(DEL), eje(TRA)], saca=0.004)
def retoca(F, m):
    f = F[..., :3]; q = m['manillar']; claro = (f.mean(2) > 0.42) # puños crema; lo demás, acero algo picado
    n = np.random.default_rng(3).normal(0, 0.02, f.shape[:2]); F[q & ~claro, :3] = (np.array([0.66, 0.65, 0.62]) * (0.82 + 0.6 * np.minimum(f[q & ~claro].mean(1, keepdims=True), 0.3)) + n[q & ~claro, None]); F[q, 3] = 0.7
    q = m['faro']; F[q, 3] = 0.7; q = m['piloto'] & (f[..., 0] > f[..., 1] * 1.8); F[q, 3] = 0.7
    q = m['sillin']; F[q, :3] = np.clip(f[q] * np.array([1.25, 1.0, 0.85]), 0, 1); return F
# de lejos: dos aros planos, los tubos y el sillín
def disco(q, n=11): return mueve(junta(torno([(0.014, R - 0.002), (0.012, R - 0.045)], n), torno([(-0.012, R - 0.045), (-0.014, R - 0.002)], n)), eje(q))
def barra(a, b, r=0.016): return tubo([a, b], r, 3)
lej = junta(disco(DEL), disco(TRA), barra((0, -0.36, 0.60), (0, 0.29, 0.62)), barra((0, -0.36, 0.58), (0, 0.10, 0.27)), barra((0, 0.10, 0.25), (0, 0.33, 0.78)), barra((0, 0.33, 0.62), (0, TRA[0], R)), barra((0, 0.10, 0.27), (0, TRA[0], R)), barra((0, -0.33, 0.83), (0, DEL[0], R)), barra((0.24, -0.18, 0.88), (-0.24, -0.18, 0.88), 0.014), cajon((-0.07, 0.2, 0.82), (0.07, 0.44, 0.88), sin='z'))
L.cocina(lej, uv_lejos=0.4, saca_lejos=0.05, retoca=retoca, margen=0.005)
creditos('bici', 'motos-y-bicis/bicicleta-vieja-ligera.glb', 'Ruedas nuevas con radios cruzados, pintura limpia que toma el color de cada copia, menos triángulos y una sola foto de 512 px')
