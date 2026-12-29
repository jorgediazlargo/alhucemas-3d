# Alhucemas, 1965

Un paseo en tres dimensiones por la ciudad de Alhucemas en el verano de 1965. Se abre en el navegador, sin instalar nada.

## Cómo se genera

```
npm install
node gen/todo.mjs            # suelo + casas + luz de contacto -> web/pub/m (unos 2 minutos; después solo lo que cambie)
node build.mjs --dev         # copia de trabajo en gen/salida/web
node pruebas/miniaturas.mjs  # las postales de «Lugares», sacadas con el visor
node build.mjs               # la web definitiva, en docs/
node pruebas/robot.mjs       # la recorre entera: ordenador, teléfono y red mala
```

El plano del pueblo (calles, manzanas y casas) se corrigió con la vista aérea de 1942 y el plano de calles de 1950 en `herramientas/plano65.py`, que ya está aplicado; detrás van `relieve.sh`, `fotos.py`, `plano_objetos.py`, `muros_costa.py` (muros y pretiles de las carreteras de la costa), `monte.mjs` y `mobiliario.sh`. Si se mueve un edificio o el terreno, antes: `sh herramientas/relieve.sh` y, siempre el último, `python3 herramientas/fotos.py` (bungalows, monte bajo y puerto, tal como salen en las fotos antiguas; se puede repetir). `node pruebas/hoja.mjs salida.jpg --puntos=epoca` pone cada foto antigua al lado de la misma vista del mundo, con la cámara ya medida.

Si cambian las cotas, las casas, las calles, `datos/objetos.json`, `gen/pena.mjs` o `gen/suelo.mjs`, después: `node herramientas/monte.mjs` (vuelve a sembrar el monte bajo en `datos/mas/terreno.json`, apoyado en la malla que se ve). `python3 herramientas/pena.py carpeta_de_texturas` rehace la lámina de la peña.

El dibujo de cada suelo está en su archivo de `web/src/suelos/` y las texturas propias, en `datos/pisos/`. Si se cambian: `gen/pisos/asfalto.py` o `gen/pisos/tierra.py` con la carpeta de fotos CC0, `python3 gen/pisos/junta.py` y `node build.mjs`. Si cambian calles, aceras o casas: `python3 gen/pisos/bordes.py` rehace el mapa de distancias a bordillos y paredes (`web/pub/t/bordes.webp`). Para ver y medir: `node pruebas/hoja.mjs sale.jpg --puntos=pruebas/suelos.json` y `node pruebas/coste.mjs web_a web_b`.

Los nombres de las calles que se leen en la web están en `datos/rotulos_calles.json` (marroquí, árabe, español antiguo y fuente de cada tramo). El campo `n` de `datos/calles.json` es sólo un nombre de trabajo y no se enseña. Si se cambian: `node gen/todo.mjs` y `node build.mjs`; las placas de las esquinas, en `gen/objetos/placa_calle.mjs`.

El desgaste de las paredes (cal, churretes, desconchones) está en `web/src/suelos/muro.glsl.js`; sus láminas las hace `python3 gen/pisos/muro.py carpeta_de_texturas`. El encuentro de cada cosa con el suelo (rincón oscuro, tierra amontonada, salpicaduras) está en `web/src/suelos/pie.glsl.js`, con el plano que hace `web/src/huella.js` al andar: vale para lo que se ponga nuevo, sin tocar datos; se apaga con `?sin=pie`. Los pies de la gente parada, en `web/src/pies.js`. `web/src/lluvia.js` mira el pueblo desde arriba para saber de qué cornisas gotea. Para ver un cambio de aspecto en segundos, sin rehacer el pueblo: `node herramientas/visor_rapido.mjs carpeta` y `node pruebas/hoja.mjs sale.jpg --puntos=lista.json --web=carpeta`.

Si solo cambia el paseo (`datos/paseo.json`, `datos/miradores.json`): `node gen/paseo.mjs` y `node build.mjs`.

Con `FALSO=gente,coches node gen/todo.mjs` se prueban muñecos y cajones en lugar de personas y coches. No publicar así.

Para mirar un sitio concreto: `?foto&x=428&z=598&y=1.7&a=0.2&t=0&h=17` (con `&aire`, `y` es altura sobre el mar). `?movil=1` prueba el modo teléfono.

Fuentes, licencias y qué es recreación: [CREDITOS.md](CREDITOS.md).
