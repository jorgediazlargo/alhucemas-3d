# Cómo se hace una pieza (edificio, mueble, árbol, persona)

Alhucemas, verano de 1965. Todo se genera con código al construir la web; el navegador sólo descarga geometría ya cocinada (sombra de contacto y luz de farolas incluidas). Trabaja en `~/alh/repo`. Cada agente escribe UN fichero y no toca los demás (ni `piezas.mjs`, ni `malla.mjs`, ni el motor). Si te falta una utilidad, escríbela dentro de tu fichero.

## El módulo
```js
export const id = 'florido'
export const huella = [[-7,-14],[7,-14],[7,1],[-7,1]]       // planta [x,z] que ocupa (para despejar el solar y chocar)
export const vistas = [{ desde:[12,1.7,20], a:[0,5,0], fov:50, hora:17, foto:145 }] // foto: nº de la foto de referencia; sale al lado
export const luces = [[0,3,2, 0.8]]                           // opcional: [x,y,z,intensidad 0.3-1.4] de lámparas encendidas de noche; más quema la pared
export function construye (M, { P, azar, hojas, op }) { ... } // M: Malla · P: piezas.mjs · azar(): 0-1 · hojas: Malla aparte sólo para hojas
```
Metros. Origen en el centro de la fachada, a ras de acera. **+z mira a la calle, +x a la derecha vista desde fuera, +y arriba**; el edificio crece hacia −z. Los muros bajan hasta y=−1 (el terreno tiene pendiente), con el zócalo incluido.

Mira `gen/heroes/prueba.mjs` (ejemplo corto), las firmas de `gen/malla.mjs` (en, gira, tri, cuad, caja, poligono, prisma, perfil, moldura, cilindro, torno, tubo, esfera, muro con huecos y arcos, rotulo) y `gen/piezas.mjs` (ventana, puerta, balcon, toldo, pretil, cornisa, barandilla, rejaPlana). `M.mat(capa, '#color')` elige material: lista y tamaños en `gen/materiales.mjs`; el color tiñe la foto del material. `M.rotulo(texto,x,y,w,h,z,{letra,fondo,tinta,marco,sombra})`: letra palo|cursiva|fina|romana|deco|pluma|arabe|naskh|maquina. El árabe va escrito normal, se junta solo.
`caja(...,sin)` quita caras que no se ven: i izquierda, d derecha, **a arriba, b abajo**, f frente(+z), t detrás(−z). **Quita siempre las caras ocultas.** `P.cornisa` y `M.moldura`: el camino va de −x a +x en una fachada (fuera queda a la derecha del avance). Relieves pegados a un muro: 2 cm como mucho o corta el muro donde empieza el relieve, o la sombra de contacto lo mancha.

Para lo que se repite (farola, coche, persona, árbol, mueble) exporta además `export const instancia = true`: se dibuja muchas veces; ahí `M.mat('pintura', ...)` se multiplica por el color de cada copia. `copias = [[x,y,z,giro,escala,[r,g,b,fase]], ...]` enseña varias en la foto.

Hojas de árboles: van en `hojas` (otra Malla), en tarjetas con `M.cuad(a,b,c,d,{uv:[[u0,v0],[u1,v0],[u1,v1],[u0,v1]], n})` y las uv de `HUECO.nombre` (`gen/hojas.mjs`). La lámina de cada especie se dibuja en `gen/laminas/<nombre>.mjs`: `export default (g, azar) => {...}` sobre un lienzo 2D de 256×256 con fondo transparente (colores claros y poco saturados: luego se multiplican por el color del vértice y por 2,2). Pon las normales apuntando hacia fuera de la copa (no las de la tarjeta), así la luz es suave.

Dos niveles: `M.lod === 0` de cerca y `M.lod === 1` de lejos (a partir de ~130 m). `piezas.mjs` ya lo respeta; en lo tuyo, `if (M.lod) return` en rejas, molduras, tiradores, mesas... y menos lados en lo redondo.

## Presupuesto de triángulos (cerca / lejos)
edificio singular 6.000-22.000 / <1.200 · fachada de casa 400-1.600 / <80 · farola, banco 200-700 / <60 · coche 2.500-4.000 / <300 · persona 900-1.500 / <150 · árbol: tronco <400 + 150-450 tarjetas / 30-60 tarjetas. Gasta donde mira el ojo: silueta, sombras, hierros, molduras, huecos con fondo. Los planos coplanarios parpadean: separa ≥ 2 cm.

## Aspecto de época
Cal blanca (no gris), zócalos grises o azulados, a veces cenefa azul; carpintería verde, azul grisáceo, marrón; rejas y balcones de hierro negro; persianas de madera; azoteas planas con pretil decorado («tarta de merengue»); teja árabe sólo en hoteles, iglesia, cuarteles y edificios oficiales. Rótulos en español, a menudo con árabe al lado y algo de francés. Nada de aluminio, aire acondicionado, antenas parabólicas, plásticos ni señales modernas. Desgaste ligero: el pueblo está cuidado y con sol de verano.

## Ver y corregir
`node pruebas/foto.mjs heroes/florido /tmp/florido.jpg` (3-10 s) deja una imagen con la foto de referencia a la izquierda y la pieza a la derecha; ábrela con Read. `--lejos` enseña el nivel lejano; `--hora=21` la noche; `--vista=1` una sola. Las fotos están en `~/alh/im/fotos/fotos/NNN.jpg` y su descripción sale con `python3 ~/alh/scripts/ficha.py 145 189`. Mira primero las fotos a tamaño completo, cuenta huecos y plantas, estima medidas con las personas (1,68 m) y las puertas (2,1-2,4 m). Corrige al menos cuatro veces, buscando qué delata que no es la foto: proporciones, ritmo de huecos, remates, grosores, contraste. Las fotos son de otras personas: sirven para mirar, **no se copian al repo ni se usan como textura**.
Caras vistas del revés desaparecen: comprueba también por detrás y desde arriba (el visitante puede volar sobre el pueblo).
La máquina tiene 4 núcleos y la compartís varios: una foto cada vez, no lances bucles.

## Entrega
Devuelve sólo: fichero, triángulos cerca/lejos, medidas de la huella, en qué se apoya cada parte (foto nº) y qué has inventado, en 6 líneas como mucho.
