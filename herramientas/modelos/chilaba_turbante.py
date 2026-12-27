# Hombre mayor con chilaba clara y turbante (rezza)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from rifenos import *
limpia(); c = Cuerpo('h', edad=66, peso=.35, musculo=.4, alto=1.67, extra={'nose/nose-hump-incr': .7, 'head/head-rectangular': .4})
fin = juntos({**ANDA, 'neck01': (0, 1, .32), 'upperarm01.R': (-.30, -1, .16), 'lowerarm01.R': (.95, .16, .8), 'wrist.R': (.95, .15, .35), 'lowerarm01.L': (.03, -1, .28)}); o, r, T, cu = chilaba(c, fin, hem=.15, ancho=1.04, boca=(.10, .105, .115, .13)); di('tela'); R = ruido((128, 128), 1, 3)
lana = tejido('lana', lambda u, v: tinta(.5 * raya(u, .05, (.0, .004), (.012, .016)), '#e2dac8', '#b3a384') * (1 + .04 * R)[..., None], .05, .05, 'tela', 128)
ps = [ropa(o, r, T, 840, lana, .62, [falda_t(), manga_anda('L'), None], 62), capucha(c, o, lana, 160), turbante(c), cabeza(c, piel='#a87650', barba=1, bigote=1, canas=.85, arruga=1.3, tris_=380, melena=.004, cubre=tapado(c, .062, .03)), mano(c, 'L', '#a87650'), mano(c, 'R', '#a87650', anda=nada), pie(c, 'L', tris_=46, hasta=.27), pie(c, 'R', tris_=46, hasta=.27), zapato(c, 'L', '#e0d3b4', tris_=80), zapato(c, 'R', '#e0d3b4', tris_=80)]
entrega('chilaba_turbante', ps)
