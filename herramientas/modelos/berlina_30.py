import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from taller_coches import *
c = Coche('berlina_30', 'berlina-negra-30.glb', 5.0)
cuerpo = c.m('CarChevy_BodySG'); cr = c.m('CarChromeSG'); vi = c.m('clear_window'); tr = c.m('CarChevy_TrimSG'); ch = c.m('CarChassisBlackSG')
c.quita(c.m('CarTireInnerMaterialSG', 'CarTireSG', 'CarTireTreadSG', 'CarCastAluminumSG', 'CarHeadlightGlassSG', 'CarChevy_DashSG', 'CarChevy_InteriorSG'))
c.quita(c.en(x=(.6, .87), z=(-.01, .75), y=(-2.2, -1.4)) | c.en(x=(.6, .87), z=(-.01, .75), y=(.9, 1.7)) | c.en(x=(0, .4), y=(1.4, 2.2), z=(.4, .65)))   # ruedas y la de repuesto
c.quita(c.en(x=(.28, .51), y=(-2.08, -1.83), z=(.92, 1.14)))   # faros: se rehacen
c.quita(tr & ((c.fc[:, 1] > 2) | ((c.fc[:, 1] > -.5) & (c.fc[:, 1] < -.4)))); c.quita((c.nt < 700) & (c.fa[:, 1] > 2.1) & (c.fb[:, 2] > .69) & (c.fb[:, 2] < .85) & (c.fb[:, 0] > .7))   # matrícula americana y relojes
c.quita(ch & (c.nt < 1000) & (c.fc[:, 1] > -2.2) & (c.fc[:, 1] < 2.2))
c.papel(cuerpo | ch, 'negro'); c.papel(cr, 'cromo'); c.papel(tr, 'goma'); c.papel(vi, 'vidrio')
# calandra: la envolvente de las varillas, en una sola piel
G = cr & (c.fc[:, 1] < -1.72) & (abs(c.fc[:, 0]) < .24) & (c.fc[:, 2] > .34) & ((c.fc[:, 2] < 1.2) | (c.fc[:, 2] < 1.29) & (abs(c.fc[:, 0]) > .02)) & (c.nt > 5000); g = c.fc[G]; Z = np.linspace(.385, 1.235, 13); W = np.array([np.abs(g[abs(g[:, 2] - z) < .05][:, 0]).max() for z in Z]); W = np.minimum(W, .235); print('calandra', G.sum(), W.round(3))
V = []; F = []
for z, w in zip(Z, W):
    for k in range(6):
        x = w * k / 5; q = g[(abs(g[:, 2] - z) < .06) & (abs(g[:, 0] - x) < .035)]; V.append([x, q[:, 1].min() if len(q) else np.nan, z])
V = np.array(V); Y = V[:, 1].reshape(13, 6)
for i in range(13): n = np.isnan(Y[i]); Y[i][n] = np.interp(np.flatnonzero(n), np.flatnonzero(~n), Y[i][~n])
Y = ndimage.gaussian_filter1d(ndimage.gaussian_filter1d(Y, 1, axis=0, mode='nearest'), .7, axis=1, mode='nearest'); V[:, 1] = Y.ravel() - .012; print(Y.round(2)[::3])
for i in range(12):
    for k in range(5): a = i * 6 + k; F.append((a, a + 1, a + 7, a + 6))
c.quita(G); cal = malla('calandra', V, F); c.mete(cal, 'acero', [I4, ESP], 2., grados=80)
c.parte('cristal', vi, 110, 'vidrio', espejo=True, peso=.9, desde=(0, .5, 1.1))
c.parte('defensas', cr & ((c.fa[:, 1] < -2.36) & (c.fb[:, 1] < -2.3) | (c.fa[:, 1] > 2.36)), 210, 'cromo', espejo=True, suelda=.002)
C2 = c.islas_vistas(cr & (c.nt < 5000) & (c.ft > .05), umbral=.15) | (c.visto(cr & (c.nt > 5000), .12) & cr)
c.quita(cr & ~C2 & ~c.fuera); c.parte('molduras', C2, 360, 'cromo', espejo=True, suelda=.002, peso=.8)
c.parte('soportes', ch & ((c.fc[:, 1] < -2.2) | (c.fc[:, 1] > 2.2)), 60, 'negro', espejo=True, suelda=.004, peso=.5)
c.parte('estribos', tr & (c.nt > 5000), 20, 'goma', espejo=True)
c.parte('carroceria', cuerpo & c.visto(cuerpo, .02), 1200, espejo=True, suelda=.007, recto=.75, juntas=.02, fondo='negro')
def bala(r, n=14): return torno('faro', [(-.2, .012, 'cromo'), (-.17, r * .5, 'cromo'), (-.1, r * .88, 'cromo'), (-.02, r + .004, 'cromo'), (.004, r + .008, 'cromo'), (.004, r * .9, 'faro'), (.03, r * .5, 'faro'), (.038, 0, 'faro')], n, 'y')
c.mete(bala(.098), 'suyo', [mueve(.395, -2.03, 1.03), ESP @ mueve(.395, -2.03, 1.03)], 1.6)
p = faro(.04, .02, .008, .05, 10, 'rojo', 'piloto'); c.mete(p, 'suyo', [mueve(.772, 2.335, .61, 180), ESP @ mueve(.772, 2.335, .61, 180)], 1.6)
R = .365; r = rueda(R, .17, .215, .085, None, 'negro', bombo=.05, aro='crema')
c.mete(r, 'suyo', [mueve(.75, y, R) for y in (-1.795, 1.295)] + [mueve(-.75, y, R, 180) for y in (-1.795, 1.295)], 1.3)
c.mete(cubos('bajos', [((-.55, -2.0, .27), (.55, 2.1, .8), ''), ((-.72, -1.3, .27), (.72, .85, .33), ''), ((-.5, -.2, .8), (.5, 1.5, 1.5), 'b')]), 'bajos', peso=.15)
c.mete(cubos('placas', [((-.24, 2.478, .3), (.24, 2.495, .41), 'f'), ((-.24, -2.51, .35), (.24, -2.49, .46), 't')]), 'placa', peso=1.6)
def pinta(f):
    k = f.rol == K['placa']; im = texto('MA-09-52', .48, .11); estampa(f, k & (f.nor[..., 1] > .9), im, -.24, .24, .3, .41, reves=True); estampa(f, k & (f.nor[..., 1] < -.9), im, -.24, .24, .35, .46); brilla(f, [(.395, 1.03)], .09)
    m = f.rol == K['acero']; x = abs(f.x[m]); w = np.interp(f.z[m], Z, W); s = .5 + .5 * np.cos(x * 2 * np.pi / .0155); v = np.where((x < .014) | (x > w - .016), .62, .02 + .55 * np.clip(s * 1.6 - .5, 0, 1)); f.col[m] = np.stack([v * .92, v * .95, v], 1); f.cod[m] = 1.
    m = (f.rol == K['negro']); f.col[m] = np.array(hexa('#101013')) * (.9 + .3 * f.ruido[m])[:, None]; polvo(f, .6, .3)
c.pinta(pinta)
c.creditos('Aligerado de 43.000 a unos 6.000 triángulos; ruedas, faros y calandra rehechos, matrícula propia')
c.acaba(300, asientos=[((-.55, -.2, .6), (.55, .05, 1.25)), ((-.55, .85, .6), (.55, 1.1, 1.3))])
