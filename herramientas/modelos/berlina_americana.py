import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from taller_coches import *
c = Coche('berlina_americana', 'berlina-americana-40.glb', 4.9)
ruedas = c.en(x=(.7, .95), z=(-.01, .69), y=(-1.95, -1.2)) | c.en(x=(.7, .95), z=(-.01, .69), y=(.9, 1.65))
c.quita(ruedas | c.en(x=(.66, .72), y=(-1.01, -.86), z=(1.2, 1.75)) | (c.m('DARK_METAL') & c.en(x=(0, .8), z=(.2, .6))))   # fuera ruedas, antena y bajos
c.papel(c.m('CORPSE'), 'chapa'); c.papel(c.m('DARK_METAL'), 'bajos'); c.papel(c.m('POLISHED_METAL', 'MIRROR'), 'cromo'); c.papel(c.m('EmissiveOrange'), 'ambar'); c.papel(c.m('EmissiveRed'), 'rojo'); c.papel(c.m('GLASS'), 'vidrio')
grande = c.nt > 20000; cr = c.m('POLISHED_METAL')
c.quita(c.en(x=(.68, .9), y=(-2.36, -2.19), z=(.6, .93)))   # faros: se rehacen
c.quita(c.en(x=(0, .52), y=(-2.34, -2.29), z=(.5, .87)))   # barras de la parrilla: se rehacen
c.parte('cristal', c.m('GLASS'), 90, 'vidrio', espejo=True, peso=.9, desde=(0, .4, 1.1))
lados = c.en(x=(.6, .8), z=(1.3, 1.7), y=(-.8, 1.4)); lunas = c.en(x=(0, .68), z=(1.3, 1.73), y=(-1, -.7)) | c.en(x=(0, .56), z=(1.32, 1.63), y=(1.4, 1.9))
c.parte('marcos', cr & (lados | lunas) & ~grande, 190, 'cromo', espejo=True, peso=.6, suelda=.004)
c.parte('defensas', cr & (c.en(x=(0, 1.06), y=(-2.46, -2.), z=(.38, .54)) | c.en(x=(0, 1.04), y=(2.04, 2.46), z=(.39, .55))), 170, 'cromo', espejo=True, suelda=.003)
c.parte('pilotos', c.en(x=(.68, .85), y=(2.18, 2.4), z=(.59, .89)), 110, 'cromo', espejo=True, peso=1.6, suelda=.006)
c.parte('tiradores', cr & (c.en(x=(.78, .85), y=(-.25, .8), z=(1.06, 1.14)) | c.en(x=(.7, .91), y=(-.85, -.68), z=(1.2, 1.47))), 110, 'cromo', espejo=True, suelda=.002)
c.parte('adornos', cr & c.en(x=(0, .12), y=(-2.21, -2.15), z=(1.05, 1.16)), 60, 'cromo', espejo=True, suelda=.001)
c.parte('limpias', c.en(x=(.1, .6), y=(-1, -.88), z=(1.3, 1.43)), 40, 'hierro', peso=.6)
c.parte('boca', (cr | c.m('DARK_METAL')) & c.en(x=(0, .76), y=(-2.37, -2.19), z=(.46, .92)), 140, espejo=True, suelda=.004, fondo='cromo')
c.parte('carroceria', grande & c.m('CORPSE', 'POLISHED_METAL'), 1085, espejo=True, suelda=.011, recto=.75, juntas=.4)
c.quita(c.en(x=(0, .27), y=(2.1, 2.3), z=(.8, .97)))
c.mete(cubos('tirador_maletero', [((-.24, 2.12, .865), (.24, 2.275, .905), ''), ((-.09, 2.12, .905), (.09, 2.25, .945), 'b')]), 'cromo')
b = []
for i in range(18):
    x = -.68 + .08 * i; t = .86 - max(0, abs(x) - .3) ** 2 * .75; b.append(tubo('barra', [(x, -2.312, .5), (x, -2.312, t)], .017, 5, False))
c.mete(une(b), 'cromo', peso=.8)
F = faro(.082, .045, n=16); c.mete(F, 'suyo', [mueve(.797, -2.315, .835), ESP @ mueve(.797, -2.315, .835)], 1.8)
F = faro(.034, .02, .012, .04, 8, 'ambar', 'intermitente'); c.mete(F, 'suyo', [mueve(.832, -2.3, .652), ESP @ mueve(.832, -2.3, .652)], 1.6)
R = .335; r = rueda(R, .19, .205, .1, (.222, .285), 'chapa', bombo=.05)
c.mete(r, 'suyo', [mueve(.825, y, R) for y in (-1.575, 1.29)] + [mueve(-.825, y, R, 180) for y in (-1.575, 1.29)], 1.3)
c.mete(cubos('bajos', [((-.6, -2.1, .24), (.6, 2.1, .85), ''), ((-.8, -1.15, .24), (.8, .85, .3), ''), ((-.55, -.55, .85), (.55, 1.35, 1.58), 'b')]), 'bajos', peso=.15)
c.mete(cubos('placas', [((-.24, 2.45, .41), (.24, 2.47, .52), 'f'), ((-.25, -2.475, .405), (.25, -2.455, .515), 't')]), 'placa', peso=1.6)
def pinta(f):
    k = f.rol == K['placa']; estampa(f, k & (f.nor[..., 1] > .9), texto('MA-41-07', .48, .11), -.24, .24, .41, .52, reves=True); estampa(f, k & (f.nor[..., 1] < -.9), texto('MA-41-07', .5, .11), -.25, .25, .405, .515)
    brilla(f, [(.797, .835)], .082); x = abs(f.x); m = (f.rol == K['cromo']) & (f.y > 2.2) & (f.nor[..., 1] > .45) & (np.hypot((x - .768) / .036, (f.z - .74) / .105) < 1); f.col[m] = np.array(hexa('#8a0f0b')) * (.6 + .5 * (np.sin(f.z[m] * 330) > -.3))[:, None]; f.cod[m] = .7; polvo(f)
c.pinta(pinta)
c.creditos('Aligerado de 82.000 a unos 6.000 triángulos; ruedas, faros y parrilla rehechos, matrícula y colores propios')
c.acaba(300, asientos=[((-.62, -.35, .7), (.62, -.12, 1.42)), ((-.62, .75, .7), (.62, 1.0, 1.42))])
