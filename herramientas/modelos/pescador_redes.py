# Pescador sentado en el suelo cosiendo redes: camisa (color de cada copia), gorro de lana, red con corchos en el regazo
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from rifenos import *
limpia(); c = Cuerpo('h', edad=55, peso=.45, musculo=.55, alto=1.68, extra={'nose/nose-hump-incr': .5, 'head/head-rectangular': .3}); PI = '#9c6b47'
fin = juntos({'clavicle.L': (.97, -.16, .10), 'clavicle.R': (-.97, -.16, .10), 'spine04': (0, 1, .14), 'spine02': (0, 1, .22), 'neck01': (0, 1, .55), 'upperarm01.L': (.26, -1, .36), 'upperarm01.R': (-.30, -1, .30), 'lowerarm01.L': (-.42, .30, 1), 'lowerarm01.R': (.36, .46, 1), 'wrist.L': (-.7, .05, .7), 'wrist.R': (.7, .10, .7),
  'upperleg01.L': (.36, .58, 1), 'upperleg01.R': (-.28, .18, 1), 'lowerleg01.L': (.02, -.52, 1), 'lowerleg01.R': (-.05, -.17, 1), 'foot.L': (.20, .35, .7), 'foot.R': (-.20, .55, .7)})
c.posa(fin, giro={'head': ((1, 0, 0), 14)}); ca = c.b[c.cuerpo]; baja = -ca[ca[:, 1] > -.12][:, 2].min() + .010; sb = (0, .22, baja); print('baja', baja); s = suelo(); gi = {'head': ((1, 0, 0), 14)}; cu = mueve(c, ABRE, fin, (3, 42), giro1=gi, sube=sb); c.mv = np.zeros(3); c.posa(ABRE); pa, rp, Tp = pantalon(c, cu, fin, bajo=.16, pierna_=(.112, .094, .088, .090), cuadros=64, mas=[s]) if False else (None, None, None)
E_ = c.p('upperleg01.L')[2] / .912; zs = np.array([1.07, 1.02, .96, .90, .84]) * E_; m = [ajusta(c, z, .022) for z in zs]; T0 = Tubo([[0, a[1], z] for (a, _), z in zip(m, zs)], [q[0] for _, q in m], [q[1] for _, q in m], k=48); L = [T0]; cor = [((0, 0, 1.02 * E_), (0, 0, 1), 1)]
for l in 'LR': h, k, f = c.p('upperleg01.' + l), c.p('lowerleg01.' + l), c.p('foot.' + l); sg = 1 if l == 'L' else -1; d = (f - k) / np.linalg.norm(f - k); fi = f - d * .07; L.append(Tubo([h + [-.006 * sg, 0, .02], h * .5 + k * .5, k, fi + d * .04], (.112, .094, .088, .090), (.116, .098, .090, .092), k=32)); cor.append((fi, d, .16))
pa = volumen(L, .013); corta(pa, *cor); rp = P(pa); fij = lambda p: (p[:, 2] > 1.02 * E_ - .03).astype(float)
# la cintura viaja con la cadera: se ata a los vértices del cuerpo
cad = copia(pa, 'x'); borra(cad); g = pa.vertex_groups.new(name='cint'); w = fij(rp)
for i in np.nonzero(w > 0)[0]: g.add([int(i)], 1.0, 'REPLACE')
md_ = pa.modifiers.new('sigue', 'SURFACE_DEFORM'); md_.target = cu; md_.vertex_group = 'cint'; activa(pa); bpy.ops.object.surfacedeform_bind(modifier='sigue'); simula(pa, [cu, s], 70, dobla=.8, rigidez=20, fija=fij, marca='sigue')
for mm in list(pa.modifiers): pa.modifiers.remove(mm)
plancha(pa, 3); di('pantalón'); bpy.context.scene.frame_set(1)
o, r, T, cu = camisa(c, fin, bajo=.86, holgura=.028, boca=(.074, .070, .064, .062), hasta=-.05, hueco=(.066, .072), pico=.040, mas=[pa], cu=cu, sube=sb, giro1=gi, cuadros=70); di('camisa'); rp = esconde(pa, rp, lambda p: (p[:, 2] > .16) & (p[:, 1] > sb[1] - .09))
def pinta(p, u, v, q):
    x, y, z = p.T; R = np.random.default_rng(1).normal(size=len(p)); C = hexa('#bfb8aa') * (1 + .05 * R)[:, None]; fr = (q == 0) & (y < 0); os = hexa('#77705f'); C = mezcla(C, os, .7 * fr * suave(.004, .0015, abs(x - .016)))
    for b in np.arange(.92, 1.38, .085): C = mezcla(C, os, .9 * fr * suave(.007, .004, np.hypot(x, z - b)))
    return C, np.full(len(p), .25)
