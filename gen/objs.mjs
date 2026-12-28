// Lo que se repite: datos/objetos.json más lo que añade o quita cada tema en datos/mas/<tema>.json, por orden de nombre.
// Un tema es { "quita": [{ "id": "banco", "x": 1, "z": 2, "r": 0.5 }], "pon": [{ "id", "x", "z", "g", "e", ... }] }. En «quita», sin id cae todo lo que haya en el círculo; id puede ser una lista.
import fs from 'node:fs'
const D = 'datos/mas/'
export function objetos () {
  const lee = f => fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : []; const c = lee('datos/objetos.json'); let O = Array.isArray(c) ? c : c.objetos || []
  for (const f of fs.existsSync(D) ? fs.readdirSync(D).filter(f => f.endsWith('.json')).sort() : []) {
    const { quita = [], pon = [] } = lee(D + f); const antes = O.length
    if (quita.length) O = O.filter(o => !quita.some(q => Math.hypot(o.x - q.x, o.z - q.z) <= (q.r ?? 0.05) && (!q.id || [q.id].flat().includes(o.id))))
    console.log(`  ${f}: quita ${antes - O.length}, pone ${pon.length}`); O = O.concat(pon)
  } return O
}
// Mobiliario que no se repite (señales, buzones, fuentes, bancos, tapas...): datos/fijos/<tema>.json = [{ id, x, z, g, e, v, dy, op }]. Cada pieza sale de gen/objetos/<id>.mjs y se cuece dentro de su tesela
// (gen/ciudad.mjs): no gasta llamadas de dibujo, cada una puede ser distinta (op) y choca con la malla que se ve.
const F = 'datos/fijos/'
export const fijos = () => fs.existsSync(F) ? fs.readdirSync(F).filter(f => f.endsWith('.json')).sort().flatMap(f => JSON.parse(fs.readFileSync(F + f))) : []
