#!/bin/sh
# Rehace todo el terreno (unos 60 s). Hace falta tras mover un edificio en datos/lugares.json o cambiar datos/calles.json
set -e; cd "$(dirname "$0")/.."; mkdir -p /tmp/t; node herramientas/huellas_suelo.mjs; python3 herramientas/terreno.py 2>/dev/null | tail -2; python3 herramientas/suelo.py 2>&1 | grep -v "^  \|Internal"; python3 herramientas/lejos.py