dril = tejido('dril', lambda u, v: np.broadcast_to(hexa('#5b5a4e'), (128, 128, 3)) * (1 + .10 * ruido((128, 128), 5) + .04 * ruido((128, 128), .7))[..., None], .3, .3, 'mate', 128)
# la red: un paño que cae sobre las piernas y el suelo
N = 96; bpy.ops.mesh.primitive_grid_add(x_subdivisions=N, y_subdivisions=N, size=1); red = bpy.context.object; red.name = 'red'; rr = P(red); k = c.p('lowerleg01.L') * .5 + c.p('lowerleg01.R') * .5; h0 = c.p('lowerleg01.L')[2] + .09; bra = empieza(c.dom, ('upperarm', 'lowerarm', 'wrist', 'finger', 'metacarpal', 'shoulder')); piernas = c.malla('piernas', lambda f: not bra[f].any()); n1, n2 = ruido((97, 97), 7, 3), ruido((97, 97), 4, 6); ii = np.clip(((rr[:, 0] + .5) * 96).round().astype(int), 0, 96); jj = np.clip(((rr[:, 1] + .5) * 96).round().astype(int), 0, 96)
q = rr * [1.05, .95, 1]; q[:, 0] += .02 * n1[ii, jj]; q[:, 1] += .02 * n1[jj, ii]; q = q + [.04, k[1] + .02, h0]; q[:, 2] += .035 * n2[ii, jj]; red.data.transform(Matrix.Identity(4)); ponP(red, q); pan = copia(pa, 'choca'); simula(red, [piernas, pan, s], 60, dobla=.15, rigidez=6, encoge=-.12, dist=.006); borra(pan); borra(piernas); plancha(red, 1); di('red'); p = P(red)
u, v = rr[:, 0] * 1.3, rr[:, 1] * 1.2; l = red.data.uv_layers.new(name='tela') if 'tela' not in red.data.uv_layers else red.data.uv_layers['tela']; tela_uv(red, u, v); a_ = lambda u, v: np.maximum(suave(.0042, .0016, abs((u + v) % .024 - .012)), suave(.0042, .0016, abs((u - v) % .024 - .012)))
malla_ = tejido('red', lambda u, v: tinta(a_(u, v), '#3a3021', '#a5814d'), .024, .024, 'mate', 64); rb = copia(red, 'rb'); pliegues(red, 9, lim=(.5, 1.3)); subdivide(red); viste(red, malla_); b = reduce_a(rb, 285); normales_de(b, red, .5); kr = cKDTree(p); PR = Pieza(red, b, .8, lambda ce, n: np.zeros(len(ce), int), None, 26, .02, 'red')
bor = p[(jj == 0)][np.argsort(ii[jj == 0])]; bor2 = p[(ii == 96)][np.argsort(jj[ii == 96])]; CO = []
for q in [*bor[6::13], *bor2[8::16]]: t = torneado([(0, -.022), (.020, -.020), (.024, 0), (.020, .020), (0, .022)], 10, 'corcho'); ponP(t, P(t) @ np.array(Matrix.Rotation(1.3, 3, 'X') @ Matrix.Rotation(q[0] * 9, 3, 'Z')).T + q + [0, 0, .018]); CO.append(t)
corchos = suelta(une(CO), '#b98d58', 'mate', 130, .3, None, 0, lambda ce, n: (n[:, 2] > 0).astype(int))
go = torneado([(0, .096), (.40, .092), (.78, .078), (1.06, .046), (1.17, .012), (1.21, .004), (1.22, -.018), (1.14, -.020)], 44, 'gorro'); subdivide(go); q0 = P(go); en_cabeza(c, go, .048, -2, 0); lana = gorro(c, go, hexa('#2c3547') * (1 - .22 * raya(np.arctan2(q0[:, 1], q0[:, 0]), .16, (.0, .05)) - .3 * suave(.005, .001, abs(q0[:, 2] - .010)))[:, None], 100, luz=.7, lejos=14)
ps = [ropa(o, r, T, 480, pinta, .68, None, 44, contraste=5, sub=2), ropa(pa, rp, L, 380, dril, .5, None, 40, contraste=7, quien=quien_pantalon), cuello_camisa(c, '#c6bfb1', 'tela', alto=.017, tris_=84, prenda=o), PR, corchos, lana, cabeza(c, piel=PI, barba=.5, bigote=1, canas=.45, arruga=1.2, tris_=370, cubre=tapado(c, .040, .030), cuello_hasta=.115), mano(c, 'L', PI, 150, hasta=.16, anda=nada), mano(c, 'R', PI, 150, hasta=.16, anda=nada), pie(c, 'L', PI, 9, 120, descalzo=True, anda=nada), pie(c, 'R', PI, 9, 120, descalzo=True, anda=nada)]
entrega('pescador_redes', ps)
