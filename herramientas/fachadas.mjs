// Escribe gen/salida/fachadas.json: qué tienda hay en cada fachada y dónde va la terraza del Bar Exprés. Úsalo antes de herramientas/vida.py y objetos.py.
import fs from 'node:fs'
import { tiendas } from '../gen/ciudad.mjs'
const t = tiendas(); fs.writeFileSync(new URL('../gen/salida/fachadas.json', import.meta.url), JSON.stringify(t)); console.log(t.length, 'fachadas;', t.filter(q => q.ramo === 'bar').length, 'bares;', t.filter(q => q.terraza).map(q => q.nombre + ' ' + q.x + ',' + q.z).join())
