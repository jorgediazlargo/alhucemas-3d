# Vendedor sentado en el suelo con las piernas cruzadas: chilaba (color de cada copia), capucha caída y turbante
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from rifenos import *
limpia(); c = Cuerpo('h', edad=58, peso=.5, musculo=.4, alto=1.68, extra={'nose/nose-hump-incr': .6, 'head/head-oval': .5}); PI = '#a5744f'
fin = juntos({'clavicle.L': (.97, -.16, .05), 'clavicle.R': (-.97, -.16, .05), 'spine03': (0, 1, .10), 'neck01': (0, 1, .30), 'upperarm01.L': (.34, -1, .16), 'upperarm01.R': (-.30, -1, .20), 'lowerarm01.L': (.16, -.36, 1), 'lowerarm01.R': (.06, -.40, 1), 'wrist.L': (-.05, -.42, 1), 'wrist.R': (.08, -.45, 1),
  'upperleg01.L': (.80, .10, .62), 'upperleg01.R': (-.80, .10, .62), 'lowerleg01.L': (-.90, -.28, .18), 'lowerleg01.R': (.90, -.24, .34), 'foot.L': (-.75, -.35, .5), 'foot.R': (.75, -.35, .5)})
c.posa(fin); ca = c.b[c.cuerpo]; baja = -ca[ca[:, 1] > -.1][:, 2].min() + .012; print('baja', baja); s = suelo(); o, r, T, cu = chilaba(c, fin, hem=.12, ancho=1.06, cuadros=100, dobla=2, sube=(0, .05, baja), mas=[s], cu_=(4, 48)); di('tela'); R = ruido((128, 128), 1, 9)
lana = tejido('lana', lambda u, v: tinta(raya(u, .07, (.0, .009), (.020, .024)), '#ddd3bf', '#8d7a62') * (1 + .05 * R)[..., None], .07, .07, 'tela', 128)
ps = [ropa(o, r, T, 1080, lana, .62, None, 44, contraste=6, saca=.03), capucha(c, o, lana, 160), turbante(c, vueltas=((6, 0, 0), (-8, -5, .012), (14, 8, .024), (0, -8, .034), (18, -14, .040), (24, 12, .046))), cabeza(c, piel=PI, barba=1, bigote=1, canas=.5, arruga=1.1, tris_=380, melena=.004, cubre=tapado(c, .062, .03)), mano(c, 'L', PI, 140, anda=nada), mano(c, 'R', PI, 140, anda=nada)]
ps[0].lejana = bultos(ps[0].bajo, (lambda p: p[:, 2] < .22, 24), (lambda p: (p[:, 2] > .16) & (abs(p[:, 0]) < .19) & (p[:, 1] > -.20), 24), (lambda p: (p[:, 0] > .13) & (p[:, 2] > .16), 9), (lambda p: (p[:, 0] < -.13) & (p[:, 2] > .16), 9)); entrega('vendedor_sentado', ps)
