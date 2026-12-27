import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from taller_coches import *
c = Coche('land_rover', 'land-rover-109.glb', 4.44)
P = c.m('Car_Paint_Bottom', 'Car_Paint_Bottom2'); T = c.m('Roof', 'Roofs_Roof'); V = c.m('Window'); A = c.m('Stainless'); y0, y1 = c.fa[:, 1], c.fb[:, 1]; z0, z1 = c.fa[:, 2], c.fb[:, 2]
c.quita(c.en(x=(.5, .8), z=(-.01, .7), y=(-2, -1.2)) | c.en(x=(.5, .8), z=(-.01, .7), y=(.6, 1.5)) | c.en(x=(0, .42), y=(1.98, 2.24), z=(.5, 1.3)))   # ruedas
c.quita(c.en(x=(0, .75), y=(-1.75, 1.2), z=(.2, .47)) | ((c.fb[:, 1] > 1.97) & (z1 < .55)) | c.en(x=(0, .2), y=(-1.65, -1.3), z=(1.04, 1.14)))   # ejes, estribos traseros, enganche y plato del capó
c.quita(c.m('Rubber') & ~c.en(x=(.6, .8), y=(-2.2, -2), z=(.6, 1)) | c.m('Numberplate', 'Glasses', 'Grill') | c.en(x=(.36, .61), y=(-2.1, -2), z=(.68, .9)))   # interior, faros en las aletas (son de 1969)
c.quita(c.en(x=(.7, .95), y=(-.95, -.75), z=(.99, 1.37)) | (A & c.en(x=(0, .35), y=(-2.2, -1.9), z=(.55, 1.05))))   # espejos y parrilla
c.papel(P, 'chapa'); c.papel(T, 'blanco'); c.papel(A | c.m('Rivets', 'Bolts'), 'acero'); c.papel(V, 'vidrio'); c.papel(c.m('Black_Paint', 'Black_Paint_2', 'Black_Paint_3', 'Bottomofthebottom'), 'mate'); c.papel(c.m('Blinkers'), 'ambar'); c.papel(c.m('Rear_Light'), 'rojo'); c.papel(c.m('Front_Lights', 'Reverse_Lights'), 'cristalfaro')
c.parte('cristal', V & (((c.fc - np.array([0, .5, 1.2])) * c.fn).sum(1) > 0), 150, 'vidrio', espejo=True, peso=.9, desde=(0, .5, 1.2))
grande = c.ft > .2; vis = c.visto((P | A | c.m('Black_Paint')) & grande, .05)
c.parte('techo', T & grande & c.visto(T & grande, .05), 225, 'blanco', espejo=True, suelda=.004, juntas=.3)
c.parte('defensa', A & c.en(x=(0, .82), y=(-2.23, -1.98), z=(.4, .53)), 60, 'acero', espejo=True)
c.parte('carroceria', (P | A | c.m('Black_Paint')) & vis, 1300, espejo=True, metodo='plano', grados=1.5, suelda=.004, recto=.75, juntas=.3)
q = c.en(x=(.6, .8), y=(-2.2, -2), z=(.6, 1)); c.parte('luces', q, 110, espejo=True, suelda=.003, peso=1.6, fondo='acero')
q = c.en(x=(.6, .8), y=(1.95, 2.02), z=(.8, 1)); c.parte('luces_atras', q, 110, espejo=True, suelda=.003, peso=1.6, fondo='acero')
# lo de 1965: faros en la calandra, tela metálica y aletas lisas
c.mete(cubos('tapas', [((.375, -2.1, .665), (.605, -2.07, .915), 't')]), 'chapa', [I4, ESP])
F = faro(.088, .035, .014, .04); c.mete(F, 'suyo', [mueve(.235, -1.985, .8), ESP @ mueve(.235, -1.985, .8)], 1.8)
c.mete(cubos('tela', [((-.135, -1.975, .6), (.135, -1.945, 1.0), 't'), ((-.33, -1.965, .6), (.33, -1.944, .7), 't')]), 'hierro', peso=1.5)
esp = torno('espejo', [(-.012, 0, 'hierro'), (-.012, .06, 'hierro'), (.0, .064, 'hierro'), (.004, .055, 'acero'), (.004, 0, 'acero')], 10, 'y'); c.mete(esp, 'suyo', [mueve(.84, -.98, 1.2, 180), ESP @ mueve(.84, -.98, 1.2, 180)]); c.mete(tubo('brazo', [(.7, -.9, 1.06), (.8, -.97, 1.1), (.84, -.985, 1.2)], .008, 4), 'hierro', [I4, ESP], .6)
c.mete(cubos('forro', [((.5, -.9, .43), (.768, .58, 1.0), 'ib'), ((.5, -.9, .98), (.732, 1.9, 1.1), 'i'), ((.5, 1.62, .5), (.768, 1.945, 1.07), 'i')]), 'chapa', [I4, ESP], .5)
R = .34; r = rueda(R, .19, .215, .06, None, 'blancomate', cubo_='acero', fondo=.05, bombo=.055)
giro = np.array(Matrix.Translation((-.07, 2.06, .93)) @ Matrix.Rotation(math.pi / 2, 4, 'Z'))
c.mete(r, 'suyo', [mueve(.64, y, R) for y in (-1.6, 1.05)] + [mueve(-.64, y, R, 180) for y in (-1.6, 1.05)] + [giro], 1.3)
c.mete(cubos('bajos', [((-.5, -1.95, .36), (.5, 1.9, .85), ''), ((-.72, -1.1, .36), (.72, .6, .42), ''), ((-.72, 1.5, .4), (.72, 1.93, .46), ''), ((-.58, -.6, .85), (.58, 1.88, 1.58), 'b'), ((-.6, -.88, .8), (.6, -.6, 1.12), 'b')]), 'bajos', peso=.15)
c.mete(cubos('placas', [((.44, 1.965, .66), (.7, 1.98, .79), 'f'), ((-.25, -2.24, .41), (.25, -2.218, .515), 't')]), 'placa', peso=1.6)
def pinta(f):
    k = f.rol == K['placa']; estampa(f, k & (f.nor[..., 1] > .9), texto('MA-27-81', .26, .13, k=.5), .44, .7, .66, .79, reves=True); estampa(f, k & (f.nor[..., 1] < -.9), texto('MA-27-81', .5, .105), -.25, .25, .41, .515); brilla(f, [(.235, .8)], .088)
    m = (f.rol == K['hierro']) & (f.y < -1.9) & (f.z < 1.01) & (abs(f.x) < .34); u = np.maximum(np.cos(f.x[m] * 2 * np.pi / .02), np.cos(f.z[m] * 2 * np.pi / .02)); b = (abs(abs(f.x[m]) - .135) < .008) & (f.z[m] > .69) | (f.z[m] > .985) | (f.z[m] < .612); v = np.where(b, .30, .012 + .26 * np.clip(u * 3 - 1.9, 0, 1)); f.col[m] = v[:, None] * np.array([.95, 1, 1]); f.cod[m] = 0
    polvo(f, .8, .5)
c.pinta(pinta)
c.creditos('Aligerado de 69.000 a unos 6.000 triángulos; frente de los años sesenta (faros en la calandra), ruedas nuevas y matrícula propia')
c.acaba(300, asientos=[((-.6, -.2, .7), (.6, .0, 1.2)), ((-.6, .7, .7), (.6, .88, 1.2))])
