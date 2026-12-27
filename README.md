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

Si solo cambia el paseo (`datos/paseo.json`, `datos/miradores.json`): `node gen/paseo.mjs` y `node build.mjs`.

Con `FALSO=gente,coches node gen/todo.mjs` se prueban muñecos y cajones en lugar de personas y coches. No publicar así.

Para mirar un sitio concreto: `?foto&x=428&z=598&y=1.7&a=0.2&t=0&h=17` (con `&aire`, `y` es altura sobre el mar). `?movil=1` prueba el modo teléfono.

Fuentes, licencias y qué es recreación: [CREDITOS.md](CREDITOS.md).
