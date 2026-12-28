"""Capas del asfalto: python3 gen/pisos/asfalto.py <carpeta de fotos CC0> -> datos/pisos/{3,4}_{c,n}.webp ; después, junta.py
3: riego asfáltico viejo, con el árido a la vista (2,2 m de lado). Color y altura como en las demás.
4: no es una foto, son máscaras (4,2 m de lado), en lineal: r gotas de aceite (1 = limpio) · g grietas, por orden: las largas bajan hasta 0 y las del cuarteado sólo hasta 0,5, así el umbral decide cuáles salen · b rodales
   y en la altura, cómo se rompe el borde: cada pedazo del cuarteado lleva su número (0 aguanta, 1 salta el primero)"""
import os, sys, numpy as np, cv2
from scipy.ndimage import maximum_filter; from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import dijkstra
from PIL import Image
R = os.path.expanduser(sys.argv[1]) + '/'; O = 'datos/pisos/'; os.makedirs(O, exist_ok=True); rg = np.random.default_rng(65)
foto = lambda n, q, L: np.asarray(Image.open(f'{R}{n}/{q}.jpg').convert('RGB' if q == 'color' else 'L').resize((L, L), Image.LANCZOS), np.float32) / 255
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - .055)
def suave(a, s): p = int(s * 3) + 2; return cv2.GaussianBlur(cv2.copyMakeBorder(a.astype(np.float32), p, p, p, p, cv2.BORDER_WRAP), (0, 0), s)[p:-p, p:-p]
def norma(a, k=1): return (a - a.mean()) / (a.std() + 1e-6) * k
def ruido(L, corte, exp=1.5): # ruido sin costura: espectro 1/f a partir de `corte` ondas por lado
    f = np.fft.fft2(rg.standard_normal((L, L))); k = np.hypot(*np.meshgrid(np.fft.fftfreq(L) * L, np.fft.fftfreq(L) * L)); return norma(np.fft.ifft2(f * np.where(k < corte, 0, 1 / np.maximum(k, 1) ** exp)).real)
