"""Junta las capas de los suelos en dos tiras: python3 gen/pisos/junta.py -> web/pub/t/piso.webp (color) y piso_n.webp (r,g: normal; b: altura)
Cada capa k son datos/pisos/k_c.webp (1024x1024, color relativo: media lineal 0,35 en cada canal) y datos/pisos/k_n.webp (512x512). Las hacen acera.py (0-2), asfalto.py (3-4) y tierra.py (5-7)."""
import os
from PIL import Image
for q, L, s, vacio in (('c', 1024, 80, (159, 159, 159)), ('n', 512, 88, (128, 128, 128))):
    t = Image.new('RGB', (4 * L, 2 * L), vacio)
    for k in range(8):
        f = f'datos/pisos/{k}_{q}.webp'
        if os.path.exists(f): t.paste(Image.open(f).convert('RGB').resize((L, L), Image.LANCZOS), (k % 4 * L, k // 4 * L))
    o = 'web/pub/t/' + ('piso.webp' if q == 'c' else 'piso_n.webp'); t.save(o, quality=s, method=4); print(o, os.path.getsize(o) // 1024, 'KB')
