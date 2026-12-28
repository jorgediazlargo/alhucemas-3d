"""Capas 5-7 de los suelos, a partir de fotos CC0: python3 gen/pisos/tierra.py <carpeta con tierra-a, grava-b...> <carpeta con concrete_floor_01>
5: tierra apisonada con piedrecita incrustada y alguna pisada (2,6 m) · 6: gravilla y piedra suelta (2 m) · 7: tierra con hierba seca (2,2 m). Después, gen/pisos/junta.py"""
import sys, os, numpy as np, cv2
from PIL import Image
A, B = (os.path.expanduser(p) for p in sys.argv[1:3]); S = 1024; rg = np.random.default_rng(65); os.makedirs('datos/pisos', exist_ok=True)
Y, X = np.mgrid[0:S, 0:S].astype(np.float32)
def lee(p, m='RGB'): return np.asarray(Image.open(p).convert(m).resize((S, S), Image.LANCZOS)).astype(np.float32) / 255
def borra(a, r): # desenfoque sin costura, por Fourier
    u = np.fft.fftfreq(S)[:, None] ** 2 + np.fft.rfftfreq(S)[None] ** 2; g = np.exp(-2 * np.pi ** 2 * r * r * u); g = g[..., None] if a.ndim > 2 else g; return np.fft.irfft2(np.fft.rfft2(a, axes=(0, 1)) * g, s=(S, S), axes=(0, 1)).astype(np.float32)
def foto(d, gris, plana=.9): # color relativo (media 1), sin manchas grandes, que son las que delatan la repetición
    c = lee(d + '/color.jpg') ** 2.2; l = c.mean(-1, keepdims=True); c = l + (c / c.mean((0, 1)) * l.mean() - l) * (1 - gris); b = borra(c, S / 9); c = c / (b * plana + c.mean((0, 1)) * (1 - plana)); return c / c.mean((0, 1))
def alto(d): # el relieve, integrando la normal de la foto
    f = next(d + '/' + n for n in ('normal.jpg', 'normal_gl.jpg') if os.path.exists(d + '/' + n)); n = lee(f) * 2 - 1; z = np.maximum(n[..., 2], .2); p, q = np.fft.fft2(-n[..., 0] / z), np.fft.fft2(n[..., 1] / z)
    u = np.fft.fftfreq(S)[None] * 2 * np.pi; v = np.fft.fftfreq(S)[:, None] * 2 * np.pi; k = u * u + v * v; k[0, 0] = 1; h = np.real(np.fft.ifft2((-1j * u * p - 1j * v * q) / k)).astype(np.float32); h -= borra(h, 60); return h / h.std()
def ruido(n, oct=4): # se repite sin costura; media 0, desviación 1
    a = np.zeros((S, S), np.float32)
    for o in range(oct): g = rg.random((n << o, n << o)).astype(np.float32); g = np.tile(g, (3, 3)); a += cv2.resize(g, (3 * S, 3 * S), interpolation=cv2.INTER_CUBIC)[S:2 * S, S:2 * S] * .55 ** o
    return (a - a.mean()) / a.std()