def guarda(k, c, h, n): Image.fromarray((np.clip(srgb(c), 0, 1) * 255 + .5).astype(np.uint8)).save(f'{O}{k}_c.webp', quality=88, method=6); Image.fromarray((np.clip(np.dstack([n, h]), 0, 1) * 255 + .5).astype(np.uint8)).save(f'{O}{k}_n.webp', quality=92, method=6); print(k, [os.path.getsize(f'{O}{k}_{q}.webp') // 1024 for q in 'cn'], 'KB', c.mean((0, 1)))
def normal(h, f): x = (np.roll(h, 1, 1) - np.roll(h, -1, 1)) * f; y = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * f; l = np.sqrt(x * x + y * y + 1); return np.dstack([x / l, y / l]) * .5 + .5
mitad = lambda a: cv2.resize(a.astype(np.float32), (512, 512), interpolation=cv2.INTER_AREA)
# --- 3
a = lin(foto('Asphalt031', 'color', 1024)); l = a.mean(-1); l = l / suave(l, 26) # sin manchas grandes: las pone el sombreador
b = lin(foto('Asphalt023L', 'color', 1024)); b = b / np.dstack([suave(b[..., i], 26) for i in range(3)]); d = foto('asphalt_04', 'color', 1024).mean(-1); d = suave(d, 1.2) / suave(d, 40)
c = l[..., None] ** 0.95 * b ** 0.55 * d[..., None] ** 1.2; tono = ruido(1024, 30, .6)[..., None] * np.array([.030, .004, -.034]); c = c * (1 + tono * np.clip(l[..., None] - .7, 0, 1)) # alguna piedra más tostada
c = .3 * c + .7 * np.dstack([suave(c[..., i], .8) for i in range(3)]); c = np.clip(c / c.mean((0, 1)), .12, 2.5) * .35; c *= .35 / c.mean((0, 1))
h = foto('Asphalt031', 'altura', 1024); h = norma(h - suave(h, 20)) * .5 + norma(l) * .7 + norma(b.mean(-1)) * .2; h = np.clip(.5 + norma(suave(h, 1.9)) * .2, 0, 1)
guarda(3, c, mitad(h), normal(mitad(h) * .012, .5 / (2.2 / 512)))
# --- 4
L = 1024; q = foto('Asphalt022', 'altura', L); W = lambda a, p=64: cv2.copyMakeBorder(a, p, p, p, p, cv2.BORDER_WRAP)
def surcos(a, e): m = cv2.morphologyEx(W(a), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (e, e)))[64:-64, 64:-64]; return m - a
cu = surcos(suave(q, .7), 11); cu = np.clip((cu - .03) / .17, 0, 1) ** .8 # cuarteado
r = foto('asphalt_04', 'altura', L); r = surcos(suave(r, .6), 9); r = np.clip((r - np.percentile(r, 94)) / (np.percentile(r, 99.6) - np.percentile(r, 94)), 0, 1)
n, et, st, _ = cv2.connectedComponentsWithStats((W(r, 64) > .12).astype(np.uint8), connectivity=8); vale = np.where((np.maximum(st[:, 2], st[:, 3]) > 90), 1, 0); vale[0] = 0; r *= vale[et][64:-64, 64:-64]; r = np.clip(suave(r, .8) * 2.2, 0, 1) # sólo las largas
g = np.minimum(1 - r, 1 - .5 * cu)
M = 512; cm = mitad(cu); ds = suave(cv2.distanceTransform((cv2.copyMakeBorder(cm, 64, 64, 64, 64, cv2.BORDER_WRAP) < .3).astype(np.uint8), cv2.DIST_L2, 5)[64:-64, 64:-64], 2); cen = np.flatnonzero((ds == maximum_filter(ds, 15, mode='wrap')) & (ds > 2)) # los pedazos: de cada centro hacia fuera, y cruzar una grieta cuesta caro
co = 1 + 60 * cm + .5 * np.abs(ruido(M, 12, 1)); ii = np.arange(M * M).reshape(M, M); A = []; B = []; V = []
for dy, dx, k in ((0, 1, 1), (1, 0, 1), (1, 1, 1.414), (1, -1, 1.414)): A.append(ii.ravel()); B.append(np.roll(ii, (-dy, -dx), (0, 1)).ravel()); V.append(((co + np.roll(co, (-dy, -dx), (0, 1))) * k / 2).ravel())
_, _, du = dijkstra(coo_matrix((np.concatenate(V), (np.concatenate(A), np.concatenate(B))), (M * M, M * M)).tocsr(), directed=False, indices=cen, return_predecessors=True, min_only=True); z = np.zeros(M * M); z[cen] = rg.random(len(cen)); ce = z[du].reshape(M, M).astype(np.float32); print('pedazos', len(cen))
romp = np.clip(.12 + .72 * suave(ce, 1.1) + .30 * suave(cm, .8) + .05 * ruido(M, 20, 1.2), 0, 1)
go = np.ones((L, L), np.float32); py, px = np.mgrid[0:L, 0:L]
for _ in range(150): # gotas: casi todas pequeñas, en corrillos
    if _ % 12 == 0: cx, cy = rg.random(2) * L
    x, y = cx + rg.normal() * 95, cy + rg.normal() * 95; s = 2.2 + 13 * rg.random() ** 5; u = (px - x + L / 2) % L - L / 2; v = (py - y + L / 2) % L - L / 2; go *= 1 - (.35 + .55 * rg.random()) / (1 + np.exp(np.clip((np.hypot(u, v * (.8 + .4 * rg.random())) - s) / (.5 + s * .13), -40, 40)))
ro = np.clip(.5 + .17 * ruido(L, 4, 1.35), 0, 1)
hc = -.007 * mitad(np.maximum(r, cu * .6)) + .0025 * suave(ce, 2) + .004 * suave(mitad(ruido(L, 2, 2)), 5) # en metros: cantos de grieta, pedazos desnivelados y abombado suave
guarda(4, np.dstack([go, g, ro]).astype(np.float32), romp, normal(hc, .5 / (4.2 / 512)))
