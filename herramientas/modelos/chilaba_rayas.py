# Hombre con chilaba de lana a rayas y capucha caída
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from rifenos import *
limpia(); c = Cuerpo('h', edad=44, peso=.45, musculo=.5, alto=1.71, extra={'nose/nose-hump-incr': .5, 'head/head-oval': .4})
fin = juntos({**ANDA, 'upperarm01.R': (-.22, -1, .05), 'lowerarm01.R': (.55, -.15, 1), 'wrist.R': (.8, .0, .6)}); o, r, T, cu = chilaba(c, fin); di('tela'); R = ruido((128, 128), 1)
lana = tejido('lana', lambda u, v: tinta(raya(u, .06, (.0, .016), (.024, .030)), '#e2d8c2', '#5b4334') * (1 + .05 * R)[..., None], .06, .06, 'tela', 128)
ps = [ropa(o, r, T, 860, lana, .62, [falda_t(), manga_anda('L'), None], 64), capucha(c, o, lana), cabeza(c, barba=.85, bigote=1, canas=.12, arruga=.7), mano(c, 'L'), mano(c, 'R', anda=nada), pie(c, 'L', tris_=50, hasta=.26), pie(c, 'R', tris_=50, hasta=.26), zapato(c, 'L', tris_=80), zapato(c, 'R', tris_=80)]
entrega('chilaba_rayas', ps)