def paso(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def piedras(h, c, m, n, r0, r1, hundida, alta=1.): # n piedras de radio r0-r1 metros sobre el relieve h (metros) y el color c; m: metros de la loseta
    e = m / S; g = ruido(90, 3); R = np.sort(r0 * (r1 / r0) ** (rg.random(n) ** 2.2))
    for r in R:
        x, z = rg.random(2) * S; q = int(r / e * 2.2) + 4; i = np.arange(int(z) - q, int(z) + q) ; j = np.arange(int(x) - q, int(x) + q); I = np.ix_(i % S, j % S); dx, dz = np.meshgrid((j - x) * e / r, (i - z) * e / r); a = rg.random() * 6.28; u = dx * np.cos(a) + dz * np.sin(a); v = (-dx * np.sin(a) + dz * np.cos(a)) * rg.uniform(1.05, 1.7); t = np.arctan2(v, u)
        d = np.hypot(u, v) * (1 + sum(rg.uniform(-.09, .09) * np.cos(k * t + rg.random() * 6.28) for k in (2, 3, 4, 5))); f = u * rg.uniform(-.25, .25) + v * rg.uniform(-.25, .25); cu = np.sqrt(np.clip(1 - d ** 2.6, 0, 1)) * (1 + f); base = np.median(h[I]); y = base + r * (cu * rg.uniform(.75, 1.05) - hundida) * alta
        mm = paso(1.04, .93, d) * (y > h[I] - .1 * r); som = np.exp(-np.clip(d - .95, 0, 9) * 3.2) * .42 * (1 - mm) * min(1, (1 - hundida) * 1.6); c[I] *= (1 - som)[..., None]
        tono = rg.choice([.62, .85, 1.1, 1.35, 1.6], p=[.12, .26, .32, .2, .1]) * rg.uniform(.92, 1.08); tin = np.array(rg.choice([[1, 1, 1], [1.03, 1, .94], [1.10, .98, .86], [.95, 1, 1.05]], p=[.35, .3, .15, .2])); pi = tono * tin * (1 + .10 * g[I])[..., None] * (.80 + .25 * cu)[..., None]; polvo = (.25 + .35 * (1 - cu))[..., None]
        k = mm[..., None]; c[I] = c[I] * (1 - k) + (pi * (1 - polvo) + polvo) * k; h[I] = np.maximum(h[I], np.where(mm > .02, y, -9))
    return h, c
def guarda(k, h, c, m, con=1., fuerza=1., fino=.75): # h en metros. Un punto de desenfoque: a 2,5 mm por punto no se nota y pesa la mitad
    c = c / borra(c, S / 7) ** .8; c = borra(c, fino); c = 1 + (c / c.mean((0, 1)) - 1) * con; c = np.clip(c, .12, 2.7); c = c / c.mean((0, 1)); Image.fromarray((np.clip(c * .35, 0, 1) ** (1 / 2.2) * 255 + .5).astype(np.uint8)).save(f'datos/pisos/{k}_c.webp', quality=88, method=6)
    h = borra(h, 1.3); H = h.reshape(512, 2, 512, 2).mean((1, 3)); e = m / 512; gx = (np.roll(H, -1, 1) - np.roll(H, 1, 1)) / (2 * e) * fuerza; gy = (np.roll(H, -1, 0) - np.roll(H, 1, 0)) / (2 * e) * fuerza; n = np.stack([-gx, gy, np.ones_like(H)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); n = n * .5 + .5; n[..., 2] = np.clip(.48 + (H - H.mean()) / H.std() * .19, 0, 1)
    Image.fromarray((n * 255 + .5).astype(np.uint8)).save(f'datos/pisos/{k}_n.webp', quality=92, method=6); print(k, [os.path.getsize(f'datos/pisos/{k}_{q}.webp') // 1024 for q in 'cn'], 'KB; inclinación', np.hypot(gx, gy).std().round(3), 'contraste', c.mean(-1).std().round(3))
ta, tb, gb, hs, fl = foto(A + '/tierra-a', .75), foto(A + '/tierra-b', .85), foto(A + '/grava-b', .55), foto(A + '/hierba-seca-a', .5, .7), foto(B + '/concrete_floor_01', .6)
fl = np.minimum(fl, 1 + (fl - 1) * .45); l = ta.mean(-1); hoja = paso(.80, .66, borra(l, 1.2)); hoja = np.clip(borra(hoja, 2.) * 2.2, 0, 1)[..., None]; ta = ta * (1 - hoja) + (borra(ta, 14) * (1 + .05 * ruido(200, 2)[..., None])) * hoja # sin las hojas caídas de la foto
# 5: costra pisada; donde se ha levantado asoma la tierra con su piedrecita
z = paso(-1.2, .8, ruido(9, 5)); h = .0016 * alto(A + '/tierra-a') * (1 - z) + .0016 * alto(B + '/concrete_floor_01') * z + .0035 * ruido(5, 3) + .0008 * ruido(60, 3); c = ta * (1 - .62 * z[..., None]) + (1 + (fl - 1) * .75) * .62 * z[..., None]
for _ in range(26): # pisadas y cascos: huellas someras, medio borradas
    x, y = rg.random(2) * S; a = rg.random() * 6.28; L, W = (rg.uniform(.125, .145), rg.uniform(.042, .05)) if rg.random() < .65 else (rg.uniform(.045, .06),) * 2; e = 2.6 / S; q = int(.2 / e); i = np.arange(int(y) - q, int(y) + q); j = np.arange(int(x) - q, int(x) + q); I = np.ix_(i % S, j % S); dx, dz = np.meshgrid((j - x) * e, (i - y) * e); u = (dx * np.cos(a) + dz * np.sin(a)) / L; v = (-dx * np.sin(a) + dz * np.cos(a)) / (W * (1 + .22 * np.sin(u * 2.4))); d = np.hypot(np.abs(u) ** 1.25, v); k = rg.uniform(.2, .8); h[I] += k * (-.0045 * paso(1.12, .7, d) + .0022 * np.exp(-((d - 1.22) / .2) ** 2)); c[I] *= (1 - .07 * k * paso(1.05, .8, d))[..., None]
c *= (1 + .05 * ruido(9, 5))[..., None]; h, c = piedras(h, c, 2.6, 900, .003, .011, .45); h, c = piedras(h, c, 2.6, 70, .009, .026, .55); guarda(5, h, c, 2.6, 1.2, 1.1, .55)
# 6: gravilla de la foto y encima piedra suelta de 1 a 8 cm
h = .0022 * alto(A + '/grava-b') + .005 * ruido(6, 3); c = 1 + (gb - 1) * 1.05; h, c = piedras(h, c, 2.0, 1500, .004, .013, .3); h, c = piedras(h, c, 2.0, 210, .010, .038, .25, .9); guarda(6, h, c, 2.0, 1., 1., .85)
# 7: matojos de hierba seca pisada sobre tierra suelta
z = paso(-.55, .75, ruido(7, 4) + .35 * (hs.mean(-1) - 1) / .3); h = .0014 * alto(A + '/tierra-b') + .004 * ruido(8, 3); h, t = piedras(h, tb.copy(), 2.2, 260, .004, .02, .4); paja = np.clip(1 + (hs - 1) * 1.35, .1, 3) * np.array([1.02, 1.0, .94]); h = h * (1 - z * .4) + z * (.010 + .0048 * np.clip(alto(A + '/hierba-seca-a'), -2, 3)); c = t * .92 * (1 - z[..., None]) + paja * 1.08 * z[..., None]; guarda(7, h, c, 2.2, 1.05, .95, .95)
