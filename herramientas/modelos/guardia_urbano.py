# Guardia urbano quieto: uniforme gris de los sesenta y gorra de plato, sin insignias
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from rifenos import *
limpia(); c = Cuerpo('h', edad=40, peso=.52, musculo=.6, alto=1.73, extra={'head/head-square': .3}); PI = '#b58562'
fin = juntos({**ANDA, 'upperarm01.L': (.20, -1, -.10), 'lowerarm01.L': (.02, -1, .22), 'upperarm01.R': (-.20, -1, -.08), 'lowerarm01.R': (-.02, -1, .26), 'upperleg01.L': (.07, -1, .02), 'upperleg01.R': (-.07, -1, .02)}); cu = mueve(c, ABRE, fin); c.posa(ABRE); pa, rp, Tp = pantalon(c, cu, fin); di('pantalón'); o, r, T, cu = camisa(c, fin, cu=cu, mas=[pa], bajo=.80, holgura=.034, boca=(.078, .072, .064, .060), hasta=.05, dobla=5, vuelo=.010); di('guerrera'); zb = bajo_de(o, .80); rp = esconde(pa, rp, lambda p: p[:, 2] > zb); G = '#6b7178'
def pinta(p, u, v, q):
    x, y, z = p.T; X = abs(x); R = np.random.default_rng(1).normal(size=len(p)); C = hexa(G) * (1 + .05 * R)[:, None]; fr = (q == 0) & (y < 0); os = hexa('#33373c'); li = lambda a, k=os: C.__setitem__(slice(None), mezcla(C, k, a)); li(.7 * fr * suave(.0045, .0015, abs(x - .018)))
    for k in (-1, 1):
        for zc, h, a in ((1.255, .058, .050), (.90, .070, .062)): bx = np.maximum(abs(x - k * .092) - a, abs(z - zc) - h); li(.7 * fr * suave(.005, .001, abs(bx))); li(.65 * fr * suave(.0045, .001, abs(z - zc - h + .028)) * (bx < 0)); li(.9 * fr * suave(.007, .004, np.hypot(x - k * .092, z - zc - h + .020)), hexa('#b9b6a8'))
    for b in (1.40, 1.31, 1.22, 1.13, .95, .86): li(.95 * fr * suave(.0085, .005, np.hypot(x, z - b)), hexa('#c2bfb0'))
    li(.7 * (q > 0) * suave(.005, .001, abs(v - T[1].t[-1] + .13))); return C, np.zeros(len(p))
gris = tejido('pantalon', lambda u, v: np.broadcast_to(hexa('#646a71'), (64, 64, 3)) * (1 + .05 * ruido((64, 64), .8))[..., None], .05, .05, 'mate', 64)
q = P(o); k = abs(q[:, 2] - 1.0) < .02; k &= abs(q[:, 0]) < .21; a, b = q[k].min(0), q[k].max(0); ce = (a + b) / 2; cin = anillo(c, [0, ce[1], 1.0], (0, 0, 1), (b[0] - a[0]) / 2 + .001, (b[1] - a[1]) / 2 + .003, .005, .022, col=lambda p: np.where(((abs(p[:, 0]) < .024) & (p[:, 1] < 0))[:, None], hexa('#a8a48f'), hexa('#1b1917')), tris_=64, nombre='cinturon')
g = torneado([(0, .098), (.70, .100), (1.12, .094), (1.38, .078), (1.42, .068), (1.36, .058), (1.10, .046), (1.09, .0), (1.05, -.002)], 48, 'gorra'); subdivide(g); q0 = P(g); C = np.where(((q0[:, 2] < .045))[:, None], hexa('#2b2f35'), hexa(G)); C = mezcla(C, hexa('#23262b'), suave(.004, .001, abs(q0[:, 2] - .070)) * (np.hypot(q0[:, 0], q0[:, 1]) > 1.3)); q1 = q0.copy(); q1[:, 2] += .020 * np.clip(-q0[:, 1], 0, 1.5) * (q0[:, 2] > .05); ponP(g, q1); en_cabeza(c, g, .050, 5, 0); gorra = gorro(c, g, C, 150, luz=.8, lejos=20)
V = []; F = []; N, K = 25, 6
for i in range(N):
    t = math.radians(-62 + 124 * i / (N - 1))
    for j in range(K): e = j / (K - 1); w = .60 * math.cos(t * 1.35) ** .7 * e if abs(t * 1.35) < math.pi / 2 else 0; ra = 1.10 + w; V.append([ra * math.sin(t), -ra * math.cos(t), .004 - .030 * e - .010 * e * math.cos(t)])
F = [[i * K + j, i * K + j + 1, (i + 1) * K + j + 1, (i + 1) * K + j] for i in range(N - 1) for j in range(K - 1)]; me = bpy.data.meshes.new('visera'); me.from_pydata(V, [], F); vi = bpy.data.objects.new('visera', me); bpy.context.collection.objects.link(vi); me.update()
if me.polygons[len(F) // 2].normal.z < 0: me.flip_normals()
en_cabeza(c, vi, .050, 5, 0); activa(vi); m = vi.modifiers.new('g', 'SOLIDIFY'); m.thickness = .004; m.offset = -1; bpy.ops.object.modifier_apply(modifier='g'); visera = suelta(vi, '#1c1c20', 'mate', 70, .6, lejos=8, etiq=lambda ce, n: (n[:, 2] > 0).astype(int), sub=1)
ps = [ropa(o, r, T, 640, pinta, .74, None, 46, contraste=4, sub=2), ropa(pa, rp, Tp, 400, gris, .5, None, 36, contraste=6, quien=quien_pantalon), cin, cuello_camisa(c, '#5f656c', 'mate', alto=.021, tris_=84, prenda=o), gorra, visera, cabeza(c, piel=PI, barba=.22, bigote=1, tris_=380, cubre=tapado(c, .058, .035), cuello_hasta=.05), mano(c, 'L', PI, 130, anda=nada), mano(c, 'R', PI, 130, anda=nada), zapato(c, 'L', '#1a1817', '#0f0e0d', 'zapato', 90, 'mate', nada), zapato(c, 'R', '#1a1817', '#0f0e0d', 'zapato', 90, 'mate', nada)]
entrega('guardia_urbano', ps)
