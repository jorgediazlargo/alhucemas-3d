import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from taller_coches import *
c = Coche('taxi', 'morris-oxford-tipo-ambassador.glb', 4.3, -90)
c.quita(c.en(x=(.6, .96), z=(-.01, .68)) & (c.nt == 520)); casco = c.nt > 4000; vid = c.m('blinn2') & casco
c.quita(c.en(x=(.55, .9), y=(-2.12, -1.95), z=(.55, .99)) | c.en(x=(.76, 1.), y=(-.85, -.7), z=(1, 1.26)) | c.en(x=(0, .25), y=(1.98, 2.05), z=(.5, .8)))   # faros, retrovisores y matrícula: se rehacen
defe = c.en(x=(0, .9), y=(-2.2, -2.), z=(.33, .55)) & (c.nt == 156) | c.en(x=(0, .9), y=(1.95, 2.2), z=(.33, .5)) & (c.nt == 156); tir = (c.nt == 68) & (c.fa[:, 0] * c.fb[:, 0] > 0); lim = (c.nt == 52); pil = (c.nt == 104)
c.quita(~casco & ~defe & ~tir & ~lim & ~pil)   # interior y bajos
c.papel(vid, 'vidrio')
c.parte('cristal', vid, 130, 'vidrio', espejo=True, desde=(0, .1, 1.0), peso=.9)
c.parte('defensas', defe, 150, 'cromo', espejo=True); c.parte('tiradores', tir, 60, 'cromo', espejo=True); c.parte('limpias', lim, 60, 'hierro', peso=.6); c.parte('pilotos', pil, 80, 'rojo', espejo=True, peso=1.4)
c.parte('carroceria', casco & ~vid & c.visto(casco & ~vid, .04), 1300, espejo=True, suelda=.002, fondo='negro')
F = faro(.105, .045, .014, .05, 16); c.mete(F, 'suyo', [mueve(.735, -2.0, .835), ESP @ mueve(.735, -2.0, .835)], 1.8)
F = faro(.036, .02, .009, .05, 8, 'cristalfaro', 'posicion'); c.mete(F, 'suyo', [mueve(.735, -2.05, .62), ESP @ mueve(.735, -2.05, .62)], 1.5)
R = .335; r = rueda(R, .17, .205, .105, None, 'negro', bombo=.045, aro='crema')
c.mete(r, 'suyo', [mueve(.79, y, R) for y in (-1.445, 1.075)] + [mueve(-.79, y, R, 180) for y in (-1.445, 1.075)], 1.3)
# baca de tubo y rótulo
h = 1.745; a, b = -.38, .84; X = .56; t = [tubo('aro', [(-X, a, h), (X, a, h), (X, b, h), (-X, b, h)], .011, 5, cerrado=True), tubo('aro2', [(-X - .02, a - .02, h + .085), (X + .02, a - .02, h + .085), (X + .02, b + .02, h + .085), (-X - .02, b + .02, h + .085)], .011, 5, cerrado=True)]
for x in (-X, X):
    for y in (a, .27, b): t.append(tubo('pata', [(x, y, 1.55 if y < .5 else 1.53), (x * 1.03, y, h + .085)], .009, 4, False))
t = une(t); c.mete(t, 'acero', peso=.7)
c.mete(cubos('listones', [((-X, y - .035, h + .004), (X, y + .035, h + .02), 'id') for y in np.linspace(a + .1, b - .1, 7)]), 'madera', peso=.7)
c.mete(cubos('rotulo', [((-.25, -.475, 1.70), (.25, -.405, 1.86), '')]), 'rotulo', peso=2.2)
c.mete(cubos('bajos', [((-.55, -1.95, .24), (.55, 1.95, .75), ''), ((-.78, -1.05, .24), (.78, .68, .3), ''), ((-.5, -.45, .75), (.5, .95, 1.48), 'b')]), 'bajos', peso=.15)
c.mete(cubos('placas', [((-.2, 2.035, .55), (.2, 2.05, .67), 'f'), ((-.22, -2.165, .40), (.22, -2.145, .505), 't')]), 'placa', peso=1.6)
def pinta(f):
    t = f.rol == K['tex']; r, g, b = [f.col[..., i] for i in range(3)]; verde = t & (g > r * 1.5) & (g > b * 1.5); rojo = t & ~verde & (r > .1) & (r > g * 2); gris = t & ~verde & ~rojo & (g > .008); osc = t & ~verde & ~rojo & ~gris
    calandra = t & (f.y < -1.93) & (abs(f.x) < .57) & (f.z > .53) & (f.z < .845) & ~verde
    pint = verde | rojo | (gris & ~calandra) | (osc & (f.z > .3) & ~calandra)
    f.col[pint] = np.array(hexa('#111114')); f.cod[pint] = .7
    arr = t & ~calandra & (f.z > 1.075) & (f.y > -.98) & (f.y < 1.6) & (f.z > 1.075 + .0 * f.y); f.col[arr] = np.array(hexa('#e6e1d2')); f.cod[arr] = .7
    jun = t & ((abs(f.z - 1.075) < .008) & (f.y > -1.0) & (f.y < 1.62) & (abs(f.x) > .55)); f.col[jun] = (.42, .44, .46); f.cod[jun] = 1.
    m = calandra; s = .5 + .5 * np.cos(f.z[m] * 2 * np.pi / .034); v = .015 + .5 * np.clip(s * 1.7 - .6, 0, 1); f.col[m] = np.stack([v * .93, v * .96, v], 1); f.cod[m] = 1.
    m = f.rol == K['rojo']; f.col[m] = np.where((f.z[m] < .76)[:, None], np.array(hexa('#b06a22')), np.array(hexa('#8a120d')))
    k = f.rol == K['placa']; im = texto('MA-31-66', .4, .12, k=.66); estampa(f, k & (f.nor[..., 1] > .9), im, -.2, .2, .55, .67, reves=True); estampa(f, k & (f.nor[..., 1] < -.9), texto('MA-31-66', .44, .105), -.22, .22, .40, .505)
    k = f.rol == K['rotulo']; im = texto('TAXI', .5, .16, '#151515', '#efe7d0', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf', .72); estampa(f, k & (f.nor[..., 1] < -.9), im, -.25, .25, 1.70, 1.86); estampa(f, k & (f.nor[..., 1] > .9), im, -.25, .25, 1.70, 1.86, reves=True)
    brilla(f, [(.735, .835)], .105); polvo(f)
c.pinta(pinta)
c.creditos('Aligerado de 12.300 a unos 5.500 triángulos; pintado de taxi, con baca, rótulo, ruedas y faros nuevos')
c.acaba(320, asientos=[((-.6, -.05, .6), (.6, .17, 1.25)), ((-.65, .75, .6), (.65, .95, 1.25))])
