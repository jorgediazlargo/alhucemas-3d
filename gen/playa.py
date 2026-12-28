#!/usr/bin/env python3
"""La lámina de la playa y del mar: web/pub/t/playa.webp. Hecha con números, menos la arena, que sale de una foto CC0.
Nueve cuadros grises de 512 en una rejilla de 3 x 3; cada fila es una capa (R, G, B) de la textura que monta web/src/texturas.js:
  capa 0, agua:   pendiente x, pendiente z de los rizos del viento | encaje de la espuma (ecualizado: un umbral t deja pintado 1-t)
  capa 1, arena:  pendiente x, pendiente z de la arena pisada      | altura de esa misma arena
  capa 2, varios: red de luz del fondo (refracción de verdad)      | burbujas menudas | restos secos: alga, conchas y chinas
Uso: python3 gen/playa.py <carpeta de fotos CC0> (la misma que gen/texturas.py)"""
import os, sys
import numpy as np
from PIL import Image
N = 512; A = np.random.default_rng(1965); AQUI = os.path.dirname(os.path.abspath(__file__)); FOTOS = os.path.expanduser(sys.argv[1])
FX = np.fft.fftfreq(N)[None, :] * N; FZ = np.fft.fftfreq(N)[:, None] * N; K = np.hypot(FX, FZ); K1 = np.where(K == 0, 1, K)
JJ, II = np.mgrid[0:N, 0:N].astype(float)
def campo(esp): f = np.fft.fft2(A.standard_normal((N, N))) * esp; f[0, 0] = 0; h = np.fft.ifft2(f).real; return h / h.std()
def suave(h, s): return np.fft.ifft2(np.fft.fft2(h) * np.exp(-2 * (np.pi * K / N * s) ** 2)).real # gaussiana de s puntos, que casa por los bordes
def pend(h): return (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / 2, (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / 2
def igual(h): r = np.empty(N * N); r[np.argsort(h, None, kind='stable')] = np.linspace(0, 1, N * N); return r.reshape(N, N)
def banda(a, b, p=2.0): return np.where((K >= a) & (K <= b), K1 ** -p, 0)
def ocho(v): return np.clip(np.rint(v * 255), 0, 255).astype(np.uint8)
def celdas(n, sep=0.6): # distancia a las dos semillas más próximas de un reparto que casa por los bordes
    P = []; r = sep * N / np.sqrt(n)
    while len(P) < n:
        q = A.random(2) * N
        if all(np.hypot(*((q - p + N / 2) % N - N / 2)) > r for p in P): P.append(q)
        else: r *= 0.9995
    d1 = np.full((N, N), 1e9); d2 = d1.copy(); wx = suave(campo(banda(1, 24)), 1) * N / np.sqrt(n) * 0.13; wz = suave(campo(banda(1, 24)), 1) * N / np.sqrt(n) * 0.13
    for x, z in P: d = np.hypot((II + wx - x + N / 2) % N - N / 2, (JJ + wz - z + N / 2) % N - N / 2); d2 = np.where(d < d1, d1, np.minimum(d2, d)); d1 = np.minimum(d1, d)
    return d1, d2, N / np.sqrt(n)
# --- agua: rizos cortos con rumbo, crestas algo más afiladas que los valles
AN = np.arctan2(FZ, FX); h = campo(np.where((K >= 3) & (K <= 90), K1 ** -2.05, 0) * (0.25 + np.abs(np.cos(AN - 0.55)) ** 3)); h = h + 0.16 * h * np.abs(h); sx, sz = pend(h); q = max(sx.std(), sz.std()); agua = [0.5 + sx / q * 0.15, 0.5 + sz / q * 0.15]
# --- encaje: agujeros redondos de muchos tamaños; cada uno empuja según su radio, así que los hilos salen curvos y engordan donde se juntan tres
def pompas(n, var, warp): # las dos pompas más próximas, medidas en radios
    R0 = N / np.sqrt(n) * 0.5; r = np.sort(R0 * np.exp(A.normal(0, var, n)))[::-1]; P = []; u1 = np.full((N, N), 1e9); u2 = u1.copy(); wx = suave(campo(banda(2, 30, 1.6)), 1) * R0 * warp; wz = suave(campo(banda(2, 30, 1.6)), 1) * R0 * warp
    for q in r:
        g = 1.0
        while True:
            c = A.random(2) * N
            if all(np.hypot(*((c - p + N / 2) % N - N / 2)) > (q + t) * g for p, t in P): break
            g *= 0.985
        P.append((c, q)); d = np.hypot((II + wx - c[0] + N / 2) % N - N / 2, (JJ + wz - c[1] + N / 2) % N - N / 2) / q; u2 = np.where(d < u1, u1, np.minimum(u2, d)); u1 = np.minimum(u1, d)
    return u1, u2
e = np.zeros((N, N))
for n, var, p in ((60, 0.55, 1.0), (420, 0.5, 0.62)): u1, u2 = pompas(n, var, 0.32); e += p * (np.exp(-(u2 - u1) / 0.30) + 0.35 * np.minimum(u1, 1.8))
encaje = igual(suave(e, 0.8) + 0.26 * campo(banda(1, 8, 1.5)) + 0.05 * campo(banda(24, 140, 0.8)))
# --- arena pisada: el relieve sale de una foto CC0 (ambientCG Ground080: arena de playa con pisadas). Del mapa de normales se sacan las pendientes, y de ellas la altura
q = np.asarray(Image.open(os.path.join(FOTOS, 'arena-seca-a', 'normal.jpg')).convert('RGB').resize((N, N), Image.LANCZOS)).astype(float) / 127.5 - 1; nz = np.maximum(q[..., 2], 0.25)
def altura(gx, gz): D = K1 ** 2 * 2j * np.pi / N; H = (np.fft.fft2(gx) * FX + np.fft.fft2(gz) * FZ) / D; H[0, 0] = 0; return np.fft.ifft2(H).real
def error(gx, gz): h = altura(gx, gz); u, v = pend(h); return np.mean((u - gx) ** 2 + (v - gz) ** 2)
gx, gz = -q[..., 0] / nz, q[..., 1] / nz; gx -= gx.mean(); gz -= gz.mean()
if error(gx, -gz) < error(gx, gz): gz = -gz # el verde puede mirar arriba o abajo: vale el que casa con una superficie de verdad
H = altura(gx, gz); H = (H - H.mean()) / H.std(); arena = [0.5 + gx / 2.4, 0.5 + gz / 2.4, 0.5 + H / 6]; print('arena: pendiente', gx.std().round(3), gz.std().round(3))
# --- red de luz: rayos que cruzan una superficie rizada y se juntan en el fondo
M = 2048; s = campo(np.where((K >= 2) & (K <= 11), K1 ** -2.3, 0)); F = np.fft.fft2(s); G = np.zeros((M, M), complex); o = N // 2; G[M // 2 - o:M // 2 + o, M // 2 - o:M // 2 + o] = np.fft.fftshift(F); s = np.fft.ifft2(np.fft.ifftshift(G)).real * (M / N) ** 2; gx = (np.roll(s, -1, 1) - np.roll(s, 1, 1)) / 2; gz = (np.roll(s, -1, 0) - np.roll(s, 1, 0)) / 2
f = 13.5 / gx.std() * M / N; mz, mx = np.mgrid[0:M, 0:M]; x = ((mx - gx * f) * N / M) % N; z = ((mz - gz * f) * N / M) % N; x0 = np.floor(x).astype(int); z0 = np.floor(z).astype(int); a = x - x0; b = z - z0; R = np.zeros(N * N)
for i, j, w in ((0, 0, (1 - a) * (1 - b)), (1, 0, a * (1 - b)), (0, 1, (1 - a) * b), (1, 1, a * b)): R += np.bincount((((z0 + j) % N) * N + (x0 + i) % N).ravel(), w.ravel(), N * N)
red = suave(R.reshape(N, N) / R.mean(), 0.9); red = np.clip(red, 0, 5) / 5 # 0,2 es la luz media
# --- burbujas: redondas, juntas, con el canto claro
d1, d2, l = celdas(2600, 0.62); bur = igual(np.exp(-((d2 - d1) / (l * 0.20))) + 0.35 * campo(banda(2, 20, 1.2)) * 0.5)
# --- restos: tiras de posidonia seca (oscuras) y conchas y chinas (claras) sobre medio gris
res = np.full((N, N), 0.5); monton = igual(campo(banda(1, 10, 1.3)))
def tira(x, z, g, l, w, v, cur):
    n = int(l * 1.5); t = np.linspace(0, 1, n); a = g + cur * (t - 0.5); px = x + np.cumsum(np.cos(a)) / 1.5; pz = z + np.cumsum(np.sin(a)) / 1.5
    for i, j in zip(px, pz):
        for u in range(-1, 2):
            for k in range(-1, 2): q = np.hypot(np.floor(i) + u - i + 0.5, np.floor(j) + k - j + 0.5); c = np.clip(w - q + 0.5, 0, 1); I, J = int(np.floor(j) + k) % N, int(np.floor(i) + u) % N; res[I, J] += (v - res[I, J]) * c
for i in range(5200):
    x, z = A.random(2) * N
    if monton[int(z), int(x)] < 0.36 + 0.55 * A.random(): continue
    tira(x, z, A.normal(0.0, 0.7) + (np.pi if A.random() < 0.5 else 0), A.uniform(9, 34), A.uniform(0.55, 1.15), A.uniform(0.02, 0.30), A.normal(0, 0.9))
for i in range(620):
    x, z = A.random(2) * N; r = A.uniform(0.7, 1.4) if A.random() < 0.8 else A.uniform(1.6, 3.4); a = A.random() * 3.14; u = (II - x + N / 2) % N - N / 2; v = (JJ - z + N / 2) % N - N / 2; q = np.hypot(u * np.cos(a) + v * np.sin(a), (v * np.cos(a) - u * np.sin(a)) * A.uniform(1.0, 1.6)); c = np.clip(r - q + 0.5, 0, 1); res += (A.choice([0.72, 0.82, 0.95, 0.30, 0.22]) - res) * c
C = [ocho(v) for v in (*agua, encaje, *arena, red, bur, res)]; T = np.concatenate([np.concatenate(C[i:i + 3], 1) for i in (0, 3, 6)], 0); S = os.path.join(AQUI, '..', 'web', 'pub', 't', 'playa.webp')
Image.fromarray(T, 'L').convert('RGB').save(S, quality=58, method=6); print(S, os.path.getsize(S) >> 10, 'KB')
if os.environ.get('VER'): Image.fromarray(T, 'L').save(os.environ['VER'])
