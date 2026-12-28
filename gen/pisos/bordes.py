"""Mapa de cercanías para los suelos: python3 gen/pisos/bordes.py (después de herramientas/relieve.sh) -> web/pub/t/bordes.webp
2048x2048 a 0,8 m, desde x=-620, z=-560 (la misma caja que tVia). Distancias de 0 a 6 m (0-255):
r: al límite entre lo pavimentado (asfalto, acera, cemento, muelle) y lo que es tierra · g: a la pared más cercana · b: al bordillo (límite entre calzada y acera)"""
import json, os, numpy as np, cv2
from PIL import Image, ImageDraw
S = 'gen/salida/'; K = json.load(open(S + 'clase.json')); C = np.fromfile(S + 'clase.bin', np.uint8).reshape(K['nz'], K['nx']); X0, Z0, p = K['x0'], K['z0'], K['paso']
id = {n: i for i, n in enumerate(K['clases'])}; es = lambda *n: np.isin(C, [id[k] for k in n])
im = Image.new('L', (K['nx'], K['nz'])); d = ImageDraw.Draw(im); pts = lambda P: [((x - X0) / p, (z - Z0) / p) for x, z in P]
for c in json.load(open('datos/casas.json')): d.polygon(pts(c['p']), fill=1)
for n, h in json.load(open(S + 'huellas.json')).items():
    if n != 'parque' and h.get('p'): d.polygon(pts(h['p']), fill=1)
casa = np.asarray(im) > 0
pav = es('asfalto', 'losa', 'cemento', 'muelle', 'obra', 'isleta'); tie = es('tierra', 'descampado', 'monte', 'campo', 'arcen') & ~casa; cal = es('asfalto'); ace = es('losa', 'cemento', 'isleta')
dist = lambda m: cv2.distanceTransform((~m).astype(np.uint8), cv2.DIST_L2, 5) * p
def limite(a, b): # distancia a donde se tocan a y b, desde cualquier lado
    return np.where(a, dist(b), dist(a)) - p / 2
R = np.where(casa | es('solar', 'hueco'), 9, limite(pav, tie)); G = dist(casa); B = np.where(cal, dist(ace), np.where(ace, dist(cal), 9)) - p / 2
N, L, x0, z0 = 2048, 0.8, -620, -560; o = []
u, v = np.meshgrid((x0 + (np.arange(N) + .5) * L - X0) / p - .5, (z0 + (np.arange(N) + .5) * L - Z0) / p - .5)
for M in (R, G, B): o.append(cv2.remap(np.clip(M / 6, 0, 1).astype(np.float32), u.astype(np.float32), v.astype(np.float32), cv2.INTER_LINEAR, borderValue=1))
f = 'web/pub/t/bordes.webp'; Image.fromarray((np.stack(o, -1) * 255 + .5).astype(np.uint8)).save(f, quality=90, method=4); print(f, os.path.getsize(f) // 1024, 'KB')
