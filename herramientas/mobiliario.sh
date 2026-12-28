#!/bin/sh
# Vuelve a asentar el mobiliario urbano cuando cambian casas, edificios, aceras, calles u objetos.json: farolas, postes y cables; piezas de calle; placas. Un minuto. Después, node gen/todo.mjs.
# Necesita una construcción previa (web/pub/m/indice.json). No toca nada a mano: se puede repetir.
set -e
cd "$(dirname "$0")/.."
node herramientas/luz.mjs
node herramientas/muebles.mjs
node herramientas/placas.mjs
rm -f gen/salida/cache/o_*.v8 # la caché de piezas no mira los ficheros gen/objetos/_*.mjs
